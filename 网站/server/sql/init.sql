-- ============================================================
-- 五音通五脏网站 数据库初始化脚本
--
-- 兼容性说明：
--   本脚本同时支持 MySQL 5.5（免安装版）与 MySQL 8.0。
--   为了兼容 5.5，特意做了两处妥协，写报告时可以提一句：
--     1) 不用 JSON 类型，改用 TEXT 存对象快照（5.7 才有 JSON）
--     2) 时间字段用 TIMESTAMP 而不是 DATETIME DEFAULT CURRENT_TIMESTAMP
--        （DATETIME 支持默认值是 5.6.5 之后的事）
--
-- 使用方法（任选其一）：
--   A. Navicat：连接本机 → 右键连接名 → 运行 SQL 文件 → 选本文件 → 开始
--   B. 命令行： mysql -u root -p < init.sql
--   C. phpMyAdmin：导入 → 选择文件 → 执行
-- ============================================================

CREATE DATABASE IF NOT EXISTS five_tones
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE five_tones;

-- 2. 用户表
CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户编号',
  username      VARCHAR(50)  NOT NULL                COMMENT '昵称',
  email         VARCHAR(120) NOT NULL                COMMENT '登录邮箱（唯一）',
  password_hash VARCHAR(255) NOT NULL                COMMENT 'bcrypt 哈希，绝不存明文',
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  last_login_at DATETIME     NULL                    COMMENT '最近登录时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 3. 收藏表
CREATE TABLE IF NOT EXISTS favorites (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id    INT UNSIGNED NOT NULL,
  item_type  ENUM('song','instrument') NOT NULL COMMENT '收藏对象类型',
  item_id    VARCHAR(100) NOT NULL              COMMENT '对象名称/编号',
  item_data  TEXT NULL                          COMMENT '对象快照 JSON 字符串',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_fav_user_item (user_id, item_type, item_id),
  KEY idx_fav_user (user_id),
  CONSTRAINT fk_fav_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='收藏表';

-- 4. 浏览历史表
CREATE TABLE IF NOT EXISTS history (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id    INT UNSIGNED NOT NULL,
  item_type  ENUM('song','instrument') NOT NULL,
  item_id    VARCHAR(100) NOT NULL,
  item_data  TEXT NULL,
  viewed_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_his_user_item (user_id, item_type, item_id),
  KEY idx_his_user_time (user_id, viewed_at),
  CONSTRAINT fk_his_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='浏览历史表';

-- 5. 下载记录表
CREATE TABLE IF NOT EXISTS downloads (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id       INT UNSIGNED NOT NULL,
  item_type     ENUM('song','instrument') NOT NULL,
  item_id       VARCHAR(100) NOT NULL,
  item_data     TEXT NULL,
  downloaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_dl_user_time (user_id, downloaded_at),
  CONSTRAINT fk_dl_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='下载记录表';

-- 6. 用户设置表
CREATE TABLE IF NOT EXISTS user_settings (
  user_id       INT UNSIGNED NOT NULL,
  theme         VARCHAR(20)  NOT NULL DEFAULT 'light',
  auto_play     TINYINT(1)   NOT NULL DEFAULT 0,
  notifications TINYINT(1)   NOT NULL DEFAULT 1,
  volume        DECIMAL(3,2) NOT NULL DEFAULT 0.70,
  updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id),
  CONSTRAINT fk_set_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户设置表';

-- 7. 反馈表
CREATE TABLE IF NOT EXISTS feedback (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id    INT UNSIGNED NULL COMMENT '登录用户提交时记录，游客为空',
  name       VARCHAR(50)  NOT NULL DEFAULT '匿名用户',
  email      VARCHAR(120) NOT NULL DEFAULT '未提供',
  type       VARCHAR(30)  NOT NULL DEFAULT '其他',
  content    VARCHAR(500) NOT NULL,
  rating     VARCHAR(10)  NOT NULL DEFAULT '未评分',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_fb_time (created_at),
  CONSTRAINT fk_fb_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户反馈表';

-- 8. 查看结果
SHOW TABLES;