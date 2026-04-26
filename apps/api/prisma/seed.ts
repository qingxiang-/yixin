import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database('./dev.db');

// Run schema
const schemaPath = path.join(__dirname, '..', 'src', 'lib', 'db-schema.sql');
const schema = fs.readFileSync(schemaPath, 'utf-8');
db.exec(schema);

console.log('Seeding database...');

// 1. Create test user
const testPassword = bcrypt.hashSync('Test@123456', 10);
const existingUser = db.prepare('SELECT id FROM users WHERE phone = ?').get('13800138000');
let testUserId: string;

if (!existingUser) {
  testUserId = randomUUID();
  db.prepare('INSERT INTO users (id, phone, password_hash, nickname, gender, age_range, status) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(testUserId, '13800138000', testPassword, '赵同学', 2, '18-25', 1);
  console.log('Test user created: 赵同学');
} else {
  testUserId = (existingUser as any).id;
  console.log('Test user already exists: 赵同学');
}

// 2. Create membership
const existingMembership = db.prepare('SELECT id FROM memberships WHERE user_id = ?').get(testUserId);
if (!existingMembership) {
  db.prepare('INSERT INTO memberships (id, user_id, tier, total_usage, monthly_usage) VALUES (?, ?, ?, ?, ?)')
    .run(randomUUID(), testUserId, 'free', 0, 0);
}

// 3. Seed scenarios
const scenariosPath = path.join(__dirname, 'seed-data', 'scenarios.json');
const scenariosData = JSON.parse(fs.readFileSync(scenariosPath, 'utf-8'));

for (const s of scenariosData) {
  const existing = db.prepare('SELECT id FROM scenarios WHERE id = ?').get(s.id);
  if (!existing) {
    db.prepare(
      'INSERT INTO scenarios (id, title, subtitle, category, scene_type, difficulty, is_premium, cover_image, content, view_count, favorite_count) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(s.id, s.title, s.subtitle, s.category, s.scene_type, s.difficulty, s.is_premium ? 1 : 0, s.cover_image, JSON.stringify(s.content), s.view_count, s.favorite_count);
  } else {
    db.prepare(
      'UPDATE scenarios SET title = ?, subtitle = ?, category = ?, scene_type = ?, difficulty = ?, is_premium = ?, cover_image = ?, content = ? WHERE id = ?'
    ).run(s.title, s.subtitle, s.category, s.scene_type, s.difficulty, s.is_premium ? 1 : 0, s.cover_image, JSON.stringify(s.content), s.id);
  }
}
console.log(`Seeded ${scenariosData.length} scenarios`);

console.log('Seed completed!');
db.close();
