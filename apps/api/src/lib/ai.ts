import OpenAI from 'openai';
import { config } from '../config/index.js';

const client = new OpenAI({
  apiKey: config.arkApiKey,
  baseURL: config.arkBaseUrl,
});

export interface TranslationResult {
  optimized_versions: Array<{
    style: string;
    style_name: string;
    style_desc: string;
    text: string;
    reason: string;
  }>;
  suggestions: {
    timing: string;
    tone: string;
    prediction: string;
  };
}

export interface DecodingResult {
  surface_meaning: string;
  emotion_analysis: {
    emotion: string;
    intensity: number;
    description: string;
  };
  underlying_need: string;
  suggested_replies: Array<{
    strategy: string;
    text: string;
  }>;
}

function buildTranslationPrompt(sceneType: string, originalText: string): string {
  const sceneName = sceneType === 'intimate' ? '亲密关系' : '青年职场';
  return `你是一位专业的青年沟通顾问，擅长帮助年轻人改善沟通。

【任务】
请根据用户输入的原始消息，针对"${sceneName}"场景，生成 3 种不同风格的优化版本。

【用户原始消息】
${originalText}

【输出要求】
请严格按照以下 JSON 格式输出，不要添加任何其他内容：

{
  "optimized_versions": [
    {
      "style": "风格标识",
      "style_name": "风格名称（2-3字）",
      "style_desc": "风格简短描述",
      "text": "优化后的完整文本",
      "reason": "为什么这样优化更好（一句话）"
    }
  ],
  "suggestions": {
    "timing": "发送时间建议",
    "tone": "语气补充建议",
    "prediction": "对方可能的回应预测"
  }
}

【风格要求】
亲密关系场景请提供：温和版（降低攻击性）、真诚版（表达真实感受）、理性版（减少情绪化）
职场场景请提供：主动表达、合作表达、理性表达

【原则】
1. 保持原意不变，只优化表达方式
2. 语气要符合年轻人的说话习惯
3. 避免说教感，像朋友一样给建议`;
}

function buildDecodingPrompt(originalText: string, partnerRole: string): string {
  const roleMap: Record<string, string> = {
    lover: '恋人/暧昧对象',
    hr: 'HR/面试官',
    superior: '上级/老师',
    classmate: '同学/朋友',
  };
  const roleName = roleMap[partnerRole] || partnerRole;

  return `你是一位专业的青年沟通分析顾问，擅长解读文字消息背后的真实意图和情绪。

【任务】
请分析对方发来的消息，解读其表层意思、情绪状态、潜在需求，并给出建议回应。

【对方消息】
${originalText}

【对方身份】
${roleName}

【输出要求】
请严格按照以下 JSON 格式输出：

{
  "surface_meaning": "字面意思的客观描述",
  "emotion_analysis": {
    "emotion": "主要情绪",
    "intensity": 1,
    "description": "情绪分析说明"
  },
  "underlying_need": "对方未说出口的真实需求",
  "suggested_replies": [
    {
      "strategy": "回应策略",
      "text": "推荐回复文本"
    }
  ]
}

【原则】
1. 不要过度解读，基于文本给出合理推测
2. 考虑对方身份对沟通方式的影响
3. 建议回应要具体可操作，不要空洞
4. 语气友好，不要让用户更焦虑`;
}

export async function translateText(sceneType: string, originalText: string): Promise<TranslationResult> {
  const prompt = buildTranslationPrompt(sceneType, originalText);

  const response = await client.chat.completions.create({
    model: config.arkModel,
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 4096,
    temperature: 0.7,
  });

  const content = response.choices[0]?.message?.content || '{}';
  const cleaned = content.replace(/^```json\s*/i, '').replace(/```$/, '').trim();
  return JSON.parse(cleaned);
}

export async function decodeText(originalText: string, partnerRole: string): Promise<DecodingResult> {
  const prompt = buildDecodingPrompt(originalText, partnerRole);

  const response = await client.chat.completions.create({
    model: config.arkModel,
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 4096,
    temperature: 0.7,
  });

  const content = response.choices[0]?.message?.content || '{}';
  const cleaned = content.replace(/^```json\s*/i, '').replace(/```$/, '').trim();
  return JSON.parse(cleaned);
}
