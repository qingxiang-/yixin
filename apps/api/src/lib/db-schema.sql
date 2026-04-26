CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  phone TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  nickname TEXT,
  avatar TEXT,
  gender INTEGER,
  age_range TEXT,
  status INTEGER DEFAULT 1,
  last_login_at TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS translations (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  scene_type TEXT NOT NULL,
  original_text TEXT NOT NULL,
  optimized_text TEXT,
  suggestions TEXT,
  ai_raw_response TEXT,
  is_used INTEGER DEFAULT 0,
  used_version TEXT,
  status TEXT DEFAULT 'active',
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS decodings (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  original_text TEXT NOT NULL,
  partner_role TEXT NOT NULL,
  surface_meaning TEXT,
  emotion_analysis TEXT,
  underlying_need TEXT,
  suggested_reply TEXT,
  ai_raw_response TEXT,
  is_used INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS scenarios (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  scene_type TEXT NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT,
  cover_image TEXT,
  difficulty INTEGER DEFAULT 1,
  is_premium INTEGER DEFAULT 0,
  content TEXT,
  view_count INTEGER DEFAULT 0,
  favorite_count INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  type TEXT NOT NULL,
  ref_id TEXT,
  scene_type TEXT,
  title TEXT,
  risk_count INTEGER DEFAULT 0,
  risk_items TEXT,
  suggestions TEXT,
  reflection_note TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS weekly_reports (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  week_start TEXT NOT NULL,
  week_end TEXT NOT NULL,
  level INTEGER DEFAULT 1,
  growth_score INTEGER,
  translation_count INTEGER DEFAULT 0,
  decoding_count INTEGER DEFAULT 0,
  emotion_comm_count INTEGER DEFAULT 0,
  reflection_days INTEGER DEFAULT 0,
  summary TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS memberships (
  id TEXT PRIMARY KEY,
  user_id TEXT UNIQUE NOT NULL,
  tier TEXT DEFAULT 'free',
  expire_at TEXT,
  total_usage INTEGER DEFAULT 0,
  monthly_usage INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS drafts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  type TEXT NOT NULL,
  scene_type TEXT,
  content TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS favorites (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  type TEXT NOT NULL,
  ref_id TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(user_id, type, ref_id)
);

CREATE INDEX IF NOT EXISTS idx_translations_user ON translations(user_id);
CREATE INDEX IF NOT EXISTS idx_decodings_user ON decodings(user_id);
CREATE INDEX IF NOT EXISTS idx_reports_user ON reports(user_id);
CREATE INDEX IF NOT EXISTS idx_scenarios_category ON scenarios(category);
CREATE INDEX IF NOT EXISTS idx_scenarios_scene_type ON scenarios(scene_type);
