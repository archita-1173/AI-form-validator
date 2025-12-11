import React, {useState} from 'react';
import axios from 'axios';
import './App.css';

export default function App(){
  const [form, setForm] = useState({name:'',email:'',phone:'',address:'',city:'',pincode:''});
  const [message, setMessage] = useState('');
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);

  const setField = (k,v)=> setForm(s=>({...s,[k]:v}));

  const handleAutoFill = async ()=>{
    setMessage('Auto-filling...');
    try{
      const res = await axios.post('http://localhost:5000/api/ai-extract',{ text: document.getElementById('free-text').value });
      if(res.data?.success){
        setForm(res.data.data);
        setMessage('Auto-fill done');
      } else setMessage('No data returned');
    }catch(e){ console.error(e); setMessage('Auto-fill failed'); }
  };

  const handleValidate = async (e)=>{
    e.preventDefault();
    setMessage('Validating...');
    const fd = new FormData();
    Object.keys(form).forEach(k=> fd.append(k, form[k] || ''));
    if(file) fd.append('document', file);
    try{
      const res = await axios.post('http://localhost:5000/api/validate', fd, { headers: {'Content-Type': 'multipart/form-data'}});
      setResult(res.data);
      setMessage('Validation complete');
    }catch(err){ console.error(err); setMessage('Validation failed'); }
  };

  return (<div className='container'>
    <h1>AI Form Validator</h1>

    <label>Describe yourself (free text)</label>
    <textarea id='free-text' rows={3} placeholder='E.g. My name is Archita Gupta. I live in Pune 411001. Email archita@example.com' />

    <button onClick={handleAutoFill}>Auto-Fill Using AI</button>
    <p>{message}</p>

    <form onSubmit={handleValidate}>
      <label>Name</label>
      <input value={form.name} onChange={e=>setField('name',e.target.value)} />

      <label>Email</label>
      <input value={form.email} onChange={e=>setField('email',e.target.value)} />

      <label>Phone</label>
      <input value={form.phone} onChange={e=>setField('phone',e.target.value)} />

      <label>Address</label>
      <input value={form.address} onChange={e=>setField('address',e.target.value)} />

      <label>City</label>
      <input value={form.city} onChange={e=>setField('city',e.target.value)} />

      <label>Pincode</label>
      <input value={form.pincode} onChange={e=>setField('pincode',e.target.value)} />

      <label>Upload ID / License (image/pdf)</label>
      <input type='file' onChange={e=>setFile(e.target.files[0])} />

      <button type='submit'>Validate Document</button>
    </form>

    {result && <div className='result'>
      <h3>Result</h3>
      <pre>{JSON.stringify(result,null,2)}</pre>
    </div>}
  </div>);
}
