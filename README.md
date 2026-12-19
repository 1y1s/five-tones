# 五音通五脏 · 中国传统音律文化展示网

> 用「宫商角徵羽」五音对应五脏作为认知入口，把中国传统音律、乐器与曲目做成一个可交互的科普站点。
> 前端原生 HTML/CSS/JS + Node.js/Express + MySQL 全栈实现，含完整用户系统与数据持久化。

**在线体验**：https://1y1s.github.io/five-tones/site/ （免安装，手机点开即可登录、收藏、看视频）
**在线作品集**：https://1y1s.github.io/five-tones/ ｜ **源码**：https://github.com/1y1s/five-tones

> 在线体验版是「同一套前端 + 浏览器本地存储」的演示形态（`网站/local-api.js` 把 `/api/*` 接到 localStorage），
> 好处是不用装 Node/MySQL、任何设备点链接就能交互；完整的服务端实现仍在 `网站/server/`，本地双击 `启动网站.bat` 即可运行。
> 演示账号 `demo@five-tones.cn` / `123456`，或切「手机验证码」（验证码直接显示在页面上）。

![首页](作品集/screenshots/01-home.png)

---

## 目录

- [项目背景](#项目背景)
- [功能清单](#功能清单)
- [页面预览](#页面预览)
- [技术栈](#技术栈)
- [系统架构](#系统架构)
- [数据库设计](#数据库设计)
- [几个值得说的实现](#几个值得说的实现)
- [设计说明：为什么用「五音—五脏」做入口](#设计说明为什么用五音五脏做入口)
- [本地运行](#本地运行)
- [目录结构](#目录结构)
- [已知限制与后续计划](#已知限制与后续计划)
- [English Summary](#english-summary)

---

## 项目背景

传统文化科普常见的做法是按朝代、按乐器类别平铺，信息量大但没有抓手，用户看完记不住。
本项目借用《黄帝内经》「五音入五脏」的理论框架，把**五音（宫商角徵羽）→ 五脏（脾肺肝心肾）→ 乐器 → 曲目**串成一条固定路径：
用户先建立 5 个入口的认知，再逐层下钻到具体乐器与曲目，从而把「知识点」变成「结构」。

第一版是纯前端静态页（课程作业要求），之后在保留视觉与交互的前提下，逐步补上了用户系统、收藏/浏览/下载记录与主题切换，改造为 Node + Express + MySQL 全栈项目。

## 功能清单

| 模块 | 能力 |
|---|---|
| 首页 | 五音—五脏对应关系图解、五音分类卡片、推荐曲目列表 |
| 乐器大全 | 5 大类共 **50 件乐器**；分类筛选；乐器卡片（名称 / 拼音 / 主要材质）；详情弹窗含历史、结构、技法、名家、音色、应用 7 个区块 |
| 曲目详情 | 视频播放、曲目背景介绍、收藏与下载（下载计入下载记录） |
| 用户系统 | **4 种登录方式**：邮箱 + 密码、手机号 + 验证码（演示模式）、QQ、微信（本地模拟授权）；会话持久化到 MySQL |
| 个人中心 | 我的收藏 / 浏览历史 / 下载记录 / 设置；收藏与历史按【曲目 / 乐器】分两列，列内按时间倒序 |
| 设置 | 日间 / 夜间主题（免刷新切换）；账号与安全（含注销账号）；免登录反馈表单 |
| 全局 | 响应式布局、页面级 toast 提示、收藏状态跨页面同步 |

## 页面预览

| 首页 | 乐器大全 |
|---|---|
| ![](作品集/screenshots/01-home.png) | ![](作品集/screenshots/02-instruments.png) |

| 乐器详情（数据驱动渲染） | 夜间模式 |
|---|---|
| ![](作品集/screenshots/03-instrument-detail.png) | ![](作品集/screenshots/04-dark-home.png) |

![](作品集/screenshots/05-user-center.png)

## 技术栈

- **前端**：原生 HTML5 / CSS3 / ES6+，无框架无构建，`fetch` 调用自建 API
- **后端**：Node.js 22 + Express 4，`express-session` + 自研 MySQL SessionStore
- **数据库**：MySQL 5.5，9 张表，外键约束 + 级联删除
- **安全**：`bcryptjs` 密码哈希、HttpOnly Cookie 会话、参数化查询防注入
- **规模**：前端 15 个文件约 7,600 行；后端 8 个文件约 1,070 行；SQL 脚本 3 份

## 系统架构

```
浏览器（4 个页面 + 3 个公共 JS 模块）
   │  fetch /api/*
   ▼
Express 应用 (server/server.js)
   ├── routes/auth.js      注册 / 登录（4 种方式）/ 会话 / 注销账号
   ├── routes/user.js      收藏 / 浏览历史 / 下载记录 / 设置偏好
   ├── routes/feedback.js  反馈
   ├── middleware/auth.js  requireLogin 鉴权
   └── db-session-store.js 自研 SessionStore（会话写入 MySQL）
   │  mysql2 连接池
   ▼
MySQL  five_tones（9 张表）
```

设计上的两个取舍：

1. **会话存数据库而不是内存** —— Express 默认 MemoryStore 一重启就全部登出，且不适合多实例。自定义 `SessionStore` 把会话落到 `sessions` 表，重启后登录态不丢。
2. **前端零依赖、零构建** —— 项目要交给非计算机专业的同学演示和修改，`双击 bat 即启动`比「装 node_modules 再 npm run dev」友好得多。

## 数据库设计

| 表 | 作用 | 关键点 |
|---|---|---|
| `users` | 账号主体 | id、用户名、密码哈希、创建时间 |
| `user_identities` | 第三方 / 手机号身份映射 | `(provider, identifier)` 唯一，一个用户可绑多种登录方式 |
| `sms_codes` | 手机验证码 | 有效期与使用状态，演示模式下直接回显 |
| `sessions` | 会话持久化 | 配合 SessionStore，TTL 2 小时 |
| `favorites` | 收藏 | 多态设计：`item_type` = song / instrument |
| `history` | 浏览历史 | 多态设计，`viewed_at` 倒序 |
| `downloads` | 下载记录 | 只记曲目 |
| `user_settings` | 用户偏好 | 主题等，与浏览器 localStorage 双向同步 |
| `feedback` | 反馈 | 允许匿名提交，注销账号时置 `NULL` 保留内容 |

外键全部 `ON DELETE CASCADE`，只有 `feedback.user_id` 是 `SET NULL` —— 匿名反馈应留下，用户数据应清干净。

## 几个值得说的实现

**1. 乐器数据驱动渲染，避免 50 次手工改页面**
把 50 件乐器抽成一份 `instruments-data.js`（每件 16 个字段：拼音、材质、类别、历史时期、种类、结构、技法、名家、音色、应用……），卡片与详情弹窗全部由数据生成。缺字段的小节自动隐藏，缺图片时用内联 SVG 生成带名字与拼音的占位图，**不依赖网络也不会出现白框**。新增一件乐器 = 加一条数据。

**2. 登录态竞态修复**
收藏按钮在页面加载时依赖异步的 `/api/auth/me`，早期版本会出现「已登录却显示登录后收藏」。改为暴露 `userManager.ready` Promise，所有依赖登录态的渲染挂在 `ready.then()` 上，保证顺序正确。

**3. 主题切换不闪白**
`theme.js` 在 `<head>` 中同步读取 localStorage 并给 `html` 打 `data-theme`，早于首屏绘制，避免深色用户看到一瞬间的白屏（FOUC）。登录状态下主题同时写入 `user_settings`，换设备登录保持一致。

**4. 注销账号的事务处理**
`DELETE /api/auth/account` 需二次确认（要求输入「注销」二字），用事务逐表删除用户数据、将 `feedback.user_id` 置空，最后销毁会话；任一步失败整体回滚。

## 设计说明：为什么用「五音—五脏」做入口

这是本项目的教育设计核心，也是它与普通「乐器展示页」的区别：

- **先给结构，再给内容**：用户先掌握 5 个入口（宫—脾、商—肺、角—肝、徵—心、羽—肾），后续所有内容都挂在这 5 个节点上，符合认知负荷理论中「先建立图式再填充细节」的原则。
- **同一信息在四个深度层级重复出现**：音 → 脏 → 乐器 → 曲目，形成从抽象到具体的连续下钻，而不是并列的知识清单。
- **多模态呈现**：图解 + 文字 + 音频 + 视频四类载体并用，照顾不同偏好。
- **每件乐器固定 7 段式介绍**（历史 / 结构 / 技法 / 名家 / 制作 / 音色 / 应用），是刻意设计的「统一知识模板」，让用户在跨乐器浏览时形成稳定的阅读预期。

## 本地运行

环境要求：Node.js ≥ 18、MySQL 5.5+（本项目在 5.5 与 8.0 上均验证可用）

```bash
# 1. 建库并导入表结构
mysql -u root -p -e "CREATE DATABASE five_tones DEFAULT CHARSET utf8mb4;"
mysql -u root -p five_tones < server/sql/init.sql
mysql -u root -p five_tones < server/sql/upgrade_v2.sql
mysql -u root -p five_tones < server/sql/upgrade_v3.sql

# 2. 配置环境变量
cd server
cp .env.example .env      # 按需修改 DB_USER / DB_PASSWORD / SESSION_SECRET

# 3. 安装依赖并启动
npm install
npm start                 # http://localhost:3000
```

Windows 下也可以直接双击根目录的 `启动MySQL.bat` + `启动网站.bat`。

## 目录结构

```
.
├── 网站/
│   ├── index.html            首页
│   ├── instruments.html      乐器大全
│   ├── song-detail.html      曲目详情
│   ├── user.html             用户中心（收藏 / 历史 / 下载 / 设置）
│   ├── instruments-data.js   50 件乐器的结构化数据
│   ├── data.js               曲目数据
│   ├── user-data.js          用户相关 API 封装
│   ├── local-api.js          本地接口层（静态托管时用 localStorage 顶替后端，详见文件头）
│   ├── theme.js / theme-dark.css  主题切换与夜间配色
│   ├── main.css / main.js    公共样式与交互
│   └── server/
│       ├── server.js         Express 入口
│       ├── db.js             mysql2 连接池
│       ├── db-session-store.js  MySQL SessionStore
│       ├── routes/           auth / favorites / history / downloads / settings / feedback
│       ├── middleware/auth.js
│       └── sql/              init.sql + 两次升级脚本
├── 作品集/                    在线作品集页、简历、项目截图
├── 使用说明.txt               面向使用者的操作说明
└── 数据库接入教程.md          从纯前端改造为全栈的完整过程记录
```

## 已知限制与后续计划

- [ ] 手机验证码目前为演示模式（不接短信服务商），上线前需替换为真实通道
- [ ] QQ / 微信登录为本地模拟授权，接入开放平台需备案域名
- [ ] 乐器实拍图仅「埙」一件，其余为程序生成的占位图
- [ ] **在线演示版**（GitHub Pages）的数据存在浏览器 localStorage，换设备不互通；要做到真正的多端同步，需按 `render.yaml` 部署 Node + 云数据库，并去掉页面里的 `local-api.js`
- [x] **反馈实时推送**：演示版的反馈表单除了存本地，还会经「飞书群机器人 Webhook」把内容推到站长手机上（`local-api.js` 顶部 `FEEDBACK_WEBHOOK_URL`，留空则只存本地）；配置步骤见 `作品集/发布步骤.txt` 第十节
- [ ] 计划增加曲目检索与「按五音随机推荐」
- [ ] 计划补充移动端手势操作与音频波形可视化

## English Summary

**Five Tones, Five Organs** is a full-stack Chinese traditional music education site. It uses the classical "five tones ↔ five internal organs" mapping as a cognitive scaffold, letting visitors drill down from tone → organ → instrument → repertoire.

- **Frontend**: vanilla HTML/CSS/ES6, no framework, no build step
- **Backend**: Node.js + Express 4, 4 login methods (email / SMS code / QQ / WeChat mock), session persisted in MySQL via a custom SessionStore
- **Database**: MySQL with 9 tables, foreign keys with cascading deletes
- **Content**: 50 instruments modeled as 16 structured fields each, rendered fully from data
- **Scale**: ~7,600 lines frontend, ~1,070 lines backend

The design deliberately separates *the structure users learn* (five tones) from *the content they browse* (instruments and repertoire), and applies a consistent 7-section template to every instrument so that cross-instrument reading stays predictable.

---

作者：吕欣雨 · 湖北师范大学 · 教育技术学 · 2026 届