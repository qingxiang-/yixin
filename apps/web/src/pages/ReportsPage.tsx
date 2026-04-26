import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, RefreshCw, BookOpen, ChevronRight, Sparkles, TrendingUp } from 'lucide-react';
import { reportApi } from '../services/api';
import { useAuthStore } from '../stores/authStore';

type TabKey = 'report' | 'weekly' | 'corpus';

export default function ReportsPage() {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuthStore();
  const [activeTab, setActiveTab] = useState<TabKey>('report');
  const [items, setItems] = useState<any[]>([]);
  const [weeklyItems, setWeeklyItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoggedIn) {
      setLoading(false);
      return;
    }
    Promise.all([
      reportApi.list(),
      reportApi.weeklyList(),
    ]).then(([reportRes, weeklyRes]: any) => {
      setItems(reportRes.data?.items || []);
      setWeeklyItems(weeklyRes.data?.items || []);
      setLoading(false);
    });
  }, [isLoggedIn]);

  const typeLabel: Record<string, string> = {
    translation: '发前优化',
    decoding: '收后解码',
    weekly: '每周报告',
  };

  const tabs = [
    { key: 'report' as TabKey, label: '沟通报告', count: items.length, icon: FileText },
    { key: 'weekly' as TabKey, label: '成长周报', count: weeklyItems.length, icon: TrendingUp },
    { key: 'corpus' as TabKey, label: 'AI语料库', count: 8, icon: BookOpen },
  ];

  if (!isLoggedIn) {
    return (
      <div className="min-h-[100dvh] bg-[var(--color-bg)] flex items-center justify-center p-4">
        <div className="bg-white rounded-xl p-6 w-full max-w-sm text-center">
          <FileText size={40} className="mx-auto text-[var(--color-text-muted)] mb-3" />
          <h2 className="text-lg font-bold mb-2">请先登录</h2>
          <p className="text-sm text-[var(--color-text-muted)] mb-6">登录后查看沟通报告</p>
          <button
            onClick={() => navigate('/login')}
            className="w-full bg-[var(--color-primary)] text-white py-3 rounded-full font-medium"
          >
            去登录
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[var(--color-bg)]">
      {/* Header */}
      <div className="bg-white px-4 py-3 flex items-center gap-3 border-b border-[var(--color-border)]">
        <button onClick={() => navigate(-1)} className="p-1">
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1 text-center">
          <h1 className="text-base font-bold">沟通复盘与成长报告</h1>
          <p className="text-[10px] text-[var(--color-text-muted)]">记录沟通得失，探索成长边界</p>
        </div>
        <button className="text-xs text-[var(--color-primary)] flex items-center gap-1">
          <FileText size={14} />
          报告记录
        </button>
      </div>

      <div className="p-4 space-y-4">
        {/* Search */}
        <div className="relative">
          <input
            type="text"
            placeholder="请输入话题或关键词"
            className="w-full pl-4 pr-4 py-2.5 bg-white rounded-xl text-sm border border-[var(--color-border)] outline-none focus:border-[var(--color-primary)]"
          />
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                activeTab === tab.key
                  ? 'bg-[var(--color-primary)] text-white shadow-sm'
                  : 'bg-white text-[var(--color-text-muted)] border border-[var(--color-border)]'
              }`}
            >
              <tab.icon size={14} />
              {tab.label} {tab.count}
            </button>
          ))}
        </div>

        {/* Banner */}
        <div className="bg-[var(--color-primary-light)]/10 rounded-2xl p-5 border border-[var(--color-border)]">
          <h2 className="text-base font-bold text-[var(--color-primary)]">欢迎来到沟通复盘中心</h2>
          <p className="text-xs text-[var(--color-text-muted)] mt-1">记录差距，优化沟通，了解模糊的心意</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin w-6 h-6 border-2 border-[var(--color-primary)] border-t-transparent rounded-full" />
          </div>
        ) : activeTab === 'report' ? (
          <>
            {/* Weekly report card */}
            {weeklyItems.length > 0 && (
              <div className="bg-white rounded-xl p-4 border border-[var(--color-border)]">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold">个人成长周报</h3>
                  <span className="text-[10px] text-[var(--color-text-muted)]">3月14日-3月21日</span>
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles size={14} className="text-[var(--color-primary)]" />
                  <span className="text-sm font-medium">沟通报告</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#E8F4F1] text-[var(--color-primary)]">新增 {items.length}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-[var(--color-text-muted)]">本周成长指数</span>
                    <span className="text-xs text-[#F5A962]">★★★★☆</span>
                  </div>
                </div>
                <div className="flex items-center gap-4 mt-2">
                  <span className="text-[10px] text-[var(--color-text-muted)]">情绪沟通 {items.filter((i) => i.type === 'decoding').length}次</span>
                  <span className="text-[10px] text-[var(--color-text-muted)]">反思打卡 2天</span>
                </div>
              </div>
            )}

            {/* Report list */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold">最新沟通复盘</h3>
                <button className="text-xs text-[var(--color-text-muted)] flex items-center gap-0.5">
                  更多 <ChevronRight size={14} />
                </button>
              </div>
              {items.length === 0 ? (
                <div className="text-center py-8">
                  <FileText size={32} className="mx-auto text-[var(--color-text-muted)] mb-2" />
                  <p className="text-sm text-[var(--color-text-muted)]">暂无沟通报告</p>
                  <p className="text-xs text-[var(--color-text-light)] mt-1">使用发前优化或收后解码后会自动生成</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {items.slice(0, 5).map((item) => (
                    <div key={item.id} className="bg-white rounded-xl p-4 border border-[var(--color-border)]">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium">
                            {typeLabel[item.type] || item.type}
                          </span>
                          <span className="text-sm font-medium">{item.title || '沟通记录'}</span>
                        </div>
                        <button className="text-xs text-[var(--color-primary)] flex items-center gap-0.5">
                          查看报告 <ChevronRight size={14} />
                        </button>
                      </div>
                      <p className="text-[10px] text-[var(--color-text-muted)] mt-1">{new Date(item.created_at).toLocaleString('zh-CN')}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : activeTab === 'weekly' ? (
          <div className="space-y-3">
            {weeklyItems.length === 0 ? (
              <div className="text-center py-8">
                <TrendingUp size={32} className="mx-auto text-[var(--color-text-muted)] mb-2" />
                <p className="text-sm text-[var(--color-text-muted)]">暂无成长周报</p>
              </div>
            ) : (
              weeklyItems.map((w) => (
                <div key={w.id} className="bg-white rounded-xl p-4 border border-[var(--color-border)]">
                  <p className="text-sm font-medium">周报 {w.week_start} ~ {w.week_end}</p>
                  <p className="text-xs text-[var(--color-text-muted)] mt-1">沟通次数: {w.translation_count} | 解码次数: {w.decoding_count}</p>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {['冷战破冰', '礼貌推进', '体谅表达', '理性沟通', '真诚表达', '情绪安抚'].map((name, i) => (
              <button key={name} className="bg-white rounded-xl p-3 border border-[var(--color-border)] text-left">
                <div className="w-8 h-8 rounded-lg bg-[var(--color-bg)] flex items-center justify-center mb-1">
                  <span className="text-sm">{['🧊', '📋', '🤝', '🧠', '❤️', '😌'][i]}</span>
                </div>
                <p className="text-xs font-medium">{name}</p>
                <p className="text-[10px] text-[var(--color-text-muted)]">{['缓和气氛', '体面催办', '沟通建议', '减少冲突', '打开心扉', '平复情绪'][i]}</p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
