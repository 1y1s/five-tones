// user.js - 用户中心功能（数据库版）
// ------------------------------------------------------------------
// 相比最早的那版，这里多了三件事：
//   1) 登录弹窗支持「邮箱密码 / 手机验证码」两种方式切换
//   2) QQ / 微信 按钮走"授权码"流程（本地由 oauth/mock.html 扮演第三方授权页）
//   3) 收藏、浏览历史、下载记录都从数据库读，并按"曲目 / 乐器"分开显示
// ------------------------------------------------------------------

document.addEventListener('DOMContentLoaded', function() {
    /* ==================== 1. 先拿到元素 ==================== */
    const loginBtn = document.getElementById('login-btn');
    const loginModal = document.getElementById('login-modal');
    const closeLoginModalBtn = document.getElementById('close-login-modal');
    const loginSubmitBtn = document.getElementById('login-submit');
    const registerBtn = document.getElementById('register-btn');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    const clearHistoryBtn = document.getElementById('clear-history');
    const downloadsList = document.getElementById('downloads-list');
    // 收藏与历史：曲目、乐器各占一列，所以是 4 个容器
    const favoritesSongList = document.getElementById('favorites-song-list');
    const favoritesInstrumentList = document.getElementById('favorites-instrument-list');
    const historySongList = document.getElementById('history-song-list');
    const historyInstrumentList = document.getElementById('history-instrument-list');

    // 登录弹窗里的新元素
    const loginMethodTabs = document.querySelectorAll('.login-tab');
    const paneEmail = document.getElementById('pane-email');
    const panePhone = document.getElementById('pane-phone');
    const phoneInput = document.getElementById('login-phone');
    const codeInput = document.getElementById('login-code');
    const sendCodeBtn = document.getElementById('send-code-btn');
    const codeTip = document.getElementById('code-tip');
    const phoneLoginSubmit = document.getElementById('phone-login-submit');
    const qqLoginBtn = document.getElementById('qq-login-btn');
    const wechatLoginBtn = document.getElementById('wechat-login-btn');

    // 当前登录用户（只是界面用的副本，真正的数据在 userManager.currentUser）
    let currentUser = null;
    let countdownTimer = null;

    /* ==================== 2. 初始化 ==================== */

    async function initUserCenter() {
        // 先等服务器返回"当前是否已登录"，否则页面会先闪一下"游客用户"
        if (userManager.ready) {
            try { await userManager.ready; } catch (e) { /* 忽略，按未登录处理 */ }
        }

        // 如果是从 QQ/微信 授权页跳回来的，URL 上会带着 code，先把它换成登录状态
        await handleOAuthCallback();

        bindEvents();
        refreshUserInterface();
    }

    /**
     * 处理第三方授权回跳。
     * 地址长这样：user.html?oauth_provider=qq&oauth_code=xxxx
     * 这一步就是把 code 换成真正的登录状态，然后清掉地址栏参数。
     */
    async function handleOAuthCallback() {
        const params = new URLSearchParams(location.search);
        const provider = params.get('oauth_provider');
        const code = params.get('oauth_code');

        if (!provider || !code) {
            if (params.get('oauth_cancel')) {
                history.replaceState({}, '', location.pathname);
                alert('已取消授权');
            }
            return;
        }

        try {
            const result = await userManager.loginByOAuthCode(provider, code);
            if (result.success) {
                // 清掉地址栏里的 code，避免刷新页面时重复使用
                history.replaceState({}, '', location.pathname);
                alert(`${{ qq: 'QQ', wechat: '微信' }[provider] || '第三方'} 登录成功！`);
            } else {
                history.replaceState({}, '', location.pathname);
                alert('登录失败：' + (result.message || '授权码无效'));
            }
        } catch (err) {
            history.replaceState({}, '', location.pathname);
            alert('无法连接服务器，请确认后端已启动（http://localhost:3000）');
        }
    }

    function bindEvents() {
        // ---- 头部按钮 ----
        loginBtn.addEventListener('click', function() {
            if (currentUser) handleLogout();
            else openLoginModal();
        });

        closeLoginModalBtn.addEventListener('click', closeLoginModal);

        loginModal.addEventListener('click', function(e) {
            if (e.target === loginModal) closeLoginModal();
        });

        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && loginModal.style.display === 'flex') {
                closeLoginModal();
            }
        });

        // ---- 邮箱登录 / 注册 ----
        loginSubmitBtn.addEventListener('click', handleLogin);
        registerBtn.addEventListener('click', handleRegister);

        // ---- 登录方式切换 ----
        loginMethodTabs.forEach(tab => {
            tab.addEventListener('click', function() {
                switchLoginMethod(this.getAttribute('data-method'));
            });
        });

        // ---- 手机验证码 ----
        sendCodeBtn.addEventListener('click', handleSendCode);
        phoneLoginSubmit.addEventListener('click', handlePhoneLogin);

        // ---- 第三方登录 ----
        qqLoginBtn.addEventListener('click', () => startOAuth('qq'));
        wechatLoginBtn.addEventListener('click', () => startOAuth('wechat'));

        // ---- 用户中心标签页 ----
        tabBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                switchTab(this.getAttribute('data-tab'));
            });
        });

        if (clearHistoryBtn) clearHistoryBtn.addEventListener('click', clearHistory);

        // 设置页三块（主题 / 账号与安全 / 反馈）的按钮统一在这里接
        bindSettingsEvents();
    }

    /* ==================== 3. 登录相关 ==================== */

    function switchLoginMethod(method) {
        loginMethodTabs.forEach(tab => {
            tab.classList.toggle('active', tab.getAttribute('data-method') === method);
        });
        paneEmail.style.display = method === 'email' ? 'block' : 'none';
        panePhone.style.display = method === 'phone' ? 'block' : 'none';
    }

    function openLoginModal() {
        loginModal.style.display = 'flex';
    }

    function closeLoginModal() {
        loginModal.style.display = 'none';
        document.getElementById('login-email').value = '';
        document.getElementById('login-password').value = '';
        phoneInput.value = '';
        codeInput.value = '';
        codeTip.textContent = '';
        if (countdownTimer) {
            clearInterval(countdownTimer);
            countdownTimer = null;
        }
        sendCodeBtn.disabled = false;
        sendCodeBtn.textContent = '获取验证码';
    }

    // 邮箱 + 密码登录
    async function handleLogin() {
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;
        const rememberMe = document.getElementById('remember-me').checked;

        if (!email || !password) {
            alert('请输入邮箱和密码');
            return;
        }

        loginSubmitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 登录中...';
        loginSubmitBtn.disabled = true;

        try {
            const result = await userManager.login(email, password, rememberMe);
            if (result.success) {
                alert('登录成功！');
                afterLoginSuccess();
            } else {
                alert(result.message || '登录失败，请检查邮箱和密码');
            }
        } catch (err) {
            alert('无法连接服务器，请确认后端已启动（http://localhost:3000）');
        } finally {
            loginSubmitBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> 登录';
            loginSubmitBtn.disabled = false;
        }
    }

    // 邮箱注册
    async function handleRegister() {
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;

        if (!email || !password) {
            alert('请输入邮箱和密码');
            return;
        }
        if (password.length < 6) {
            alert('密码至少 6 位');
            return;
        }

        const username = `用户${Math.floor(Math.random() * 10000)}`;

        registerBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 注册中...';
        registerBtn.disabled = true;

        try {
            const result = await userManager.register(username, email, password);
            if (result.success) {
                alert('注册成功！已自动登录');
                afterLoginSuccess();
            } else {
                alert(result.message || '注册失败，请稍后重试');
            }
        } catch (err) {
            alert('无法连接服务器，请确认后端已启动（http://localhost:3000）');
        } finally {
            registerBtn.innerHTML = '<i class="fas fa-user-plus"></i> 注册';
            registerBtn.disabled = false;
        }
    }

    // 发送验证码（演示模式下会把验证码直接显示出来）
    async function handleSendCode() {
        const phone = phoneInput.value.trim();
        if (!/^1[3-9]\d{9}$/.test(phone)) {
            alert('请输入正确的 11 位手机号');
            return;
        }

        sendCodeBtn.disabled = true;
        sendCodeBtn.textContent = '发送中...';
        codeTip.textContent = '';

        const result = await userManager.sendSmsCode(phone);

        if (!result.success) {
            alert(result.message || '发送失败');
            sendCodeBtn.disabled = false;
            sendCodeBtn.textContent = '获取验证码';
            return;
        }

        // 演示模式：验证码就在返回结果里，直接提示用户
        codeTip.innerHTML = `演示验证码：<strong>${result.code}</strong>（5 分钟内有效）`;
        codeInput.value = result.code;   // 顺手填好，省得手动抄

        // 60 秒倒计时，防止连续点
        let left = 60;
        sendCodeBtn.textContent = `${left} 秒后重发`;
        countdownTimer = setInterval(() => {
            left -= 1;
            if (left <= 0) {
                clearInterval(countdownTimer);
                countdownTimer = null;
                sendCodeBtn.disabled = false;
                sendCodeBtn.textContent = '重新获取';
            } else {
                sendCodeBtn.textContent = `${left} 秒后重发`;
            }
        }, 1000);
    }

    // 手机号 + 验证码 登录
    async function handlePhoneLogin() {
        const phone = phoneInput.value.trim();
        const code = codeInput.value.trim();

        if (!/^1[3-9]\d{9}$/.test(phone)) {
            alert('请输入正确的 11 位手机号');
            return;
        }
        if (!/^\d{6}$/.test(code)) {
            alert('请输入 6 位验证码');
            return;
        }

        phoneLoginSubmit.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 登录中...';
        phoneLoginSubmit.disabled = true;

        try {
            const result = await userManager.loginByPhone(phone, code);
            if (result.success) {
                alert('登录成功！');
                afterLoginSuccess();
            } else {
                alert(result.message || '登录失败');
            }
        } catch (err) {
            alert('无法连接服务器，请确认后端已启动（http://localhost:3000）');
        } finally {
            phoneLoginSubmit.innerHTML = '<i class="fas fa-sign-in-alt"></i> 登录 / 注册';
            phoneLoginSubmit.disabled = false;
        }
    }

    // 打开第三方授权页（本地是 oauth/mock.html）
    function startOAuth(provider) {
        const url = userManager.getOAuthUrl(provider);
        // 用新窗口打开，授权页完成后会跳回 user.html
        const win = window.open(url, '_blank', 'width=420,height=620');
        if (!win) {
            // 浏览器拦了弹窗就退回当前窗口跳转
            location.href = url;
        }
    }

    // 登录成功后的统一收尾
    function afterLoginSuccess() {
        closeLoginModal();
        refreshUserInterface();
    }

    function handleLogout() {
        if (!confirm('确定要退出登录吗？')) return;

        userManager.logout().then(() => {
            refreshUserInterface();
            alert('已退出登录');
        });
    }

    /* ==================== 4. 界面刷新 ==================== */

    function refreshUserInterface() {
        currentUser = userManager.getUserInfo();
        updateUserInterface();
    }

    function updateUserInterface() {
        const usernameEl = document.getElementById('username');
        const userEmailEl = document.getElementById('user-email');
        const identitiesEl = document.getElementById('user-identities');

        if (currentUser) {
            usernameEl.textContent = currentUser.username;

            // 邮箱 / 手机号 / 第三方 都能显示，谁有就显示谁
            const account = currentUser.email || currentUser.phone ||
                (currentUser.loginProvider === 'qq' ? 'QQ 账号登录' :
                 currentUser.loginProvider === 'wechat' ? '微信账号登录' : '已登录');
            userEmailEl.textContent = account;

            // 已绑定的登录方式小标签
            const badges = (currentUser.identities || [])
                .map(it => `<span class="badge">${it.label} ${it.identifier}</span>`)
                .join('');
            identitiesEl.innerHTML = badges;

            loginBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i> 退出登录';
            loginBtn.onclick = handleLogout;

            loadUserContent();
        } else {
            usernameEl.textContent = '游客用户';
            userEmailEl.textContent = '未登录';
            identitiesEl.innerHTML = '';
            loginBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> 登录/注册';
            loginBtn.onclick = openLoginModal;

            showEmptyStates();
        }
    }

    function switchTab(tabId) {
        tabBtns.forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-tab') === tabId);
        });
        tabContents.forEach(content => {
            content.classList.toggle('active', content.id === `${tabId}-tab`);
        });
    }

    function loadUserContent() {
        if (!currentUser) {
            showEmptyStates();
            return;
        }
        loadFavorites();
        loadHistory();
        loadDownloads();
        // 设置页现在是固定结构（不再整块替换），登录后只需要把账号信息填进去
        loadSettings();
        updateTabCounts();
    }

    /* ==================== 5. 收藏 / 历史 / 下载 ==================== */

    function updateTabCounts() {
        const u = userManager.currentUser;
        if (!u) return;
        const label = (tabId, text, count) => {
            const btn = document.querySelector(`.tab-btn[data-tab="${tabId}"]`);
            if (btn) {
                btn.innerHTML = btn.innerHTML.replace(/\s*（\d+）$/, '') + (count ? `（${count}）` : '');
            }
        };
        label('favorites', '我的收藏', u.favorites.length);
        label('history', '浏览历史', u.history.length);
        label('downloads', '下载记录', u.downloads.length);
    }

    function loadFavorites() {
        const user = userManager.currentUser;
        renderSplitColumns({
            kind: 'favorite',
            records: user ? user.favorites : [],
            song: {
                list: favoritesSongList,
                count: 'fav-song-count',
                icon: 'music',
                emptyTitle: '还没有收藏曲目',
                emptyText: '在曲目详情页点❤即可收藏',
                loggedOut: '请登录后查看收藏的曲目'
            },
            instrument: {
                list: favoritesInstrumentList,
                count: 'fav-instrument-count',
                icon: 'guitar',
                emptyTitle: '还没有收藏乐器',
                emptyText: '在乐器卡片右上角点❤即可收藏',
                loggedOut: '请登录后查看收藏的乐器'
            }
        });
    }

    function loadHistory() {
        const user = userManager.currentUser;
        renderSplitColumns({
            kind: 'history',
            records: user ? user.history.slice(0, 20) : [],
            song: {
                list: historySongList,
                count: 'his-song-count',
                icon: 'music',
                emptyTitle: '还没有浏览过曲目',
                emptyText: '打开任意曲目详情页就会记在这里',
                loggedOut: '请登录后查看浏览过的曲目'
            },
            instrument: {
                list: historyInstrumentList,
                count: 'his-instrument-count',
                icon: 'guitar',
                emptyTitle: '还没有浏览过乐器',
                emptyText: '在乐器大全里打开乐器详情就会记在这里',
                loggedOut: '请登录后查看浏览过的乐器'
            }
        });
    }

    /**
     * 把记录按「曲目 / 乐器」分成两列分别渲染
     * @param {object} opt
     * @param {string} opt.kind      favorite | history
     * @param {Array}  opt.records   全部记录
     * @param {object} opt.song      曲目列的配置 {list, count, icon, emptyTitle, emptyText, loggedOut}
     * @param {object} opt.instrument 乐器列的配置（同上）
     */
    function renderSplitColumns(opt) {
        const isLoggedIn = !!userManager.currentUser;
        const buckets = { song: [], instrument: [] };

        (opt.records || []).forEach(r => {
            if (r.type === 'song') buckets.song.push(r);
            else if (r.type === 'instrument') buckets.instrument.push(r);
        });

        // 每一列内部都按时间倒序：最新收藏 / 最近浏览的排在最上面
        buckets.song.sort(byTimeDesc);
        buckets.instrument.sort(byTimeDesc);

        ['song', 'instrument'].forEach(type => {
            const conf = opt[type];
            const box = conf.list || document.getElementById(conf.listId);
            if (!box) return;

            const list = buckets[type];
            box.innerHTML = '';

            // 右上角小圆点里的数量
            const counter = document.getElementById(conf.count);
            if (counter) counter.textContent = list.length;

            if (!isLoggedIn) {
                box.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-lock"></i>
                        <p>${conf.loggedOut}</p>
                    </div>`;
                return;
            }

            if (list.length === 0) {
                box.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-${conf.icon}"></i>
                        <p>${conf.emptyTitle}</p>
                        ${conf.emptyText ? `<p>${conf.emptyText}</p>` : ''}
                    </div>`;
                return;
            }

            list.forEach(item => box.appendChild(createUserContentItem(item, opt.kind)));
        });
    }

    function loadDownloads() {
        const user = userManager.currentUser;
        if (!user || user.downloads.length === 0) {
            showEmptyState('downloads-list', 'download', '暂无下载记录', '在曲目详情页或乐器弹窗里点击下载按钮');
            return;
        }

        downloadsList.innerHTML = '';
        // 最新下载的排在最前面
        user.downloads.slice().sort(byTimeDesc).forEach(download => {
            downloadsList.appendChild(createUserContentItem(download, 'download'));
        });
    }

    /* ---------- 时间排序：最新在前 ---------- */

    /** 取一条记录的时间戳（毫秒）；取不到就返回 0，排在最后 */
    function recordTime(record) {
        const raw = record.addedAt || record.viewedAt || record.downloadedAt;
        if (!raw) return 0;
        const ts = new Date(raw).getTime();
        return Number.isNaN(ts) ? 0 : ts;
    }

    /** 给 Array.sort 用：时间大的（新的）在前 */
    function byTimeDesc(a, b) {
        return recordTime(b) - recordTime(a);
    }

    /**
     * 生成一条记录卡片
     * @param {object} data  数据库里的一条记录
     * @param {string} kind  favorite | history | download
     */
    function createUserContentItem(data, kind) {
        const item = document.createElement('div');
        item.className = `${data.type}-item`;

        const name = (data.data && data.data.name) || data.id;
        const typeLabel = data.type === 'song' ? '曲目' : '乐器';
        const typeTag = `<span class="item-type-tag ${data.type}">${typeLabel}</span>`;

        let icon = data.type === 'song'
            ? '<i class="fas fa-music"></i>'
            : '<i class="fas fa-guitar"></i>';

        let description = '';
        if (data.type === 'song') {
            description = (data.data && data.data.toneName) || '';
        } else if (data.type === 'instrument') {
            const d = data.data || {};
            description = d.tone ? `${d.tone}音乐器` : (d.category ? `分类：${d.category}` : '');
        }

        const timeStr = data.addedAt || data.viewedAt || data.downloadedAt;
        const dateStr = timeStr ? new Date(timeStr).toLocaleString('zh-CN') : '';

        // 不同类型的记录，右侧按钮不一样
        let actions = '';
        if (data.type === 'song') {
            actions += `<a href="song-detail.html?name=${encodeURIComponent(data.id)}" class="action-link">查看</a>`;
        } else {
            actions += `<button class="action-link view-instrument" data-name="${encodeURIComponent(data.id)}">查看</button>`;
        }

        if (kind === 'favorite') {
            actions += `<button class="action-link remove-btn" data-type="${data.type}" data-id="${encodeURIComponent(data.id)}">取消收藏</button>`;
        }

        item.innerHTML = `
            <div class="item-icon">${icon}</div>
            <div class="item-info">
                <h4>${name}${typeTag}</h4>
                <p>${description}</p>
                <small>${dateStr}</small>
            </div>
            <div class="item-actions">${actions}</div>
        `;

        return item;
    }

    function showEmptyState(containerId, icon, title, subtitle = '') {
        const container = document.getElementById(containerId);
        if (!container) return;
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-${icon}"></i>
                <p>${title}</p>
                ${subtitle ? `<p>${subtitle}</p>` : ''}
            </div>
        `;
    }

    function showEmptyStates() {
        // 未登录时，收藏/历史仍然是两列，只是每列显示"请登录后查看"
        loadFavorites();
        loadHistory();
        showEmptyState('downloads-list', 'download', '请登录后查看下载记录');

        // 设置页不做"整块替换成请登录"了：
        //   - 主题设置不登录也能用（存在浏览器本地）
        //   - 反馈不登录也能提交（匿名反馈）
        //   - 只有"账号与安全"里的信息需要登录，那里显示"未登录"并提示即可
        renderAccountInfo();
        updateThemeCards();
    }

    /* ==================== 6. 设置（主题 / 账号与安全 / 反馈） ==================== */

    /**
     * 把设置页里所有按钮、表单接上事件。
     * 为什么要单独抽成一个函数：
     *   ① 设置页里元素多（主题卡片、两个账号按钮、注销弹窗、反馈表单、字数统计），
     *      全部堆在 bindEvents 里会把那个函数撑得很长，单独放一起更好找；
     *   ② 绑定统一用 onclick / onsubmit 直接赋值，重复调用不会"一次点击触发两次"，
     *      以后如果要局部重绘设置页，只要再调一次这个函数就行。
     */
    function bindSettingsEvents() {
        // ---- 主题卡片（两张，点击即切换，不用再点保存） ----
        document.querySelectorAll('.theme-card').forEach(card => {
            card.onclick = function () {
                applyTheme(this.getAttribute('data-theme-value'));
            };
        });

        // ---- 账号与安全 ----
        const logoutBtn = document.getElementById('settings-logout');
        if (logoutBtn) logoutBtn.onclick = handleLogout;

        const deleteBtn = document.getElementById('settings-delete-account');
        if (deleteBtn) {
            deleteBtn.onclick = function () {
                if (!currentUser) {
                    alert('请先登录，再注销账号');
                    openLoginModal();
                    return;
                }
                openDeleteModal();
            };
        }

        const closeDeleteBtn = document.getElementById('close-delete-modal');
        if (closeDeleteBtn) closeDeleteBtn.onclick = closeDeleteModal;

        const cancelDeleteBtn = document.getElementById('cancel-delete');
        if (cancelDeleteBtn) cancelDeleteBtn.onclick = closeDeleteModal;

        const confirmDeleteBtn = document.getElementById('confirm-delete');
        if (confirmDeleteBtn) confirmDeleteBtn.onclick = doDeleteAccount;

        const deleteModal = document.getElementById('delete-account-modal');
        if (deleteModal) {
            // 点遮罩关闭（和登录弹窗一致的手感）
            deleteModal.onclick = function (e) {
                if (e.target === deleteModal) closeDeleteModal();
            };
        }

        // ---- 反馈表单 ----
        const form = document.getElementById('settings-feedback-form');
        if (form) form.onsubmit = submitFeedback;

        const fbContent = document.getElementById('fb-content');
        const fbCount = document.getElementById('fb-char-count');
        if (fbContent && fbCount) {
            fbContent.oninput = function () {
                fbCount.textContent = this.value.length;
            };
        }
    }

    /** 把当前主题在两张卡片上"点亮"（左侧细边框 + 右下角对勾） */
    function updateThemeCards() {
        const theme = window.FiveTonesTheme ? window.FiveTonesTheme.get()
            : (document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
        document.querySelectorAll('.theme-card').forEach(card => {
            card.classList.toggle('active', card.getAttribute('data-theme-value') === theme);
        });
    }

    /**
     * 切换主题。
     * 三件事：①改 <html data-theme>，CSS 立刻变 ②记到浏览器本地（不登录也记得住）
     * ③如果登录了，顺手同步到数据库（换电脑登录还是这个主题）
     */
    function applyTheme(value) {
        const theme = value === 'dark' ? 'dark' : 'light';

        if (window.FiveTonesTheme) {
            window.FiveTonesTheme.set(theme);
        } else {
            // 兜底：theme.js 没加载成功时也能切
            document.documentElement.setAttribute('data-theme', theme);
            try { localStorage.setItem('fiveTonesTheme', theme); } catch (e) { /* 隐私模式忽略 */ }
        }

        updateThemeCards();

        if (currentUser) {
            // updateSettings 内部会合并后 PUT /api/settings，失败只在控制台提醒，不影响界面
            userManager.updateSettings({ theme });
        }

        showSettingsToast(theme === 'dark' ? '已切换到夜间模式' : '已切换到日间模式');
    }

    /** 设置页的小提示条（不打断操作，1.8 秒自动消失） */
    let settingsToastEl = null;
    let settingsToastTimer = null;
    function showSettingsToast(text) {
        if (!settingsToastEl) {
            settingsToastEl = document.createElement('div');
            settingsToastEl.className = 'settings-toast';
            document.body.appendChild(settingsToastEl);
        }
        settingsToastEl.textContent = text;
        // 先移除再加，保证连续点击时动画会重放
        settingsToastEl.classList.remove('show');
        void settingsToastEl.offsetWidth;
        settingsToastEl.classList.add('show');

        clearTimeout(settingsToastTimer);
        settingsToastTimer = setTimeout(() => {
            settingsToastEl.classList.remove('show');
        }, 1800);
    }

    /** 账号与安全里的信息行 */
    function renderAccountInfo() {
        const set = (id, text) => {
            const el = document.getElementById(id);
            if (el) el.textContent = text;
        };

        if (!currentUser) {
            set('acc-username', '未登录');
            set('acc-email', '—');
            set('acc-phone', '—');
            set('acc-identities', '登录后可查看');
            return;
        }

        set('acc-username', currentUser.username || '—');
        set('acc-email', currentUser.email || '未绑定邮箱');
        set('acc-phone', currentUser.phone || '未绑定手机号');

        const list = currentUser.identities || [];
        set('acc-identities', list.length
            ? list.map(it => `${it.label} ${it.identifier}`).join(' / ')
            : '邮箱密码');
    }

    /** 打开注销弹窗（每次打开都清空输入框，防止上一次残留） */
    function openDeleteModal() {
        const modal = document.getElementById('delete-account-modal');
        const input = document.getElementById('delete-confirm-input');
        if (input) input.value = '';
        if (modal) modal.style.display = 'flex';
        if (input) setTimeout(() => input.focus(), 50);
    }

    function closeDeleteModal() {
        const modal = document.getElementById('delete-account-modal');
        if (modal) modal.style.display = 'none';
    }

    /**
     * 真正执行注销。
     * 要求用户手打「注销」两个字，是为了防止误点 —— 这是不可恢复的操作，
     * 只靠 confirm() 弹窗点一下"确定"太容易手滑。
     */
    async function doDeleteAccount() {
        const input = document.getElementById('delete-confirm-input');
        const btn = document.getElementById('confirm-delete');
        const typed = input ? input.value.trim() : '';

        if (typed !== '注销') {
            alert('请输入「注销」两个字后再确认');
            if (input) input.focus();
            return;
        }

        const originalText = btn ? btn.innerHTML : '';
        if (btn) {
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 正在注销...';
            btn.disabled = true;
        }

        try {
            await userManager.deleteAccount('注销');

            closeDeleteModal();
            alert('账号已注销，所有数据已删除。感谢你的使用。');

            // 注销后本地也回到未登录状态
            currentUser = null;
            refreshUserInterface();
        } catch (err) {
            alert('注销失败：' + err.message);
        } finally {
            if (btn) {
                btn.innerHTML = originalText;
                btn.disabled = false;
            }
        }
    }

    /** 设置页的反馈表单 → 复用原有的 POST /api/feedback */
    async function submitFeedback(e) {
        e.preventDefault();

        const contentEl = document.getElementById('fb-content');
        const content = contentEl ? contentEl.value.trim() : '';
        const btn = document.getElementById('settings-feedback-submit');

        if (!content) {
            alert('请填写反馈内容');
            if (contentEl) contentEl.focus();
            return;
        }

        // 没填称呼/联系方式时给个默认值，和后端字段对齐
        const payload = {
            name: (document.getElementById('fb-name')?.value || '').trim() || (currentUser ? currentUser.username : '匿名用户'),
            email: (document.getElementById('fb-email')?.value || '').trim() || (currentUser && currentUser.email ? currentUser.email : '未提供'),
            type: document.getElementById('fb-type')?.value || '其他',
            content,
            rating: '未评分',
        };

        const originalText = btn ? btn.innerHTML : '';
        if (btn) {
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 提交中...';
            btn.disabled = true;
        }

        try {
            const res = await fetch('/api/feedback', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);

            // 成功后清空内容，但保留称呼/联系方式（同一个人可能连续反馈）
            if (contentEl) contentEl.value = '';
            const fbCount = document.getElementById('fb-char-count');
            if (fbCount) fbCount.textContent = '0';

            showSettingsToast('反馈已提交，感谢你的建议');
        } catch (err) {
            alert(`提交失败：${err.message}\n请确认后端服务已启动（http://localhost:3000）`);
        } finally {
            if (btn) {
                btn.innerHTML = originalText;
                btn.disabled = false;
            }
        }
    }

    /** 登录后刷新设置页显示（主题选中态 + 账号信息） */
    function loadSettings() {
        // 登录状态下以服务器保存的主题为准（theme.js 里也会同步一次）
        const settings = userManager.getSettings();
        if (settings && settings.theme && window.FiveTonesTheme) {
            const serverTheme = settings.theme === 'dark' ? 'dark' : 'light';
            if (window.FiveTonesTheme.get() !== serverTheme) {
                window.FiveTonesTheme.set(serverTheme);
            }
        }
        updateThemeCards();
        renderAccountInfo();
    }

    function clearHistory() {
        if (!currentUser) {
            alert('请先登录');
            return;
        }
        if (!confirm('确定要清空所有浏览历史吗？此操作不可恢复。')) return;

        userManager.clearHistory();
        loadHistory();
        updateTabCounts();
        alert('历史记录已清空');
    }

    /* ==================== 7. 列表按钮的委托事件 ==================== */

    document.addEventListener('click', function(e) {
        // 乐器没有独立详情页，这里提示去乐器大全看
        if (e.target.classList.contains('view-instrument')) {
            const name = decodeURIComponent(e.target.getAttribute('data-name'));
            alert(`乐器：${name}\n请到「乐器大全」页面查看完整资料`);
        }

        // 取消收藏
        if (e.target.classList.contains('remove-btn')) {
            const type = e.target.getAttribute('data-type');
            const id = decodeURIComponent(e.target.getAttribute('data-id'));

            if (type === 'song' || type === 'instrument') {
                userManager.removeFavorite(type, id);
                loadFavorites();
                updateTabCounts();
            }
        }
    });

    /* ==================== 启动 ==================== */
    initUserCenter();
});