import React, { useState, useEffect } from 'react';
import { Route, Switch, Link, useHistory } from 'react-router-dom';
import styled from 'styled-components';
import MessageWall from './MessageWall';
import Login from './Login';
import MyMessages from './MyMessages';

const AddButton = styled.button`
  background: linear-gradient(90deg, #0b6623, #138808);
  color: white;
  border: none;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  margin-right: 8px;
`;

const ModalOverlay = styled.div`
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.45);
  display:flex; align-items:center; justify-content:center;
  z-index: 40;
`;

const ModalContent = styled.div`
  background: white; padding: 18px; border-radius: 10px;
  width: 360px; box-shadow: 0 8px 30px rgba(0,0,0,0.25);
`;

const CloseBtn = styled.button`
  background:#d9534f;color:white;border:none;padding:6px 8px;border-radius:6px;cursor:pointer;float:right;
`;

const STORAGE = {
  MESSAGES: 'vof_messages_v1',
  USER: 'vof_user_v1'
};

const sampleMessages = [
  { id: 1, user: 'Neha', text: 'Jai Hind! Proud to be Indian 🇮🇳', likes: 5, created_at: new Date().toISOString() },
  { id: 2, user: 'Amit', text: 'Salute to our heroes 🙌', likes: 3, created_at: new Date().toISOString() }
];

function loadMessages() {
  try {
    const raw = localStorage.getItem(STORAGE.MESSAGES);
    if (!raw) { localStorage.setItem(STORAGE.MESSAGES, JSON.stringify(sampleMessages)); return sampleMessages; }
    return JSON.parse(raw);
  } catch { return sampleMessages; }
}

export default function App(){
  const history = useHistory();
  const [messages, setMessages] = useState(loadMessages());
  const [user, setUser] = useState(()=> {
    try { return JSON.parse(localStorage.getItem(STORAGE.USER)); } catch { return null; }
  });
  const [showModal, setShowModal] = useState(false);
  const [newText, setNewText] = useState('');

  useEffect(()=> {
    localStorage.setItem(STORAGE.MESSAGES, JSON.stringify(messages));
  }, [messages]);

  useEffect(()=> {
    if (user) localStorage.setItem(STORAGE.USER, JSON.stringify(user));
    else localStorage.removeItem(STORAGE.USER);
  }, [user]);

  function handleLogin(name){
    const u = { username: name };
    setUser(u);
    history.push('/');
  }
  function handleLogout(){
    setUser(null);
    history.push('/');
  }

  function handleAdd(){
    if (!user) { alert('Please login to post.'); return; }
    if (!newText.trim()) { alert('Enter a message'); return; }
    const next = { id: Date.now(), user: user.username, text: newText.trim(), likes: 0, created_at: new Date().toISOString() };
    setMessages(prev => [next, ...prev]);
    setNewText('');
    setShowModal(false);
  }

  function handleLike(msgId){
    if (!user) { alert('Please login to like.'); return; }
    // Use per-user liked set stored in localStorage as 'vof_likes_<username>'
    const key = `vof_likes_${user.username}`;
    const raw = localStorage.getItem(key);
    const liked = raw ? JSON.parse(raw) : [];
    if (liked.includes(msgId)) { alert('You already liked this message'); return; }
    // increment
    setMessages(prev => prev.map(m => m.id === msgId ? { ...m, likes: m.likes + 1 } : m));
    localStorage.setItem(key, JSON.stringify([...liked, msgId]));
  }

  function handleEdit(id, newTextValue){
    setMessages(prev => prev.map(m => m.id === id ? { ...m, text: newTextValue } : m));
  }

  return (
    <div>
      <header className="app-header">
        <div className="header-content">
          <div className="brand">
            <div className="flag-left" aria-hidden/>
            <div>
              <h1 className="title">Voice of Freedom</h1>
              <div className="subtitle">Share a patriotic message — celebrate together 🇮🇳</div>
            </div>
            <div className="flag-right" aria-hidden/>
          </div>

          <nav className="nav-right">
            {user ? (
              <>
                <AddButton onClick={()=> setShowModal(true)}>➕ Add Message</AddButton>
                <Link to="/my-messages"><button className="btn-secondary">My Messages</button></Link>
                <button className="btn-logout" onClick={handleLogout}>Logout ({user.username})</button>
              </>
            ) : (
              <Link to="/login"><button className="btn-login">Login / Register</button></Link>
            )}
          </nav>
        </div>
      </header>

      <main className="container">
        <Switch>
          <Route exact path="/">
            <MessageWall
              messages={messages}
              onLike={handleLike}
              currentUser={user ? user.username : null}
            />
          </Route>

          <Route path="/login">
            <Login onLogin={handleLogin} />
          </Route>

          <Route path="/my-messages">
            {!user ? <div className="muted">Please login to view your messages.</div> :
              <MyMessages messages={messages.filter(m => m.user === user.username)} onEdit={handleEdit} />}
          </Route>
        </Switch>
      </main>

      {showModal && (
        <ModalOverlay>
          <ModalContent>
            <CloseBtn onClick={()=> setShowModal(false)}>X</CloseBtn>
            <h3>Add Patriotic Message</h3>
            <textarea value={newText} onChange={e=>setNewText(e.target.value)} rows="5" style={{width:'100%',padding:8}} placeholder="Write your message, keep it short and proud..." />
            <div style={{display:'flex',justifyContent:'flex-end',gap:8, marginTop:10}}>
              <button className="btn-ghost" onClick={()=> setShowModal(false)}>Cancel</button>
              <AddButton onClick={handleAdd}>Post 🇮🇳</AddButton>
            </div>
          </ModalContent>
        </ModalOverlay>
      )}
    </div>
  );
}
