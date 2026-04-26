export interface TranslationResult {
  id: string;
  scene_type: string;
  original_text: string;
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
  created_at: string;
}

export interface DecodingResult {
  id: string;
  original_text: string;
  partner_role: string;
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
  created_at: string;
}

export interface Scenario {
  id: string;
  title: string;
  subtitle?: string;
  category: string;
  scene_type: string;
  difficulty: number;
  is_premium: number;
  cover_image?: string;
  content?: {
    steps: Array<{
      title: string;
      description: string;
      suggested_phrases: string[];
    }>;
    tips: string[];
    templates: Array<{ name: string; text: string }>;
    pitfalls: string[];
  };
  view_count: number;
  favorite_count: number;
}

export interface Report {
  id: string;
  type: string;
  title?: string;
  scene_type?: string;
  risk_count: number;
  created_at: string;
}
