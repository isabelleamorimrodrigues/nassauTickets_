const path = require("path");
const fs = require("fs");
const Database = require("better-sqlite3");

const dataDir = path.resolve(__dirname, "../../data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, "nassau_tickets.sqlite");
const db = new Database(dbPath);

// Helpers compatíveis com async/await
async function run(sql, params = []) {
  const comando = sql.trim().toUpperCase();

  // Suporta comandos de transação enviados como string SQL
  if (comando === "BEGIN IMMEDIATE TRANSACTION" || comando === "BEGIN TRANSACTION") {
    db.exec("BEGIN IMMEDIATE");
    return { lastID: null, changes: 0 };
  }
  if (comando === "COMMIT") {
    db.exec("COMMIT");
    return { lastID: null, changes: 0 };
  }
  if (comando === "ROLLBACK") {
    db.exec("ROLLBACK");
    return { lastID: null, changes: 0 };
  }

  const stmt = db.prepare(sql);
  const info = stmt.run(...params);
  return {
    lastID: info.lastInsertRowid,
    changes: info.changes
  };
}

async function get(sql, params = []) {
  const stmt = db.prepare(sql);
  const row = stmt.get(...params);
  return row || null;
}

async function all(sql, params = []) {
  const stmt = db.prepare(sql);
  const rows = stmt.all(...params);
  return rows || [];
}

async function inicializarBanco() {
  await run(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      matricula TEXT NOT NULL UNIQUE,
      nome TEXT NOT NULL,
      perfil TEXT NOT NULL CHECK (perfil IN ('ATENDENTE', 'GESTOR')),
      senha_hash TEXT NOT NULL,
      ativo INTEGER NOT NULL DEFAULT 1,
      criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS guiches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL UNIQUE,
      ativo INTEGER NOT NULL DEFAULT 1
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS senhas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      numero TEXT NOT NULL UNIQUE,
      tipo TEXT NOT NULL CHECK (tipo IN ('SP', 'SE', 'SG')),
      estado TEXT NOT NULL DEFAULT 'AGUARDANDO' CHECK (
        estado IN (
          'EMITIDA',
          'AGUARDANDO',
          'CHAMADA',
          'CHAMADA_NOVAMENTE',
          'EM_ATENDIMENTO',
          'ATENDIDA',
          'NÃO_COMPARECEU'
        )
      ),
      guiche TEXT,
      chamadas INTEGER NOT NULL DEFAULT 0,
      emitida_em TEXT NOT NULL,
      primeira_chamada_em TEXT,
      segunda_chamada_em TEXT,
      ultima_chamada_em TEXT,
      iniciado_em TEXT,
      atendido_em TEXT,
      duracao_segundos INTEGER,
      data_referencia TEXT NOT NULL
    )
  `);

  await run(`
    CREATE INDEX IF NOT EXISTS idx_senhas_data_estado_tipo
    ON senhas (data_referencia, estado, tipo)
  `);

  await run(`
    CREATE INDEX IF NOT EXISTS idx_senhas_ultima_chamada
    ON senhas (ultima_chamada_em)
  `);

  // Usuários iniciais de teste
  await run(
    `INSERT OR IGNORE INTO usuarios (matricula, nome, perfil, senha_hash)
     VALUES (?, ?, ?, ?)`,
    ["ATD01", "Atendente Padrão", "ATENDENTE", "123"]
  );

  await run(
    `INSERT OR IGNORE INTO usuarios (matricula, nome, perfil, senha_hash)
     VALUES (?, ?, ?, ?)`,
    ["GES01", "Gestor Padrão", "GESTOR", "123"]
  );

  // Guichês iniciais
  for (const nomeGuiche of ["Guichê 01", "Guichê 02", "Guichê 03"]) {
    await run(
      `INSERT OR IGNORE INTO guiches (nome, ativo) VALUES (?, 1)`,
      [nomeGuiche]
    );
  }

  console.log("Banco SQLite inicializado em:", dbPath);
}

module.exports = {
  db,
  run,
  get,
  all,
  inicializarBanco
};