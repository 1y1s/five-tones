/**
 * routes/auth.js —— 登录 / 注册 / 退出 / 当前用户
 *
 * 支持的四种登录方式：
 *   1) 邮箱 + 密码        POST /api/auth/register 、 POST /api/auth/login
 *   2) 手机号 + 验证码    POST /api/auth/sms/send 、 POST /api/auth/sms/login
 *   3) QQ 授权登录        POST /api/auth/oauth/mock/authorize → POST /api/auth/oauth/mock/token
 *   4) 微信授权登录       同上，provider 换成 wechat
 *
 * 关于 3) 和 4) 的说明（重要，写报告时可以直接用）：
 *   真正的 QQ / 微信 登录叫 OAuth 2.0 授权码模式，完整链路是：
 *       用户点"QQ登录" → 跳到 QQ 的授权页（域名 graph.qq.com）
 *       → 用户同意 → QQ 带一个 code 跳回你的网站
 *       → 你的服务器拿 code + AppID + AppSecret 去换 access_token
 *       → 再用 access_token 换 openid（用户的唯一编号）→ 建账号、写会话
 *   这套流程必须有：① 在 QQ 互联 / 微信开放平台注册应用拿到 AppID、AppSecret
 *                  ② 一个公网能访问的备案回调域名
 *   本地作业环境这两样都没有，所以本文件实现的是"同一个流程、但授权页在本地"的
 *   演示版本（mock）。等你以后有了 AppID，只要把 mock/authorize 换成真实的跳转地址、
 *   把 mock/token 里生成 openid 的那行换成"调用 QQ 接口换 openid"即可，
 *   其余代码（建账号、写 session、返回用户信息）一行都不用改。
 */
const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { pool } = require('../db');
const { requireLogin } = require('../middleware/auth');

const router = express.Router();

/* ==================== 常量与工具 ==================== */

// 邮箱格式校验（够用即可，不追求完全符合 RFC）
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// 中国大陆手机号：1 开头，第二位 3-9，共 11 位
const PHONE_RE = /^1[3-9]\d{9}$/;

// 第三方登录方式（provider → 中文名）
const PROVIDERS = { qq: 'QQ', wechat: '微信' };

/**
 * 演示用的"授权码"暂存区。
 * 真实项目里这个 code 由 QQ/微信 的服务器生成，我们只需要接收；
 * 本地演示就由我们自己生成，存在内存里，60 秒内有效、只能使用一次。
 */
const oauthCodes = new Map();

/** 手机号打码：138****8000，避免把完整号码发回前端 */
function maskPhone(phone) {
  if (!phone || phone.length < 7) return phone || '';
  return phone.slice(0, 3) + '****' + phone.slice(-4);
}

/** 第三方 openid 打码 */
function maskOpenid(openid) {
  if (!openid) return '';
  return openid.slice(0, 8) + '...';
}

/** 第三方登录的默认昵称，例如 "QQ用户8f3a"、"手机用户7892" */
function defaultName(provider, identifier) {
  const prefix = PROVIDERS[provider] || (provider === 'phone' ? '手机' : '用户');
  return `${prefix}用户${String(identifier).slice(-4)}`;
}

/**
 * 模拟第三方平台返回的 openid。
 * 用昵称做哈希，保证"同一个昵称再登录还是同一个账号"，
 * 这样你才能验证"换浏览器 / 重新打开，收藏还在"。
 */
function mockOpenid(provider, nickname) {
  const seed = `${provider}:${nickname || 'guest'}`;
  const hash = crypto.createHash('md5').update(seed).digest('hex').slice(0, 12);
  return `mock_${provider}_${hash}`;
}

/* ==================== 拼装前端需要的用户对象 ==================== */

/**
 * 把数据库里的散装数据拼成前端需要的用户对象
 * 前端 user-data.js 期望的结构：
 * { id, username, email, phone, loginProvider, identities[],
 *   favorites:[{type,id,data,addedAt}], history:[...], downloads:[...], settings:{...} }
 */
