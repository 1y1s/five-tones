/**
 * theme.js —— 日间 / 夜间模式切换
 *
 * 设计思路（为什么要单独一个文件、还要放在 <head> 里最早加载）：
 *   1. 主题必须"先画再加载内容"，否则刷新页面会先闪一下白底（叫 FOUC）。
 *      所以这个脚本放在 <head>，在 <body> 渲染之前就把 data-theme 打到 <html> 上。
 *   2. 主题记在 localStorage 里，未登录也能记住；
 *      登录后再以服务器 user_settings.theme 为准（换设备、换浏览器也能同步）。
 *   3. 具体颜色全部写在 theme-dark.css 里，这个文件只负责"切开关"，
 *      所以做主题不用改原来的 main.css，出问题也好回退。
 *
 * 两个"层"的配合：
 *   <html data-theme="light|dark">   ← 这个脚本负责
 *   theme-dark.css 里所有规则都以 html[data-theme="dark"] 开头  ← 那边负责
 */

(function () {
    'use strict';

    const STORAGE_KEY = 'fiveTonesTheme';

    /** 只认 light / dark，其它值（比如旧数据里的 traditional）一律当日间 */
    function normalize(theme) {
        return theme === 'dark' ? 'dark' : 'light';
    }

    /** 真正切换：改 <html> 上的属性 + 记到本地 */
    function applyTheme(theme) {
        const t = normalize(theme);
        document.documentElement.setAttribute('data-theme', t);
        try { localStorage.setItem(STORAGE_KEY, t); } catch (e) { /* 隐私模式可能禁止，忽略 */ }
        // 派发一个事件，页面里想跟着变的地方（比如设置页的两个卡片）可以监听
        document.dispatchEvent(new CustomEvent('themechange', { detail: { theme: t } }));
    }

    function currentTheme() {
        return normalize(document.documentElement.getAttribute('data-theme'));
    }

    // ---------- 1. 立刻按上次的选择渲染（避免闪白） ----------
    let saved = 'light';
    try { saved = localStorage.getItem(STORAGE_KEY) || 'light'; } catch (e) { /* ignore */ }
    document.documentElement.setAttribute('data-theme', normalize(saved));

    // ---------- 2. 对外暴露 ----------
    window.FiveTonesTheme = {
        get: currentTheme,
        set: applyTheme,
        toggle() {
            applyTheme(currentTheme() === 'dark' ? 'light' : 'dark');
        },
        /**
         * 登录后以服务器的设置为准。
         * userManager 在没引用的页面（如首页不引）是 undefined，这里做了保护。
         */
        syncFromUser() {
            if (typeof userManager === 'undefined' || !userManager || !userManager.ready) return;
            userManager.ready.then(function () {
                if (!userManager.currentUser) return;
                const settings = userManager.getSettings ? userManager.getSettings() : null;
                if (settings && settings.theme) applyTheme(settings.theme);
            }).catch(function () { /* 拿不到就算了，用本地的 */ });
        }
    };

    // ---------- 3. 登录状态回来后再同步一次 ----------
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () {
            window.FiveTonesTheme.syncFromUser();
        });
    } else {
        window.FiveTonesTheme.syncFromUser();
    }
})();