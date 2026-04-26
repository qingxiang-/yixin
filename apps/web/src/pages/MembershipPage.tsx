import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Crown, Check, Zap } from 'lucide-react';
import { membershipApi, userApi } from '../services/api';

interface Plan {
  id: string;
  name: string;
  price: number;
  features: string[];
}

export default function MembershipPage() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [currentTier, setCurrentTier] = useState('free');
  const [expireAt, setExpireAt] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      membershipApi.getPlans(),
      userApi.getMembership(),
    ]).then(([plansRes, membershipRes]: any) => {
      setPlans(plansRes.data || []);
      setCurrentTier(membershipRes.data?.tier || 'free');
      setExpireAt(membershipRes.data?.expire_at || '');
      setLoading(false);
    });
  }, []);

  const handleSubscribe = async (planId: string) => {
    if (planId === 'free') return;
    try {
      const res: any = await membershipApi.subscribe(planId);
      setCurrentTier(res.data?.tier || planId);
      setExpireAt(res.data?.expireAt || '');
      alert('订阅成功！');
    } catch (err: any) {
      alert(err.message || '订阅失败');
    }
  };

  const tierColors: Record<string, string> = {
    free: 'bg-gray-100 text-gray-600',
    monthly: 'bg-[#FDF2E9] text-[#F5A962]',
    yearly: 'bg-[#E8F4F1] text-[#4A9B8E]',
    premium: 'bg-[#E8F4F1] text-[#4A9B8E]',
  };

  const tierNames: Record<string, string> = {
    free: '免费版',
    monthly: '月度会员',
    yearly: '年度会员',
    premium: '高级会员',
  };

  return (
    <div className="min-h-[100dvh] bg-[var(--color-bg)]">
      <div className="bg-white px-4 py-3 flex items-center gap-3 border-b border-[var(--color-border)]">
        <button onClick={() => navigate('/profile')} className="p-1">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-base font-bold flex-1 text-center">会员中心</h1>
        <div className="w-6" />
      </div>

      <div className="p-4 space-y-4">
        {/* Current status */}
        <div className="bg-white rounded-xl p-4 border border-[var(--color-border)] text-center">
          <div className="w-16 h-16 rounded-full bg-[var(--color-primary-light)]/20 flex items-center justify-center mx-auto mb-3">
            <Crown size={28} className="text-[var(--color-primary)]" />
          </div>
          <p className="text-lg font-bold">{tierNames[currentTier] || currentTier}</p>
          <p className="text-xs text-[var(--color-text-muted)] mt-1">
            {currentTier === 'free'
              ? '每日 3 次免费额度'
              : expireAt
                ? `有效期至 ${new Date(expireAt).toLocaleDateString('zh-CN')}`
                : '享受全部会员权益'}
          </p>
        </div>

        {/* Plans */}
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin w-6 h-6 border-2 border-[var(--color-primary)] border-t-transparent rounded-full" />
          </div>
        ) : (
          plans.map((plan) => {
            const isCurrent = currentTier === plan.id;
            return (
              <div
                key={plan.id}
                className={`bg-white rounded-xl p-4 border ${
                  isCurrent ? 'border-[var(--color-primary)] ring-1 ring-[var(--color-primary)]' : 'border-[var(--color-border)]'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${tierColors[plan.id] || tierColors.free}`}>
                      {plan.name}
                    </span>
                    {isCurrent && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--color-primary)] text-white">当前套餐</span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1">
                    {plan.price > 0 && (
                      <>
                        <span className="text-lg font-bold text-[var(--color-primary)]">¥{plan.price}</span>
                        <span className="text-xs text-[var(--color-text-muted)]">/{plan.id === 'yearly' ? '年' : '月'}</span>
                      </>
                    )}
                    {plan.price === 0 && <span className="text-lg font-bold">免费</span>}
                  </div>
                </div>
                <div className="space-y-2 mb-4">
                  {plan.features.map((f, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <Check size={14} className="text-[var(--color-primary)] flex-shrink-0" />
                      <span className="text-sm text-[var(--color-text-light)]">{f}</span>
                    </div>
                  ))}
                </div>
                {!isCurrent && plan.price > 0 && (
                  <button
                    onClick={() => handleSubscribe(plan.id)}
                    className="w-full bg-[var(--color-primary)] text-white py-2.5 rounded-full text-sm font-medium flex items-center justify-center gap-1"
                  >
                    <Zap size={16} />
                    立即开通
                  </button>
                )}
                {isCurrent && (
                  <button
                    disabled
                    className="w-full bg-gray-100 text-gray-400 py-2.5 rounded-full text-sm font-medium"
                  >
                    当前使用中
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
