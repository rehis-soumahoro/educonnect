'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import BottomNav from '@/components/BottomNav';

interface Conversation { userId: number; name: string; role: string; initials: string; lastMessage: string; lastTime: string; unread: number; }
interface ChatMessage { id: number; content: string; sent: boolean; senderName: string; createdAt: string; }

export default function MessageriePage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activeChat, setActiveChat] = useState<Conversation | null>(null);
  const [newMsg, setNewMsg] = useState('');
  const [userRole, setUserRole] = useState('parent');
  const router = useRouter();

  useEffect(() => {
    Promise.all([
      fetch('/api/auth/me').then(r => r.json()),
      fetch('/api/messages').then(r => r.json()),
    ]).then(([me, data]) => {
      if (!me.user) { router.push('/login'); return; }
      setUserRole(me.user.role);
      setConversations(data.conversations || []);
    });
  }, [router]);

  function openChat(conv: Conversation) {
    setActiveChat(conv);
    fetch(`/api/messages?with=${conv.userId}`).then(r => r.json()).then(data => {
      setMessages(data.messages || []);
    });
  }

  async function sendMessage() {
    if (!newMsg.trim() || !activeChat) return;
    await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ receiverId: activeChat.userId, content: newMsg }),
    });
    setMessages(prev => [...prev, { id: Date.now(), content: newMsg, sent: true, senderName: '', createdAt: new Date().toISOString() }]);
    setNewMsg('');
  }

  const formatTime = (d: string) => {
    const date = new Date(d);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    if (diff < 86400000) return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    if (diff < 172800000) return 'Hier';
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  };

  const roleColors: Record<string, { bg: string; color: string }> = {
    enseignant: { bg: 'var(--green-light)', color: 'var(--green-dark)' },
    direction: { bg: 'var(--orange-light)', color: 'var(--orange)' },
    parent: { bg: 'var(--blue-light)', color: 'var(--blue)' },
  };

  if (activeChat) {
    return (
      <div className="page-content">
        <div className="chat-header">
          <button className="back-btn" onClick={() => setActiveChat(null)} style={{background:'none',border:'none',cursor:'pointer',padding:4,display:'flex'}}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <div className="avatar avatar-sm" style={{background: roleColors[activeChat.role]?.bg || 'var(--green-light)', color: roleColors[activeChat.role]?.color || 'var(--green-dark)'}}>
            {activeChat.initials}
          </div>
          <div>
            <div style={{fontSize:14,fontWeight:600}}>{activeChat.name}</div>
            <div style={{fontSize:11,color:'var(--text-muted)'}}>{activeChat.role === 'enseignant' ? 'Enseignant' : activeChat.role === 'direction' ? 'Administration' : 'Parent'}</div>
          </div>
        </div>

        <div className="chat-messages">
          {messages.map(m => (
            <div key={m.id} className={`chat-bubble ${m.sent ? 'sent' : 'received'}`}>
              {m.content}
              <div className="time">{formatTime(m.createdAt)}</div>
            </div>
          ))}
        </div>

        <div className="chat-input-bar">
          <input
            type="text"
            className="chat-input"
            placeholder="Votre message..."
            value={newMsg}
            onChange={e => setNewMsg(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
          />
          <button className="chat-send" onClick={sendMessage}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <button className="back-btn" onClick={() => router.back()}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <h2>Messages</h2>
      </div>

      <div style={{padding:'12px 20px'}}>
        <div className="input-wrapper">
          <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" className="form-input" placeholder="Rechercher une conversation..." />
        </div>
      </div>

      <div>
        {conversations.map(c => (
          <div key={c.userId} className="message-item" onClick={() => openChat(c)}>
            <div className="msg-avatar" style={{background: roleColors[c.role]?.bg, color: roleColors[c.role]?.color}}>
              {c.initials}
            </div>
            <div className="msg-content">
              <div className="msg-header">
                <span className="msg-name">{c.name}</span>
                <span className="msg-time">{formatTime(c.lastTime)}</span>
              </div>
              <div className="msg-preview">{c.lastMessage}</div>
            </div>
            {c.unread > 0 && <div className="unread-dot"></div>}
          </div>
        ))}
      </div>

      <BottomNav role={userRole} />
    </div>
  );
}
