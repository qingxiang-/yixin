import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, Copy, Check, Loader2, ClipboardPaste, Trash2, Clock, MessageCircle, Heart, RefreshCw } from 'lucide-react';
import { translationApi, decodingApi, draftApi } from '../services/api';
import type { TranslationResult, DecodingResult } from '../types';

export default function TranslatePage({ defaultMode }: { defaultMode?: 'optimize' | 'decode' }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'optimize' | 'decode'>(defaultMode || 'optimize');

  return (
    <div className="min-h-[100dvh] bg-[var(--color-bg)]">
      {/* Header */}
      <div className="bg-white px-4 py-3 flex items-center gap-3 border-b border-[var(--color-border)]">
        <button onClick={() => navigate('/')} className="p-1">
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1 text-center">
          <h1 className="text-base font-bold">{mode === 'optimize' ? '发前优化' : '收后解码'}</h1>
          <p className="text-[10px] text-[var(--color-text-muted)]">
            {mode === 'optimize' ? '让表达更清晰，更得体' : '解析对方的情绪和潜在需求'}
          </p>
        </div>
        <button onClick={() => navigate('/reports')} className="text-xs text-[var(--color-primary)] flex items-center gap-1 px-2 py-1 rounded-full border border-[var(--color-primary-light)]">
          <Clock size={12} />
          使用记录
        </button>
      </div>

      {/* Mode tabs */}
      <div className="px-4 py-3">
        <div className="flex gap-3">
          <button
            onClick={() => setMode('optimize')}
            className={`flex-1 rounded-xl p-3 text-left transition-all ${
              mode === 'optimize'
                ? 'bg-[var(--color-primary)] text-white shadow-sm'
                : 'bg-white text-[var(--color-text)] border border-[var(--color-border)]'
            }`}
          >
            <div className="flex items-center gap-1.5 mb-1">
              <Send size={14} />
              <span className="text-sm font-bold">发前优化</span>
            </div>
            <p className={`text-[10px] ${mode === 'optimize' ? 'text-white/80' : 'text-[var(--color-text-muted)]'}`}>
              让表达更清晰，更得体
            </p>
          </button>
          <button
            onClick={() => setMode('decode')}
            className={`flex-1 rounded-xl p-3 text-left transition-all ${
              mode === 'decode'
                ? 'bg-[var(--color-primary)] text-white shadow-sm'
                : 'bg-white text-[var(--color-text)] border border-[var(--color-border)]'
            }`}
          >
            <div className="flex items-center gap-1.5 mb-1">
              <MessageCircle size={14} />
              <span className="text-sm font-bold">收后解码</span>
            </div>
            <p className={`text-[10px] ${mode === 'decode' ? 'text-white/80' : 'text-[var(--color-text-muted)]'}`}>
              解析对方的情绪和潜在需求
            </p>
          </button>
        </div>
      </div>

      {mode === 'optimize' ? <OptimizePanel /> : <DecodePanel />}
    </div>
  );
}

