import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import initSqlJs, { Database, SqlValue } from 'sql.js';
import { fraudMLEngine, FraudAnalysisResult } from './mlEngine.js';
import { SAMPLE_BANKING_EMAILS } from './sampleEmails.js';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.resolve(DATA_DIR, 'fraudshield.sqlite');

export const DEMO_ACCOUNT_EMAIL = 'demo@fraudshield.app';
export const DEMO_ACCOUNT_PASSWORD = 'DemoUser@2026';

let dbInstance: Database | null = null;
let saveTimer: ReturnType<typeof setTimeout> | null = null;

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

export function hashToken(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

export function generateOtp(): string {
  return String(crypto.randomInt(100000, 999999));
}

export function verifyHashedOtp(otp: string, storedHash: string | null): boolean {
  if (!storedHash) return false;
  const incoming = hashToken(otp.trim());
  const a = Buffer.from(incoming, 'hex');
  const b = Buffer.from(storedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function generateUserId(): string {
  return `FS-USR-${crypto.randomInt(100000, 999999)}`;
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
}

export function persistDb() {
  if (!dbInstance) return;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      ensureDataDir();
      if (DB_PATH.startsWith(DATA_DIR + path.sep)) {
        const data = dbInstance!.export();
        fs.writeFileSync(DB_PATH, Buffer.from(data));
      }
    } catch (err) {
      console.error('Failed to persist SQLite database:', err);
    }
  }, 60);
}

function flushPersistNow() {
  if (!dbInstance) return;
  ensureDataDir();
  if (DB_PATH.startsWith(DATA_DIR + path.sep)) {
    const data = dbInstance.export();
    fs.writeFileSync(DB_PATH, Buffer.from(data));
  }
}

export function queryAll<T = Record<string, unknown>>(db: Database, sql: string, params: SqlValue[] = []): T[] {
  const stmt = db.prepare(sql);
  try {
    stmt.bind(params);
    const rows: T[] = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject() as T);
    }
    return rows;
  } finally {
    stmt.free();
  }
}

export function queryOne<T = Record<string, unknown>>(db: Database, sql: string, params: SqlValue[] = []): T | null {
  const rows = queryAll<T>(db, sql, params);
  return rows.length > 0 ? rows[0] : null;
}

export function runSql(db: Database, sql: string, params: SqlValue[] = []) {
  db.run(sql, params);
  persistDb();
}

export async function getDb(): Promise<Database> {
  if (dbInstance) return dbInstance;

  ensureDataDir();
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH) && DB_PATH.startsWith(DATA_DIR + path.sep)) {
    const fileBuf = fs.readFileSync(DB_PATH);
    dbInstance = new SQL.Database(new Uint8Array(fileBuf));
  } else {
    dbInstance = new SQL.Database();
  }

  initSchema(dbInstance);
  seedDemoAccountIfMissing(dbInstance);
  flushPersistNow();
  return dbInstance;
}

