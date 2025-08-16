import React, { useState } from 'react';

export default function MyMessages({ messages, onEdit }) {
  const [editingId, setEditingId] = useState(null);
  const [text, setText] = useState('');

  function startEdit(m) { setEditingId(m.id); setText(m.text); }
  function saveEdit() {
    if (!text.trim()) { alert('Message cannot be empty'); return; }
    onEdit(editingId, text.trim());
    setEditingId(null);
    setText('');
  }
  return (
    <section>
      <h2>My Messages</h2>
      {messages.length === 0 && <p className="muted">You have not posted any messages yet.</p>}
      {messages.map(m => (
        <div key={m.id} className="card">
          <div className="card-top">
            <img className="mini-flag" src="https://upload.wikimedia.org/wikipedia/en/4/41/Flag_of_India.svg" alt="flag"/>
            <div className="meta"><strong>{m.user}</strong><div className="time">{new Date(m.created_at).toLocaleString()}</div></div>
          </div>

          {editingId === m.id ? (
            <div>
              <textarea rows="4" value={text} onChange={e=>setText(e.target.value)} style={{width:'100%',padding:8}} />
              <div style={{display:'flex',gap:8,justifyContent:'flex-end',marginTop:8}}>
                <button className="btn-ghost" onClick={()=> { setEditingId(null); setText(''); }}>Cancel</button>
                <button className="btn-primary" onClick={saveEdit}>Save</button>
              </div>
            </div>
          ) : (
            <div>
              <div className="card-body">{m.text}</div>
              <div className="card-footer">
                <button className="btn-ghost" onClick={()=> startEdit(m)}>Edit</button>
              </div>
            </div>
          )}
        </div>
      ))}
    </section>
  );
}
