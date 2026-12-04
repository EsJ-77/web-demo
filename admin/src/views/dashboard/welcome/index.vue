<template>
  <div class="warm-dashboard">
    <!-- Hero 欢迎区 -->
    <div class="welcome-banner">
      <div class="welcome-left">
        <div class="welcome-label">今日运营</div>
        <div class="welcome-title">河西锦廊 · 内容管理</div>
        <div class="welcome-sub">共 {{ total }} 条内容数据，维护着五城历史走廊的每一段故事</div>
      </div>
      <div class="welcome-right">
        <a-button class="warm-btn" type="primary" @click="router.push('/content/cities')">
          <template #icon><EnvironmentOutlined /></template>
          开始编辑
        </a-button>
      </div>
    </div>

    <!-- 第一行 · 7 张指标卡 -->
    <div class="stats-row">
      <div v-for="(s, i) in stats" :key="s.title" class="metric-card" :style="{ '--accent': palette[i % 4] }">
        <div class="metric-header">
          <div class="metric-label">{{ s.title }}</div>
          <div class="metric-icon" :style="{ background: paletteSoft[i % 4], color: palette[i % 4] }">
            <component :is="iconMap[s.icon]" />
          </div>
        </div>
        <div class="metric-body">
          <div class="metric-value">{{ s.count }}</div>
          <div class="metric-unit">条</div>
        </div>
        <div class="metric-footer">
          <span class="dot" :style="{ background: palette[i % 4] }"></span>
          <span>前台已发布 · 实时同步</span>
        </div>
      </div>
    </div>

    <!-- 第二行 · 两个大卡 -->
    <div class="wide-row">
      <!-- 数据来源 -->
      <div class="wide-card">
        <div class="wide-title">数据来源</div>
        <div class="wide-sub">前后端均在本机运行，编辑后前台刷新立即可见</div>
        <div class="link-list">
          <a class="link-item" href="http://localhost:3000/index.html" target="_blank" rel="noopener">
            <div class="link-icon" style="background: rgba(139,69,19,0.10); color: #8b4513">
              <GlobalOutlined />
            </div>
            <div class="link-info">
              <div class="link-label">前台站点（静态页）</div>
              <div class="link-url">http://localhost:3000/index.html</div>
            </div>
            <ArrowRightOutlined class="link-arrow" />
          </a>
          <a class="link-item" href="http://localhost:3000" target="_blank" rel="noopener">
            <div class="link-icon" style="background: rgba(232,184,109,0.18); color: #b89a4e">
              <DatabaseOutlined />
            </div>
            <div class="link-info">
              <div class="link-label">数据服务（json-server）</div>
              <div class="link-url">http://localhost:3000</div>
            </div>
            <ArrowRightOutlined class="link-arrow" />
          </a>
        </div>
      </div>

      <!-- 快速入口 -->
      <div class="wide-card">
        <div class="wide-title">快速入口</div>
        <div class="wide-sub">常用管理页，一键直达</div>
        <div class="quick-grid">
          <button
            v-for="(link, i) in quickLinks"
            :key="link.path"
            class="quick-btn"
            :style="{ '--accent': palette[i % 4], '--accent-soft': paletteSoft[i % 4] }"
            @click="router.push(link.path)"
          >
            <div class="quick-icon"><component :is="link.icon" /></div>
            <div class="quick-label">{{ link.label }}</div>
          </button>
        </div>
      </div>
    </div>

    <!-- 第三行 · 四色序列图例 + 前台入口 -->
    <div class="footer-row">
      <div class="palette-card">
        <div class="palette-title">暖色仪表盘 · 四色序列</div>
        <div class="palette-row">
          <div v-for="p in palette" :key="p" class="palette-swatch">
            <span class="swatch-dot" :style="{ background: p }"></span>
            <span>{{ p }}</span>
          </div>
        </div>
      </div>
      <div class="palette-card">
        <div class="palette-title">打开前台 · 河西锦廊</div>
        <div class="front-row">
          <a-button class="warm-btn ghost" size="large" @click="openUrl('http://localhost:3000/index.html')">
            <template #icon><EyeOutlined /></template>
            查看首页
          </a-button>
          <a-button class="warm-btn ghost" size="large" @click="openUrl('http://localhost:3000/cities.html')">
            <template #icon><EnvironmentOutlined /></template>
            查看五城
          </a-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue';
  import { useRouter } from 'vue-router';
  import * as Icons from '@ant-design/icons-vue';
  import {
    citiesApi,
    historySectionsApi,
    historyFiguresApi,
    historyEventsApi,
    relicsApi,
    routesApi,
    tipsApi,
  } from '@/api/backend/api/hexi';

  defineOptions({ name: 'DashboardWelcome' });

  const router = useRouter();
  const iconMap: Record<string, any> = Icons;

  /** 四色序列 */
  const palette = ['#8b4513', '#c94c4c', '#2e4a3f', '#816904'];
  const paletteSoft = ['rgba(139,69,19,0.10)', 'rgba(201,76,76,0.12)', 'rgba(46,74,63,0.12)', 'rgba(129,105,4,0.12)'];

  const stats = ref([
    { title: '五城', count: 0, icon: 'EnvironmentOutlined' },
    { title: '历史走廊', count: 0, icon: 'GoldOutlined' },
    { title: '历史人物', count: 0, icon: 'UserOutlined' },
    { title: '历史事件', count: 0, icon: 'HistoryOutlined' },
    { title: '文物景点', count: 0, icon: 'BankOutlined' },
    { title: '攻略路线', count: 0, icon: 'NodeIndexOutlined' },
    { title: '旅游贴士', count: 0, icon: 'BulbOutlined' },
  ]);

  const total = computed(() => stats.value.reduce((s, x) => s + x.count, 0));

  const quickLinks = [
    { path: '/content/cities', label: '五城管理', icon: Icons.EnvironmentOutlined },
    { path: '/content/history-events', label: '时间轴', icon: Icons.HistoryOutlined },
    { path: '/content/relics', label: '文物景点', icon: Icons.BankOutlined },
    { path: '/content/routes', label: '攻略路线', icon: Icons.NodeIndexOutlined },
    { path: '/content/history-figures', label: '历史人物', icon: Icons.UserOutlined },
    { path: '/content/tips', label: '旅游贴士', icon: Icons.BulbOutlined },
  ];

  const openUrl = (url: string) => window.open(url, '_blank');

  const fetchCounts = async () => {
    const apis = [citiesApi, historySectionsApi, historyFiguresApi, historyEventsApi, relicsApi, routesApi, tipsApi];
    const results = await Promise.allSettled(apis.map((api) => api.list()));
    stats.value.forEach((s, i) => {
      s.count = results[i].status === 'fulfilled' ? (results[i].value as any[]).length : 0;
    });
  };

  onMounted(fetchCounts);
