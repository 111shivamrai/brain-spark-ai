import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Send,
  Sparkles,
  Trash2,
  Copy,
  Check,
  Bot,
  HeartHandshake,
  Lightbulb,
  Clock,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import api from '../utils/api.js';
import toast from 'react-hot-toast';

export const MindChat = () => {
  const { user, token } = useAuthStore();
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [currentSentiment, setCurrentSentiment] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const messagesEndRef = useRef(null);
  const socketRef = useRef(null);

  const suggestedQuestions = [
    'What skills should I focus on this month?',
    'Give me a weekly productivity plan',
    'How can I improve my communication?',
    'What habits should I build in 30 days?',
    'Help me prepare for a job interview',
    'Recommend books based on my interests',
  ];

  // Initialize socket & fetch history
  useEffect(() => {
    if (!user?.uid) return;

    // Load full history
    const loadChatHistory = async () => {
      try {
        const res = await api.get(`/chat/history/${user.uid}`);
        if (res.data.success && Array.isArray(res.data.history)) {
          setMessages(res.data.history);
        }
      } catch (e) {
        console.error('Failed to load chat history:', e);
      }
    };
    loadChatHistory();

    // Setup socket
    const socketBase = import.meta.env.VITE_SOCKET_URL || (import.meta.env.VITE_API_BASE_URL ? import.meta.env.VITE_API_BASE_URL.replace(/\/api\/?$/, '') : '');
    const socket = io(socketBase || undefined, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    socket.on('chat:sentiment', (data) => {
      if (data?.sentiment) {
        setCurrentSentiment(data.sentiment);
      }
    });

    socket.on('chat:chunk', (data) => {
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.role === 'assistant' && last.id === data.id) {
          return [
            ...prev.slice(0, -1),
            { ...last, content: last.content + data.chunk },
          ];
        } else {
          return [
            ...prev,
            {
              id: data.id,
              role: 'assistant',
              content: data.chunk,
              timestamp: new Date().toISOString(),
            },
          ];
        }
      });
    });

    socket.on('chat:done', (data) => {
      setIsStreaming(false);
      if (data?.sentiment) {
        setCurrentSentiment(data.sentiment);
      }
    });

    socket.on('chat:error', (data) => {
      setIsStreaming(false);
      toast.error(data.error || 'Failed to generate response');
    });

    return () => {
      socket.disconnect();
    };
  }, [user, token]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  const handleSendMessage = (textToSend = null) => {
    const text = textToSend || inputValue;
    if (!text.trim() || isStreaming || !user?.uid) return;

    const userMsgId = `msg_user_${Date.now()}`;
    const newMsg = {
      id: userMsgId,
      role: 'user',
      content: text.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputValue('');
    setIsStreaming(true);

    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit('chat:message', {
        uid: user.uid,
        message: text.trim(),
      });
    } else {
      // HTTP Fallback
      api.post('/chat/send', { message: text.trim(), uid: user.uid })
        .then((res) => {
          if (res.data.success) {
            setMessages((prev) => [
              ...prev,
              {
                id: res.data.aiMessageId,
                role: 'assistant',
                content: res.data.reply,
                timestamp: new Date().toISOString(),
              },
            ]);
            setCurrentSentiment(res.data.sentiment);
          }
        })
        .catch((err) => {
          toast.error(err.response?.data?.error || err.message);
        })
        .finally(() => setIsStreaming(false));
    }
  };

  const handleClearHistory = async () => {
    if (!window.confirm('Clear your entire chat history? This cannot be undone.')) return;
    try {
      await api.delete(`/chat/clear/${user.uid}`);
      setMessages([]);
      setCurrentSentiment(null);
      toast.success('Chat history cleared.');
    } catch (e) {
      toast.error('Failed to clear history');
    }
  };

  const handleCopy = (content, id) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="flex h-[calc(100vh-7rem)] max-w-6xl mx-auto glass-card rounded-2xl border border-theme-border overflow-hidden shadow-2xl relative">
      {/* Main Chat Pane */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Chat Top Header */}
        <div className="h-16 px-6 border-b border-theme-border bg-theme-surface flex items-center justify-between flex-shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#7C6FFF] to-[#00D8FF] flex items-center justify-center text-white shadow-md">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-heading font-bold text-sm text-theme-text">MindChat</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Online
                </span>
              </div>
              <p className="text-[11px] text-theme-textSecondary">
                Personalized advisor for <strong className="text-theme-text">{user?.name}</strong> ({user?.profession || 'Professional'})
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {currentSentiment && (
              <div className="hidden sm:flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs bg-theme-primary/10 border border-theme-primary/20 text-theme-primary">
                <HeartHandshake className="w-3.5 h-3.5" />
                <span>
                  Tone:{' '}
                  <strong className="capitalize text-theme-text">
                    {currentSentiment.mood === 'stressed' || currentSentiment.mood === 'sad'
                      ? 'Supportive & Empathic'
                      : currentSentiment.mood === 'motivated'
                      ? 'Empowering & Tactical'
                      : 'Analytical & Direct'}
                  </strong>
                </span>
              </div>
            )}

            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 text-theme-textSecondary hover:text-theme-text hover:bg-theme-card rounded-lg transition-colors"
              title="Toggle chat history"
            >
              <Clock className="w-4 h-4" />
            </button>

            <button
              onClick={handleClearHistory}
              className="p-2 text-theme-textSecondary hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
              title="Clear all messages"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Message Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-6">
              <div className="w-14 h-14 rounded-2xl bg-theme-primary/10 border border-theme-primary/20 flex items-center justify-center text-theme-primary">
                <Sparkles className="w-7 h-7" />
              </div>
              <div className="max-w-md space-y-2">
                <h4 className="font-heading font-bold text-xl text-theme-text">
                  Welcome to MindChat, {user?.name?.split(' ')[0]}
                </h4>
                <p className="text-xs text-theme-textSecondary leading-relaxed">
                  I give specific, tailored advice directly aligned with your goals ({user?.goals || 'Personal Excellence'}) and role.
                </p>
              </div>

              {/* 6 Clickable Suggestion Chips */}
              <div className="w-full max-w-xl">
                <p className="text-xs font-semibold text-theme-textSecondary uppercase tracking-wider mb-3">
                  Click to Ask
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                  {suggestedQuestions.map((q, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(q)}
                      className="p-3 rounded-xl bg-theme-surface hover:bg-theme-primary/10 border border-theme-border hover:border-theme-primary/40 text-xs text-theme-text transition-all text-left flex items-center space-x-2 group"
                    >
                      <Lightbulb className="w-3.5 h-3.5 text-theme-primary shrink-0 group-hover:scale-110 transition-transform" />
                      <span className="truncate">{q}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id || idx}
                  className={`flex items-start space-x-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="w-8 h-8 rounded-xl bg-theme-primary flex items-center justify-center text-white shrink-0 mt-1 shadow-md">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div
                    className={`relative max-w-2xl rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isUser
                        ? 'gradient-btn text-white rounded-tr-none shadow-md'
                        : 'glass-card text-theme-text rounded-tl-none border border-theme-border'
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    ) : (
                      <div className="markdown-body">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {msg.content || ''}
                        </ReactMarkdown>
                      </div>
                    )}

                    <div className="mt-2 flex items-center justify-between text-[10px] text-theme-textSecondary">
                      <span>
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      {!isUser && (
                        <button
                          onClick={() => handleCopy(msg.content, msg.id || idx)}
                          className="text-theme-textSecondary hover:text-theme-text ml-3 flex items-center space-x-1"
                          title="Copy reply"
                        >
                          {copiedId === (msg.id || idx) ? (
                            <Check className="w-3 h-3 text-[#00E5A0]" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {isUser && (
                    <div className="w-8 h-8 rounded-xl bg-theme-card border border-theme-border flex items-center justify-center text-theme-primary font-bold shrink-0 mt-1">
                      {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                    </div>
                  )}
                </div>
              );
            })
          )}

          {/* Streaming typing indicator */}
          {isStreaming && (
            <div className="flex items-center space-x-2 text-xs text-theme-primary animate-pulse pl-11">
              <Sparkles className="w-3.5 h-3.5 animate-spin" />
              <span>MindChat is thinking...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Bottom Input Bar (TEXT INPUT ONLY — No Mic/Voice) */}
        <div className="p-4 border-t border-theme-border bg-theme-surface">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center space-x-3"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask me anything... (Press Enter to send)"
              disabled={isStreaming}
              className="flex-1 px-4 py-3 rounded-xl bg-theme-card border border-theme-border text-sm text-theme-text placeholder-theme-textSecondary/60 focus:outline-none focus:border-theme-primary transition-colors disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isStreaming}
              className="gradient-btn p-3 rounded-xl shadow-md disabled:opacity-40 transition-all flex items-center justify-center shrink-0"
              title="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Collapsible History Sidebar */}
      {sidebarOpen && (
        <div className="w-64 border-l border-theme-border bg-theme-surface p-4 flex flex-col justify-between h-full">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-theme-border mb-3">
              <span className="text-xs font-heading font-bold text-theme-text">Past Sessions</span>
              <button
                onClick={() => setSidebarOpen(false)}
                className="text-theme-textSecondary hover:text-theme-text"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 max-h-[calc(100vh-16rem)] overflow-y-auto">
              {messages.filter((m) => m.role === 'user').slice(-10).map((m, i) => (
                <div
                  key={i}
                  className="p-2 rounded-lg bg-theme-card border border-theme-border text-xs text-theme-textSecondary truncate cursor-pointer hover:text-theme-text"
                  onClick={() => handleSendMessage(m.content)}
                >
                  <p className="truncate font-medium">{m.content}</p>
                  <span className="text-[10px] text-theme-textSecondary/70">
                    {new Date(m.timestamp).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={handleClearHistory}
            className="w-full py-2 px-3 rounded-xl border border-rose-500/20 text-rose-400 hover:bg-rose-500/10 text-xs font-semibold flex items-center justify-center space-x-2 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        </div>
      )}
    </div>
  );
};
