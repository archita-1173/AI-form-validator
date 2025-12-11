import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { upload } from './upload.js';
import fs from 'fs';

dotenv.config();
const { aiExtractFields, validateDocumentAgainstName } = await import('./validators.js');
const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

app.post('/api/ai-extract', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'text required' });
    const parsed = await aiExtractFields(text);
    return res.json({ success: true, data: parsed });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'ai-extract failed' });
  }
});

app.post('/api/validate', upload.single('document'), async (req, res) => {
  try {
    const form = req.body;
    const file = req.file;
    let docCheck = { isValid: false, extracted_name: '' };
    if (file) {
      docCheck = await validateDocumentAgainstName(form.name || '', file.path);
    }
    return res.json({ success: true, form, file: file ? file.filename : null, documentValidation: docCheck });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'validation failed' });
  }
});

const basePort = parseInt(process.env.PORT || '5000', 10);

function listenOn(port) {
  return new Promise((resolve, reject) => {
    const server = app.listen(port, () => resolve({ server, port }));
    server.on('error', (err) => reject(err));
  });
}

async function startServer() {
  for (let p = basePort; p < basePort + 11; p++) {
    try {
      const { port } = await listenOn(p);
      console.log(`Backend running on http://localhost:${port}`);
      return;
    } catch (err) {
      if (err?.code === 'EADDRINUSE') {
        console.warn(`Port ${p} in use, trying next port...`);
        continue;
      }
      console.error('Server failed to start:', err);
      process.exit(1);
    }
  }
  console.error('No available ports found');
  process.exit(1);
}

startServer();
