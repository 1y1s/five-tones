# 后端服务（Node.js + Express + MySQL）

这是「五音通五脏」网站的后端，负责：用户注册登录、收藏、浏览历史、下载记录、个人设置、用户反馈。
数据全部保存在 MySQL 里，浏览器只保留一个登录会话 Cookie。

## 三步启动

> 本机已经装好：MySQL 5.5 位于 `D:\MySQL\MySQL Server 5.5`（root / 空密码 / 3306），库 `five_tones` 与 8 张表已建好，
> Node.js 为免安装版 `D:\1-软件\nodejs\node.exe`（v22.11.0，已加入用户 PATH），依赖已装好。
> 日常只需双击项目根目录的 `启动网站.bat`。

```bash
# 1. 安装依赖（只需第一次执行，已装好可跳过）
D:\1-软件\nodejs\npm.cmd install

# 2. 启动数据库（本机已装好，双击根目录的 启动MySQL.bat 即可；
#    数据库连接信息见 .env，建表脚本见 sql/init.sql、升级脚本见 sql/upgrade_v2.sql）

# 3. 启动服务
D:\1-软件\nodejs\node.exe server.js
```

看到下面这行就成功了：

```
✅ 数据库连接成功：root@127.0.0.1:3306/five_tones
🚀 网站已启动：http://localhost:3000
```

然后浏览器访问 **http://localhost:3000**（不要再双击 index.html）。

## 目录结构

| 文件 | 作用 |
| --- | --- |
| `server.js` | 入口：启动服务、挂接口、托管前端页面 |
| `db.js` | 数据库连接池（连接 MySQL 就靠它） |
| `db-session-store.js` | 会话存储：把登录状态写进 MySQL 的 `sessions` 表，重启服务不掉登录 |
| `.env` | 数据库账号密码、端口配置（**不要上传到网上**） |
| `routes/auth.js` | 注册 / 登录（邮箱、手机验证码、QQ、微信）/ 退出 / 获取当前用户 / 注销账号 |
| `routes/user.js` | 收藏、浏览历史、下载记录、个人设置 |
| `routes/feedback.js` | 反馈提交与查看 |
| `middleware/auth.js` | 登录校验中间件 |
| `sql/init.sql` | 建库建表脚本（第一版） |
| `sql/upgrade_v2.sql` | 升级脚本：放开 email/密码非空限制，新增 `user_identities`、`sms_codes` 两张表 |
| `backup/user-data.localstorage.js` | 改造前的前端用户模块备份（回滚用） |

## 接口一览

| 方法 | 地址 | 是否需要登录 | 说明 |
| --- | --- | --- | --- |
| GET | `/api/health` | 否 | 检查数据库是否连通 |
| POST | `/api/auth/register` | 否 | 邮箱注册，参数 `{username,email,password}` |
| POST | `/api/auth/login` | 否 | 邮箱登录，参数 `{email,password,rememberMe}` |
| POST | `/api/auth/sms/send` | 否 | 发送验证码 `{phone}`；演示模式会把 code 一起返回 |
| POST | `/api/auth/sms/login` | 否 | 手机验证码登录 `{phone,code}`，没注册过会自动建号 |
| POST | `/api/auth/oauth/mock/authorize` | 否 | 模拟第三方授权：`{provider:qq\|wechat,nickname}` → 返回一次性 code |
| POST | `/api/auth/oauth/mock/token` | 否 | 用 code 换登录状态 `{provider,code}` |
| POST | `/api/auth/logout` | 是 | 退出登录 |
| GET | `/api/auth/me` | 否 | 当前登录用户（含 phone、loginProvider、identities），未登录返回 `{loggedIn:false}` |
| DELETE | `/api/auth/account` | 是 | **注销账号**，参数 `{confirm:'注销'}`；事务删除该用户所有数据后销毁会话 |
| POST | `/api/favorites` | 是 | 添加收藏 `{type,id,data}` |
| DELETE | `/api/favorites/:type/:id` | 是 | 取消收藏 |
| POST | `/api/history` | 是 | 记录浏览 `{type,id,data}` |
| DELETE | `/api/history` | 是 | 清空浏览历史 |
| POST | `/api/downloads` | 是 | 记录下载 `{type,id,data}` |
| PUT | `/api/settings` | 是 | 保存设置 |
| POST | `/api/feedback` | 否 | 提交反馈 |
| GET | `/api/feedback` | 否 | 查看最近 50 条反馈 |

> QQ / 微信 的 `mock` 接口是**本地演示版**：真实项目要换成 QQ 互联 / 微信开放平台的 AppID + 已备案回调域名，
> 详见《数据库接入教程.md》第 2A 节。

## 常见问题

| 现象 | 原因 | 解决 |
| --- | --- | --- |
| `ECONNREFUSED 127.0.0.1:3306` | MySQL 没启动 | 双击项目根目录的「启动MySQL.bat」或「启动网站.bat」 |
| `ER_ACCESS_DENIED_ERROR` | 账号密码不对 | 改 `.env` 里的 `DB_USER` / `DB_PASSWORD` |
| `ER_BAD_DB_ERROR` | 没建库 | 导入 `sql/init.sql` |
| `ER_NO_SUCH_TABLE: user_identities` | 只建了第一版的表 | 导入 `sql/upgrade_v2.sql` |
| 手机验证码登录报"验证码已过期" | 超过 5 分钟或已用过 | 重新点「获取验证码」 |
| 页面能开，但登录提示"无法连接服务器" | 用 `file://` 打开了 html | 改用 `http://localhost:3000` |
| 端口 3000 被占用 | 有别的程序占着 | 改 `.env` 里的 `PORT`，例如 3001 |
| 重启后端后要重新登录 | ~~会话默认存在内存里~~ | 已解决：会话存进 `sessions` 表，重启不掉登录 |
| `ER_NO_SUCH_TABLE: sessions` | 会话表没建出来 | 重启服务会自动建；也可手动执行 `sql/upgrade_v3.sql` |

