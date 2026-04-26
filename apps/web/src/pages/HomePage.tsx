import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Heart, Briefcase, FileText, HeartCrack, Sparkles, User, Clock } from 'lucide-react';
import { scenarioApi, reportApi } from '../services/api';
import { useAuthStore } from '../stores/authStore';
import type { Scenario } from '../types';

const coreFeatures = [
  { icon: FileText, label: '发前优化', path: '/translate/optimize', color: 'bg-[#E8F4F1] text-[#4A9B8E]', emoji: '📝' },
  { icon: Sparkles, label: '收后解码', path: '/translate/decode', color: 'bg-[#FDF2E9] text-[#F5A962]', emoji: '✨' },
  { icon: Briefcase, label: '职场表达', path: '/scenarios?scene_type=workplace', color: 'bg-[#E3F2FD] text-[#5B9BD5]', emoji: '💼' },
  { icon: HeartCrack, label: '关系修复', path: '/scenarios?scene_type=intimate', color: 'bg-[#FCE4EC] text-[#E57373]', emoji: '💔' },
];

type TagKey = 'intimate' | 'workplace' | 'hot';

const sceneTags: { key: TagKey; label: string }[] = [
  { key: 'intimate', label: '亲密关系沟通' },
  { key: 'workplace', label: '青年职场沟通' },
  { key: 'hot', label: '近期热门情境' },
];

const cardBgColors: Record<string, string> = {
  intimate: 'bg-[#FCE4EC]/30 border-[#FCE4EC]',
  workplace: 'bg-[#E3F2FD]/30 border-[#E3F2FD]',
};

