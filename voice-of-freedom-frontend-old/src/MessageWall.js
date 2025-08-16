import React from 'react';

/**
 props:
  - messages: array
  - onLike(id)
  - currentUser (string or null)
*/
export default function MessageWall({ messages, onLike, currentUser }) {
  return (
    <section>
      <div className="wall-header">
        <h2>Patriotic Wall</h2>
        <p className="muted">See what others are sharing — add your own with the Add button.</p>
      </div>

      <div className="messages-grid">
        {messages.length === 0 && <div className="muted">No messages yet — be the first!</div>}
        {messages.map(m => (
          <article key={m.id} className="card">
            <div className="card-top">
              <img className="mini-flag" src="https://upload.wikimedia.org/wikipedia/en/4/41/Flag_of_India.svg" alt="flag"/>
              <div className="meta">
                <strong>{m.user}</strong>
                <div className="time">{new Date(m.created_at).toLocaleString()}</div>
              </div>
            </div>

            <div className="card-body">{m.text}</div>

            <div className="card-footer">
              <button
                className="like-btn"
                onClick={() => onLike(m.id)}
              >
                ❤️ {m.likes}
              </button>
              {currentUser === m.user && <span className="owner-badge">Your message</span>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
