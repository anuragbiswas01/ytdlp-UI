import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'ytdlp.db');
const downloadsDir = path.join(__dirname, 'downloads');

if (!fs.existsSync(downloadsDir)) {
  fs.mkdirSync(downloadsDir, { recursive: true });
}

sqlite3.verbose();
const db = new sqlite3.Database(dbPath);

// Promise helpers for clean async database operations
export function runQuery(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve({ lastInsertRowid: this.lastID, changes: this.changes });
    });
  });
}

export function getQuery(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

export function allQuery(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows || []);
    });
  });
}

// Initialize database schema & seed default admin credentials
export async function initDb() {
  return new Promise((resolve, reject) => {
    db.serialize(async () => {
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'user',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
      `);

      db.run(`
        CREATE TABLE IF NOT EXISTS downloads (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          url TEXT NOT NULL,
          title TEXT NOT NULL DEFAULT 'Fetching info...',
          thumbnail TEXT DEFAULT '',
          format TEXT NOT NULL DEFAULT 'bestvideo+bestaudio/best',
          status TEXT NOT NULL DEFAULT 'queued',
          progress REAL DEFAULT 0,
          speed TEXT DEFAULT '0 KB/s',
          eta TEXT DEFAULT '00:00',
          file_path TEXT DEFAULT '',
          file_size TEXT DEFAULT '0 B',
          error TEXT DEFAULT '',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          completed_at DATETIME,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
      `);

      db.run(`
        CREATE TABLE IF NOT EXISTS user_settings (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER UNIQUE NOT NULL,
          encrypt_filename INTEGER DEFAULT 0,
          mask_extension INTEGER DEFAULT 0,
          default_quality TEXT DEFAULT 'best',
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
      `, async (err) => {
        if (err) return reject(err);
        
        // Auto-seed default admin account if users table is empty
        try {
          const userCount = await getQuery('SELECT COUNT(*) as count FROM users');
          if (userCount && userCount.count === 0) {
            const defaultPassword = 'adminpassword';
            const salt = await bcrypt.genSalt(10);
            const passwordHash = await bcrypt.hash(defaultPassword, salt);

            const result = await runQuery(
              'INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)',
              ['admin', passwordHash, 'admin']
            );

            await runQuery(
              'INSERT INTO user_settings (user_id, encrypt_filename, mask_extension, default_quality) VALUES (?, 0, 0, ?)',
              [result.lastInsertRowid, 'best']
            );

            console.log('----------------------------------------------------');
            console.log('🔑 Auto-Seeded Default Administrator Account:');
            console.log('   Username: admin');
            console.log('   Password: adminpassword');
            console.log('----------------------------------------------------');
          }
          resolve();
        } catch (seedErr) {
          console.error('Failed to seed default admin user:', seedErr);
          resolve();
        }
      });
    });
  });
}

export default db;
