export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
  timestamp: number;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface TranslationRequest {
  scene_type: 'intimate' | 'workplace';
  original_text: string;
  preferred_styles?: string[];
}

export interface DecodingRequest {
  original_text: string;
  partner_role: 'lover' | 'hr' | 'superior' | 'classmate';
}
