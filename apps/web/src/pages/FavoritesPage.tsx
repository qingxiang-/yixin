import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, BookmarkX } from 'lucide-react';
import { favoriteApi } from '../services/api';

export default function FavoritesPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = () => {
    favoriteApi.list().then((res: any) => {
      setItems(res.data?.items || []);
      setLoading(false);
    });
  };

  return (
    <div className="min-h-[100dvh] bg-[var(--color-bg)]">
      <div className="bg-white px-4 py-3 flex items-center gap-3 border-b border-[var(--color-border)]">
        <button onClick={() => navigate('/profile')} className="p-1">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-base font-bold flex-1 text-center">我的收藏</h1>
        <div className="w-6" />
      </div>

      <div className="p-4 space-y-3">
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin w-6 h-6 border-2 border-[var(--color-primary)] border-t-transparent rounded-full" />
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-12">
            <BookmarkX size={40} className="mx-auto text-[var(--color-text-muted)] mb-3" />
            <p className="text-sm text-[var(--color-text-muted)]">暂无收藏</p>
            <p className="text-xs text-[var(--color-text-light)] mt-1">在场景详情页点击爱心图标收藏</p>
          </div>
        ) : (
          items.map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(`/scenarios/${item.ref_id}`)}
              className="w-full bg-white rounded-xl p-4 text-left border border-[var(--color-border)] flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-lg bg-[#FCE4EC] flex items-center justify-center flex-shrink-0">
                <Heart size={18} className="text-[#E57373]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{item.scenario_title || '场景'}</p>
                <p className="text-xs text-[var(--color-text-muted)]">
                  {item.scenario_subtitle || ''}
                </p>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full flex-shrink-0 ${
                item.scenario_scene_type === 'intimate'
                  ? 'bg-[#FCE4EC] text-[#E57373]'
                  : 'bg-[#E3F2FD] text-[#5B9BD5]'
              }`}>
                {item.scenario_scene_type === 'intimate' ? '亲密关系' : '青年职场'}
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