async function loadProfile(userId) {
  const [[user]] = await pool.query(
    'SELECT id, username, email, created_at FROM users WHERE id = ?',
    [userId]
  );
  if (!user) return null;

  const [favRows] = await pool.query(
    `SELECT item_type, item_id, item_data, created_at
       FROM favorites WHERE user_id = ? ORDER BY created_at DESC`,
    [userId]
  );
  const [hisRows] = await pool.query(
    `SELECT item_type, item_id, item_data, viewed_at
       FROM history WHERE user_id = ? ORDER BY viewed_at DESC LIMIT 50`,
    [userId]
  );
  const [dlRows] = await pool.query(
    `SELECT item_type, item_id, item_data, downloaded_at
       FROM downloads WHERE user_id = ? ORDER BY downloaded_at DESC`,
    [userId]
  );
  const [[setting]] = await pool.query(
    'SELECT theme, auto_play, notifications, volume FROM user_settings WHERE user_id = ?',
    [userId]
  );
  const [idRows] = await pool.query(
    'SELECT provider, identifier, nickname FROM user_identities WHERE user_id = ?',
    [userId]
  );

  const parse = (v) => {
    if (!v) return null;
    if (typeof v === 'object') return v;      // mysql2 有时已自动解析 JSON
    try { return JSON.parse(v); } catch { return null; }
  };

  // 主登录方式：优先取非邮箱身份（手机/QQ/微信），没有则算邮箱登录
  const mainIdentity = idRows.find(r => r.provider !== 'email') || idRows[0] || null;
  const phoneRow = idRows.find(r => r.provider === 'phone');

  return {
    id: String(user.id),
    username: user.username,
    email: user.email,
    phone: phoneRow ? maskPhone(phoneRow.identifier) : null,
    loginProvider: mainIdentity ? mainIdentity.provider : 'email',
    identities: idRows.map(r => ({
      provider: r.provider,
      label: PROVIDERS[r.provider] || (r.provider === 'phone' ? '手机号' : '邮箱'),
      identifier: r.provider === 'phone' ? maskPhone(r.identifier)
                : r.provider === 'email' ? r.identifier
                : maskOpenid(r.identifier),
    })),
    favorites: favRows.map(r => ({
      type: r.item_type,
      id: r.item_id,
      data: parse(r.item_data),
      addedAt: r.created_at,
    })),
    history: hisRows.map(r => ({
      type: r.item_type,
      id: r.item_id,
      data: parse(r.item_data),
      viewedAt: r.viewed_at,
    })),
    downloads: dlRows.map(r => ({
      type: r.item_type,
      id: r.item_id,
      data: parse(r.item_data),
      downloadedAt: r.downloaded_at,
    })),
    settings: setting
      ? {
          theme: setting.theme,
          autoPlay: !!setting.auto_play,
          notifications: !!setting.notifications,
          volume: Number(setting.volume),
          language: 'zh-CN',
        }
      : { theme: 'light', autoPlay: false, notifications: true, volume: 0.7, language: 'zh-CN' },
  };
}

/* ==================== 账号查找 / 创建 ==================== */

/**
 * 按"登录方式 + 标识"找用户；找不到就自动建一个（这就是所谓的"免注册登录"）。
 * 手机号验证码登录、QQ/微信登录都走这一个函数。
 */
