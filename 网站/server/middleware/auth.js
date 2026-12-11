/**
 * middleware/auth.js —— 登录校验中间件
 *
 * 中间件（middleware）就是"请求进入真正处理函数之前的一道关卡"。
 * 这里检查会话里有没有 userId：没有就直接返回 401，后面的代码不会执行。
 */
function requireLogin(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ success: false, message: '请先登录' });
  }
  next(); // 放行
}

module.exports = { requireLogin };