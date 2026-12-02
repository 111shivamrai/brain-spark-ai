import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Brain,
  Zap,
  SendHorizontal,
  Trash2,
  Copy,
  Check,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import api, { BACKEND_ORIGIN } from '../utils/api.js';
import toast from 'react-hot-toast';

const SUGGESTION_CHIPS = [
  'What skills should I focus on this month?',
  'Give me a weekly productivity plan',
  'How can I communicate technical ideas better?',
  'What habits should I build over 30 days?',
  'Help me prepare for a job interview',
  'Recommend 3 books based on my goals',
];

export const MindChat = () => {
  const { user, token } = useAuthStore();
  const [messages, setMessages] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [inputValue, setInputValue] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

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

  const handleCopy = (content, id) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatTime = (ts) => {
    if (!ts) return '';
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const firstName = user?.name ? user.name.split(' ')[0] : 'there';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="h-[calc(100vh-4rem)] md:h-screen flex flex-col bg-theme-bg"
    >
      {/* Header Bar */}
      <header className="h-16 px-5 sm:px-8 border-b border-theme-border flex items-center justify-between shrink-0 bg-theme-bg">
        <div className="flex items-center space-x-2.5">
          <Brain className="w-5 h-5 text-theme-primary" />
          <h1 className="font-heading font-semibold text-[18px] text-theme-text">
            MindChat
          </h1>
        </div>

        <div className="flex items-center space-x-3">
          <span className="px-3 py-1 rounded-full text-[12px] font-medium bg-theme-codeBg text-theme-primary">
            Personalized to {firstName}
          </span>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleClearHistory}
              className="p-2 rounded-lg text-theme-textSecondary hover:text-[#FF6B9D] transition-colors"
              title="Clear chat history"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Chat Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6">
        <div className="max-w-3xl mx-auto">
          {loadingHistory ? (
            <div className="space-y-4">
              <div className="h-14 w-2/3 rounded-2xl skeleton ml-auto" />
              <div className="h-24 w-3/4 rounded-2xl skeleton" />
              <div className="h-12 w-1/2 rounded-2xl skeleton ml-auto" />
            </div>
          ) : messages.length === 0 ? (
            /* Empty State with 3x2 Suggestion Chips */
            <div className="py-12 sm:py-20 text-center space-y-8">
              <h2 className="font-heading font-semibold text-[20px] text-theme-text max-w-md mx-auto leading-snug">
                Hi {firstName}. I know your goals and your past conversations. What&apos;s on your mind?
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-left">
                {SUGGESTION_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => handleSendMessage(chip)}
                    className="px-4 py-3 rounded-[20px] bg-theme-bg2 border border-theme-border text-[13px] font-medium text-theme-text hover:border-theme-primary transition-colors text-left leading-snug"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    {isUser ? (
                      <div className="max-w-[70%]">
                        <div className="bg-theme-primary text-white px-[18px] py-[14px] rounded-[16px] rounded-br-[4px] text-[15px] leading-relaxed">
                          {msg.content}
                        </div>
                        <p className="text-[11px] text-theme-textSecondary text-right mt-1.5">
                          {formatTime(msg.timestamp)}
                        </p>
                      </div>
                    ) : (
                      <div className="flex items-start space-x-2.5 max-w-[85%] group">
                        <div className="w-6 h-6 rounded-full bg-theme-codeBg flex items-center justify-center shrink-0 mt-1">
                          <Zap className="w-3 h-3 text-theme-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="bg-theme-bg2 border border-theme-border px-[18px] py-[14px] rounded-[16px] rounded-bl-[4px] text-theme-text markdown-body">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                              {msg.content}
                            </ReactMarkdown>
                          </div>
                          <div className="flex items-center space-x-3 mt-1.5">
                            <span className="text-[11px] text-theme-textSecondary">
                              {formatTime(msg.timestamp)}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopy(msg.content, msg.id)}
                              className="opacity-0 group-hover:opacity-100 text-[11px] text-theme-textSecondary hover:text-theme-primary inline-flex items-center space-x-1 transition-opacity"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="w-3 h-3" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Typing Indicator (3 dots with staggered scale animation) */}
              {isStreaming && messages[messages.length - 1]?.role === 'user' && (
                <div className="flex items-start space-x-2.5">
                  <div className="w-6 h-6 rounded-full bg-theme-codeBg flex items-center justify-center shrink-0 mt-1">
                    <Zap className="w-3 h-3 text-theme-primary" />
                  </div>
                  <div className="bg-theme-bg2 border border-theme-border px-4 py-3.5 rounded-[16px] rounded-bl-[4px] flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-theme-primary typing-dot-1" />
                    <span className="w-2 h-2 rounded-full bg-theme-primary typing-dot-2" />
                    <span className="w-2 h-2 rounded-full bg-theme-primary typing-dot-3" />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Bottom Input Bar */}
      <div className="border-t border-theme-border bg-theme-bg px-4 sm:px-8 py-4 shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="max-w-3xl mx-auto flex items-center space-x-3"
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask anything..."
            disabled={isStreaming}
            className="input-field flex-1 px-4 py-2.5 rounded-[12px] text-[15px]"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isStreaming}
            className="btn-primary w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="Send message"
          >
            <SendHorizontal className="w-4 h-4" />
          </button>
        </form>
      </div>
    </motion.div>
  );
};