async function findOrCreateIdentityUser(provider, identifier, nickname) {
  const [rows] = await pool.query(
    'SELECT user_id FROM user_identities WHERE provider = ? AND identifier = ?',
    [provider, identifier]
  );
  if (rows.length > 0) {
    // 老用户：顺手更新一下昵称（第三方平台的昵称可能改过）
    if (nickname) {
      await pool.query(
        'UPDATE user_identities SET nickname = ? WHERE provider = ? AND identifier = ?',
        [nickname.slice(0, 50), provider, identifier]
      );
    }
    return rows[0].user_id;
  }

  const username = (nickname || '').trim().slice(0, 50) || defaultName(provider, identifier);

  // 新用户：users 里 email / password_hash 都是 NULL（这就是升级脚本放开非空的原因）
  const [result] = await pool.query(
    'INSERT INTO users (username, email, password_hash) VALUES (?, NULL, NULL)',
    [username]
  );
  const userId = result.insertId;

  try {
    await pool.query(
      'INSERT INTO user_identities (user_id, provider, identifier, nickname) VALUES (?, ?, ?, ?)',
      [userId, provider, identifier, nickname ? nickname.slice(0, 50) : null]
    );
  } catch (err) {
    // 极少数并发情况下唯一索引会拦住重复插入，这时说明别的请求刚建好，直接复用
    if (err.code === 'ER_DUP_ENTRY') {
      const [again] = await pool.query(
        'SELECT user_id FROM user_identities WHERE provider = ? AND identifier = ?',
        [provider, identifier]
      );
      if (again.length > 0) return again[0].user_id;
    }
    throw err;
  }

  await pool.query('INSERT IGNORE INTO user_settings (user_id) VALUES (?)', [userId]);
  return userId;
}

/** 登录成功的收尾动作：写会话 + 更新登录时间 + 返回资料 */
async function finishLogin(req, res, userId, rememberMe) {
  req.session.userId = userId;
  if (rememberMe) {
    req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000; // 记住我 30 天
  }
  await pool.query('UPDATE users SET last_login_at = NOW() WHERE id = ?', [userId]);
  const profile = await loadProfile(userId);
  res.json({ success: true, user: profile });
}

/* ==================== 1. 邮箱注册 / 登录 ==================== */

router.post('/register', async (req, res, next) => {
  try {
    const username = String(req.body.username || '').trim() || '新用户';
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!EMAIL_RE.test(email)) {
      return res.status(400).json({ success: false, message: '邮箱格式不正确' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: '密码至少 6 位' });
    }
    if (username.length > 50) {
      return res.status(400).json({ success: false, message: '昵称过长' });
    }

    const [exists] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (exists.length > 0) {
      return res.status(409).json({ success: false, message: '邮箱已被注册' });
    }

    // 密码加盐哈希：数据库里永远不出现明文密码
    const passwordHash = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
      [username, email, passwordHash]
    );
    const userId = result.insertId;

    await pool.query('INSERT INTO user_settings (user_id) VALUES (?)', [userId]);
    // 邮箱也是一种"身份"，写进身份表，这样 /me 能统一展示四类身份
    await pool.query(
      'INSERT IGNORE INTO user_identities (user_id, provider, identifier) VALUES (?, ?, ?)',
      [userId, 'email', email]
    );

    req.session.userId = userId;
    const profile = await loadProfile(userId);
    res.status(201).json({ success: true, user: profile });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const rememberMe = !!req.body.rememberMe;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: '请输入邮箱和密码' });
    }

    const [rows] = await pool.query(
      'SELECT id, password_hash FROM users WHERE email = ?',
      [email]
    );
    // 邮箱不存在和密码错误返回同一句提示，避免别人探测哪些邮箱注册过
    if (rows.length === 0 || !rows[0].password_hash) {
      return res.status(401).json({ success: false, message: '邮箱或密码错误' });
    }

    const ok = await bcrypt.compare(password, rows[0].password_hash);
    if (!ok) {
      return res.status(401).json({ success: false, message: '邮箱或密码错误' });
    }

    await finishLogin(req, res, rows[0].id, rememberMe);
  } catch (err) {
    next(err);
  }
});

/* ==================== 2. 手机号 + 验证码 ==================== */

/**
 * 发送验证码。
 * 真实项目这里会调用阿里云/腾讯云短信接口；本地没有短信通道，
 * 所以把验证码直接放在返回结果里（mode: 'demo'），页面上提示出来。
 */
