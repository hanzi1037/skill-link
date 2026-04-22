import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import api, { API_URL } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Avatar from '../components/Avatar.jsx';
import Icon from '../components/Icon.jsx';
import EmptyState from '../components/EmptyState.jsx';

function formatTime(iso) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatDay(iso) {
  const d = new Date(iso);
  const today = new Date();
  const isToday = d.toDateString() === today.toDateString();
  return isToday ? 'Today' : d.toLocaleDateString();
}

export default function Chat() {
  const { orderId } = useParams();
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [active, setActive] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState('');
  const socketRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    api.get('/messages/conversations').then(({ data }) => setConversations(data.items));
  }, []);

  useEffect(() => {
    if (!orderId) return;
    api.get(`/messages/conversations/by-order/${orderId}`).then(({ data }) => {
      setActive(data.conversation);
    });
  }, [orderId]);

  useEffect(() => {
    if (!user) return;
    const socket = io(API_URL, {
      auth: { token: localStorage.getItem('skilllink.token') },
      transports: ['websocket'],
    });
    socket.on('message:new', (m) => {
      setMessages((prev) => (prev.find((x) => x._id === m._id) ? prev : [...prev, m]));
    });
    socket.on('typing', (p) => {
      if (String(p.userId) === String(user._id)) return;
      setTyping(p.isTyping ? `${p.name} is typing…` : '');
      clearTimeout(socket._t);
      socket._t = setTimeout(() => setTyping(''), 2500);
    });
    socketRef.current = socket;
    return () => socket.disconnect();
  }, [user]);

  useEffect(() => {
    if (!active || !socketRef.current) return;
    socketRef.current.emit('conv:join', active._id);
    api.get(`/messages/conversations/${active._id}/messages`).then(({ data }) => {
      setMessages(data.items);
    });
  }, [active]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const send = (e) => {
    e.preventDefault();
    if (!text.trim() || !active) return;
    socketRef.current.emit('message:send', { conversationId: active._id, text }, () => {});
    setText('');
  };

  const onType = (v) => {
    setText(v);
    if (socketRef.current && active)
      socketRef.current.emit('typing', { conversationId: active._id, isTyping: !!v });
  };

  const activeOther = active
    ? conversations.find((c) => c._id === active._id)?.participants?.find((p) => p._id !== user._id)
    : null;

  return (
    <div className="container-app py-6">
      <div className="card grid md:grid-cols-[320px_1fr] overflow-hidden" style={{ height: 'calc(100vh - 140px)' }}>
        <aside className="border-r border-slate-200 dark:border-slate-800 flex flex-col min-h-0">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-bold">Messages</h2>
            <p className="text-xs text-slate-500">Chat opens after an order is placed.</p>
          </div>
          <div className="flex-1 overflow-y-auto">
            {conversations.length === 0 ? (
              <div className="p-6 text-sm text-center text-slate-500">
                No conversations yet.
              </div>
            ) : (
              conversations.map((c) => {
                const other = c.participants.find((p) => p._id !== user._id);
                const isActive = active?._id === c._id;
                return (
                  <Link
                    key={c._id}
                    to={`/chat/${c.order._id}`}
                    className={`flex items-center gap-3 px-4 py-3 border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors ${
                      isActive ? 'bg-brand-50 dark:bg-brand-900/20' : ''
                    }`}
                  >
                    <Avatar name={other?.name || '?'} size="md" verified={other?.verificationStatus === 'approved'} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div className="font-semibold text-sm truncate">{other?.name}</div>
                        <span className="text-[10px] text-slate-400 shrink-0 ml-2">
                          {c.lastMessageAt ? formatTime(c.lastMessageAt) : ''}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {c.lastMessageText || c.order?.title}
                      </div>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </aside>

        <section className="flex flex-col min-h-0">
          {active ? (
            <>
              <header className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
                <Avatar name={activeOther?.name || '?'} size="md" verified={activeOther?.verificationStatus === 'approved'} />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold truncate">{activeOther?.name || 'Conversation'}</div>
                  <div className="text-xs text-slate-500 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Active now
                  </div>
                </div>
                <Link to={`/orders/${active.order}`} className="btn-outline btn-sm">
                  <Icon name="briefcase" size={12} /> View order
                </Link>
              </header>

              <div ref={listRef} className="flex-1 overflow-y-auto p-6 space-y-3 bg-slate-50 dark:bg-slate-900/40">
                {messages.length === 0 && (
                  <div className="text-center text-sm text-slate-500 py-10">
                    Say hi 👋 — messages are end-to-end logged for dispute resolution.
                  </div>
                )}
                {messages.map((m, idx) => {
                  const mine = m.sender?._id === user._id;
                  const prev = messages[idx - 1];
                  const showDay =
                    !prev || new Date(prev.createdAt).toDateString() !== new Date(m.createdAt).toDateString();
                  return (
                    <div key={m._id}>
                      {showDay && (
                        <div className="flex items-center gap-3 my-4">
                          <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
                          <span className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">
                            {formatDay(m.createdAt)}
                          </span>
                          <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
                        </div>
                      )}
                      <div className={`flex items-end gap-2 ${mine ? 'justify-end' : 'justify-start'}`}>
                        {!mine && <Avatar name={m.sender?.name || '?'} size="xs" />}
                        <div
                          className={`max-w-[70%] px-4 py-2 rounded-2xl text-sm ${
                            mine
                              ? 'bg-brand-600 text-white rounded-br-sm'
                              : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-bl-sm'
                          }`}
                        >
                          {!mine && (
                            <div className="text-[10px] font-bold text-brand-600 mb-0.5">
                              {m.sender?.name}
                            </div>
                          )}
                          <div className="whitespace-pre-wrap">{m.text}</div>
                          <div className={`text-[10px] mt-1 text-right ${mine ? 'text-white/70' : 'text-slate-400'}`}>
                            {formatTime(m.createdAt)}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form onSubmit={send} className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <div className="h-5 text-xs text-slate-400 italic">{typing}</div>
                <div className="flex gap-2">
                  <input
                    className="input"
                    placeholder="Write a message…"
                    value={text}
                    onChange={(e) => onType(e.target.value)}
                  />
                  <button className="btn-primary" disabled={!text.trim()}>
                    <Icon name="send" size={16} /> Send
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 grid place-items-center">
              <EmptyState
                icon="chat"
                title="Select a conversation"
                description="Pick a chat from the left to start messaging."
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
