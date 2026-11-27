import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MessageSquare,
  FileText,
  PenTool,
  GraduationCap,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Clock,
  Layers,
  CheckCircle,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import api from '../utils/api.js';

export const Dashboard = () => {
  const { user } = useAuthStore();
  const [stats, setStats] = useState({
    chats: 0,
    papers: 0,
    content: 0,
    study: 0,
  });
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!user?.uid) return;
      try {
        const [chatRes, paperRes, contentRes, studyRes] = await Promise.allSettled([
          api.get(`/chat/history/${user.uid}`),
          api.get(`/paper/history/${user.uid}`),
          api.get(`/content/saved/${user.uid}`),
          api.get(`/study/sessions/${user.uid}`),
        ]);

        const chatCount = chatRes.status === 'fulfilled' ? chatRes.value.data.history?.length || 0 : 0;
        const paperCount = paperRes.status === 'fulfilled' ? paperRes.value.data.papers?.length || 0 : 0;
        const contentCount = contentRes.status === 'fulfilled' ? contentRes.value.data.items?.length || 0 : 0;
        const studyCount = studyRes.status === 'fulfilled' ? studyRes.value.data.sessions?.length || 0 : 0;

        setStats({
          chats: chatCount,
          papers: paperCount,
          content: contentCount,
          study: studyCount,
        });

        // Assemble unified activities
        const actList = [];
        if (chatRes.status === 'fulfilled' && chatRes.value.data.history) {
          const userMsgs = chatRes.value.data.history.filter((m) => m.role === 'user').slice(-2);
          userMsgs.forEach((m) =>
            actList.push({
              title: `MindChat: "${m.content.substring(0, 40)}..."`,
              time: m.timestamp,
              icon: MessageSquare,
              color: 'text-blue-400',
              link: '/dashboard/mindchat',
            })
          );
        }
        if (paperRes.status === 'fulfilled' && paperRes.value.data.papers) {
          paperRes.value.data.papers.slice(-2).forEach((p) =>
            actList.push({
              title: `PaperBrain: Analyzed ${p.title || p.fileName}`,
              time: p.createdAt,
              icon: FileText,
              color: 'text-purple-400',
              link: '/dashboard/paperbrain',
            })
          );
        }
        if (contentRes.status === 'fulfilled' && contentRes.value.data.items) {
          contentRes.value.data.items.slice(-2).forEach((c) =>
            actList.push({
              title: `ContentForge: Generated ${c.type.toUpperCase()} for "${c.topic}"`,
              time: c.createdAt,
              icon: PenTool,
              color: 'text-amber-400',
              link: '/dashboard/contentforge',
            })
          );
        }
        if (studyRes.status === 'fulfilled' && studyRes.value.data.sessions) {
          studyRes.value.data.sessions.slice(-2).forEach((s) =>
            actList.push({
              title: `Study Room: Mastery Session for "${s.topic}"`,
              time: s.createdAt,
              icon: GraduationCap,
              color: 'text-emerald-400',
              link: '/dashboard/studyroom',
            })
          );
        }

        actList.sort((a, b) => new Date(b.time) - new Date(a.time));
        setActivities(actList.slice(0, 5));
      } catch (e) {
        console.error('Failed to load dashboard data:', e);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  const featureCards = [
    {
      id: 'mindchat',
      to: '/dashboard/mindchat',
      title: 'MindChat',
      description: 'Personalized AI advisor that remembers your career, goals, and conversations.',
      icon: MessageSquare,
      color: 'from-blue-500 to-indigo-600',
      iconColor: 'text-blue-400',
      accentGlow: 'rgba(59, 130, 246, 0.2)',
      stat: stats.chats,
      statLabel: 'Messages Exchanged',
    },
    {
      id: 'paperbrain',
      to: '/dashboard/paperbrain',
      title: 'PaperBrain',
      description: 'Extract 8-part structured summaries from research papers with grounded RAG Q&A.',
      icon: FileText,
      color: 'from-purple-500 to-pink-600',
      iconColor: 'text-purple-400',
      accentGlow: 'rgba(168, 85, 247, 0.2)',
      stat: stats.papers,
      statLabel: 'Papers Synthesized',
    },
    {
      id: 'contentforge',
      to: '/dashboard/contentforge',
      title: 'ContentForge',
      description: 'Expert-grade code, viral video scripts, SEO articles, and conversion copy.',
      icon: PenTool,
      color: 'from-amber-500 to-orange-600',
      iconColor: 'text-amber-400',
      accentGlow: 'rgba(245, 158, 11, 0.2)',
      stat: stats.content,
      statLabel: 'Artifacts Saved',
    },
    {
      id: 'studyroom',
      to: '/dashboard/studyroom',
      title: 'AI Study Room',
      description: 'Instant 10-question quiz, 15 animated flashcards, and an interactive mind map.',
      icon: GraduationCap,
      color: 'from-emerald-500 to-teal-600',
      iconColor: 'text-emerald-400',
      accentGlow: 'rgba(16, 185, 129, 0.2)',
      stat: stats.study,
      statLabel: 'Study Packages',
    },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Quick Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-5 rounded-2xl border border-theme-border flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-theme-textSecondary uppercase tracking-wider">Total Chats</p>
            <p className="text-2xl sm:text-3xl font-heading font-black text-theme-text mt-1">{stats.chats}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
            <MessageSquare className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-theme-border flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-theme-textSecondary uppercase tracking-wider">Papers Analyzed</p>
            <p className="text-2xl sm:text-3xl font-heading font-black text-theme-text mt-1">{stats.papers}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-theme-border flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-theme-textSecondary uppercase tracking-wider">Content Pieces</p>
            <p className="text-2xl sm:text-3xl font-heading font-black text-theme-text mt-1">{stats.content}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
            <PenTool className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-theme-border flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-theme-textSecondary uppercase tracking-wider">Study Sessions</p>
            <p className="text-2xl sm:text-3xl font-heading font-black text-theme-text mt-1">{stats.study}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <GraduationCap className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 4 Feature Launch Cards (2x2 Grid) */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-bold text-xl text-theme-text">AI Core Engines</h3>
          <span className="text-xs font-medium text-theme-textSecondary">Gemini 1.5 Pro Powered</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {featureCards.map((card) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.id}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
                className="glass-card rounded-2xl p-6 sm:p-7 border border-theme-border flex flex-col justify-between relative overflow-hidden group shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <motion.div
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${card.color} text-white flex items-center justify-center shadow-md`}
                    >
                      <Icon className="w-6 h-6" />
                    </motion.div>
                    <span className="text-xs text-theme-textSecondary">
                      {card.statLabel}: <strong className="text-theme-text">{card.stat}</strong>
                    </span>
                  </div>

                  <h4 className="text-xl font-heading font-bold text-theme-text group-hover:text-theme-primary transition-colors">
                    {card.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-theme-textSecondary mt-2 leading-relaxed">
                    {card.description}
                  </p>
                </div>

                <div className="mt-8 pt-4 border-t border-theme-border">
                  <Link
                    to={card.to}
                    className="w-full gradient-btn py-2.5 rounded-xl text-xs font-heading font-bold flex items-center justify-center space-x-2 shadow-sm"
                  >
                    <span>Launch {card.title}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Recent Activity Timeline */}
      <div className="glass-card rounded-2xl p-6 border border-theme-border shadow-md">
        <div className="flex items-center space-x-2 mb-4">
          <Clock className="w-4 h-4 text-theme-primary" />
          <h3 className="font-heading font-bold text-base text-theme-text">Recent Activity Timeline</h3>
        </div>

        {activities.length === 0 ? (
          <div className="py-8 text-center text-xs text-theme-textSecondary">
            No activities yet. Launch MindChat or PaperBrain to start building your knowledge footprint!
          </div>
        ) : (
          <div className="space-y-3">
            {activities.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Link
                  key={idx}
                  to={item.link}
                  className="flex items-center justify-between p-3 rounded-xl bg-theme-surface hover:bg-theme-glass border border-theme-border transition-colors group"
                >
                  <div className="flex items-center space-x-3 overflow-hidden">
                    <div className="w-8 h-8 rounded-lg bg-theme-card flex items-center justify-center shrink-0">
                      <Icon className={`w-4 h-4 ${item.color}`} />
                    </div>
                    <div className="truncate">
                      <p className="text-xs font-semibold text-theme-text group-hover:text-theme-primary transition-colors truncate">
                        {item.title}
                      </p>
                      <p className="text-[10px] text-theme-textSecondary">
                        {new Date(item.time).toLocaleDateString()} at{' '}
                        {new Date(item.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-theme-textSecondary group-hover:text-theme-primary group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
