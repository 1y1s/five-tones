/* ==========================================================================
 * local-api.js —— 「本地接口层」：让这个网站不装 Node / MySQL 也能登录、收藏
 * --------------------------------------------------------------------------
 * 为什么要这个文件？
 *   网站原本是 Node + Express + MySQL 做的：页面所有数据都靠 fetch('/api/xxx')
 *   向后端要。放到 GitHub Pages 这类「纯静态托管」上时，没有后端，请求会 404，
 *   登录、收藏、浏览历史全部失效。
 *
 *   这个文件做的事很简单：在页面里"接住"所有发往 /api/ 的请求，
 *   用浏览器自己的 localStorage 当数据库来回答。对上（页面代码）完全透明——
 *   user-data.js、user.js、feedback.js 一行都不用改，它们以为后端还活着。
 *
 * 数据存在哪？
 *   浏览器的 localStorage，键名 fiveTonesDB_v1。特点：
 *     - 同一个浏览器、同一台设备上刷新 / 关掉再开都还在（像真的登录状态）；
 *     - 换设备、换浏览器就是一份新的空数据（这也是它和真后端的区别）；
 *     - 清理浏览器数据会一起清掉。
 *
 * 安全性说明（要诚实写在这里）：
 *   这是**作品集演示用**的假后端，密码只做了个简单散列，没有加密传输、
 *   没有会话签名，任何人打开控制台都能改自己的数据。真实项目必须走后端 +
 *   HTTPS + bcrypt + 服务端 Session（仓库里的 server/ 目录就是那套真实现）。
 *
 * 想恢复成"真的连后端"？
 *   把这个 <script> 从页面里去掉，用 启动网站.bat 起本地服务即可，
 *   页面代码本来写的就是 /api，不需要改。
 * ========================================================================== */

