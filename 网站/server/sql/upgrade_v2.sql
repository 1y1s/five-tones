-- ============================================================
-- 五音通五脏 数据库升级脚本 v2
--
-- 作用：让同一个账号体系支持「邮箱密码 / 手机验证码 / QQ / 微信」四种登录方式。
--
-- 为什么要改：
--   v1 的 users 表规定 email 和 password_hash 都不能为空，
--   但 QQ / 微信 登录的用户本来就没有邮箱，手机号登录的用户也不需要密码。
--   所以这里把这两列改成允许为空（NULL）。
--
-- 为什么用"身份表"而不是给 users 加 qq_openid、wechat_openid 列：
--   加列的话，每多一种登录方式就要改一次表结构；
--   用 user_identities 表存"某个用户绑定了哪些身份"，
--   以后加微博、GitHub 登录都不用动表，只加一行数据。
--   这也是真实项目里最常见的做法（叫"账号-身份分离"）。
--
-- 使用方法（任选其一）：
--   A. 命令行： mysql -u root five_tones < upgrade_v2.sql
--   B. Navicat：连接 → 右键 five_tones → 运行 SQL 文件 → 选本文件
--
-- 注意：本脚本可以重复执行，已存在的表不会被重建。
-- ============================================================

USE five_tones;

-- ------------------------------------------------------------
-- 1. 放开 email 与 password_hash 的"非空"限制
--    （只改约束，不动任何已有数据）
-- ------------------------------------------------------------
ALTER TABLE users
  MODIFY email VARCHAR(120) NULL COMMENT '登录邮箱；手机号/QQ/微信用户可为空';

ALTER TABLE users
  MODIFY password_hash VARCHAR(255) NULL COMMENT 'bcrypt 哈希；第三方登录用户可为空';

-- ------------------------------------------------------------
-- 2. 身份表：一个用户可以绑定多个登录身份
--    provider = 登录方式，identifier = 该方式下的唯一标识
--      手机号 → 11 位号码    QQ/微信 → openid（平台给每个用户分配的唯一编号）
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS user_identities (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id    INT UNSIGNED NOT NULL COMMENT '关联 users.id',
  provider   ENUM('email','phone','qq','wechat') NOT NULL COMMENT '登录方式',
  identifier VARCHAR(120) NOT NULL COMMENT '邮箱 / 手机号 / QQ或微信 openid',
  nickname   VARCHAR(50)  NULL     COMMENT '第三方平台上的昵称',
  created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_provider_identifier (provider, identifier),
  KEY idx_identity_user (user_id),
  CONSTRAINT fk_identity_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='登录身份表（账号与登录方式分离）';

-- ------------------------------------------------------------
-- 3. 短信验证码表
--    真实项目里验证码会发给短信服务商；本地没有短信通道，
--    所以验证码会直接显示在页面上（演示模式），但仍然走"存库 → 校验 → 过期"的完整流程。
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sms_codes (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  phone      VARCHAR(20) NOT NULL COMMENT '手机号',
  code       CHAR(6)     NOT NULL COMMENT '6 位数字验证码',
  expires_at DATETIME    NOT NULL COMMENT '过期时间（5 分钟）',
  used       TINYINT(1)  NOT NULL DEFAULT 0 COMMENT '0 未使用 1 已使用',
  created_at TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_sms_phone_time (phone, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='短信验证码表';

-- ------------------------------------------------------------
-- 4. 把已有的邮箱用户回填进身份表
--    （老用户不用重新注册，邮箱照样能登录）
-- ------------------------------------------------------------
INSERT IGNORE INTO user_identities (user_id, provider, identifier)
SELECT id, 'email', email FROM users WHERE email IS NOT NULL AND email <> '';

-- ------------------------------------------------------------
-- 5. 查看结果
-- ------------------------------------------------------------
SHOW TABLES;
SELECT COUNT(*) AS 已回填的邮箱身份数 FROM user_identities WHERE provider = 'email';