</script>

<style lang="less" scoped>
  .warm-dashboard {
    font-family: var(--font-sans);
  }

  /* ====== Hero ====== */
  .welcome-banner {
    background: var(--color-cream);
    border-radius: 24px;
    padding: 28px 32px;
    margin-bottom: 24px;
    box-shadow: var(--shadow-card);
    display: flex;
    align-items: center;
    justify-content: space-between;
    position: relative;
    overflow: hidden;

    &::before {
      content: '';
      position: absolute;
      right: -40px;
      top: -40px;
      width: 180px;
      height: 180px;
      border-radius: 50%;
      background: linear-gradient(135deg, rgba(74,157,154,0.15), rgba(232,184,109,0.25));
      filter: blur(8px);
    }
    &::after {
      content: '';
      position: absolute;
      right: 60px;
      bottom: -60px;
      width: 100px;
      height: 100px;
      border-radius: 50%;
      background: rgba(193,119,103,0.15);
    }
  }
  .welcome-left { position: relative; z-index: 1; }
  .welcome-label {
    font-size: 12px;
    font-weight: 500;
    letter-spacing: 0.04em;
    color: var(--color-teal);
    text-transform: uppercase;
    margin-bottom: 8px;
  }
  .welcome-title {
    font-size: 32px;
    font-weight: 700;
    letter-spacing: -0.01em;
    line-height: 1.2;
    color: var(--color-text);
    font-feature-settings: "tnum";
  }
  .welcome-sub {
    font-size: 13px;
    color: var(--color-slate-teal);
    margin-top: 6px;
  }
  .welcome-right { position: relative; z-index: 1; }

  /* ====== 指标卡行 ====== */
  .stats-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 20px;
    margin-bottom: 24px;
  }
  .metric-card {
    background: var(--color-cream);
    border-radius: 24px;
    padding: 24px;
    box-shadow: var(--shadow-card);
    border: none;
    transition: all 0.25s ease;
    position: relative;
    overflow: hidden;

    &:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow-card-hover);

      .metric-icon {
        transform: scale(1.08);
      }
      .metric-value {
        color: var(--accent);
      }
    }
  }
  .metric-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
  }
  .metric-label {
    font-size: 12px;
    font-weight: 500;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--color-slate-teal);
  }
  .metric-icon {
    width: 40px;
    height: 40px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    transition: transform 0.25s ease;
  }
  .metric-body {
    display: flex;
    align-items: baseline;
    gap: 6px;
  }
  .metric-value {
    font-size: 36px;
    font-weight: 700;
    letter-spacing: -0.01em;
    font-feature-settings: "tnum";
    color: var(--color-text);
    line-height: 1;
    transition: color 0.25s ease;
  }
  .metric-unit {
    font-size: 13px;
    color: var(--color-slate-teal);
  }
  .metric-footer {
    margin-top: 14px;
    font-size: 12px;
    color: var(--color-slate-teal);
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    display: inline-block;
  }

  /* ====== 大卡行 ====== */
  .wide-row {
    display: grid;
    grid-template-columns: 1.4fr 1fr;
    gap: 20px;
    margin-bottom: 24px;

    @media (max-width: 900px) {
      grid-template-columns: 1fr;
    }
  }
  .wide-card {
    background: var(--color-cream);
    border-radius: 24px;
    padding: 28px;
    box-shadow: var(--shadow-card);
  }
  .wide-title {
    font-size: 16px;
    font-weight: 600;
    color: var(--color-text);
    margin-bottom: 4px;
  }
  .wide-sub {
    font-size: 12px;
    color: var(--color-slate-teal);
    margin-bottom: 20px;
  }

  .link-list { display: flex; flex-direction: column; gap: 12px; }
  .link-item {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 14px 18px;
    background: rgba(255,255,255,0.60);
    border-radius: 12px;
    text-decoration: none;
    transition: all 0.2s ease;
    border: 1px solid rgba(212,160,136,0.12);
    color: var(--color-text);

    &:hover {
      background: rgba(255,255,255,0.85);
      transform: translateX(4px);
      box-shadow: 0 4px 16px rgba(212,160,136,0.18);
      color: var(--color-text);

      .link-arrow {
        opacity: 1;
        transform: translateX(0);
      }
    }
  }
  .link-icon {
    width: 38px;
    height: 38px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 17px;
    flex-shrink: 0;
  }
  .link-label {
    font-size: 13px;
    font-weight: 500;
    color: var(--color-text);
  }
  .link-url {
    font-size: 11px;
    color: var(--color-slate-teal);
    margin-top: 2px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  }
  .link-info { flex: 1; min-width: 0; }
  .link-arrow {
    opacity: 0.4;
    transform: translateX(-4px);
    transition: all 0.2s ease;
    color: var(--color-slate-teal);
  }

  .quick-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
  }
  .quick-btn {
    border: none;
    background: rgba(255,255,255,0.60);
    border-radius: 12px;
    padding: 14px 8px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    transition: all 0.2s ease;
    font-family: inherit;

    &:hover {
      background: var(--accent-soft);
      transform: translateY(-2px);
      box-shadow: 0 6px 16px rgba(0,0,0,0.06);

      .quick-icon {
        color: var(--accent);
        transform: scale(1.12);
      }
      .quick-label { color: var(--accent); }
    }
  }
  .quick-icon {
    font-size: 20px;
    color: var(--color-slate-teal);
    transition: all 0.2s ease;
  }
  .quick-label {
    font-size: 12px;
    font-weight: 500;
    color: var(--color-text);
    transition: color 0.2s ease;
  }

  /* ====== 底部行 ====== */
  .footer-row {
    display: grid;
    grid-template-columns: 1.2fr 1fr;
    gap: 20px;

    @media (max-width: 900px) { grid-template-columns: 1fr; }
  }
  .palette-card {
    background: var(--color-cream);
    border-radius: 24px;
    padding: 24px 28px;
    box-shadow: var(--shadow-card);
  }
  .palette-title {
    font-size: 14px;
    font-weight: 600;
    color: var(--color-text);
    margin-bottom: 14px;
  }
  .palette-row {
    display: flex;
    flex-wrap: wrap;
    gap: 18px;
  }
  .palette-swatch {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 11px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    color: var(--color-slate-teal);
  }
  .swatch-dot {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    display: inline-block;
    box-shadow: 0 2px 6px rgba(0,0,0,0.10);
  }
  .front-row {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
  }

  /* Warm button extras */
  .warm-btn.ghost {
    background: var(--color-cream) !important;
    border: 1px solid rgba(74,157,154,0.35) !important;
    color: var(--color-teal) !important;
    box-shadow: none;
    &:hover {
      background: rgba(74,157,154,0.08) !important;
      border-color: var(--color-teal) !important;
    }
  }
</style>
