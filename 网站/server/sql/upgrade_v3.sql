-- ============================================================
-- upgrade_v3.sql —— 第三次升级：把"登录会话"存进数据库
-- ============================================================
-- 干什么用的？
--   以前登录状态存在 Node 进程的内存里，服务一重启（关黑窗口、改代码重跑）
--   所有人就被踢下线，表现为"我明明登录了，一刷新又变游客"。
--   这张表把 sessionId 和会话内容存下来，重启后能读回去。
--
-- 需不需要手动执行？
--   不需要。server/db-session-store.js 在服务启动时会自动建表（CREATE TABLE IF NOT EXISTS）。
--   这个文件只是留个记录：万一自动建表失败，可以手动执行一遍。
--
-- 字段说明：
--   sid      会话 id，浏览器 Cookie 里那个随机串
--   data     整个会话对象的 JSON（里面装着 userId）
--   expires  过期时间戳（毫秒），过期后不再认这个会话
-- ============================================================

USE five_tones;

CREATE TABLE IF NOT EXISTS sessions (
  sid     VARCHAR(128) NOT NULL COMMENT '会话 id',
  data    TEXT         NOT NULL COMMENT '会话内容（JSON）',
  expires BIGINT       NOT NULL COMMENT '过期时间戳（毫秒）',
  PRIMARY KEY (sid),
  KEY idx_expires (expires)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='登录会话（重启服务不掉登录）';

-- 顺手清掉已经过期的会话（可重复执行）
DELETE FROM sessions WHERE expires < UNIX_TIMESTAMP() * 1000;