router.post('/sms/send', async (req, res, next) => {
  try {
    const phone = String(req.body.phone || '').trim();
    if (!PHONE_RE.test(phone)) {
      return res.status(400).json({ success: false, message: '请输入正确的 11 位手机号' });
    }

    // 防刷：同一手机号 60 秒内只能发一次（用数据库算时间差，避免时区问题）
    const [recent] = await pool.query(
      `SELECT TIMESTAMPDIFF(SECOND, created_at, NOW()) AS sec
         FROM sms_codes WHERE phone = ? ORDER BY id DESC LIMIT 1`,
      [phone]
    );
    if (recent.length > 0 && recent[0].sec !== null && recent[0].sec < 60) {
      return res.status(429).json({
        success: false,
        message: `发送太频繁，请 ${60 - recent[0].sec} 秒后再试`,
      });
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    await pool.query(
      'INSERT INTO sms_codes (phone, code, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 5 MINUTE))',
      [phone, code]
    );

    res.json({
      success: true,
      mode: 'demo',                 // 演示模式：验证码直接返回给页面显示
      phone: maskPhone(phone),
      code,                         // 真实项目里这一行必须删掉！
      expiresIn: 300,
      message: '演示模式：没有接真实短信通道，验证码直接显示在页面上',
    });
  } catch (err) {
    next(err);
  }
});

/**
 * 验证码登录。手机号没注册过就自动注册（业内叫"验证码即注册"）。
 */
router.post('/sms/login', async (req, res, next) => {
  try {
    const phone = String(req.body.phone || '').trim();
    const code = String(req.body.code || '').trim();

    if (!PHONE_RE.test(phone)) {
      return res.status(400).json({ success: false, message: '请输入正确的 11 位手机号' });
    }
    if (!/^\d{6}$/.test(code)) {
      return res.status(400).json({ success: false, message: '请输入 6 位验证码' });
    }

    // 取该手机号最近一条"未使用且未过期"的验证码
    const [rows] = await pool.query(
      `SELECT id, code FROM sms_codes
        WHERE phone = ? AND used = 0 AND expires_at > NOW()
        ORDER BY id DESC LIMIT 1`,
      [phone]
    );
    if (rows.length === 0) {
      return res.status(400).json({ success: false, message: '验证码已过期，请重新获取' });
    }
    if (rows[0].code !== code) {
      return res.status(400).json({ success: false, message: '验证码不正确' });
    }

    // 验证码一次性使用
    await pool.query('UPDATE sms_codes SET used = 1 WHERE id = ?', [rows[0].id]);

    const userId = await findOrCreateIdentityUser('phone', phone, null);
    await finishLogin(req, res, userId, false);
  } catch (err) {
    next(err);
  }
});

/* ==================== 3/4. QQ / 微信 授权登录（本地演示版） ==================== */

/**
 * 第一步：模拟"用户在 QQ/微信 的授权页点了同意"。
 * 真实环境这一步发生在 graph.qq.com 上，我们拿不到也控制不了；
 * 本地演示由一个页面 oauth/mock.html 扮演"第三方授权页"来调用它。
 */
router.post('/oauth/mock/authorize', async (req, res) => {
  const provider = String(req.body.provider || '').toLowerCase();
  const nickname = String(req.body.nickname || '').trim().slice(0, 20);

  if (!PROVIDERS[provider]) {
    return res.status(400).json({ success: false, message: '不支持的登录方式' });
  }

  const openid = mockOpenid(provider, nickname);
  const code = crypto.randomBytes(16).toString('hex');   // 一次性授权码
  oauthCodes.set(code, { provider, openid, nickname, exp: Date.now() + 60 * 1000 });

  res.json({
    success: true,
    code,
    provider,
    nickname: nickname || defaultName(provider, openid),
    expiresIn: 60,
  });
});

/**
 * 第二步：网站拿 code 换 openid，然后建账号 / 登录。
 * 真实环境这里要先用 code + AppID + AppSecret 请求腾讯的接口换 access_token。
 */
router.post('/oauth/mock/token', async (req, res, next) => {
  try {
    const code = String(req.body.code || '');
    const rec = oauthCodes.get(code);

    if (!rec) {
      return res.status(400).json({ success: false, message: '授权码无效，请重新授权' });
    }
    oauthCodes.delete(code);            // 一次性：用过立即作废
    if (Date.now() > rec.exp) {
      return res.status(400).json({ success: false, message: '授权码已过期，请重新授权' });
    }

    const userId = await findOrCreateIdentityUser(rec.provider, rec.openid, rec.nickname);
    await finishLogin(req, res, userId, false);
  } catch (err) {
    next(err);
  }
});

/* ==================== 退出 / 当前用户 ==================== */

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('five_tones_sid');
    res.json({ success: true });
  });
});

