/**
 * db-session-store.js —— 把"登录会话"存进 MySQL 的会话存储
 *
 * 【为什么需要它】
 * express-session 默认用 MemoryStore（存在进程内存里）。后果是：
 *   只要重启服务（关掉黑窗口再打开、改完代码重跑），内存清空，
 *   所有人的登录状态就没了——表现为"我明明登录了，一刷新又变游客"。
 *
 * 这个文件把会话 id 和会话内容写进 MySQL 的 sessions 表，
 * 重启服务后从数据库读回来，登录状态就不丢了。
 *
 * 【原理】
 * express-session 只需要一个"存储对象"，它规定了这个对象要提供几个方法：
 *   get(sid, cb)         按会话 id 取出会话对象
 *   set(sid, sess, cb)   保存/更新会话
 *   destroy(sid, cb)     删除会话（退出登录时调用）
 *   touch(sid, sess, cb) 只更新过期时间（用户还在活动时续期）
 * 我们继承 session.Store，用 mysql2 连接池实现这 4 个方法即可。
 *
 * 用到的表（首次启动会自动建，不需要手动导入）：
 *   sessions(sid, data, expires)
 *     sid      会话 id（浏览器 Cookie 里那个）
 *     data     整个会话对象的 JSON 字符串
 *     expires  过期时间戳（毫秒）
 */

const session = require('express-session');
const { pool } = require('./db');

class MySQLSessionStore extends session.Store {
  /**
   * @param {object} options
   * @param {number} options.ttl 会话有效期（毫秒），默认 2 小时，和 Cookie 的 maxAge 保持一致
   */
  constructor(options = {}) {
    super();
    this.table = options.table || 'sessions';
    this.ttl = options.ttl || 2 * 60 * 60 * 1000;
    this._setCount = 0;           // 用来控制"顺便清理过期数据"的频率
    this.ready = this._initTable();   // 建表（幂等，每次启动跑一次没关系）
  }

  /** 建表 + 清理过期会话 */
  async _initTable() {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS ${this.table} (
        sid VARCHAR(128) NOT NULL,
        data TEXT NOT NULL,
        expires BIGINT NOT NULL,
        PRIMARY KEY (sid),
        KEY idx_expires (expires)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    await this._prune();
  }

  /** 删除过期会话（不删也不影响正确性，只是表会越来越大） */
  async _prune() {
    try {
      await pool.query(`DELETE FROM ${this.table} WHERE expires < ?`, [Date.now()]);
    } catch (err) {
      console.warn('[会话存储] 清理过期会话失败：', err.message);
    }
  }

  /** 取会话 */
  get(sid, callback) {
    (async () => {
      await this.ready;
      const [rows] = await pool.query(
        `SELECT data FROM ${this.table} WHERE sid = ? AND expires > ?`,
        [sid, Date.now()]
      );
      if (!rows.length) return callback(null, null);
      try {
        return callback(null, JSON.parse(rows[0].data));
      } catch {
        // 数据坏了就当没有这个会话，别让整个请求崩掉
        return callback(null, null);
      }
    })().catch(err => callback(err));
  }

  /** 存会话（有就覆盖，没有就插入） */
  set(sid, sess, callback) {
    (async () => {
      await this.ready;
      // 过期时间优先用 Cookie 自带的过期时间，没有就用 ttl
      const cookieExpires = sess && sess.cookie && sess.cookie.expires;
      const expires = cookieExpires ? new Date(cookieExpires).getTime() : Date.now() + this.ttl;
      const data = JSON.stringify(sess);
      await pool.query(
        `REPLACE INTO ${this.table} (sid, data, expires) VALUES (?, ?, ?)`,
        [sid, data, expires]
      );
      // 每 50 次写操作顺手清一次过期数据
      if (++this._setCount % 50 === 0) this._prune();
      if (callback) callback(null);
    })().catch(err => { if (callback) callback(err); });
  }

  /** 销毁会话（退出登录） */
  destroy(sid, callback) {
    (async () => {
      await this.ready;
      await pool.query(`DELETE FROM ${this.table} WHERE sid = ?`, [sid]);
      if (callback) callback(null);
    })().catch(err => { if (callback) callback(err); });
  }

  /** 续期：用户还在活动，就把他这条会话的过期时间往后推 */
  touch(sid, sess, callback) {
    (async () => {
      await this.ready;
      const cookieExpires = sess && sess.cookie && sess.cookie.expires;
      const expires = cookieExpires ? new Date(cookieExpires).getTime() : Date.now() + this.ttl;
      await pool.query(`UPDATE ${this.table} SET expires = ? WHERE sid = ?`, [expires, sid]);
      if (callback) callback(null);
    })().catch(err => { if (callback) callback(err); });
  }

  /** 有没有被 express-session 用到不确定，实现一个不报错即可 */
  length(callback) {
    (async () => {
      await this.ready;
      const [rows] = await pool.query(`SELECT COUNT(*) AS n FROM ${this.table} WHERE expires > ?`, [Date.now()]);
      callback(null, rows[0].n);
    })().catch(err => callback(err));
  }

  /** 清空全部会话 */
  clear(callback) {
    (async () => {
      await this.ready;
      await pool.query(`DELETE FROM ${this.table}`);
      if (callback) callback(null);
    })().catch(err => { if (callback) callback(err); });
  }
}

module.exports = MySQLSessionStore;