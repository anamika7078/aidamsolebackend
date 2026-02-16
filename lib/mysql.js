const mysql = require('mysql2/promise');

const MYSQL_HOST = '127.0.0.1';
const MYSQL_PORT = 3306;
const MYSQL_USER = 'root';
const MYSQL_PASSWORD = '';
const MYSQL_DATABASE = 'aidamsole';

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
    const createMessagesTableSql = `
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
    const createUsersTableSql = `
      CREATE TABLE IF NOT EXISTS users (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(32) DEFAULT 'user',
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;
    const createCmsTableSql = (tableName) => `
      CREATE TABLE IF NOT EXISTS ${tableName} (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        subtitle VARCHAR(255),
        status VARCHAR(32) DEFAULT 'draft',
        content TEXT,
        meta JSON NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;
    const conn = await cached.pool.getConnection();
    try {
      await conn.query(createMessagesTableSql);
      await conn.query(createUsersTableSql);
      await conn.query(createCmsTableSql('cms_case_studies'));
      await conn.query(createCmsTableSql('cms_leadership'));
      await conn.query(createCmsTableSql('cms_featured_work'));
      await conn.query(createCmsTableSql('cms_intelligence_briefing'));
      await conn.query(createCmsTableSql('cms_testimonials'));
      await conn.query(createCmsTableSql('cms_settings'));
    } finally {
      conn.release();
    }
    cached.initialized = true;
  }

  return cached.pool;
}

module.exports = getPool;

