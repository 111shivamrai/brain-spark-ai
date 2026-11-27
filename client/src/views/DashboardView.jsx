import React, { useEffect, useState } from 'react';
import {
  MessageSquare,
  FileText,
  PenTool,
  GraduationCap,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Clock,
  User,
  Target,
  Briefcase,
  Layers,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { apiGetChatHistory, apiListPapers, apiGetSavedContent, apiGetStudySessions } from '../services/api.js';

export const DashboardView = ({ setActiveTab, onOpenProfile }) => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    chats: 0,
    papers: 0,
    content: 0,
    study: 0,
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      if (!user?.uid) return;
      try {
        const [chatRes, paperRes, contentRes, studyRes] = await Promise.allSettled([
          apiGetChatHistory(user.uid),
          apiListPapers(user.uid),
          apiGetSavedContent(user.uid),
          apiGetStudySessions(user.uid),
        ]);

        const chatCount = chatRes.status === 'fulfilled' && chatRes.value.success ? chatRes.value.history.length : 0;
        const paperCount = paperRes.status === 'fulfilled' && paperRes.value.success ? paperRes.value.papers.length : 0;
        const contentCount = contentRes.status === 'fulfilled' && contentRes.value.success ? contentRes.value.items.length : 0;
        const studyCount = studyRes.status === 'fulfilled' && studyRes.value.success ? studyRes.value.sessions.length : 0;

        setStats({
          chats: chatCount,
          papers: paperCount,
          content: contentCount,
          study: studyCount,
        });

        // Assemble unified activity feed
        const feed = [];
        if (chatRes.status === 'fulfilled' && chatRes.value.history) {
          const userMsgs = chatRes.value.history.filter((m) => m.role === 'user').slice(-3);
          userMsgs.forEach((m) =>
            feed.push({
              type: 'chat',
              title: m.content.substring(0, 50) + '...',
              date: m.timestamp,
              icon: MessageSquare,
              color: 'text-blue-400',
              tab: 'mindchat',
            })
          );
        }
        if (paperRes.status === 'fulfilled' && paperRes.value.papers) {
          paperRes.value.papers.slice(-3).forEach((p) =>
            feed.push({
              type: 'paper',
              title: p.title || p.fileName,
              date: p.createdAt,
              icon: FileText,
              color: 'text-purple-400',
              tab: 'paperbrain',
            })
          );
        }
        if (contentRes.status === 'fulfilled' && contentRes.value.items) {
          contentRes.value.items.slice(-3).forEach((c) =>
            feed.push({
              type: 'content',
              title: `${c.type.toUpperCase()}: ${c.topic}`,
              date: c.createdAt,
              icon: PenTool,
              color: 'text-amber-400',
              tab: 'contentforge',
            })
          );
        }
        if (studyRes.status === 'fulfilled' && studyRes.value.sessions) {
          studyRes.value.sessions.slice(-3).forEach((s) =>
            feed.push({
              type: 'study',
              title: `Study Session: ${s.topic}`,
              date: s.createdAt,
              icon: GraduationCap,
              color: 'text-emerald-400',
              tab: 'studyroom',
            })
          );
        }

        feed.sort((a, b) => new Date(b.date) - new Date(a.date));
        setRecentActivity(feed.slice(0, 6));
      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [user]);

  const cards = [
    {
      id: 'mindchat',
      title: 'MindChat Advisor',
      desc: 'Chat with your context-aware personal AI assistant.',
      icon: MessageSquare,
      stat: stats.chats,
      statLabel: 'Messages Logged',
      gradient: 'from-blue-600/30 via-indigo-600/20 to-transparent',
      borderColor: 'border-blue-500/30 hover:border-blue-400',
      iconColor: 'text-blue-400',
    },
    {
      id: 'paperbrain',
      title: 'PaperBrain Research',
      desc: 'Deep 8-section research paper analysis and RAG queries.',
      icon: FileText,
      stat: stats.papers,
      statLabel: 'Papers Analyzed',
      gradient: 'from-purple-600/30 via-pink-600/20 to-transparent',
      borderColor: 'border-purple-500/30 hover:border-purple-400',
      iconColor: 'text-purple-400',
    },
    {
      id: 'contentforge',
      title: 'ContentForge Studio',
      desc: 'Generate code, scripts, articles, and high-impact copy.',
      icon: PenTool,
      stat: stats.content,
      statLabel: 'Pieces Saved',
      gradient: 'from-amber-600/30 via-orange-600/20 to-transparent',
      borderColor: 'border-amber-500/30 hover:border-amber-400',
      iconColor: 'text-amber-400',
    },
    {
      id: 'studyroom',
      title: 'AI Study Room',
      desc: 'Interactive 10-quiz, 15-flashcards, and visual mind map.',
      icon: GraduationCap,
      stat: stats.study,
      statLabel: 'Mastery Sessions',
      gradient: 'from-emerald-600/30 via-teal-600/20 to-transparent',
      borderColor: 'border-emerald-500/30 hover:border-emerald-400',
      iconColor: 'text-emerald-400',
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl glass-panel p-6 sm:p-8 border border-brand-500/30 shadow-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-500/15 border border-brand-500/30 text-brand-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-brand-400" />
              <span>Workspace Connected & Synchronized</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Welcome back, {user?.name || 'Shivam'}!
            </h1>
            <p className="text-sm text-gray-300 max-w-2xl leading-relaxed">
              Your personal intelligence platform is ready. Every chat, uploaded paper, content artifact, and study session is permanently retained in your Firestore profile.
            </p>
          </div>

          {/* User Profile Capsule */}
          <div className="p-4 rounded-xl bg-gray-900/80 border border-gray-700/60 flex flex-col space-y-2 text-xs shrink-0 max-w-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-400 flex items-center space-x-1.5">
                <Briefcase className="w-3.5 h-3.5 text-brand-400" />
                <span>Profession:</span>
              </span>
              <span className="font-semibold text-gray-200 truncate max-w-[160px]">
                {user?.profession || 'Principal AI Engineer'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400 flex items-center space-x-1.5">
                <Target className="w-3.5 h-3.5 text-brand-400" />
                <span>Primary Goal:</span>
              </span>
              <span className="font-semibold text-gray-200 truncate max-w-[160px]">
                {user?.goals || 'Scale Production AI'}
              </span>
            </div>
            <button
              onClick={onOpenProfile}
              className="mt-1 text-center py-1.5 text-brand-400 hover:text-brand-300 font-semibold border-t border-gray-800 transition-colors"
            >
              Edit Persona & Goals →
            </button>
          </div>
        </div>
      </div>

      {/* Feature Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              onClick={() => setActiveTab(card.id)}
              className={`relative p-5 rounded-2xl glass-panel-interactive border ${card.borderColor} cursor-pointer group flex flex-col justify-between overflow-hidden`}
            >
              <div className={`absolute top-0 left-0 right-0 h-24 bg-gradient-to-b ${card.gradient} -z-10`} />

              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2.5 rounded-xl bg-gray-900/90 border border-gray-800 shadow-sm">
                    <Icon className={`w-5 h-5 ${card.iconColor}`} />
                  </div>
                  <span className="text-2xl font-black text-white">{card.stat}</span>
                </div>
                <h3 className="text-base font-bold text-white group-hover:text-brand-300 transition-colors">
                  {card.title}
                </h3>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">{card.desc}</p>
              </div>

              <div className="mt-6 pt-3 border-t border-gray-800/80 flex items-center justify-between text-xs text-gray-400">
                <span>{card.statLabel}</span>
                <ArrowRight className="w-4 h-4 text-gray-500 group-hover:text-brand-400 group-hover:translate-x-1 transition-all" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Activity Feed */}
      <div className="p-6 rounded-2xl glass-panel border border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4 text-brand-400" />
            <h2 className="text-base font-bold text-white">Persistent Activity Stream</h2>
          </div>
          <span className="text-xs text-gray-400">Restored from Firestore</span>
        </div>

        {recentActivity.length === 0 ? (
          <div className="py-8 text-center text-gray-400 text-sm">
            <p>No recent activity recorded yet. Start by sending a chat, uploading a paper, or generating study notes!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {recentActivity.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  onClick={() => setActiveTab(item.tab)}
                  className="p-3.5 rounded-xl bg-gray-900/60 hover:bg-gray-800/80 border border-gray-800/80 hover:border-gray-700 cursor-pointer flex items-center justify-between transition-colors group"
                >
                  <div className="flex items-center space-x-3 overflow-hidden">
                    <div className="p-2 rounded-lg bg-gray-800 shrink-0">
                      <Icon className={`w-4 h-4 ${item.color}`} />
                    </div>
                    <div className="truncate">
                      <p className="text-xs font-semibold text-gray-200 truncate group-hover:text-white transition-colors">
                        {item.title}
                      </p>
                      <p className="text-[10px] text-gray-500">
                        {new Date(item.date).toLocaleDateString()} at{' '}
                        {new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-gray-600 group-hover:text-brand-400 group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
