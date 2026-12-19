// user-data.js - 用户数据管理（数据库版）
// ------------------------------------------------------------------
// 和旧版的区别：
//   旧版：账号密码存在浏览器 localStorage，换台电脑就没了，而且是"假登录"。
//   新版：所有数据都存在 MySQL，浏览器只保存一个会话 Cookie（sessionId）。
//
// 使用前提：必须通过后端地址打开网站，例如 http://localhost:3000
//          直接双击 index.html（file:// 开头）是无法登录的。
//
// 想临时改用 VS Code Live Server 调试时，把下面这行改成：
//   const API_BASE = 'http://localhost:3000/api';
// ------------------------------------------------------------------

const API_BASE = '/api';

class UserManager {
    constructor() {
        // 当前登录用户（和数据库里同步过来的结构）
        this.currentUser = null;

        this._readyDone = false;
        this._queue = [];              // 页面加载时还没拿到登录状态，先排队

        // ready 是一个 Promise，页面可以 await userManager.ready 等它加载完
        this.ready = this._bootstrap();
    }

    /* ==================== 内部工具 ==================== */

    // 页面一打开就去问服务器：我现在登录着吗？
    async _bootstrap() {
        try {
            const data = await this._request('/auth/me');
            if (data && data.loggedIn) {
                this.currentUser = data.user;
            }
        } catch (err) {
            console.warn('[用户系统] 连接后端失败，登录/注册将不可用：', err.message);
        } finally {
            this._readyDone = true;
            // 把等待中的操作依次执行（比如页面加载时记录的浏览历史）
            const pending = this._queue.splice(0);
            pending.forEach(fn => { try { fn(); } catch (e) { console.error(e); } });
        }
    }

    // 登录状态还没加载完时，把操作排进队列，加载完再执行
    _whenReady(fn) {
        if (this._readyDone) fn();
        else this._queue.push(fn);
    }

    // 统一封装 fetch：自动带 Cookie、自动解析 JSON、自动抛错
    async _request(path, { method = 'GET', body } = {}) {
        const res = await fetch(API_BASE + path, {
            method,
            credentials: 'include',            // 关键：带上会话 Cookie
            headers: body ? { 'Content-Type': 'application/json' } : {},
            body: body ? JSON.stringify(body) : undefined,
        });

        let data = null;
        try { data = await res.json(); } catch { /* 空响应 */ }

        if (!res.ok) {
            const msg = (data && data.message) || `请求失败（HTTP ${res.status}）`;
            throw new Error(msg);
        }
        return data;
    }

    // 写操作：本地先改，后台再同步到数据库（用户不用等）
    _sync(path, method, body) {
        return this._request(path, { method, body }).catch(err => {
            console.warn(`[同步失败] ${method} ${path}：${err.message}`);
        });
    }

    /* ==================== 登录 / 注册 / 退出 ==================== */

    async login(email, password, rememberMe = false) {
        try {
            const data = await this._request('/auth/login', {
                method: 'POST',
                body: { email, password, rememberMe },
            });
            this.currentUser = data.user;
            return { success: true, user: this.currentUser };
        } catch (err) {
            return { success: false, message: err.message };
        }
    }

    async register(username, email, password) {
        try {
            const data = await this._request('/auth/register', {
                method: 'POST',
                body: { username, email, password },
            });
            this.currentUser = data.user;
            return { success: true, user: this.currentUser };
        } catch (err) {
            return { success: false, message: err.message };
        }
    }

    /* ---------- 手机号 + 验证码 ---------- */

    // 发验证码。演示模式下后端会把验证码一起返回（data.code），页面直接显示出来
    async sendSmsCode(phone) {
        try {
            const data = await this._request('/auth/sms/send', {
                method: 'POST',
                body: { phone },
            });
            return { success: true, code: data.code, expiresIn: data.expiresIn, message: data.message };
        } catch (err) {
            return { success: false, message: err.message };
        }
    }

    // 验证码登录（手机号没注册过会自动注册）
    async loginByPhone(phone, code, rememberMe = false) {
        try {
            const data = await this._request('/auth/sms/login', {
                method: 'POST',
                body: { phone, code, rememberMe },
            });
            this.currentUser = data.user;
            return { success: true, user: this.currentUser };
        } catch (err) {
            return { success: false, message: err.message };
        }
    }

    /* ---------- QQ / 微信 ---------- */

    // 打开第三方授权页（本地是 oauth/mock.html，真实环境是 QQ/微信 的授权地址）
    getOAuthUrl(provider) {
        return `oauth/mock.html?provider=${encodeURIComponent(provider)}`;
    }

    // 授权页跳回来后，拿 code 换登录状态
    async loginByOAuthCode(provider, code) {
        try {
            const data = await this._request('/auth/oauth/mock/token', {
                method: 'POST',
                body: { provider, code },
            });
            this.currentUser = data.user;
            return { success: true, user: this.currentUser };
        } catch (err) {
            return { success: false, message: err.message };
        }
    }

