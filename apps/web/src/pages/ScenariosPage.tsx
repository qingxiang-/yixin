import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Search, ChevronRight, Heart, Bookmark } from 'lucide-react';
import { scenarioApi } from '../services/api';
import type { Scenario } from '../types';

const categoryTabs = [
  { key: 'all', label: '全部', emoji: '📋' },
  { key: 'intimate', label: '冷战和好', emoji: '💑' },
  { key: 'workplace', label: '青年职场', emoji: '💼' },
];

export default function ScenariosPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState(searchParams.get('scene_type') || 'all');
  const [featured, setFeatured] = useState<Scenario | null>(null);

  useEffect(() => {
    const params: any = {};
    if (activeTab !== 'all') params.scene_type = activeTab;
    scenarioApi.list(params).then((res: any) => {
      const items = res.data?.items || [];
      setScenarios(items);
      if (items.length > 0 && !featured) {
        setFeatured(items.find((s: Scenario) => s.scene_type === 'intimate') || items[0]);
      }
    });
  }, [activeTab]);

  const filtered = searchQuery
    ? scenarios.filter(s => s.title.includes(searchQuery) || (s.subtitle && s.subtitle.includes(searchQuery)))
    : scenarios;

  return (
    <div className="min-h-[100dvh] bg-[var(--color-bg)]">
      {/* Header */}
      <div className="bg-white px-4 py-3 flex items-center gap-3 border-b border-[var(--color-border)]">
        <button onClick={() => navigate('/')} className="p-1">
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1 text-center">
          <h1 className="text-base font-bold">关系修复与情景应答</h1>
          <p className="text-[10px] text-[var(--color-text-muted)]">修复关系裂痕，让开口变得更好</p>
        </div>
        <button onClick={() => navigate('/favorites')} className="text-xs text-[var(--color-primary)] flex items-center gap-1">
          <Bookmark size={14} />
          收藏记录
        </button>
      </div>

      <div className="p-4 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="请输入话题或关键词"
            className="w-full pl-9 pr-4 py-2.5 bg-white rounded-xl text-sm border border-[var(--color-border)] outline-none focus:border-[var(--color-primary)]"
          />
        </div>

        {/* Category tabs */}
        <div className="flex gap-2">
          {categoryTabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                activeTab === tab.key
                  ? 'bg-[var(--color-primary)] text-white shadow-sm'
                  : 'bg-white text-[var(--color-text-muted)] border border-[var(--color-border)]'
              }`}
            >
              <span>{tab.emoji}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Featured banner */}
        {!searchQuery && featured && (
          <button
            onClick={() => navigate(`/scenarios/${featured.id}`)}
            className="w-full relative rounded-2xl overflow-hidden text-left"
          >
            <div className={`p-5 ${featured.scene_type === 'intimate' ? 'bg-[#FCE4EC]/40' : 'bg-[#E3F2FD]/40'} border border-[var(--color-border)]`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h2 className="text-lg font-bold text-[var(--color-text)]">{featured.title}</h2>
                  <p className="text-xs text-[var(--color-text-muted)] mt-1">{featured.subtitle}</p>
                </div>
                <Heart size={20} className="text-[#E57373]" />
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                  featured.scene_type === 'intimate' ? 'bg-[#FCE4EC] text-[#E57373]' : 'bg-[#E3F2FD] text-[#5B9BD5]'
                }`}>
                  {featured.scene_type === 'intimate' ? '亲密关系' : '青年职场'}
                </span>
                <span className="text-[10px] text-[var(--color-text-muted)]">{featured.difficulty}星难度</span>
              </div>
            </div>
          </button>
        )}

        {/* Hot solutions */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[var(--color-primary)]">热门解决方案</h3>
            <button className="text-xs text-[var(--color-text-muted)] flex items-center gap-0.5">
              更多 <ChevronRight size={14} />
            </button>
          </div>
          <div className="space-y-2">
            {filtered.slice(0, 6).map((s, i) => (
              <button
                key={s.id}
                onClick={() => navigate(`/scenarios/${s.id}`)}
                className="w-full bg-white rounded-xl p-3 text-left border border-[var(--color-border)] flex items-center gap-3"
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  s.scene_type === 'intimate' ? 'bg-[#FCE4EC]/50' : 'bg-[#E3F2FD]/50'
                }`}>
                  <span className="text-lg">{s.scene_type === 'intimate' ? ['💑', '🎁', '💌', '💔'][i % 4] : ['📋', '📊', '📎'][i % 3]}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{s.title}?</p>
                  <p className="text-[10px] text-[var(--color-text-muted)]">{s.subtitle}</p>
                </div>
                <div className="flex items-center gap-1 text-[var(--color-primary)] text-xs flex-shrink-0">
                  一键查看 <ChevronRight size={14} />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Scene analysis */}
        {!searchQuery && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-[var(--color-primary)]">场景复盘与冷战分析</h3>
              <button className="text-xs text-[var(--color-text-muted)] flex items-center gap-0.5">
                更多 <ChevronRight size={14} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-white rounded-xl p-3 border border-[var(--color-border)]">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg">😊</span>
                  <span className="text-xs font-medium">找到和好机会</span>
                </div>
                <p className="text-[10px] text-[var(--color-text-muted)]">释放沟通信号，识别误解点</p>
                <div className="flex gap-2 mt-2">
                  <button onClick={() => navigate('/reports')} className="text-[10px] text-[var(--color-primary)] bg-[var(--color-bg)] px-2 py-1 rounded-full">查看报告</button>
                  <button className="text-[10px] text-[var(--color-text-muted)] bg-[var(--color-bg)] px-2 py-1 rounded-full">查看提醒</button>
                </div>
              </div>
              <div className="bg-white rounded-xl p-3 border border-[var(--color-border)]">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg">⚠️</span>
                  <span className="text-xs font-medium">避免重复冷战</span>
                </div>
                <p className="text-[10px] text-[var(--color-text-muted)]">5个冷战预警提示</p>
                <div className="flex gap-2 mt-2">
                  <button onClick={() => navigate('/reports')} className="text-[10px] text-[var(--color-primary)] bg-[var(--color-bg)] px-2 py-1 rounded-full">查看报告</button>
                  <button className="text-[10px] text-[var(--color-text-muted)] bg-[var(--color-bg)] px-2 py-1 rounded-full">查看提醒</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
