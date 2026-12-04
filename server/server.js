/**
 * 河西锦廊 - json-server 数据层
 * - 前台（PC 站）：直接 GET /cities /historySections /historyFigures /relics /historyEvents /routes /tips （原生 JSON）
 * - 后台（vue3-antdv-admin）：走 Vite 代理 /api -> 本服务 /api，携带 Authorization 头的响应会被包装为 { code, message, data }
 * - 模拟登录：admin / a123456，验证码任意
 */
const jsonServer = require('json-server');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const express = require('express');

const server = jsonServer.create();
const router = jsonServer.router(path.join(__dirname, 'db.json'));
const middlewares = jsonServer.defaults({ static: path.join(__dirname, '..', 'frontend') });

const PORT = process.env.PORT || 3000;
const ADMIN = { username: 'admin', password: 'a123456' };
const TOKEN = 'hexi-mock-token';

server.use(middlewares);
server.use(jsonServer.bodyParser);

/** 统一响应包装（后台请求带 Authorization 头时启用） */
server.use((req, res, next) => {
  if (req.headers.authorization) {
    const wrap = (fn) => (body) =>
      body && typeof body === 'object' && 'code' in body
        ? fn(body)
        : fn({ code: 200, message: 'success', data: body });
    res.json = wrap(res.json.bind(res));
    res.jsonp = wrap(res.jsonp.bind(res));
  }
  next();
});

/** ---------- 统一响应（所有手写接口都直接返回 { code, message, data }，让上面的包装跳过） ---------- */
const ok = (data) => ({ code: 200, message: 'success', data });
const err = (message, code = 400) => ({ code, message, data: null });

/** ---------- CAPTCHA ---------- */
server.get('/api/captcha/img', (req, res) => {
  const code = Math.random().toString(36).slice(2, 6).toUpperCase();
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${req.query.width || 100}" height="${req.query.height || 50}">` +
    `<rect width="100%" height="100%" fill="#f0e6d2"/>` +
    `<text x="50%" y="32" font-size="24" font-family="monospace" font-weight="bold" fill="#8B3A2E" ` +
    `text-anchor="middle" transform="skewX(-8)">${code}</text>` +
    `<line x1="5" y1="10" x2="95" y2="42" stroke="#C89B3C" stroke-width="1"/>` +
    `<line x1="5" y1="40" x2="95" y2="12" stroke="#8B3A2E" stroke-width="1" opacity="0.5"/>` +
    `</svg>`;
  res.json(ok({ id: crypto.randomUUID(), img: `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}` }));
});

/** ---------- AUTH ---------- */
server.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body || {};
  if (username === ADMIN.username && password === ADMIN.password) {
    res.json(ok({ token: TOKEN }));
  } else {
    res.json(err('用户名或密码错误', 401));
  }
});

server.post('/api/auth/register', (req, res) => {
  res.json(ok({ id: Date.now(), username: (req.body || {}).username || 'newuser' }));
});

server.post('/api/auth/email/send', (req, res) => {
  res.json(ok({ email: (req.body || {}).email, expireAt: Date.now() + 300000 }));
});

/** ---------- ACCOUNT ---------- */
server.get('/api/account/profile', (req, res) => {
  res.json(ok({
    id: 1,
    username: 'admin',
    nickname: '河西锦廊管理员',
    email: 'admin@hexi.gallery',
    phone: '',
    qq: '',
    avatar: '',
    roles: [{ id: 1, name: '超级管理员', value: 'admin' }],
  }));
});

server.put('/api/account/update', (req, res) => {
  const body = req.body || {};
  res.json(ok({
    id: 1,
    username: 'admin',
    nickname: body.nickname || '河西锦廊管理员',
    email: body.email || 'admin@hexi.gallery',
    phone: body.phone || '',
    qq: body.qq || '',
    avatar: body.avatar || '',
  }));
});

server.post('/api/account/password', (req, res) => {
  const { oldPassword, newPassword } = req.body || {};
  if (!oldPassword || !newPassword) return res.json(err('请填写旧密码和新密码'));
  res.json(ok(null));
});

// 菜单 — 返回空数组，由前端静态路由 content.ts / dashboard.ts 负责路由注册
server.get('/api/account/menus', (req, res) => {
  res.json(ok([]));
});

// 权限码数组 —— 超级管理员放行全部
server.get('/api/account/permissions', (req, res) => {
  res.json(ok(['content:cities:list', 'content:cities:create', 'content:cities:update', 'content:cities:delete',
    'content:history-sections:list', 'content:history-figures:list', 'content:history-events:list',
    'content:relics:list', 'content:routes:list', 'content:tips:list', '*:*:*']));
});

