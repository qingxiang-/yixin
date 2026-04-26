import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Settings, FileText, Bookmark, Gift, ChevronRight, RefreshCw, MessageCircle, Heart } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import { userApi } from '../services/api';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, isLoggedIn, logout } = useAuthStore();
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    if (isLoggedIn) {
      userApi.getStats().then((res: any) => setStats(res.data));
    }
  }, [isLoggedIn]);

  if (!isLoggedIn) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center p-4">
        <div className="bg-white rounded-xl p-6 w-full max-w-sm text-center">
          <h2 className="text-lg font-bold mb-2">欢迎来到译心</h2>
          <p className="text-sm text-[var(--color-text-muted)] mb-6">登录后可以使用全部功能</p>
          <button
            onClick={() => navigate('/login')}
            className="w-full bg-[var(--color-primary)] text-white py-3 rounded-full font-medium"
          >
            登录 / 注册
          </button>
        </div>
      </div>
    );
  }

  const statItems = [
    { label: '发前优化', value: stats?.translationCount || 0, icon: RefreshCw, path: '/reports', color: 'text-[#4A9B8E]' },
    { label: '收后解码', value: stats?.decodingCount || 0, icon: MessageCircle, path: '/reports', color: 'text-[#F5A962]' },
    { label: '沟通报告', value: stats?.reportCount || 0, icon: FileText, path: '/reports', color: 'text-[#5B9BD5]' },
    { label: '我的收藏', value: stats?.favoriteCount || 0, icon: Heart, path: '/favorites', color: 'text-[#E57373]' },
  ];

  return (
    <div className="min-h-[100dvh] bg-[var(--color-bg)] p-4 space-y-4">
      {/* User info */}
      <div className="bg-white rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-[var(--color-primary)] flex items-center justify-center text-white text-lg font-bold">
              {user?.nickname?.[0] || '用'}
            </div>
            <div>
              <p className="font-bold">{user?.nickname || '用户'}</p>
              <p className="text-xs text-[var(--color-text-muted)]">{user?.phone?.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')}</p>
            </div>
          </div>
          <button className="p-2">
            <Settings size={20} className="text-[var(--color-text-muted)]" />
          </button>
        </div>
      </div>

      {/* Stats - clickable */}
      {stats && (
        <div className="grid grid-cols-4 gap-3">
          {statItems.map((s) => (
            <button
              key={s.label}
              onClick={() => navigate(s.path)}
              className="bg-white rounded-xl p-3 text-center hover:shadow-sm transition-shadow"
            >
              <p className="text-lg font-bold text-[var(--color-primary)]">{s.value}</p>
              <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{s.label}</p>
            </button>
          ))}
        </div>
      )}

      {/* Menu items */}
      <div className="bg-white rounded-xl overflow-hidden">
        {[
          { icon: FileText, label: '沟通报告', path: '/reports' },
          { icon: Bookmark, label: '我的收藏', path: '/favorites' },
          { icon: Gift, label: '会员中心', path: '/membership' },
        ].map((item) => (
          <button
            key={item.label}
            onClick={() => navigate(item.path)}
            className="w-full flex items-center justify-between px-4 py-3.5 border-b border-[var(--color-border)] last:border-b-0"
          >
            <div className="flex items-center gap-3">
              <item.icon size={18} className="text-[var(--color-primary)]" />
              <span className="text-sm">{item.label}</span>
            </div>
            <ChevronRight size={16} className="text-[var(--color-text-muted)]" />
          </button>
        ))}
      </div>

      {/* Logout */}
      <button
        onClick={() => {
          logout();
          navigate('/');
        }}
        className="w-full bg-white rounded-xl py-3 text-sm text-[var(--color-danger)]"
      >
        退出登录
      </button>
    </div>
  );
}