    // 重新向服务器要一次当前用户（收藏/历史在别的页面改过之后用得上）
    async refresh() {
        try {
            const data = await this._request('/auth/me');
            this.currentUser = (data && data.loggedIn) ? data.user : null;
            return this.currentUser;
        } catch (err) {
            return this.currentUser;
        }
    }

    async logout() {
        try {
            await this._request('/auth/logout', { method: 'POST' });
        } catch (err) {
            console.warn('[退出登录]', err.message);
        }
        this.currentUser = null;
        return true;
    }

    /**
     * 注销账号（不可恢复）。
     * 后端会要求 confirm === '注销'，这里把用户输入原样传上去，
     * 由后端做最后一道校验 —— 前端校验只是"好心的提示"，不能当安全措施。
     * 成功后服务器会顺手销毁会话，本地也要清空。
     */
    async deleteAccount(confirmText) {
        const data = await this._request('/auth/account', {
            method: 'DELETE',
            body: { confirm: confirmText },
        });
        this.currentUser = null;
        return data;
    }

    /* ==================== 收藏 ==================== */

    addFavorite(type, itemId, itemData) {
        // 先用本地缓存做同步判断，保证原有页面代码不用改
        if (!this.currentUser) {
            this._whenReady(() => {
                if (this.currentUser) this.addFavorite(type, itemId, itemData);
            });
            return false;
        }
        if (this.currentUser.favorites.some(f => f.type === type && f.id === itemId)) {
            return false;
        }

        // 新的放最前面（unshift），和数据库里 ORDER BY created_at DESC 的顺序保持一致；
        // 用 push 的话，刚收藏的那条会跑到列表最后，看起来像"没收藏上"
        this.currentUser.favorites.unshift({
            type,
            id: itemId,
            data: itemData,
            addedAt: new Date().toISOString(),
        });
        this._sync('/favorites', 'POST', { type, id: itemId, data: itemData });
        return true;
    }

    removeFavorite(type, itemId) {
        if (!this.currentUser) return false;

        const index = this.currentUser.favorites.findIndex(f => f.type === type && f.id === itemId);
        if (index === -1) return false;

        this.currentUser.favorites.splice(index, 1);
        this._sync(`/favorites/${type}/${encodeURIComponent(itemId)}`, 'DELETE');
        return true;
    }

    isFavorite(type, itemId) {
        if (!this.currentUser) return false;
        return this.currentUser.favorites.some(f => f.type === type && f.id === itemId);
    }

    /* ==================== 浏览历史 ==================== */

    addHistory(type, itemId, itemData) {
        const save = () => {
            if (!this.currentUser) return;

            this.currentUser.history = this.currentUser.history.filter(
                r => !(r.type === type && r.id === itemId)
            );
            this.currentUser.history.unshift({
                type,
                id: itemId,
                data: itemData,
                viewedAt: new Date().toISOString(),
            });
            if (this.currentUser.history.length > 50) {
                this.currentUser.history = this.currentUser.history.slice(0, 50);
            }
            this._sync('/history', 'POST', { type, id: itemId, data: itemData });
        };

        if (this.currentUser) save();
        else this._whenReady(save);   // 页面刚打开、登录状态还没拿到时排队
    }

    clearHistory() {
        if (!this.currentUser) return false;
        this.currentUser.history = [];
        this._sync('/history', 'DELETE');
        return true;
    }

    /* ==================== 下载记录 ==================== */

    addDownload(type, itemId, itemData) {
        const save = () => {
            if (!this.currentUser) return;
            // 同样：最新下载的放最前面
            this.currentUser.downloads.unshift({
                type,
                id: itemId,
                data: itemData,
                downloadedAt: new Date().toISOString(),
            });
            this._sync('/downloads', 'POST', { type, id: itemId, data: itemData });
        };

        if (this.currentUser) save();
        else this._whenReady(save);
        return true;
    }

    /* ==================== 设置 ==================== */

    getDefaultSettings() {
        return {
            theme: 'light',
            autoPlay: false,
            notifications: true,
            volume: 0.7,
            language: 'zh-CN',
        };
    }

    updateSettings(newSettings) {
        if (!this.currentUser) return false;
        this.currentUser.settings = { ...this.currentUser.settings, ...newSettings };
        this._sync('/settings', 'PUT', this.currentUser.settings);
        return true;
    }

    getSettings() {
        return this.currentUser ? this.currentUser.settings : this.getDefaultSettings();
    }

    /* ==================== 状态查询 ==================== */

    isLoggedIn() {
        return this.currentUser !== null;
    }

    getUserInfo() {
        return this.currentUser ? {
            username: this.currentUser.username,
            email: this.currentUser.email,
            phone: this.currentUser.phone,
            loginProvider: this.currentUser.loginProvider,
            identities: this.currentUser.identities || [],
            favoritesCount: this.currentUser.favorites.length,
            historyCount: this.currentUser.history.length,
            downloadsCount: this.currentUser.downloads.length,
        } : null;
    }

    // 旧版用于查看 localStorage 里的全部用户，数据库版不再需要
    getAllUsers() {
        return [];
    }
}

// 创建全局用户管理器实例
const userManager = new UserManager();