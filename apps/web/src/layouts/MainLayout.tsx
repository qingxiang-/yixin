import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Home, RefreshCw, MessageSquare, User } from 'lucide-react';

const navItems = [
  { path: '/', icon: Home, label: '首页' },
  { path: '/translate', icon: RefreshCw, label: '转译' },
  { path: '/scenarios', icon: MessageSquare, label: '情境' },
  { path: '/profile', icon: User, label: '我的' },
];

export default function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="min-h-[100dvh] flex flex-col max-w-md mx-auto bg-[var(--color-bg)]">
      <main className="flex-1 overflow-y-auto pb-16">
        <Outlet />
      </main>
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-[var(--color-border)] z-50">
        <div className="max-w-md mx-auto flex justify-around items-center h-14">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path ||
              (item.path !== '/' && location.pathname.startsWith(item.path));
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center justify-center gap-0.5 w-16 ${
                  isActive ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-muted)]'
                }`}
              >
                <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px]">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
