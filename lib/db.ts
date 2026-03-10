'use server';

import type { Database as BunDatabase } from 'bun:sqlite';
import { mkdir } from 'fs/promises';
import { dirname } from 'path';

const DB_PATH = 'data/app.db';

let db: BunDatabase | null = null;

async function initDb() {
  if (db) return db;

  // Import only at runtime
  const { Database } = await import('bun:sqlite');

  // Ensure data directory exists
  await mkdir(dirname(DB_PATH), { recursive: true });

  db = new Database(DB_PATH);

  // Enable WAL mode for better concurrency
  db.run('PRAGMA journal_mode = WAL');

  // Create all required tables
  db.run(`
    CREATE TABLE IF NOT EXISTS user (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      emailVerified INTEGER NOT NULL DEFAULT 0,
      image TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS session (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      token TEXT NOT NULL UNIQUE,
      expiresAt TEXT NOT NULL,
      ipAddress TEXT,
      userAgent TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (userId) REFERENCES user(id)
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS account (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      accountId TEXT NOT NULL,
      providerId TEXT NOT NULL,
      accessToken TEXT,
      refreshToken TEXT,
      accessTokenExpiresAt TEXT,
      refreshTokenExpiresAt TEXT,
      scope TEXT,
      idToken TEXT,
      password TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (userId) REFERENCES user(id)
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS verification (
      id TEXT PRIMARY KEY,
      identifier TEXT NOT NULL,
      value TEXT NOT NULL,
      expiresAt TEXT NOT NULL,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      content_json TEXT NOT NULL,
      is_public INTEGER NOT NULL DEFAULT 0,
      public_slug TEXT UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES user(id)
    );
  `);

  // Create indexes
  db.run(`CREATE INDEX IF NOT EXISTS idx_notes_user_id ON notes(user_id);`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_notes_public_slug ON notes(public_slug);`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_notes_is_public ON notes(is_public);`);

  return db;
}

export async function getDb() {
  return initDb();
}

export async function query<T>(sql: string, params?: any[]): Promise<T[]> {
  const database = await getDb();
  const stmt = database.prepare(sql);
  if (params) {
    return stmt.all(...params) as T[];
  }
  return stmt.all() as T[];
}

export async function get<T>(sql: string, params?: any[]): Promise<T | undefined> {
  const database = await getDb();
  const stmt = database.prepare(sql);
  if (params) {
    return stmt.get(...params) as T | undefined;
  }
  return stmt.get() as T | undefined;
}

export async function run(sql: string, params?: any[]): Promise<void> {
  const database = await getDb();
  const stmt = database.prepare(sql);
  if (params) {
    stmt.run(...params);
  } else {
    stmt.run();
  }
}