export default function HomePage() {
  const navigate = useNavigate();
  const { user, isLoggedIn } = useAuthStore();
  const [activeTag, setActiveTag] = useState<TagKey>('intimate');
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [hotScenarios, setHotScenarios] = useState<Scenario[]>([]);
  const [recentReports, setRecentReports] = useState<any[]>([]);

  useEffect(() => {
    scenarioApi.hot().then((res: any) => setHotScenarios(res.data || []));
    if (isLoggedIn) {
      reportApi.list({ limit: 3 }).then((res: any) => setRecentReports(res.data?.items || []));
    }
  }, [isLoggedIn]);

  useEffect(() => {
    if (activeTag === 'hot') {
      scenarioApi.hot().then((res: any) => setScenarios(res.data || []));
    } else {
      scenarioApi.list({ scene_type: activeTag, limit: 4 }).then((res: any) => setScenarios(res.data?.items || []));
    }
  }, [activeTag]);

  return (
    <div className="p-4 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-[var(--color-primary)] flex items-center justify-center">
            <Heart size={18} className="text-white" />
          </div>
          <span className="font-bold text-lg text-[var(--color-primary)]">译心</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/notifications')} className="relative w-9 h-9 rounded-full bg-white flex items-center justify-center border border-[var(--color-border)]">
            <Bell size={18} className="text-[var(--color-text-light)]" />
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 rounded-full text-white text-[9px] flex items-center justify-center">1</span>
          </button>
          <button onClick={() => navigate('/profile')} className="w-9 h-9 rounded-full bg-[var(--color-primary)] flex items-center justify-center text-white text-xs font-medium overflow-hidden">
            {user?.nickname ? user.nickname[0] : <User size={16} />}
          </button>
        </div>
      </div>

      {/* Slogan */}
      <p className="text-sm text-[var(--color-text-muted)] text-center">让沟通更清晰，让关系更靠近</p>

      {/* Core Features */}
      <div className="bg-white rounded-2xl p-4 border border-[var(--color-border)]">
        <h2 className="font-bold text-sm mb-3 text-[var(--color-primary)]">核心功能</h2>
        <div className="grid grid-cols-4 gap-3">
          {coreFeatures.map((f) => (
            <button
              key={f.label}
              onClick={() => navigate(f.path)}
              className="flex flex-col items-center gap-1.5"
            >
              <div className={`w-12 h-12 rounded-xl ${f.color} flex items-center justify-center text-xl`}>
                {f.emoji}
              </div>
              <span className="text-xs text-[var(--color-text)]">{f.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Scene Tags */}
      <div className="flex gap-2">
        {sceneTags.map((tag) => (
          <button
            key={tag.key}
            onClick={() => setActiveTag(tag.key)}
            className={`px-4 py-2 rounded-full text-xs font-medium transition-colors ${
              activeTag === tag.key
                ? 'bg-[var(--color-primary)] text-white shadow-sm'
                : 'bg-white text-[var(--color-text-light)] border border-[var(--color-border)]'
            }`}
          >
            {tag.label}
          </button>
        ))}
      </div>

      {/* Scenario Cards */}
      <div className="grid grid-cols-2 gap-3">
        {scenarios.slice(0, 4).map((s) => (
          <button
            key={s.id}
            onClick={() => navigate(`/scenarios/${s.id}`)}
            className={`rounded-xl p-4 text-left border transition-all hover:shadow-sm ${
              cardBgColors[s.scene_type] || 'bg-white border-[var(--color-border)]'
            }`}
          >
            <h3 className="font-bold text-sm mb-1 text-[var(--color-text)]">{s.title}</h3>
            <p className="text-[10px] text-[var(--color-text-muted)]">{s.subtitle}</p>
            <div className="mt-2 flex items-center gap-1">
              <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${
                s.scene_type === 'intimate' ? 'bg-[#FCE4EC] text-[#E57373]' : 'bg-[#E3F2FD] text-[#5B9BD5]'
              }`}>
                {s.scene_type === 'intimate' ? '亲密关系' : '职场'}
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Hot Recommendations */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-sm text-[var(--color-primary)]">为你推荐</h2>
          <div className="flex gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-primary)]"></span>
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-border)]"></span>
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-border)]"></span>
          </div>
        </div>
        <div className="space-y-3">
          {hotScenarios.slice(0, 2).map((s) => (
            <button
              key={s.id}
              onClick={() => navigate(`/scenarios/${s.id}`)}
              className="w-full bg-white rounded-xl p-3 text-left border border-[var(--color-border)] flex items-center gap-3"
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                s.scene_type === 'intimate' ? 'bg-[#FCE4EC]/50' : 'bg-[#E3F2FD]/50'
              }`}>
                <span className="text-lg">{s.scene_type === 'intimate' ? '💑' : '💼'}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  <span className={s.scene_type === 'intimate' ? 'text-[#E57373]' : 'text-[#5B9BD5]'}>
                    {s.scene_type === 'intimate' ? '亲密关系修复' : '职场表达'}
                  </span>
                  ：{s.title}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[10px] text-[var(--color-text-muted)]">{s.scene_type === 'intimate' ? '亲密关系修复' : '职场关系沟通'}</span>
                  <span className="text-[10px] text-[var(--color-text-muted)]">|</span>
                  <span className="text-[10px] text-[var(--color-text-muted)]">沟通分析</span>
                  <span className="text-[10px] text-[var(--color-text-muted)]">|</span>
                  <span className="text-[10px] text-[#F5A962]">{(4 + Math.random()).toFixed(1)}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Usage */}
      {recentReports.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-sm text-[var(--color-primary)]">最近使用</h2>
            <div className="flex gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-primary)]"></span>
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-border)]"></span>
            </div>
          </div>
          <div className="space-y-2">
            {recentReports.slice(0, 2).map((r) => (
              <button
                key={r.id}
                onClick={() => navigate('/reports')}
                className="w-full bg-white rounded-xl p-3 text-left border border-[var(--color-border)] flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-lg bg-[var(--color-primary-light)]/20 flex items-center justify-center flex-shrink-0">
                  <Clock size={16} className="text-[var(--color-primary)]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{r.title || '沟通记录'}</p>
                  <p className="text-[10px] text-[var(--color-text-muted)]">{new Date(r.created_at).toLocaleString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
