import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  MessageSquare,
  SendHorizontal,
  Trash2,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import api, { BACKEND_ORIGIN } from '../utils/api.js';
import toast from 'react-hot-toast';

export const MindChat = () => {
  const { user, token } = useAuthStore();
  const [messages, setMessages] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [inputValue, setInputValue] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);

  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  const suggestionRows = [
    [
      'What should I focus on this month?',
      'Give me a weekly plan',
      'How can I level up?',
    ],
    [
      'Interview prep advice',
      'What habit should I build?',
      'Recommend something',
    ],
  ];

  useEffect(() => {
    if (!user?.uid) {
      setLoadingHistory(false);
      return;
    }

    const loadChatHistory = async () => {
      try {
        const res = await api.get(`/chat/history/${user.uid}`);
        if (res.data.success && Array.isArray(res.data.history)) {
          setMessages(res.data.history);
        }
      } catch (e) {
        console.error('Failed to load chat history:', e);
      } finally {
        setLoadingHistory(false);
      }
    };
    loadChatHistory();

    const socket = io(BACKEND_ORIGIN || undefined, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    socket.on('chat:chunk', (data) => {
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.role === 'assistant' && last.id === data.id) {
          return [
            ...prev.slice(0, -1),
            { ...last, content: last.content + data.chunk },
          ];
        }
        return [
          ...prev,
          {
            id: data.id,
            role: 'assistant',
            content: data.chunk,
            timestamp: new Date().toISOString(),
          },
        ];
      });
    });

    socket.on('chat:done', () => {
      setIsStreaming(false);
    });

    socket.on('chat:error', (data) => {
      setIsStreaming(false);
      toast.error(data.error || 'Could not generate a response.');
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
      api
        .post('/chat/send', { message: text.trim(), uid: user.uid })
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
      toast.success('Chat history cleared.');
    } catch {
      toast.error('Failed to clear chat history.');
    }
  };

  const formatTime = (ts) => {
    if (!ts) return '';
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="h-[calc(100vh-4rem)] md:h-screen flex flex-col bg-theme-bg"
    >
      {/* Top Bar (48px) */}
      <header className="h-[48px] px-5 sm:px-8 border-b border-theme-border flex items-center justify-between shrink-0 bg-theme-bg">
        <div className="flex items-center space-x-2">
          <MessageSquare className="w-4 h-4 text-[#2563EB]" />
          <h1 className="font-heading font-semibold text-[15px] text-theme-text">
            MindChat
          </h1>
        </div>

        <div className="flex items-center space-x-3">
          <span className="px-3 py-1 rounded-full text-[11px] font-medium bg-theme-s2 border border-theme-border text-theme-textSecondary">
            Personalized &nbsp;·&nbsp; Saves history
          </span>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleClearHistory}
              className="p-1.5 rounded-[6px] text-theme-textSecondary hover:text-[#E11D48] transition-colors"
              title="Clear chat history"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6">
        <div className="max-w-[760px] mx-auto h-full">
          {loadingHistory ? (
            <div className="space-y-4">
              <div className="h-12 w-2/3 rounded-[10px] skeleton ml-auto" />
              <div className="h-24 w-3/4 rounded-[10px] skeleton" />
              <div className="h-12 w-1/2 rounded-[10px] skeleton ml-auto" />
            </div>
          ) : messages.length === 0 ? (
            /* Empty State */
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <MessageSquare className="w-10 h-10 text-[#2563EB] opacity-40 mb-4" />
              <h3 className="font-heading font-semibold text-[20px] text-theme-text">
                Start a conversation
              </h3>
              <p className="mt-2 text-[14px] text-theme-textSecondary max-w-md leading-[1.7]">
                MindChat knows your profession and goals before you say a word.
              </p>

              <div className="mt-6 space-y-2.5 max-w-2xl">
                {suggestionRows.map((row, rIdx) => (
                  <div key={rIdx} className="flex flex-wrap justify-center gap-2">
                    {row.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => handleSendMessage(chip)}
                        className="bg-theme-s2 border border-theme-border hover:border-[#2563EB] text-[13px] font-medium text-theme-text px-[14px] py-[6px] rounded-full transition-colors"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4 pb-4">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    {isUser ? (
                      <div className="max-w-[72%]">
                        <div className="bg-[#2563EB] text-white px-[14px] py-[10px] rounded-[10px_10px_2px_10px] text-[15px] leading-[1.7]">
                          {msg.content}
                        </div>
                        <p className="text-[11px] text-theme-textMuted text-right mt-1">
                          {formatTime(msg.timestamp)}
                        </p>
                      </div>
                    ) : (
                      <div className="max-w-[72%]">
                        <div className="bg-theme-s2 text-theme-text px-[14px] py-[10px] rounded-[10px_10px_10px_2px] text-[15px] markdown-body">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {msg.content}
                          </ReactMarkdown>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Typing Indicator */}
              {isStreaming && messages[messages.length - 1]?.role === 'user' && (
                <div className="flex items-start">
                  <div className="bg-theme-s2 px-[14px] py-[12px] rounded-[10px_10px_10px_2px] flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#2563EB] typing-dot-1" />
                    <span className="w-2 h-2 rounded-full bg-[#2563EB] typing-dot-2" />
                    <span className="w-2 h-2 rounded-full bg-[#2563EB] typing-dot-3" />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Bottom Input Bar */}
      <div className="border-t border-theme-border bg-theme-bg p-4 shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="max-w-[760px] mx-auto flex items-center space-x-2.5"
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask anything..."
            disabled={isStreaming}
            className="input-field flex-1 px-[14px] py-[12px] text-[15px]"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isStreaming}
            className="w-9 h-9 rounded-[6px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white flex items-center justify-center shrink-0 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="Send message"
          >
            <SendHorizontal className="w-4 h-4" />
          </button>
        </form>
      </div>
    </motion.div>
  );
};
