import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Login({ onLogin }) {
  const [name, setName] = useState('');

  function submit(e){
    e && e.preventDefault();
    if (!name.trim()) return alert('Enter your name');
    // Mocked auth: just pass username
    onLogin(name.trim());
  }

  // Helpful hint: store some users? For demo, it's just a username
  return (
    <div className="login-box">
      <h2>Login / Register</h2>
      <form onSubmit={submit}>
        <input value={name} onChange={e=>setName(e.target.value)} placeholder="Enter your name" />
        <div style={{marginTop:10}}>
          <button className="btn-primary" type="submit">Continue</button>
          <Link to="/"><button type="button" className="btn-ghost" style={{marginLeft:8}}>Cancel</button></Link>
        </div>
      </form>
      <p className="muted" style={{marginTop:10}}>This demo uses a simple name-based login (no password) for easy testing. In production, use secure auth.</p>
    </div>
  );
}
