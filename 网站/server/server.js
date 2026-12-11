/**
 * server.js —— 后端总入口
 *
 * 它做三件事：
 *   1. 把「网站」这个文件夹当成静态网站发出去（index.html、css、js、视频都在里面）
 *   2. 提供 /api/... 这些数据接口（注册、登录、收藏、历史、反馈）
 *   3. 启动时先测一下数据库通不通，不通就明确告诉你哪里错了
 *
 * 启动：在 server 目录里执行 npm start，然后浏览器打开 http://localhost:3000
 */
require('dotenv').config();

const path = require('path');
const express = require('express');
const session = require('express-session');
const cors = require('cors');

const { testConnection } = require('./db');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const feedbackRoutes = require('./routes/feedback');

const app = express();
const PORT = Number(process.env.PORT || 3000);

/* ========== 1. 基础中间件 ========== */

app.use(express.json({ limit: '200kb' }));   // 解析 JSON 请求体
app.use(express.urlencoded({ extended: true }));

// 允许 VS Code Live Server（5500/5501 端口）跨域带 Cookie 访问，方便你两种方式都能调试
const ALLOWED_ORIGINS = [
  'http://localhost:5500', 'http://127.0.0.1:5500',
  'http://localhost:5501', 'http://127.0.0.1:5501',
  `http://localhost:${PORT}`, `http://127.0.0.1:${PORT}`,
];
app.use(cors({
  origin: (origin, cb) => cb(null, !origin || ALLOWED_ORIGINS.includes(origin)),
  credentials: true,
}));

// 会话：登录状态存在服务端数据库里，浏览器只拿到一个 sessionId Cookie
// 说明：默认的 MemoryStore 一重启服务登录状态就全丢（表现为"刚登录又变游客"），
//      这里改用 MySQL 存储，重启后仍保持登录。会话表 sessions 首次启动自动创建。
const MySQLSessionStore = require('./db-session-store');

app.set('trust proxy', 1);

app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret-change-me',
  store: new MySQLSessionStore({ ttl: 2 * 60 * 60 * 1000 }),
  resave: false,
  saveUninitialized: false,
  name: 'five_tones_sid',
  cookie: {
    httpOnly: true,                 // JS 读不到，防 XSS 偷 Cookie
    sameSite: 'lax',                // 防 CSRF
    maxAge: 2 * 60 * 60 * 1000,     // 2 小时
  },
}));

/* ========== 2. 数据接口 ========== */

app.get('/api/health', async (req, res) => {
  try {
    await testConnection();
    res.json({ ok: true, message: '数据库连接正常' });
  } catch (err) {
    res.status(500).json({ ok: false, message: '数据库连接失败', detail: err.message });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api', userRoutes);            // /api/favorites、/api/history ...
app.use('/api/feedback', feedbackRoutes);

/* ========== 3. 静态网站 ========== */

const SITE_ROOT = path.join(__dirname, '..');   // 指回「网站」文件夹

// 安全：不允许通过浏览器访问 /server 目录（否则 .env 里的数据库密码会泄露）
app.use((req, res, next) => {
  if (/^\/(server|node_modules)(\/|$)/i.test(req.path)) {
    return res.status(404).send('Not Found');
  }
  next();
});

app.use(express.static(SITE_ROOT, {
  index: 'index.html',
  extensions: ['html'],
}));

// 访问不存在的接口时给 JSON，而不是一堆 HTML
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: '接口不存在' });
});

/* ========== 4. 统一错误处理 ========== */

app.use((err, req, res, next) => {
  console.error('[服务器错误]', err);

  // 常见的数据库错误翻译成人话，方便你排查
  const hints = {
    ER_BAD_DB_ERROR: '数据库 five_tones 不存在，请先导入 server/sql/init.sql',
    ER_ACCESS_DENIED_ERROR: '数据库账号或密码不对，请检查 server/.env 里的 DB_USER / DB_PASSWORD',
    ER_NO_SUCH_TABLE: '数据表不存在，请重新导入 server/sql/init.sql',
    ECONNREFUSED: 'MySQL 服务没有启动（XAMPP 里点 Start 启动 MySQL）',
  };
  const hint = hints[err.code];

  res.status(500).json({
    success: false,
    message: hint || '服务器内部错误',
    detail: err.sqlMessage || err.message,
  });
});

/* ========== 5. 启动 ========== */

(async () => {
  try {
    await testConnection();
    console.log('✅ 数据库连接成功：%s@%s:%s/%s',
      process.env.DB_USER, process.env.DB_HOST, process.env.DB_PORT, process.env.DB_NAME);
  } catch (err) {
    console.error('\n❌ 数据库连接失败：', err.message);
    console.error('   请检查：1) MySQL 是否已启动  2) server/.env 里的账号密码  3) 是否已导入 sql/init.sql\n');
    // 不退出进程，方便你先看到网页，再去修数据库
  }

  app.listen(PORT, () => {
    console.log(`🚀 网站已启动：http://localhost:${PORT}`);
    console.log(`   用户中心：  http://localhost:${PORT}/user.html`);
    console.log(`   健康检查：  http://localhost:${PORT}/api/health`);
  });
})();