function initSchema(db: Database) {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      phone TEXT DEFAULT '',
      is_verified INTEGER NOT NULL DEFAULT 0,
      demo_otp_hash TEXT,
      demo_otp_preview TEXT,
      demo_otp_expires_at TEXT,
      gmail_mode TEXT NOT NULL DEFAULT 'none',
      gmail_connected_email TEXT,
      gmail_connected_at TEXT,
      avatar_url TEXT,
      auto_flag_threshold INTEGER NOT NULL DEFAULT 65,
      strict_url_scan INTEGER NOT NULL DEFAULT 1,
      email_alerts_enabled INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      remember_me INTEGER NOT NULL DEFAULT 0,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS password_resets (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      otp_hash TEXT NOT NULL,
      otp_preview TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS investigations (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      source TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      sender_email TEXT NOT NULL,
      sender_domain TEXT NOT NULL,
      subject TEXT NOT NULL,
      body TEXT NOT NULL,
      received_date TEXT NOT NULL,
      banking_category TEXT NOT NULL,
      is_banking_email INTEGER NOT NULL DEFAULT 1,
      risk_score INTEGER NOT NULL,
      verdict TEXT NOT NULL,
      confidence INTEGER NOT NULL,
      ml_naive_bayes_score INTEGER NOT NULL,
      ml_logistic_score INTEGER NOT NULL,
      ml_heuristic_score INTEGER NOT NULL,
      extracted_urls_json TEXT NOT NULL,
      extracted_ref_ids_json TEXT NOT NULL,
      extracted_amounts_json TEXT NOT NULL,
      red_flags_json TEXT NOT NULL,
      positive_signals_json TEXT NOT NULL,
      top_features_json TEXT NOT NULL,
      recommendations_json TEXT NOT NULL,
      transaction_risk_score INTEGER NOT NULL DEFAULT 0,
      transaction_status TEXT NOT NULL DEFAULT 'Pending Review',
      transaction_details_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      investigation_id TEXT,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_inv_user ON investigations(user_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_notif_user ON notifications(user_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_sess_user ON sessions(user_id);
  `);
}

export function insertInvestigationRecord(
  db: Database,
  userId: string,
  source: string,
  analysis: FraudAnalysisResult,
  overrideCreatedAt?: string
): string {
  const id = generateId('INV');
  const createdAt = overrideCreatedAt || new Date().toISOString();
  const initialTxnStatus =
    analysis.verdict === 'High-Risk Phishing'
      ? 'Flagged'
      : analysis.verdict === 'Genuine'
        ? 'Verified Safe'
        : 'Pending Review';

  runSql(
    db,
    `INSERT INTO investigations (
      id, user_id, source, sender_name, sender_email, sender_domain, subject, body,
      received_date, banking_category, is_banking_email, risk_score, verdict, confidence,
      ml_naive_bayes_score, ml_logistic_score, ml_heuristic_score,
      extracted_urls_json, extracted_ref_ids_json, extracted_amounts_json,
      red_flags_json, positive_signals_json, top_features_json, recommendations_json,
      transaction_risk_score, transaction_status, transaction_details_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      userId,
      source,
      analysis.senderName,
      analysis.senderEmail,
      analysis.senderDomain,
      analysis.subject,
      analysis.body,
      analysis.receivedDate,
      analysis.bankingCategory,
      analysis.isBankingEmail ? 1 : 0,
      analysis.riskScore,
      analysis.verdict,
      analysis.confidence,
      analysis.mlBreakdown.naiveBayesScore,
      analysis.mlBreakdown.logisticRegressionScore,
      analysis.mlBreakdown.heuristicScore,
      JSON.stringify(analysis.extractedUrls),
      JSON.stringify(analysis.extractedRefIds),
      JSON.stringify(analysis.extractedAmounts),
      JSON.stringify(analysis.redFlags),
      JSON.stringify(analysis.positiveSignals),
      JSON.stringify(analysis.topFeatures),
      JSON.stringify(analysis.recommendations),
      analysis.transactionDetails.riskScore,
      initialTxnStatus,
      JSON.stringify(analysis.transactionDetails),
      createdAt
    ]
  );

  // Create relevant notification for user
  if (analysis.verdict === 'High-Risk Phishing') {
    createNotification(
      db,
      userId,
      'high_risk',
      'High-risk phishing email detected',
      `"${analysis.subject}" from ${analysis.senderEmail} scored ${analysis.riskScore}/100 risk. Review transaction safeguards immediately.`,
      id,
      createdAt
    );
  } else if (analysis.verdict === 'Suspicious') {
    createNotification(
      db,
      userId,
      'suspicious',
      'Suspicious banking email flagged',
      `"${analysis.subject}" from ${analysis.senderDomain} triggered caution signals (${analysis.riskScore}/100).`,
      id,
      createdAt
    );
  }

  return id;
}

export function createNotification(
  db: Database,
  userId: string,
  type: 'high_risk' | 'suspicious' | 'info' | 'security',
  title: string,
  message: string,
  investigationId: string | null = null,
  createdAt?: string
) {
  runSql(
    db,
    `INSERT INTO notifications (id, user_id, type, title, message, investigation_id, is_read, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 0, ?)`,
    [generateId('NTF'), userId, type, title, message, investigationId, createdAt || new Date().toISOString()]
  );
}

export interface SafeUserRow {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  isVerified: boolean;
  gmailMode: 'none' | 'demo' | 'real';
  gmailConnectedEmail: string | null;
  gmailConnectedAt: string | null;
  avatarUrl: string | null;
  autoFlagThreshold: number;
  strictUrlScan: boolean;
  emailAlertsEnabled: boolean;
  createdAt: string;
}

export function serializeUser(row: Record<string, unknown>): SafeUserRow {
  return {
    id: String(row.id),
    fullName: String(row.full_name),
    email: String(row.email),
    phone: String(row.phone || ''),
    isVerified: Number(row.is_verified) === 1,
    gmailMode: (row.gmail_mode as 'none' | 'demo' | 'real') || 'none',
    gmailConnectedEmail: row.gmail_connected_email ? String(row.gmail_connected_email) : null,
    gmailConnectedAt: row.gmail_connected_at ? String(row.gmail_connected_at) : null,
    avatarUrl: row.avatar_url ? String(row.avatar_url) : null,
    autoFlagThreshold: Number(row.auto_flag_threshold ?? 65),
    strictUrlScan: Number(row.strict_url_scan ?? 1) === 1,
    emailAlertsEnabled: Number(row.email_alerts_enabled ?? 1) === 1,
    createdAt: String(row.created_at)
  };
}

export function serializeInvestigation(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    source: String(row.source),
    senderName: String(row.sender_name),
    senderEmail: String(row.sender_email),
    senderDomain: String(row.sender_domain),
    subject: String(row.subject),
    body: String(row.body),
    receivedDate: String(row.received_date),
    bankingCategory: String(row.banking_category),
    isBankingEmail: Number(row.is_banking_email) === 1,
    riskScore: Number(row.risk_score),
    verdict: String(row.verdict) as 'Genuine' | 'Suspicious' | 'High-Risk Phishing',
    confidence: Number(row.confidence),
    mlBreakdown: {
      naiveBayesScore: Number(row.ml_naive_bayes_score),
      logisticRegressionScore: Number(row.ml_logistic_score),
      heuristicScore: Number(row.ml_heuristic_score)
    },
    extractedUrls: JSON.parse(String(row.extracted_urls_json || '[]')),
    extractedRefIds: JSON.parse(String(row.extracted_ref_ids_json || '[]')),
    extractedAmounts: JSON.parse(String(row.extracted_amounts_json || '[]')),
    redFlags: JSON.parse(String(row.red_flags_json || '[]')),
    positiveSignals: JSON.parse(String(row.positive_signals_json || '[]')),
    topFeatures: JSON.parse(String(row.top_features_json || '[]')),
    recommendations: JSON.parse(String(row.recommendations_json || '[]')),
    transactionRiskScore: Number(row.transaction_risk_score || 0),
    transactionStatus: String(row.transaction_status || 'Pending Review'),
    transactionDetails: JSON.parse(String(row.transaction_details_json || '{}')),
    createdAt: String(row.created_at)
  };
}

function seedDemoAccountIfMissing(db: Database) {
  const existing = queryOne(db, 'SELECT id FROM users WHERE email = ?', [DEMO_ACCOUNT_EMAIL]);
  if (existing) return;

  const demoUserId = 'FS-USR-100001';
  const now = new Date().toISOString();

  db.run(
    `INSERT INTO users (
      id, full_name, email, password_hash, phone, is_verified,
      gmail_mode, gmail_connected_email, gmail_connected_at,
      avatar_url, auto_flag_threshold, strict_url_scan, email_alerts_enabled,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, 1, 'demo', 'aarav.mehta.demo@gmail.com', ?, '/src/assets/images/avatar_demo_user_1798012541821.jpg', 65, 1, 1, ?, ?)`,
    [
      demoUserId,
      'Aarav Mehta',
      DEMO_ACCOUNT_EMAIL,
      hashPassword(DEMO_ACCOUNT_PASSWORD),
      '+91 98201 44510',
      now,
      '2026-12-10T08:00:00Z',
      now
    ]
  );

  // Seed 6 realistic analyzed banking emails spanning genuine, suspicious & high-risk
  const seedIds = ['SMP-101', 'SMP-102', 'SMP-103', 'SMP-104', 'SMP-105', 'SMP-107', 'SMP-108'];
  const dayOffsets = [0, 0, 1, 2, 3, 4, 5];

  seedIds.forEach((sid, idx) => {
    const sample = SAMPLE_BANKING_EMAILS.find((e) => e.id === sid);
    if (!sample) return;
    const analysis = fraudMLEngine.analyzeEmail({
      senderName: sample.senderName,
      senderEmail: sample.senderEmail,
      subject: sample.subject,
      body: sample.body,
      receivedDate: sample.receivedDate
    });
    const ts = new Date(Date.now() - dayOffsets[idx] * 86400000 - idx * 1800000).toISOString();
    insertInvestigationRecord(db, demoUserId, 'demo_gmail', analysis, ts);
  });

  createNotification(
    db,
    demoUserId,
    'security',
    'Simulated Gmail inbox connected',
    'Demo connection active for aarav.mehta.demo@gmail.com. Sample banking messages are ready for investigation.',
    null,
    new Date(Date.now() - 86400000 * 2).toISOString()
  );
}