function OptimizePanel() {
  const [sceneType, setSceneType] = useState('intimate');
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [usedIndex, setUsedIndex] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setUsedIndex(null);
    try {
      const res: any = await translationApi.create({ scene_type: sceneType, original_text: text });
      setResult(res.data);
    } catch (err: any) {
      alert(err.message);
    }
    setLoading(false);
  };

  const handleUse = async (index: number, version: string) => {
    if (!result?.id) return;
    try {
      await translationApi.use(result.id, version);
      setUsedIndex(index);
    } catch (err: any) {
      alert(err.message || '操作失败');
    }
  };

  const handleSaveDraft = async () => {
    if (!text.trim()) return;
    setSaving(true);
    try {
      await draftApi.create({ type: 'translate', scene_type: sceneType, content: text });
      alert('草稿已保存');
    } catch (err: any) {
      alert(err.message || '保存失败');
    }
    setSaving(false);
  };

  const handlePaste = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      setText(clip);
    } catch {
      alert('无法读取剪贴板，请手动粘贴');
    }
  };

  const sceneLabels: Record<string, { name: string; desc: string; color: string }> = {
    intimate: { name: '亲密关系', desc: '恋爱/家庭/朋友和好', color: 'bg-[#FCE4EC] text-[#E57373]' },
    workplace: { name: '青年职场', desc: '同事/上级/客户沟通', color: 'bg-[#E3F2FD] text-[#5B9BD5]' },
  };

  return (
    <div className="px-4 pb-4 space-y-4">
      {/* Scene banner */}
      <div className="bg-white rounded-xl p-4 border border-[var(--color-border)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Send size={16} className="text-[var(--color-primary)]" />
            <span className="text-sm font-medium">场景：{sceneLabels[sceneType].name}</span>
          </div>
          <button
            onClick={() => setSceneType(sceneType === 'intimate' ? 'workplace' : 'intimate')}
            className="text-xs px-3 py-1 rounded-full border border-[var(--color-border)] text-[var(--color-text-muted)]"
          >
            切换场景
          </button>
        </div>
      </div>

      {/* Input */}
      <div className="bg-white rounded-xl p-4 border border-[var(--color-border)]">
        <p className="text-sm font-medium mb-2">你想发送的话</p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="输入你想说的话..."
          className="w-full h-24 resize-none border-0 outline-none text-sm bg-transparent"
          maxLength={500}
        />
        <div className="flex justify-between items-center mt-2">
          <button onClick={handlePaste} className="text-xs text-[var(--color-text-muted)] flex items-center gap-1">
            <ClipboardPaste size={12} />
            粘贴
          </button>
          <div className="flex items-center gap-3">
            <span className="text-xs text-[var(--color-text-muted)]">{text.length}/500</span>
            <button onClick={() => setText('')} className="text-xs text-[var(--color-text-muted)] flex items-center gap-1">
              <Trash2 size={12} />
              清空
            </button>
          </div>
        </div>
      </div>

      {/* Submit button */}
      <button
        onClick={handleSubmit}
        disabled={loading || !text.trim()}
        className="w-full bg-[var(--color-primary)] text-white py-3 rounded-full text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm"
      >
        {loading ? <Loader2 size={18} className="animate-spin" /> : <RefreshCw size={18} />}
        一键转译
      </button>

      {/* Results */}
      {result && (
        <div className="space-y-4">
          <p className="text-sm font-bold">AI为你优化（选择表达风格）</p>
          {result.optimized_versions?.map((v, i) => (
            <div key={i} className={`bg-white rounded-xl p-4 border ${
              usedIndex === i ? 'border-[var(--color-primary)] ring-1 ring-[var(--color-primary)]' : 'border-[var(--color-border)]'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    i === 0 ? 'bg-[#E8F4F1] text-[#4A9B8E]' :
                    i === 1 ? 'bg-[#FDF2E9] text-[#F5A962]' :
                    'bg-[#E3F2FD] text-[#5B9BD5]'
                  }`}>
                    {v.style_name}
                  </span>
                  <span className="text-xs text-[var(--color-text-muted)]">{v.style_desc}</span>
                </div>
                {usedIndex === i ? (
                  <span className="text-xs text-[var(--color-primary)] flex items-center gap-1">
                    <Check size={14} /> 已使用
                  </span>
                ) : (
                  <button
                    onClick={() => handleUse(i, v.style)}
                    className="text-xs bg-[var(--color-primary)] text-white px-3 py-1 rounded-full"
                  >
                    使用
                  </button>
                )}
              </div>
              <p className="text-sm text-[var(--color-text)] leading-relaxed bg-[var(--color-bg)] rounded-lg p-3">{v.text}</p>
              <p className="text-xs text-[var(--color-text-muted)] mt-2">{v.reason}</p>
            </div>
          ))}

          {/* Regenerate */}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full py-2 text-xs text-[var(--color-text-muted)] flex items-center justify-center gap-1"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            {loading ? '重新生成中...' : '换一换'}
          </button>

          {/* Suggestions - horizontal cards */}
          {result.suggestions && (
            <div>
              <p className="text-sm font-bold mb-2">发送建议</p>
              <div className="grid grid-cols-3 gap-2">
                {result.suggestions.timing && (
                  <div className="bg-white rounded-xl p-3 border border-[var(--color-border)] text-center">
                    <div className="w-8 h-8 rounded-full bg-[#E8F4F1] flex items-center justify-center mx-auto mb-1">
                      <Clock size={14} className="text-[var(--color-primary)]" />
                    </div>
                    <p className="text-xs font-medium">发送时间</p>
                    <p className="text-[10px] text-[var(--color-text-muted)] mt-0.5 line-clamp-2">{result.suggestions.timing}</p>
                  </div>
                )}
                {result.suggestions.tone && (
                  <div className="bg-white rounded-xl p-3 border border-[var(--color-border)] text-center">
                    <div className="w-8 h-8 rounded-full bg-[#FDF2E9] flex items-center justify-center mx-auto mb-1">
                      <MessageCircle size={14} className="text-[#F5A962]" />
                    </div>
                    <p className="text-xs font-medium">补充语气</p>
                    <p className="text-[10px] text-[var(--color-text-muted)] mt-0.5 line-clamp-2">{result.suggestions.tone}</p>
                  </div>
                )}
                {result.suggestions.prediction && (
                  <div className="bg-white rounded-xl p-3 border border-[var(--color-border)] text-center">
                    <div className="w-8 h-8 rounded-full bg-[#FCE4EC] flex items-center justify-center mx-auto mb-1">
                      <Heart size={14} className="text-[#E57373]" />
                    </div>
                    <p className="text-xs font-medium">预判回应</p>
                    <p className="text-[10px] text-[var(--color-text-muted)] mt-0.5 line-clamp-2">{result.suggestions.prediction}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleSaveDraft}
              disabled={saving}
              className="flex-1 py-3 rounded-full text-sm font-medium border border-[var(--color-border)] text-[var(--color-text)] flex items-center justify-center gap-1"
            >
              <Copy size={14} />
              保存草稿
            </button>
            <button
              onClick={() => alert('模拟发送成功！')}
              className="flex-[2] bg-[var(--color-primary)] text-white py-3 rounded-full text-sm font-medium flex items-center justify-center gap-1 shadow-sm"
            >
              <Send size={14} />
              发送
            </button>
          </div>

          <p className="text-[10px] text-[var(--color-text-muted)] text-center">
            温馨提示：沟通从理解开始，先表达感受，再提出需求~
          </p>
        </div>
      )}
    </div>
  );
}

function DecodePanel() {
  const [partnerRole, setPartnerRole] = useState('lover');
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DecodingResult | null>(null);
  const [copied, setCopied] = useState(false);

  const roles = [
    { value: 'lover', label: '恋人/暧昧对象', emoji: '💑' },
    { value: 'hr', label: 'HR/面试官', emoji: '💼' },
    { value: 'superior', label: '上级/老师', emoji: '👨‍🏫' },
    { value: 'classmate', label: '同学/朋友', emoji: '🤝' },
  ];

  const handleSubmit = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const res: any = await decodingApi.create({ original_text: text, partner_role: partnerRole });
      setResult(res.data);
    } catch (err: any) {
      alert(err.message);
    }
    setLoading(false);
  };

  const handleCopy = async (t: string) => {
    await navigator.clipboard.writeText(t);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="px-4 pb-4 space-y-4">
      {/* Input */}
      <div className="bg-white rounded-xl p-4 border border-[var(--color-border)]">
        <p className="text-sm font-medium mb-2">对方发来的消息</p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="粘贴对方的消息..."
          className="w-full h-20 resize-none border-0 outline-none text-sm bg-transparent"
          maxLength={500}
        />
        <div className="flex justify-between items-center mt-2">
          <span className="text-xs text-[var(--color-text-muted)]">{text.length}/500</span>
          <button onClick={() => setText('')} className="text-xs text-[var(--color-text-muted)] flex items-center gap-1">
            <Trash2 size={12} />
            清空
          </button>
        </div>
      </div>

      {/* Partner role selector */}
      <div className="bg-white rounded-xl p-4 border border-[var(--color-border)]">
        <p className="text-sm font-medium mb-3">选择对方身份</p>
        <div className="grid grid-cols-2 gap-2">
          {roles.map((r) => (
            <button
              key={r.value}
              onClick={() => setPartnerRole(r.value)}
              className={`px-3 py-2.5 rounded-xl text-xs flex items-center gap-2 transition-all ${
                partnerRole === r.value
                  ? 'bg-[var(--color-primary)] text-white shadow-sm'
                  : 'bg-[var(--color-bg)] text-[var(--color-text-muted)] border border-[var(--color-border)]'
              }`}
            >
              <span>{r.emoji}</span>
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Submit button */}
      <button
        onClick={handleSubmit}
        disabled={loading || !text.trim()}
        className="w-full bg-[var(--color-primary)] text-white py-3 rounded-full text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm"
      >
        {loading ? <Loader2 size={18} className="animate-spin" /> : <RefreshCw size={18} />}
        一键解码
      </button>

      {/* Results */}
      {result && (
        <div className="space-y-3">
          {/* Surface meaning */}
          <div className="bg-white rounded-xl p-4 border border-[var(--color-border)]">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-[#E8F4F1] flex items-center justify-center">
                  <span className="text-[10px] text-[var(--color-primary)]">表</span>
                </div>
                <span className="text-sm font-medium">表层意思</span>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleCopy(result.surface_meaning)} className="text-xs text-[var(--color-primary)] flex items-center gap-1">
                  {copied ? <Check size={12} /> : <Copy size={12} />}
                  复制
                </button>
                <button onClick={handleSubmit} className="text-xs text-[var(--color-primary)] flex items-center gap-1">
                  <RefreshCw size={12} />
                  重新生成
                </button>
              </div>
            </div>
            <p className="text-sm text-[var(--color-text-light)] bg-[var(--color-bg)] rounded-lg p-3">{result.surface_meaning}</p>
          </div>

          {/* Emotion */}
          {result.emotion_analysis && (
            <div className="bg-white rounded-xl p-4 border border-[var(--color-border)]">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-full bg-[#FCE4EC] flex items-center justify-center">
                  <span className="text-[10px] text-[#E57373]">情</span>
                </div>
                <span className="text-sm font-medium">情绪解码</span>
              </div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-medium text-[var(--color-text)]">{result.emotion_analysis.emotion}</span>
                <span className="text-xs text-[var(--color-text-muted)]">强度: {result.emotion_analysis.intensity}/5</span>
              </div>
              <p className="text-xs text-[var(--color-text-light)]">{result.emotion_analysis.description}</p>
            </div>
          )}

          {/* Need */}
          {result.underlying_need && (
            <div className="bg-white rounded-xl p-4 border border-[var(--color-border)]">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-full bg-[#FDF2E9] flex items-center justify-center">
                  <span className="text-[10px] text-[#F5A962]">需</span>
                </div>
                <span className="text-sm font-medium">潜在需求</span>
              </div>
              <p className="text-sm text-[var(--color-text-light)]">{result.underlying_need}</p>
            </div>
          )}

          {/* Suggested replies */}
          {result.suggested_replies && result.suggested_replies.length > 0 && (
            <div className="bg-white rounded-xl p-4 border border-[var(--color-border)]">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-full bg-[#E3F2FD] flex items-center justify-center">
                  <span className="text-[10px] text-[#5B9BD5]">回</span>
                </div>
                <span className="text-sm font-medium">建议回应</span>
              </div>
              <div className="space-y-2">
                {result.suggested_replies.map((reply, i) => (
                  <div key={i} className="bg-[var(--color-bg)] rounded-lg p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-[var(--color-primary)] font-medium">{reply.strategy}</span>
                      <button className="text-xs text-[var(--color-primary)]">使用</button>
                    </div>
                    <p className="text-sm">{reply.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
