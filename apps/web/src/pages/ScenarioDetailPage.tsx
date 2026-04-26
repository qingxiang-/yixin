import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, Copy, Check } from 'lucide-react';
import { scenarioApi } from '../services/api';
import { useAuthStore } from '../stores/authStore';
import type { Scenario } from '../types';

export default function ScenarioDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn } = useAuthStore();
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [isFavorited, setIsFavorited] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;
    scenarioApi.get(id).then((res: any) => {
      const data = res.data;
      if (data && typeof data.content === 'string') {
        try { data.content = JSON.parse(data.content); } catch { data.content = null; }
      }
      setScenario(data);
    });
    if (isLoggedIn) {
      scenarioApi.checkFavorite(id).then((res: any) => {
        setIsFavorited(res.data?.isFavorited || false);
      }).catch(() => {});
    }
  }, [id, isLoggedIn]);

  const handleFavorite = async () => {
    if (!id || !isLoggedIn) {
      navigate('/login');
      return;
    }
    try {
      if (isFavorited) {
        await scenarioApi.unfavorite(id);
        setIsFavorited(false);
      } else {
        await scenarioApi.favorite(id);
        setIsFavorited(true);
      }
    } catch (err: any) {
      alert(err.message || '操作失败');
    }
  };

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!scenario) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center">
        <div className="animate-spin w-6 h-6 border-2 border-[var(--color-primary)] border-t-transparent rounded-full" />
      </div>
    );
  }

  const content = scenario.content;

  return (
    <div className="min-h-[100dvh] bg-[var(--color-bg)]">
      <div className="bg-white px-4 py-3 flex items-center gap-3 border-b border-[var(--color-border)]">
        <button onClick={() => navigate('/scenarios')} className="p-1">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-base font-bold flex-1 text-center truncate">{scenario.title}</h1>
        <button onClick={handleFavorite} className="p-1">
          <Heart size={20} className={isFavorited ? 'text-[#E57373] fill-[#E57373]' : 'text-[var(--color-text-muted)]'} />
        </button>
      </div>

      <div className="p-4 space-y-4">
        {/* Header card */}
        <div className="bg-white rounded-xl p-4 border border-[var(--color-border)]">
          <h2 className="text-lg font-bold">{scenario.title}</h2>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">{scenario.subtitle}</p>
          <div className="flex items-center gap-2 mt-3">
            <span className={`text-xs px-2 py-0.5 rounded-full ${
              scenario.scene_type === 'intimate' ? 'bg-[#FCE4EC] text-[#E57373]' : 'bg-[#E3F2FD] text-[#5B9BD5]'
            }`}>
              {scenario.scene_type === 'intimate' ? '亲密关系' : '职场'}
            </span>
            <span className="text-xs text-[var(--color-text-muted)]">难度: {'⭐'.repeat(scenario.difficulty)}</span>
          </div>
        </div>

        {/* Steps */}
        {content?.steps && content.steps.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-bold text-sm">解决步骤</h3>
            {content.steps.map((step, i) => (
              <div key={i} className="bg-white rounded-xl p-4 border border-[var(--color-border)]">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded-full bg-[var(--color-primary)] text-white text-xs flex items-center justify-center">
                    {i + 1}
                  </div>
                  <span className="font-medium text-sm">{step.title}</span>
                </div>
                <p className="text-sm text-[var(--color-text-light)] leading-relaxed">{step.description}</p>
                {step.suggested_phrases && step.suggested_phrases.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {step.suggested_phrases.map((phrase, j) => (
                      <div key={j} className="flex items-center justify-between bg-[var(--color-bg)] rounded-lg px-3 py-2">
                        <span className="text-sm text-[var(--color-text)]">{phrase}</span>
                        <button onClick={() => handleCopy(phrase)} className="text-[var(--color-primary)]">
                          {copied ? <Check size={14} /> : <Copy size={14} />}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Tips */}
        {content?.tips && content.tips.length > 0 && (
          <div className="bg-white rounded-xl p-4 border border-[var(--color-border)]">
            <h3 className="font-bold text-sm mb-3">沟通小贴士</h3>
            <div className="space-y-2">
              {content.tips.map((tip, i) => (
                <div key={i} className="flex items-start gap-2">
                  <div className="w-5 h-5 rounded-full bg-[#E8F4F1] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-[10px] text-[var(--color-primary)]">{i + 1}</span>
                  </div>
                  <p className="text-sm text-[var(--color-text-light)]">{tip}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Templates */}
        {content?.templates && content.templates.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-bold text-sm">可直接使用的模板</h3>
            {content.templates.map((tmpl, i) => (
              <div key={i} className="bg-white rounded-xl p-4 border border-[var(--color-border)]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-[var(--color-primary)]">{tmpl.name}</span>
                  <button onClick={() => handleCopy(tmpl.text)} className="text-[var(--color-primary)]">
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                  </button>
                </div>
                <p className="text-sm text-[var(--color-text)] leading-relaxed bg-[var(--color-bg)] rounded-lg p-3">
                  {tmpl.text}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Pitfalls */}
        {content?.pitfalls && content.pitfalls.length > 0 && (
          <div className="bg-white rounded-xl p-4 border border-[var(--color-border)]">
            <h3 className="font-bold text-sm mb-3 text-[var(--color-danger)]">常见误区</h3>
            <div className="space-y-2">
              {content.pitfalls.map((pitfall, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-[var(--color-danger)]">⚠</span>
                  <p className="text-sm text-[var(--color-text-light)]">{pitfall}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
