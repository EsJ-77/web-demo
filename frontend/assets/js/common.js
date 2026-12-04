/* 河西锦廊 · 公共脚本：数据请求 + 导航/页脚渲染 */
const API_BASE = 'http://localhost:3000';

/** 每座城市对应的主题图片（失败时回退为 CSS 色底） */
const CITY_IMAGES = {
  张掖: 'assets/img/city-zhangye.jpg',
  敦煌: 'assets/img/city-dunhuang.jpg',
  嘉峪关: 'assets/img/city-jiayuguan.jpg',
  武威: 'assets/img/city-wuquan.jpg',
  酒泉: 'assets/img/city-jiuquan.jpg',
};

async function apiGet(resource) {
  const res = await fetch(`${API_BASE}/${resource}`);
  if (!res.ok) throw new Error(`请求失败: ${resource}`);
  return res.json();
}

function sortByOrder(list) {
  return [...list].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}

function esc(text) {
  return String(text ?? '').replace(/[&<>"]/g, (s) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[s]));
}

/* 背景动效层：沙纹流动 + 色温循环（五个页面共用） */
function renderBgFx() {
  if (document.querySelector('.bg-fx')) return;
  const el = document.createElement('div');
  el.className = 'bg-fx';
  el.setAttribute('aria-hidden', 'true');
  document.body.appendChild(el);
}

/* 细节动效：首屏标题逐字浮现、页边阅读进度、回顶印章 */
function renderDelights() {
  const h1 = document.querySelector('.hero h1');
  if (h1 && !h1.dataset.inked) {
    h1.dataset.inked = '1';
    const text = h1.textContent.trim();
    h1.innerHTML = [...text]
      .map((ch, i) => `<span style="animation-delay:${120 + i * 90}ms">${ch}</span>`)
      .join('');
  }

  if (!document.querySelector('.progress-ink')) {
    if (!document.getElementById('top')) document.body.id = 'top';

    const bar = document.createElement('div');
    bar.className = 'progress-ink';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);

    // 用锚点链接实现，即使脚本异常也能回到顶部
    const top = document.createElement('a');
    top.className = 'to-top';
    top.href = '#top';
    top.textContent = '回';
    top.setAttribute('aria-label', '回到顶部');
    document.body.appendChild(top);

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      bar.style.width = `${p * 100}%`;
      top.classList.toggle('on', window.scrollY > 600);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
}

/* 渲染导航（active 为当前页 key） */
function renderNav(active) {
  renderBgFx();
  const links = [
    ['index', '首页', 'index.html'],
    ['cities', '五城', 'cities.html'],
    ['culture', '风物', 'culture.html'],
    ['history', '历史', 'history.html'],
    ['guide', '行前', 'guide.html'],
  ];
  const html = links
    .map(([k, label, href]) => `<a href="${href}" class="${k === active ? 'active' : ''}">${label}</a>`)
    .join('');
  document.getElementById('nav').innerHTML = `
    <div class="container">
      <a class="logo" href="index.html"><img class="logo-img" src="assets/img/logo-mark.png" alt="河西锦廊" />河西锦廊</a>
      <nav class="links">${html}</nav>
    </div>`;
  renderDelights();
}

/* 渲染页脚 */
function renderFooter() {
  document.getElementById('footer').innerHTML = `
    <div class="container f-line">
      <div>
        <div class="f-title">河西锦廊</div>
        <p>去河西走廊之前，先读懂它的一千年。</p>
      </div>
      <p>甘肃河西走廊旅行指南 · 数据由后台内容管理系统维护</p>
    </div>
    <div class="container f-note">
      <p>本站为课程设计原型，页面内容仅作旅行参考；景区开放、预约与交通信息请以官方公告为准。</p>
    </div>`;
}