(function () {
    'use strict';

    // 防止重复加载时把 fetch 套两层
    if (window.__fiveTonesLocalApiInstalled) return;

    // 关键判断：如果页面就是本机的 Node 后端（http://localhost:3000）提供的，
    // 说明真正的后端在跑，这时候绝不能拦请求，否则等于用假数据盖掉真数据库。
    // 只有"没人给 /api 提供服务"的静态托管场景（GitHub Pages、本地静态预览等）
    // 才启用这一层。
    const isRealBackend = /^(localhost|127\.0\.0\.1)$/.test(location.hostname)
        && String(location.port) === '3000';
    if (isRealBackend) {
        console.info('[本地接口] 检测到本机 Node 后端（:3000），使用真实数据库，不启用本地模拟。');
        return;
    }

    window.__fiveTonesLocalApiInstalled = true;

    const DB_KEY = 'fiveTonesDB_v1';
    const LATENCY = 150;              // 假装网络延迟，让"登录中…"的转圈能看见
    const DEMO_EMAIL = 'demo@five-tones.cn';
    const DEMO_PASSWORD = '123456';

    /* ---- 反馈实时推送：飞书群机器人 Webhook ----
     * 填上群机器人的 Webhook 地址后，任何人提交反馈时，除了存进浏览器本地，
     * 还会立刻往飞书群发一条消息 —— 站长在手机上就能看到，不用等对方截图。
     * 留空 = 只存本地（保持原来的纯演示行为）。
     * 临时更换：控制台执行 fiveTonesLocal.setFeedbackWebhook('https://...')
     */
    const FEEDBACK_WEBHOOK_URL = 'https://open.feishu.cn/open-apis/bot/v2/hook/6496cb1f-7419-4457-bcae-208ac0035da4';
    const FEEDBACK_WEBHOOK_KEY = 'fiveTonesFeedbackWebhook';   // 本地覆盖用

    const DEFAULT_SETTINGS = {
        theme: 'light',
        autoPlay: false,
        notifications: true,
        volume: 0.7,
        language: 'zh-CN',
    };

    const ITEM_TYPES = ['song', 'instrument'];

    /* ==================== 一、本地"数据库" ==================== */

    function blankDB() {
        return {
            users: [],
            nextUserId: 1,
            sessionUserId: null,     // 相当于后端的 session，只记"谁登录了"
            sms: {},                 // 手机号 → { code, exp }
            oauth: {},               // 授权码 → { provider, openid, nickname, exp }
            feedback: [],
            nextFeedbackId: 1,
        };
    }

    function loadDB() {
        try {
            const raw = localStorage.getItem(DB_KEY);
            if (raw) {
                const db = JSON.parse(raw);
                // 兼容"旧版本数据缺字段"的情况，缺什么补什么，避免页面报错
                const base = blankDB();
                Object.keys(base).forEach(k => {
                    if (db[k] === undefined || db[k] === null) db[k] = base[k];
                });
                return db;
            }
        } catch (e) {
            console.warn('[本地接口] 读取本地数据失败，按空库处理：', e);
        }
        return blankDB();
    }

    function saveDB() {
        try {
            localStorage.setItem(DB_KEY, JSON.stringify(db));
        } catch (e) {
            // 隐私模式 / 存储满时会失败，只提醒不打断页面
            console.warn('[本地接口] 写入本地数据失败：', e);
        }
    }

    // 全局唯一的那份"数据库"（每次请求前还会重新 loadDB 一次，防止多标签页不一致）
    let db = loadDB();

    /* ==================== 二、小工具 ==================== */

    /** 密码散列：只为了防止"打开控制台一眼看到明文"，不是真安全（见文件头说明） */
    function hashPassword(pw) {
        let h = 5381;
        for (let i = 0; i < pw.length; i++) {
            h = ((h << 5) + h) ^ pw.charCodeAt(i);
        }
        return 'v1$' + (h >>> 0).toString(36) + '$' + pw.length;
    }

    function maskPhone(phone) {
        return phone && phone.length >= 7
            ? phone.slice(0, 3) + '****' + phone.slice(-4)
            : phone;
    }

    function maskOpenid(openid) {
        return openid && openid.length > 8
            ? openid.slice(0, 4) + '****' + openid.slice(-4)
            : openid;
    }

    function randomCode(len) {
        const chars = '0123456789abcdef';
        let out = '';
        for (let i = 0; i < (len || 6); i++) {
            out += chars[Math.floor(Math.random() * chars.length)];
        }
        return out;
    }

    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const PHONE_RE = /^1[3-9]\d{9}$/;

    /* ==================== 三、用户与资料 ==================== */

    function createUser({ username, email, password, phone }) {
        const user = {
            id: db.nextUserId++,
            username: username || '用户' + Math.floor(Math.random() * 10000),
            email: email || null,
            phone: phone || null,
            passwordHash: password ? hashPassword(password) : null,
            identities: [],
            favorites: [],
            history: [],
            downloads: [],
            settings: Object.assign({}, DEFAULT_SETTINGS),
            createdAt: new Date().toISOString(),
        };
        if (email) user.identities.push({ provider: 'email', identifier: email, nickname: null });
        if (phone) user.identities.push({ provider: 'phone', identifier: phone, nickname: null });
        db.users.push(user);
        return user;
    }

    /** 按"登录方式 + 标识"找用户，找不到就建（对应后端 findOrCreateIdentityUser） */
    function findOrCreateIdentityUser(provider, identifier, nickname) {
        let user = db.users.find(u =>
            (u.identities || []).some(i => i.provider === provider && i.identifier === identifier)
        );
        if (user) {
            if (nickname) {
                const identity = user.identities.find(i => i.provider === provider && i.identifier === identifier);
                if (identity) identity.nickname = String(nickname).slice(0, 50);
            }
            return user;
        }

        // 手机号用户顺手把 phone 字段也填上，方便页面上显示
        user = createUser({
            username: nickname || (provider === 'phone' ? '手机用户' + identifier.slice(-4) : '用户' + Math.floor(Math.random() * 10000)),
            phone: provider === 'phone' ? identifier : null,
        });
        if (provider !== 'phone') {
            user.identities.push({ provider: provider, identifier: identifier, nickname: nickname || null });
        } else {
            // createUser 已经加过 phone 身份，这里只补昵称
            const identity = user.identities.find(i => i.provider === 'phone');
            if (identity && nickname) identity.nickname = String(nickname).slice(0, 50);
        }
        return user;
    }

    function currentUser() {
        if (!db.sessionUserId) return null;
        return db.users.find(u => u.id === db.sessionUserId) || null;
    }

    /** 组装返回给页面的用户资料（字段名和后端 loadProfile 保持一致） */
    function buildProfile(user) {
        const identities = user.identities || [];
        const mainIdentity = identities.find(i => i.provider !== 'email') || identities[0] || null;
        const phoneIdentity = identities.find(i => i.provider === 'phone');

        const PROVIDER_LABEL = { email: '邮箱', phone: '手机号', qq: 'QQ', wechat: '微信' };

        return {
            id: String(user.id),
            username: user.username,
            email: user.email,
            phone: phoneIdentity ? maskPhone(phoneIdentity.identifier) : null,
            loginProvider: mainIdentity ? mainIdentity.provider : 'email',
            identities: identities.map(i => ({
                provider: i.provider,
                label: PROVIDER_LABEL[i.provider] || i.provider,
                identifier: i.provider === 'phone' ? maskPhone(i.identifier)
                    : i.provider === 'email' ? i.identifier
                        : maskOpenid(i.identifier),
            })),
            favorites: user.favorites.map(f => ({
                type: f.type, id: f.id, data: f.data, addedAt: f.addedAt,
            })),
            history: user.history.map(h => ({
                type: h.type, id: h.id, data: h.data, viewedAt: h.viewedAt,
            })),
            downloads: user.downloads.map(d => ({
                type: d.type, id: d.id, data: d.data, downloadedAt: d.downloadedAt,
            })),
            settings: Object.assign({}, DEFAULT_SETTINGS, user.settings || {}),
        };
    }

    /** 演示账号：一进去就有收藏和历史，HR 不用自己攒数据 */
    function seedDemoAccount() {
        if (db.users.some(u => u.email === DEMO_EMAIL)) return;

        const user = createUser({
            username: '体验用户',
            email: DEMO_EMAIL,
            password: DEMO_PASSWORD,
        });

        const now = Date.now();
        user.favorites = [
            {
                type: 'song', id: '春江花月夜',
                data: { name: '春江花月夜', tone: '宫', toneName: '宫音', composer: '中国古曲，改编自琵琶曲《夕阳箫鼓》' },
                addedAt: new Date(now - 60 * 1000).toISOString(),
            },
            {
                type: 'instrument', id: '埙',
                data: { name: '埙', tone: '宫', category: 'gong', chineseName: '埙' },
                addedAt: new Date(now - 5 * 60 * 1000).toISOString(),
            },
        ];
        user.history = [
            {
                type: 'song', id: '春江花月夜',
                data: { name: '春江花月夜', tone: '宫', toneName: '宫音', composer: '中国古曲，改编自琵琶曲《夕阳箫鼓》' },
                viewedAt: new Date(now - 2 * 60 * 1000).toISOString(),
            },
        ];
    }

    /* ==================== 四、响应包装 ==================== */

    function reply(payload, status) {
        return new Response(JSON.stringify(payload == null ? {} : payload), {
            status: status || 200,
            headers: { 'Content-Type': 'application/json; charset=utf-8' },
        });
    }

    function fail(status, message) {
        return { status: status, payload: { success: false, message: message } };
    }

    function ok(payload) {
        return { status: 200, payload: Object.assign({ success: true }, payload || {}) };
    }

    /* ==================== 五、各个接口 ==================== */

    /** GET /api/auth/me —— 页面一打开就问"我登录着吗" */
    function handleMe() {
        const user = currentUser();
        if (!user) return { status: 200, payload: { loggedIn: false, user: null } };
        return { status: 200, payload: { loggedIn: true, user: buildProfile(user) } };
    }

    /** POST /api/auth/login */
    function handleLogin(body) {
        const email = String(body.email || '').trim();
        const password = String(body.password || '');
        if (!EMAIL_RE.test(email)) return fail(400, '请输入正确的邮箱');

        const user = db.users.find(u => u.email && u.email.toLowerCase() === email.toLowerCase());
        if (!user) {
            return fail(401, '该邮箱还没有注册：点下面的「注册」可一键创建，或切到「手机验证码」登录');
        }
        if (user.passwordHash !== hashPassword(password)) {
            return fail(401, '邮箱或密码不正确');
        }
        db.sessionUserId = user.id;
        saveDB();
        return { status: 200, payload: { success: true, user: buildProfile(user) } };
    }

    /** POST /api/auth/register */
    function handleRegister(body) {
        const username = String(body.username || '').trim().slice(0, 50);
        const email = String(body.email || '').trim();
        const password = String(body.password || '');

        if (!EMAIL_RE.test(email)) return fail(400, '请输入正确的邮箱');
        if (password.length < 6) return fail(400, '密码至少 6 位');
        if (db.users.some(u => u.email && u.email.toLowerCase() === email.toLowerCase())) {
            return fail(409, '该邮箱已注册，请直接登录');
        }

        const user = createUser({ username: username, email: email, password: password });
        db.sessionUserId = user.id;
        saveDB();
        return { status: 201, payload: { success: true, user: buildProfile(user) } };
    }

    /** POST /api/auth/sms/send —— 演示模式：验证码直接返回，页面上会显示出来 */
    function handleSmsSend(body) {
        const phone = String(body.phone || '').trim();
        if (!PHONE_RE.test(phone)) return fail(400, '请输入正确的 11 位手机号');

        const last = db.sms[phone];
        if (last && Date.now() - last.sentAt < 60 * 1000) {
            const left = Math.ceil((60 * 1000 - (Date.now() - last.sentAt)) / 1000);
            return fail(429, '发送太频繁，请 ' + left + ' 秒后再试');
        }

        const code = String(Math.floor(100000 + Math.random() * 900000));
        db.sms[phone] = { code: code, sentAt: Date.now(), exp: Date.now() + 5 * 60 * 1000, used: false };
        saveDB();

        return {
            status: 200,
            payload: {
                success: true,
                mode: 'demo',
                phone: maskPhone(phone),
                code: code,                 // 真实项目里这一行必须删掉
                expiresIn: 300,
                message: '演示模式：没有接真实短信通道，验证码直接显示在页面上',
            },
        };
    }

    /** POST /api/auth/sms/login —— 验证码登录，手机号没注册过就自动建号 */
    function handleSmsLogin(body) {
        const phone = String(body.phone || '').trim();
        const code = String(body.code || '').trim();

        if (!PHONE_RE.test(phone)) return fail(400, '请输入正确的 11 位手机号');
        if (!/^\d{6}$/.test(code)) return fail(400, '请输入 6 位验证码');

        const rec = db.sms[phone];
        if (!rec || rec.used || Date.now() > rec.exp) return fail(400, '验证码已过期，请重新获取');
        if (rec.code !== code) return fail(400, '验证码不正确');

        rec.used = true;                  // 一次性使用
        const user = findOrCreateIdentityUser('phone', phone, null);
        db.sessionUserId = user.id;
        saveDB();
        return { status: 200, payload: { success: true, user: buildProfile(user) } };
    }

    /** POST /api/auth/oauth/mock/authorize —— 扮演"第三方授权页点了同意" */
    function handleOAuthAuthorize(body) {
        const provider = String(body.provider || '').toLowerCase();
        const nickname = String(body.nickname || '').trim().slice(0, 20);
        if (provider !== 'qq' && provider !== 'wechat') {
            return fail(400, '不支持的登录方式');
        }

        const openid = provider + '_' + randomCode(12);
        const code = randomCode(16);
        db.oauth[code] = {
            provider: provider, openid: openid,
            nickname: nickname, exp: Date.now() + 60 * 1000,
        };
        saveDB();

        return {
            status: 200,
            payload: {
                success: true,
                code: code,
                provider: provider,
                nickname: nickname || (provider === 'qq' ? 'QQ 用户' : '微信用户'),
                expiresIn: 60,
            },
        };
    }

    /** POST /api/auth/oauth/mock/token —— 拿一次性 code 换登录状态 */
    function handleOAuthToken(body) {
        const code = String(body.code || '');
        const rec = db.oauth[code];
        if (!rec) return fail(400, '授权码无效，请重新授权');
        delete db.oauth[code];            // 一次性
        if (Date.now() > rec.exp) return fail(400, '授权码已过期，请重新授权');

        const user = findOrCreateIdentityUser(rec.provider, rec.openid, rec.nickname);
        db.sessionUserId = user.id;
        saveDB();
        return { status: 200, payload: { success: true, user: buildProfile(user) } };
    }

    /** POST /api/auth/logout */
    function handleLogout() {
        db.sessionUserId = null;
        saveDB();
        return { status: 200, payload: { success: true } };
    }

    /** DELETE /api/auth/account —— 注销账号（不可恢复） */
    function handleDeleteAccount(body) {
        const user = currentUser();
        if (!user) return fail(401, '请先登录');
        if (String(body.confirm || '').trim() !== '注销') {
            return fail(400, '请输入「注销」两个字确认');
        }
        db.users = db.users.filter(u => u.id !== user.id);
        db.sessionUserId = null;
        saveDB();
        return { status: 200, payload: { success: true, message: '账号已注销' } };
    }

    /* ---------- 收藏 / 历史 / 下载 / 设置（都需要先登录） ---------- */

    function normalizeItem(body) {
        const type = String(body.type || '');
        const id = String(body.id || '').trim();
        if (ITEM_TYPES.indexOf(type) === -1 || !id || id.length > 100) return null;
        const data = body.data && typeof body.data === 'object' ? body.data : null;
        return { type: type, id: id, data: data };
    }

    function handleAddFavorite(body) {
        const user = currentUser();
        if (!user) return fail(401, '请先登录');
        const item = normalizeItem(body);
        if (!item) return fail(400, '参数不合法');
        if (user.favorites.some(f => f.type === item.type && f.id === item.id)) {
            return ok();                  // 重复收藏直接忽略，和后端 INSERT IGNORE 一致
        }
        user.favorites.unshift({
            type: item.type, id: item.id, data: item.data,
            addedAt: new Date().toISOString(),
        });
        saveDB();
        return ok();
    }

    function handleRemoveFavorite(type, id) {
        const user = currentUser();
        if (!user) return fail(401, '请先登录');
        if (ITEM_TYPES.indexOf(type) === -1) return fail(400, '类型不合法');
        user.favorites = user.favorites.filter(f => !(f.type === type && f.id === id));
        saveDB();
        return ok();
    }

    function handleAddHistory(body) {
        const user = currentUser();
        if (!user) return fail(401, '请先登录');
        const item = normalizeItem(body);
        if (!item) return fail(400, '参数不合法');

        // 同一对象只留最新一条，最多 50 条（和后端 LIMIT 50 一致）
        user.history = user.history.filter(h => !(h.type === item.type && h.id === item.id));
        user.history.unshift({
            type: item.type, id: item.id, data: item.data,
            viewedAt: new Date().toISOString(),
        });
        if (user.history.length > 50) user.history = user.history.slice(0, 50);
        saveDB();
        return ok();
    }

    function handleClearHistory() {
        const user = currentUser();
        if (!user) return fail(401, '请先登录');
        user.history = [];
        saveDB();
        return ok();
    }

    function handleAddDownload(body) {
        const user = currentUser();
        if (!user) return fail(401, '请先登录');
        const item = normalizeItem(body);
        if (!item) return fail(400, '参数不合法');
        user.downloads.unshift({
            type: item.type, id: item.id, data: item.data,
            downloadedAt: new Date().toISOString(),
        });
        saveDB();
        return ok();
    }

    function handleSaveSettings(body) {
        const user = currentUser();
        if (!user) return fail(401, '请先登录');
        const theme = String(body.theme || 'light').slice(0, 20);
        let volume = Number(body.volume);
        if (!Number.isFinite(volume)) volume = 0.7;
        volume = Math.min(1, Math.max(0, volume));

        user.settings = Object.assign({}, DEFAULT_SETTINGS, user.settings || {}, {
            theme: theme,
            autoPlay: !!body.autoPlay,
            notifications: !!body.notifications,
            volume: volume,
        });
        saveDB();
        return ok();
    }

    /* ---------- 反馈：游客也能提交 ---------- */

    function handleFeedbackSubmit(body) {
        const content = String(body.content || '').trim();
        if (!content) return fail(400, '反馈内容不能为空');
        if (content.length > 500) return fail(400, '反馈内容请控制在 500 字以内');

        const record = {
            id: db.nextFeedbackId++,
            name: String(body.name || '匿名用户').slice(0, 50),
            email: String(body.email || '').slice(0, 100),
            type: String(body.type || '其他').slice(0, 20),
            content: content,
            rating: String(body.rating || '未评分').slice(0, 10),
            createdAt: new Date().toISOString(),
        };
        db.feedback.unshift(record);
        saveDB();
        pushFeedbackToFeishu(record);
        return { status: 201, payload: { success: true, id: record.id, message: '感谢反馈！' } };
    }

    /* ---------- 把一条反馈推到飞书群 ---------- */

    function feedbackWebhookUrl() {
        try {
            const saved = localStorage.getItem(FEEDBACK_WEBHOOK_KEY);
            if (saved !== null) return saved.trim();
        } catch (e) { /* 隐私模式下读不到，退回默认值 */ }
        return FEEDBACK_WEBHOOK_URL;
    }

    function buildFeedbackText(record) {
        const time = new Date(record.createdAt).toLocaleString('zh-CN', { hour12: false });
        const lines = [
            '📮 网站收到一条新反馈',
            '类型：' + (record.type || '其他') + '　评分：' + (record.rating || '未评分'),
            '姓名：' + (record.name || '匿名用户'),
        ];
        if (record.email) lines.push('邮箱：' + record.email);
        lines.push('时间：' + time);
        lines.push('────────────');
        lines.push(record.content);
        return lines.join('\n');
    }

    function pushFeedbackToFeishu(record) {
        const url = feedbackWebhookUrl();
        if (!url) return;   // 没配 Webhook 就当纯本地演示

        fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ msg_type: 'text', content: { text: buildFeedbackText(record) } }),
        })
            .then(function (res) { return res.json(); })
            .then(function (json) {
                if (json && (json.code === 0 || json.StatusCode === 0)) {
                    console.info('[反馈推送] 已发送到飞书群');
                } else {
                    console.warn('[反馈推送] 飞书返回异常：', json);
                }
            })
            .catch(function (err) {
                // 推送失败不影响用户看到"提交成功"，只是群里收不到，本地仍然留着
                console.warn('[反馈推送] 发送失败（网络或被拦截）：', err);
            });
    }

    function handleFeedbackList() {
        return { status: 200, payload: { success: true, items: db.feedback.slice(0, 50) } };
    }

    /* ==================== 六、路由表 ==================== */

    const ROUTES = [
        ['GET', /^\/api\/health$/, () => ok({ status: 'ok', mode: 'local' })],
        ['GET', /^\/api\/auth\/me$/, handleMe],
        ['POST', /^\/api\/auth\/login$/, handleLogin],
        ['POST', /^\/api\/auth\/register$/, handleRegister],
        ['POST', /^\/api\/auth\/sms\/send$/, handleSmsSend],
        ['POST', /^\/api\/auth\/sms\/login$/, handleSmsLogin],
        ['POST', /^\/api\/auth\/oauth\/mock\/authorize$/, handleOAuthAuthorize],
        ['POST', /^\/api\/auth\/oauth\/mock\/token$/, handleOAuthToken],
        ['POST', /^\/api\/auth\/logout$/, handleLogout],
        ['DELETE', /^\/api\/auth\/account$/, handleDeleteAccount],

        ['POST', /^\/api\/favorites$/, handleAddFavorite],
        ['DELETE', /^\/api\/favorites\/([^/]+)\/([^/]+)$/, function (body, m) {
            return handleRemoveFavorite(decodeURIComponent(m[1]), decodeURIComponent(m[2]));
        }],
        ['POST', /^\/api\/history$/, handleAddHistory],
        ['DELETE', /^\/api\/history$/, handleClearHistory],
        ['POST', /^\/api\/downloads$/, handleAddDownload],
        ['PUT', /^\/api\/settings$/, handleSaveSettings],

        ['POST', /^\/api\/feedback$/, handleFeedbackSubmit],
        ['GET', /^\/api\/feedback$/, handleFeedbackList],
    ];

    function dispatch(method, path, body) {
        for (let i = 0; i < ROUTES.length; i++) {
            const item = ROUTES[i];
            if (item[0] !== method) continue;
            const m = path.match(item[1]);
            if (m) return item[2](body, m);
        }
        return fail(404, '接口不存在：' + method + ' ' + path);
    }

    /* ==================== 七、接管 fetch ==================== */

    const nativeFetch = window.fetch ? window.fetch.bind(window) : null;

    window.fetch = function (input, init) {
        let url = '';
        if (typeof input === 'string') url = input;
        else if (input && input.url) url = input.url;

        const apiIndex = url.indexOf('/api/');

        // 不是本站 /api 的请求（比如图片、视频、CDN）原样走网络
        if (apiIndex === -1) {
            if (nativeFetch) return nativeFetch(input, init);
            return Promise.reject(new Error('浏览器不支持 fetch'));
        }

        const path = url.slice(apiIndex).split('#')[0].split('?')[0];
        init = init || {};
        const method = String(init.method || (input && input.method) || 'GET').toUpperCase();

        let body = {};
        if (init.body && typeof init.body === 'string') {
            try { body = JSON.parse(init.body) || {}; } catch (e) { body = {}; }
        }

        // 每次请求前重新读一次本地库：多个标签页同时开着时能拿到最新数据
        db = loadDB();

        const result = dispatch(method, path, body);
        if (result && result.payload && result.payload.success === undefined) {
            // 收藏/历史这类接口后端只回 { success: true }
            result.payload.success = result.status < 400;
        }

        return new Promise(function (resolve) {
            setTimeout(function () {
                resolve(reply(result.payload, result.status));
            }, LATENCY);
        });
    };

    // 顺带把"清空演示数据"的方法挂到 window 上，方便演示/排错（控制台可用）
    window.fiveTonesLocal = {
        reset() {
            localStorage.removeItem(DB_KEY);
            db = blankDB();
            seedDemoAccount();
            saveDB();
            console.log('[本地接口] 已重置演示数据');
        },
        dump() {
            return JSON.parse(JSON.stringify(db));
        },
        // 设置 / 清空反馈推送的 Webhook（控制台用，改完立即生效）
        setFeedbackWebhook(url) {
            localStorage.setItem(FEEDBACK_WEBHOOK_KEY, url || '');
            console.log('[反馈推送] Webhook 已设为：' + (url || '(空，只存本地)'));
        },
        // 立刻往群里发一条测试消息，验证链路通不通
        testFeedbackWebhook() {
            pushFeedbackToFeishu({
                name: '测试消息',
                email: '',
                type: '系统自检',
                rating: '未评分',
                content: '这是一条测试反馈，收到就说明推送链路通了。',
                createdAt: new Date().toISOString(),
            });
            return '已发起测试推送，请看飞书群（失败信息在控制台）';
        },
    };

    /* ==================== 八、初始化 ==================== */

    seedDemoAccount();
    saveDB();
})();