server.get('/api/account/logout', (req, res) => {
  res.json(ok(null));
});

/** ---------- SSE 心跳（维持连接） ---------- */
server.get('/api/sse/:uid', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  });
  res.write(`data: ${JSON.stringify({ type: 'ping' })}\n\n`);
  const timer = setInterval(() => {
    res.write(`data: ${JSON.stringify({ type: 'ping' })}\n\n`);
  }, 25000);
  req.on('close', () => clearInterval(timer));
});

/** ---------- 图片管理 ---------- */
const IMG_ROOT = path.join(__dirname, '..', 'frontend', 'assets', 'img');
const IMG_EXT = /\.(jpe?g|png|gif|webp|svg|avif|bmp)$/i;
// 图片上传以原始二进制接收（不走 multipart），最大 20MB
const expressRawImage = express.raw({ type: () => true, limit: '20mb' });

// 目录名与文件名安全校验：不允许路径穿越
const safeName = (v) => {
  const s = String(v || '').replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
  if (!s || s.includes('..') || s.includes('/')) return null;
  return s;
};
const dirPath = (dir) => path.join(IMG_ROOT, dir || '');
const fileUrl = (req, dir, name) =>
  `${req.protocol}://${req.get('host')}/assets/img/${dir ? dir + '/' : ''}${encodeURIComponent(name)}`;

// 列出图片目录（含文件数量）
server.get('/api/images/dirs', (req, res) => {
  if (!fs.existsSync(IMG_ROOT)) return res.json(err('图片目录不存在', 404));
  const dirs = fs
    .readdirSync(IMG_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => ({
      name: d.name,
      count: fs.readdirSync(path.join(IMG_ROOT, d.name)).filter((f) => IMG_EXT.test(f)).length,
    }))
    .filter((d) => d.count > 0)
    .sort((a, b) => a.name.localeCompare(b.name, 'zh'));
  const rootCount = fs.readdirSync(IMG_ROOT).filter((f) => IMG_EXT.test(f)).length;
  res.json(ok({ dirs: [{ name: '', count: rootCount }, ...dirs] }));
});

// 列出某个目录下的图片
server.get('/api/images', (req, res) => {
  const dir = req.query.dir ? safeName(req.query.dir) : '';
  if (dir === null) return res.json(err('目录名不合法'));
  const target = dirPath(dir);
  if (!fs.existsSync(target) || !fs.statSync(target).isDirectory()) return res.json(err('目录不存在', 404));
  const files = fs
    .readdirSync(target)
    .filter((f) => IMG_EXT.test(f))
    .map((f) => {
      const st = fs.statSync(path.join(target, f));
      return {
        name: f,
        dir,
        path: `assets/img/${dir ? dir + '/' : ''}${f}`,
        url: fileUrl(req, dir, f),
        size: st.size,
        mtime: st.mtimeMs,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'zh'));
  res.json(ok(files));
});

// 上传图片（原始二进制，通过 ?dir= 指定目录、?name= 指定文件名）
server.post('/api/images/upload', expressRawImage, (req, res) => {
  const dir = safeName(req.query.dir) || '';
  const name = safeName(req.query.name);
  if (!name || !IMG_EXT.test(name)) return res.json(err('文件名不合法或不是图片'));
  if (!req.body || !req.body.length) return res.json(err('未收到图片内容'));
  const target = dirPath(dir);
  fs.mkdirSync(target, { recursive: true });
  fs.writeFileSync(path.join(target, name), req.body);
  res.json(ok({ name, dir, path: `assets/img/${dir ? dir + '/' : ''}${name}` }));
});

// 删除图片
server.delete('/api/images', (req, res) => {
  const dir = req.query.dir ? safeName(req.query.dir) : '';
  const name = safeName(req.query.name);
  if (dir === null || !name) return res.json(err('参数不合法'));
  const file = path.join(dirPath(dir), name);
  if (!fs.existsSync(file)) return res.json(err('图片不存在', 404));
  fs.unlinkSync(file);
  res.json(ok(null));
});

/** ---------- 业务资源（json-server 标准 REST） ---------- */

// /api/* 供后台（经 Vite 代理，会被包装为统一响应）
server.use('/api', router);
// /* 供前台直接使用（原生 JSON 数组）
server.use(router);

server.listen(PORT, () => {
  console.log(`河西锦廊数据层已启动: http://localhost:${PORT}`);
  console.log(`前台接口: http://localhost:${PORT}/cities 等（原生 JSON）`);
  console.log(`后台接口: http://localhost:${PORT}/api/cities 等（统一响应包装）`);
});
