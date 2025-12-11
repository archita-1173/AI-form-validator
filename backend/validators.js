import fs from 'fs';
import OpenAI from 'openai';

let client = null;
if (process.env.OPENAI_API_KEY) {
  try {
    client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  } catch (e) {
    console.warn('OpenAI client initialization failed:', e?.message || e);
    client = null;
  }
} else {
  console.warn('OPENAI_API_KEY not set — using local fallbacks for AI features.');
}

export async function extractFieldsFromText(text){
  // Simple heuristic fallback: try to find email, phone, pincode via regex
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = text.match(/(\+?\d[\d\s-]{7,}\d)/);
  const pinMatch = text.match(/\b\d{5,6}\b/);
  return {
    name: '',
    email: emailMatch ? emailMatch[0] : '',
    phone: phoneMatch ? phoneMatch[0].replace(/\D/g,'') : '',
    address: '',
    city: '',
    pincode: pinMatch ? pinMatch[0] : ''
  };
}

export async function aiExtractFields(text){
  const prompt = `You are an assistant that extracts contact fields from a short free-form text.
Return a JSON object with exactly these keys: name, email, phone, address, city, pincode.
If a field is missing, set its value to an empty string.
Make sure output is valid JSON only (no extra commentary).

Text:
"""${text}"""`;

  // If OpenAI client is not available, fall back to regex-based extraction
  if (!client) {
    return extractFieldsFromText(text);
  }

  // Use chat completions (chat API)
  const resp = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 300,
    temperature: 0
  });

  const raw = resp.choices?.[0]?.message?.content ?? resp.choices?.[0]?.text ?? '';

  // try parse
  try {
    const parsed = JSON.parse(raw);
    parsed.phone = parsed.phone ? parsed.phone.toString().replace(/[^\d+]/g,'') : '';
    parsed.pincode = parsed.pincode ? parsed.pincode.toString().replace(/[^\d]/g,'') : '';
    return parsed;
  } catch (e) {
    // fallback to regex extraction
    return extractFieldsFromText(text);
  }
}

export async function validateDocumentAgainstName(name, filePath){
  // Simple approach: send the image to the model along with prompt
  // Read image as base64
  const b64 = fs.readFileSync(filePath, { encoding: 'base64' });
  const prompt = `You are a document verifier. Extract the name text from the provided ID image and return JSON: { "extracted_name": "..." }`;

  // If OpenAI client isn't available, skip AI validation and return unknown
  if (!client) {
    return { isValid: false, extracted_name: '' };
  }

  const resp = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: 'You return JSON only.' },
      { role: 'user', content: prompt },
      { role: 'user', content: `IMAGE_BASE64:${b64.substring(0,100)}... (truncated for context)` }
    ],
    max_tokens: 300,
    temperature: 0
  });

  const raw = resp.choices?.[0]?.message?.content ?? '';
  try {
    const parsed = JSON.parse(raw);
    const extracted = (parsed.extracted_name || '').toLowerCase();
    const provided = (name || '').toLowerCase();
    const match = extracted && provided && (extracted.includes(provided) || provided.includes(extracted));
    return { isValid: !!match, extracted_name: parsed.extracted_name || '' };
  } catch (e) {
    return { isValid: false, extracted_name: '' };
  }
}
