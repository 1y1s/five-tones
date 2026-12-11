/**
 * db.js —— 数据库连接池
 *
 * 作用：把「连接 MySQL」这件事集中在一个文件里。
 * 其它文件只 require 这个文件拿 pool，不用关心账号密码。
 *
 * 关键概念：
 *   - 连接池（pool）：预先保持若干条连接，反复复用，比每次请求都新建连接快很多。
 *   - 参数化查询：SQL 里写 ? 占位，值通过数组传入，可以彻底防住 SQL 注入。
 */
require('dotenv').config();

const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'five_tones',
  waitForConnections: true,
  connectionLimit: 10,     // 最多同时 10 条连接
  queueLimit: 0,
  charset: 'utf8mb4',      // 存中文必须 utf8mb4
  dateStrings: true,       // 时间直接返回字符串，避免时区偏差
});

/** 测试连通性，启动时调用，失败时给出人能看懂的提示 */
async function testConnection() {
  const conn = await pool.getConnection();
  try {
    await conn.query('SELECT 1');
  } finally {
    conn.release();
  }
}

module.exports = { pool, testConnection };