router.get('/me', async (req, res, next) => {
  try {
    if (!req.session.userId) {
      return res.json({ loggedIn: false, user: null });
    }
    const profile = await loadProfile(req.session.userId);
    if (!profile) {
      // 用户已被删除，会话失效
      req.session.destroy(() => {});
      return res.json({ loggedIn: false, user: null });
    }
    res.json({ loggedIn: true, user: profile });
  } catch (err) {
    next(err);
  }
});

/* ==================== 注销账号 ==================== */

/**
 * DELETE /api/auth/account   { confirm: '注销' }
 *
 * 为什么要求前端传 confirm === '注销'：
 *   注销是不可恢复的操作，只靠一个确认弹窗太容易点错。让用户手打"注销"两个字，
 *   能把误操作的概率降到很低。这是一道"防手滑"的保险，不是安全措施
 *   （真正的安全靠 requireLogin：只能删自己）。
 *
 * 删除顺序：
 *   数据库里 favorites / history / downloads / user_settings / user_identities
 *   都对 users 建了外键，并且是 ON DELETE CASCADE，
 *   所以理论上一条 DELETE FROM users 就能连带删干净。
 *   这里仍然逐表显式删除，原因有两个：
 *     ① 代码写清楚"到底删了什么"，方便看懂；
 *     ② 万一以后有人把外键去掉（比如换 SQLite 或建表脚本被别人改过），这段代码依然正确。
 *   反馈表是 ON DELETE SET NULL：反馈本身是给站长的意见，不随账号消失，
 *   只把 user_id 置空，变成一条匿名反馈。
 *
 * 整个删除放在事务里：要么全删成功，要么一条都不删，避免出现"删了收藏、用户还在"的半截状态。
 */
router.delete('/account', requireLogin, async (req, res, next) => {
  const userId = req.session.userId;

  if (String(req.body.confirm || '').trim() !== '注销') {
    return res.status(400).json({ success: false, message: '请输入「注销」两个字确认' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    await conn.query('DELETE FROM favorites WHERE user_id = ?', [userId]);
    await conn.query('DELETE FROM history WHERE user_id = ?', [userId]);
    await conn.query('DELETE FROM downloads WHERE user_id = ?', [userId]);
    await conn.query('DELETE FROM user_settings WHERE user_id = ?', [userId]);
    await conn.query('DELETE FROM user_identities WHERE user_id = ?', [userId]);
    // 反馈记录保留，但和账号脱钩
    await conn.query('UPDATE feedback SET user_id = NULL WHERE user_id = ?', [userId]);
    await conn.query('DELETE FROM users WHERE id = ?', [userId]);

    await conn.commit();
  } catch (err) {
    try { await conn.rollback(); } catch (e) { /* 回滚失败也没别的办法，继续抛原错误 */ }
    conn.release();
    return next(err);
  }
  conn.release();

  // 数据库删完了，再把会话销毁：清掉 Cookie，前端就变成未登录状态
  req.session.destroy(() => {
    res.clearCookie('five_tones_sid');
    res.json({ success: true, message: '账号已注销' });
  });
});

module.exports = router;
module.exports.loadProfile = loadProfile;