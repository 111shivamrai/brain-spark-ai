import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { marked } from 'marked';
import {
  Send,
  Sparkles,
  Trash2,
  Copy,
  Check,
  User,
  Bot,
  HeartHandshake,
  Compass,
  AlertCircle,
  Lightbulb,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { apiGetChatHistory, apiClearChatHistory } from '../services/api.js';

export const MindChatView = ({ onOpenProfile }) => {
  const { user, token } = useAuth();
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [currentSentiment, setCurrentSentiment] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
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

  // Initialize Socket.io and load chat history
  useEffect(() => {
    if (!user?.uid) return;

    // Load history from Firestore
    const loadHistory = async () => {
      try {
        const res = await apiGetChatHistory(user.uid);
        if (res.success && Array.isArray(res.history)) {
          setMessages(res.history);
        }
      } catch (err) {
        console.error('Failed to load chat history:', err);
      }
    };
    loadHistory();

    // Establish real-time streaming socket connection
    const socketBase = import.meta.env.VITE_SOCKET_URL || (import.meta.env.VITE_API_BASE_URL ? import.meta.env.VITE_API_BASE_URL.replace(/\/api\/?$/, '') : '');
    const socket = io(socketBase || undefined, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('MindChat Socket connected:', socket.id);
    });

    socket.on('chat:sentiment', (data) => {
      setCurrentSentiment(data.sentiment);
    });

    socket.on('chat:chunk', (data) => {
      setMessages((prev) => {
        const lastMsg = prev[prev.length - 1];
        if (lastMsg && lastMsg.role === 'assistant' && lastMsg.id === data.id) {
          return [
            ...prev.slice(0, -1),
            { ...lastMsg, content: lastMsg.content + data.chunk },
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
      if (data.sentiment) {
        setCurrentSentiment(data.sentiment);
      }
    });

    socket.on('chat:error', (data) => {
      setIsStreaming(false);
      console.error('Socket error:', data.error);
    });

    return () => {
      socket.disconnect();
    };
  }, [user, token]);

  // Auto-scroll to bottom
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
      // Fallback to HTTP endpoint if socket is reconnecting
      fetch('/api/chat/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: text.trim(), uid: user.uid }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setMessages((prev) => [
              ...prev,
              {
                id: data.aiMessageId,
                role: 'assistant',
                content: data.reply,
                timestamp: new Date().toISOString(),
              },
            ]);
            setCurrentSentiment(data.sentiment);
          }
        })
        .catch((e) => console.error(e))
        .finally(() => setIsStreaming(false));
    }
  };

  const handleClearHistory = async () => {
    if (!window.confirm('Clear your entire MindChat conversation history from Firestore?')) return;
    try {
      await apiClearChatHistory(user.uid);
      setMessages([]);
      setCurrentSentiment(null);
    } catch (err) {
      console.error('Failed to clear history:', err);
    }
  };

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8.5rem)] max-w-5xl mx-auto glass-panel rounded-2xl border border-gray-800 overflow-hidden shadow-2xl">
      {/* MindChat Header Bar */}
      <div className="px-6 py-4 border-b border-gray-800/80 bg-gray-900/60 backdrop-blur-md flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-500 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-brand-500/20">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold text-white">MindChat AI Advisor</h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Active
              </span>
            </div>
            <p className="text-xs text-gray-400 flex items-center space-x-1.5">
              <span>Personalized for {user?.name || 'User'}</span>
              <span>•</span>
              <span className="text-brand-400">{user?.profession || 'Professional'}</span>
            </p>
          </div>
        </div>

        {/* Sentiment & Tone Indicator Badge */}
        <div className="flex items-center space-x-3">
          {currentSentiment && (
            <div className="hidden sm:flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs bg-brand-500/10 border border-brand-500/20 text-brand-300">
              <HeartHandshake className="w-3.5 h-3.5 text-brand-400" />
              <span>
                Tone:{' '}
                <strong className="capitalize text-white">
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
            onClick={handleClearHistory}
            className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
            title="Clear Chat History"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
              <Sparkles className="w-8 h-8" />
            </div>
            <div className="max-w-md space-y-2">
              <h3 className="text-xl font-bold text-white">Your Personal Strategic Advisor</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                MindChat is uniquely tuned to your goals ({user?.goals || 'Excellence'}) and role ({user?.profession || 'Engineer'}). Every answer references your context directly.
              </p>
            </div>

            {/* Suggested Question Chips */}
            <div className="w-full max-w-xl">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Suggested Starters (Click to ask)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                {suggestedQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(q)}
                    className="p-3 rounded-xl bg-gray-900/60 hover:bg-brand-600/15 border border-gray-800 hover:border-brand-500/40 text-xs text-gray-300 hover:text-white transition-all text-left flex items-center space-x-2 group"
                  >
                    <Lightbulb className="w-3.5 h-3.5 text-brand-400 shrink-0 group-hover:scale-110 transition-transform" />
                    <span className="truncate">{q}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          messages.map((msg, i) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id || i}
                className={`flex items-start space-x-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-xl bg-brand-600 flex items-center justify-center text-white shrink-0 mt-1 shadow-md shadow-brand-500/20">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`relative max-w-2xl rounded-2xl px-4 py-3.5 text-sm leading-relaxed ${
                    isUser
                      ? 'bg-gradient-to-r from-brand-600 to-indigo-600 text-white rounded-tr-none shadow-md shadow-brand-500/10'
                      : 'bg-gray-900/90 text-gray-200 border border-gray-800 rounded-tl-none'
                  }`}
                >
                  {isUser ? (
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  ) : (
                    <div
                      className="prose-dark max-w-none text-xs sm:text-sm"
                      dangerouslySetInnerHTML={{ __html: marked.parse(msg.content || '') }}
                    />
                  )}

                  <div className="mt-2 flex items-center justify-between text-[10px] text-gray-400">
                    <span>
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {!isUser && (
                      <button
                        onClick={() => copyToClipboard(msg.content, msg.id || i)}
                        className="ml-3 text-gray-400 hover:text-white flex items-center space-x-1"
                        title="Copy answer"
                      >
                        {copiedId === (msg.id || i) ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-400">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-xl bg-gray-800 border border-gray-700 flex items-center justify-center text-brand-300 font-bold shrink-0 mt-1">
                    {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                )}
              </div>
            );
          })
        )}

        {isStreaming && (
          <div className="flex items-center space-x-2 text-xs text-brand-400 animate-pulse pl-11">
            <Sparkles className="w-3.5 h-3.5 animate-spin" />
            <span>MindChat is reasoning and generating response...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Pre-loaded Suggested Chips Bar (When chat is active) */}
      {messages.length > 0 && (
        <div className="px-4 py-2 border-t border-gray-800/60 bg-gray-900/40 flex items-center space-x-2 overflow-x-auto scrollbar-none">
          <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap shrink-0">
            Suggested:
          </span>
          {suggestedQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(q)}
              className="px-2.5 py-1 rounded-full bg-gray-800/80 hover:bg-brand-600/20 border border-gray-700 hover:border-brand-500/30 text-[11px] text-gray-300 hover:text-brand-300 whitespace-nowrap transition-colors shrink-0"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Text Input Area (TEXT INPUT ONLY — No Microphone / No Voice as requested) */}
      <div className="p-4 border-t border-gray-800 bg-[#090d16]/95">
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
            placeholder={`Ask MindChat anything... (tailored to your role as ${user?.profession || 'Professional'})`}
            disabled={isStreaming}
            className="flex-1 px-4 py-3 bg-gray-900 border border-gray-800 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand-500 transition-colors disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isStreaming}
            className="p-3 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white disabled:opacity-40 shadow-lg shadow-brand-500/20 transition-all flex items-center justify-center shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
