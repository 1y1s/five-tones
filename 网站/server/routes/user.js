/**
 * routes/user.js —— 登录后才能用的数据接口
 *
 *   POST   /api/favorites            添加收藏 { type, id, data }
 *   DELETE /api/favorites/:type/:id  取消收藏
 *   POST   /api/history              记录一次浏览 { type, id, data }
 *   DELETE /api/history              清空历史
 *   POST   /api/downloads            记录一次下载 { type, id, data }
 *   PUT    /api/settings             保存设置
 *
 * 涉及"改数据"的接口都加了 requireLogin，未登录一律 401。
 */
const express = require('express');
const { pool } = require('../db');
const { requireLogin } = require('../middleware/auth');

const router = express.Router();
// 注意：这里不能写 router.use(requireLogin)，
// 否则它会拦下所有 /api/* 请求（包括 /api/feedback 和 /api/auth），
// 所以每个需要登录的接口单独挂 requireLogin。

const TYPES = new Set(['song', 'instrument']);

/** 校验并规范化前端传来的收藏/历史对象 */
function normalizeItem(body) {
  const type = String(body.type || '');
  const id = String(body.id || '').trim();
  if (!TYPES.has(type) || !id) return null;
  if (id.length > 100) return null;
  const data = body.data && typeof body.data === 'object' ? body.data : null;
  return { type, id, data: data ? JSON.stringify(data) : null };
}

/* ---------------- 收藏 ---------------- */
router.post('/favorites', requireLogin, async (req, res, next) => {
  try {
    const item = normalizeItem(req.body);
    if (!item) return res.status(400).json({ success: false, message: '参数不合法' });

    // INSERT IGNORE：重复收藏时不报错，直接忽略
    await pool.query(
      `INSERT IGNORE INTO favorites (user_id, item_type, item_id, item_data)
       VALUES (?, ?, ?, ?)`,
      [req.session.userId, item.type, item.id, item.data]
    );
    res.json({ success: true });
  } catch (err) { next(err); }
});

router.delete('/favorites/:type/:id', requireLogin, async (req, res, next) => {
  try {
    const { type } = req.params;
    // Express 已经自动做过 URL 解码，这里直接使用即可
    const id = req.params.id;
    if (!TYPES.has(type)) return res.status(400).json({ success: false, message: '类型不合法' });

    await pool.query(
      'DELETE FROM favorites WHERE user_id = ? AND item_type = ? AND item_id = ?',
      [req.session.userId, type, id]
    );
    res.json({ success: true });
  } catch (err) { next(err); }
});

/* ---------------- 浏览历史 ---------------- */
router.post('/history', requireLogin, async (req, res, next) => {
  try {
    const item = normalizeItem(req.body);
    if (!item) return res.status(400).json({ success: false, message: '参数不合法' });

    const userId = req.session.userId;

    // 同一对象只保留最新一条：先删旧记录再插入
    await pool.query(
      'DELETE FROM history WHERE user_id = ? AND item_type = ? AND item_id = ?',
      [userId, item.type, item.id]
    );
    await pool.query(
      'INSERT INTO history (user_id, item_type, item_id, item_data) VALUES (?, ?, ?, ?)',
      [userId, item.type, item.id, item.data]
    );

    // 只保留最近 50 条（对应前端原来的 slice(0,50)）
    // 写法说明：先查出"第 51 条及以后"的 id，再按 id 删除。
    // 这样既兼容 MySQL 5.5（老版本对同表子查询删除限制多），也比嵌套子查询好懂。
    const [oldRows] = await pool.query(
      'SELECT id FROM history WHERE user_id = ? ORDER BY viewed_at DESC, id DESC LIMIT 1000 OFFSET 50',
      [userId]
    );
    if (oldRows.length > 0) {
      await pool.query('DELETE FROM history WHERE id IN (?)', [oldRows.map(r => r.id)]);
    }

    res.json({ success: true });
  } catch (err) { next(err); }
});

router.delete('/history', requireLogin, async (req, res, next) => {
  try {
    await pool.query('DELETE FROM history WHERE user_id = ?', [req.session.userId]);
    res.json({ success: true });
  } catch (err) { next(err); }
});

/* ---------------- 下载记录 ---------------- */
router.post('/downloads', requireLogin, async (req, res, next) => {
  try {
    const item = normalizeItem(req.body);
    if (!item) return res.status(400).json({ success: false, message: '参数不合法' });

    await pool.query(
      'INSERT INTO downloads (user_id, item_type, item_id, item_data) VALUES (?, ?, ?, ?)',
      [req.session.userId, item.type, item.id, item.data]
    );
    res.json({ success: true });
  } catch (err) { next(err); }
});

/* ---------------- 设置 ---------------- */
router.put('/settings', requireLogin, async (req, res, next) => {
  try {
    const theme = String(req.body.theme || 'light').slice(0, 20);
    const autoPlay = req.body.autoPlay ? 1 : 0;
    const notifications = req.body.notifications ? 1 : 0;
    let volume = Number(req.body.volume);
    if (!Number.isFinite(volume)) volume = 0.7;
    volume = Math.min(1, Math.max(0, volume));

    await pool.query(
      `INSERT INTO user_settings (user_id, theme, auto_play, notifications, volume)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         theme = VALUES(theme),
         auto_play = VALUES(auto_play),
         notifications = VALUES(notifications),
         volume = VALUES(volume)`,
      [req.session.userId, theme, autoPlay, notifications, volume]
    );
    res.json({ success: true });
  } catch (err) { next(err); }
});

module.exports = router;