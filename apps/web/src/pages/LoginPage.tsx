import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { authApi, userApi } from '../services/api';
import { useAuthStore } from '../stores/authStore';

export default function LoginPage() {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [isLogin, setIsLogin] = useState(true);
  const [phone, setPhone] = useState('13800138000');
  const [password, setPassword] = useState('Test@123456');
  const [nickname, setNickname] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!phone || !password) return;
    setLoading(true);
    setError('');
    try {
      let res: any;
      if (isLogin) {
        res = await authApi.login(phone, password);
      } else {
        res = await authApi.register(phone, password, nickname || undefined);
      }
      const { token, user } = res.data;
      setAuth(token, user);
      navigate('/');
    } catch (err: any) {
      setError(err.message || '操作失败');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-[100dvh] bg-[var(--color-bg)] flex flex-col">
      <div className="px-4 py-3 flex items-center">
        <button onClick={() => navigate('/')} className="p-1">
          <ArrowLeft size={20} />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-20">
        <div className="w-16 h-16 rounded-2xl bg-[var(--color-primary)] flex items-center justify-center mb-6">
          <span className="text-white text-2xl font-bold">译</span>
        </div>

        <h1 className="text-xl font-bold mb-1">{isLogin ? '欢迎回来' : '创建账号'}</h1>
        <p className="text-sm text-[var(--color-text-muted)] mb-8">{isLogin ? '登录以继续使用译心' : '注册开启沟通辅助之旅'}</p>

        <div className="w-full max-w-sm space-y-4">
          <div className="bg-white rounded-xl px-4 py-3">
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="手机号"
              className="w-full outline-none text-sm bg-transparent"
            />
          </div>

          {!isLogin && (
            <div className="bg-white rounded-xl px-4 py-3">
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="昵称（可选）"
                className="w-full outline-none text-sm bg-transparent"
              />
            </div>
          )}

          <div className="bg-white rounded-xl px-4 py-3 flex items-center">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="密码"
              className="w-full outline-none text-sm bg-transparent"
            />
            <button onClick={() => setShowPassword(!showPassword)} className="ml-2">
              {showPassword ? <EyeOff size={18} className="text-[var(--color-text-muted)]" /> : <Eye size={18} className="text-[var(--color-text-muted)]" />}
            </button>
          </div>

          {error && (
            <div className="text-sm text-[var(--color-danger)] text-center"
              data-testid="login-error"
            >{error}</div>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-[var(--color-primary)] text-white py-3 rounded-full font-medium disabled:opacity-50"
          >
            {loading ? '处理中...' : isLogin ? '登录' : '注册'}
          </button>
        </div>

        <p className="mt-6 text-sm text-[var(--color-text-muted)]">
          {isLogin ? '还没有账号？' : '已有账号？'}
          <button onClick={() => setIsLogin(!isLogin)} className="text-[var(--color-primary)] font-medium ml-1">
            {isLogin ? '立即注册' : '去登录'}
          </button>
        </p>
      </div>
    </div>
  );
}
