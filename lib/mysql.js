const mysql = require('mysql2/promise');

const MYSQL_HOST = process.env.MYSQL_HOST || '127.0.0.1';
const MYSQL_PORT = process.env.MYSQL_PORT ? Number(process.env.MYSQL_PORT) : 3306;
const MYSQL_USER = process.env.MYSQL_USER || process.env.DB_USER || 'root';
const MYSQL_PASSWORD = process.env.MYSQL_PASSWORD || process.env.DB_PASS || '';
const MYSQL_DATABASE = process.env.MYSQL_DATABASE || process.env.DB_NAME || 'aidamsole';

let cached = global.__mysql_pool;
if (!cached) {
  cached = global.__mysql_pool = { pool: null, initialized: false };
}

async function getPool() {
  if (cached.pool) return cached.pool;

  cached.pool = mysql.createPool({
    host: MYSQL_HOST,
    port: MYSQL_PORT,
    user: MYSQL_USER,
    password: MYSQL_PASSWORD,
    database: MYSQL_DATABASE,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

  // Ensure messages table exists
  if (!cached.initialized) {
    const createTableSql = `
      CREATE TABLE IF NOT EXISTS messages (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        company VARCHAR(255),
        agency VARCHAR(255),
        message TEXT,
        phone VARCHAR(50),
        teamSize VARCHAR(50),
        type VARCHAR(32) DEFAULT 'contact',
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;
    const conn = await cached.pool.getConnection();
    try {
      await conn.query(createTableSql);
    } finally {
      conn.release();
    }
    cached.initialized = true;
  }

  return cached.pool;
}

module.exports = getPool;

