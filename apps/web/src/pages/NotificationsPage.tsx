import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell } from 'lucide-react';

export default function NotificationsPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-[100dvh] bg-[var(--color-bg)]">
      <div className="bg-white px-4 py-3 flex items-center gap-3 border-b border-[var(--color-border)]">
        <button onClick={() => navigate('/')} className="p-1">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-base font-bold flex-1 text-center">消息通知</h1>
        <div className="w-6" />
      </div>

      <div className="p-4 space-y-3">
        <div className="bg-white rounded-xl p-4 border border-[var(--color-border)] flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-[var(--color-primary-light)]/20 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Bell size={16} className="text-[var(--color-primary)]" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium">欢迎来到译心</p>
            <p className="text-xs text-[var(--color-text-light)] mt-1">
              译心是专为青年打造的沟通辅助平台，帮助你改善亲密关系和职场表达。快去试试发前优化和收后解码吧！
            </p>
            <p className="text-xs text-[var(--color-text-muted)] mt-2">刚刚</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-[var(--color-border)] flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-[#FDF2E9] flex items-center justify-center flex-shrink-0 mt-0.5">
            <span className="text-xs">🎁</span>
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium">每日任务提醒</p>
            <p className="text-xs text-[var(--color-text-light)] mt-1">
              今日还有免费额度未使用哦，完成 1 次发前优化可积累经验值。
            </p>
            <p className="text-xs text-[var(--color-text-muted)] mt-2">今日</p>
          </div>
        </div>
      </div>
    </div>
  );
}
