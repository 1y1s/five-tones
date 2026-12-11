/**
 * routes/feedback.js —— "联系我们"反馈弹窗的数据接口
 *
 *   POST /api/feedback   { name, email, type, content, rating }   游客也能提交
 *   GET  /api/feedback   查看最近 50 条（作业演示用；正式项目应加管理员权限）
 */
const express = require('express');
const { pool } = require('../db');

const router = express.Router();

router.post('/', async (req, res, next) => {
  try {
    const name = String(req.body.name || '匿名用户').trim().slice(0, 50) || '匿名用户';
    const email = String(req.body.email || '未提供').trim().slice(0, 120) || '未提供';
    const type = String(req.body.type || '其他').trim().slice(0, 30) || '其他';
    const content = String(req.body.content || '').trim();
    const rating = String(req.body.rating || '未评分').slice(0, 10);

    if (!content) {
      return res.status(400).json({ success: false, message: '请填写反馈内容' });
    }
    if (content.length > 500) {
      return res.status(400).json({ success: false, message: '反馈内容不能超过 500 字' });
    }

    await pool.query(
      `INSERT INTO feedback (user_id, name, email, type, content, rating)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.session.userId || null, name, email, type, content, rating]
    );

    res.status(201).json({ success: true });
  } catch (err) { next(err); }
});

router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, name, email, type, content, rating, created_at
         FROM feedback ORDER BY created_at DESC LIMIT 50`
    );
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
});

module.exports = router;