import { reactive, computed, watchPostEffect } from 'vue';
import { defineStore } from 'pinia';
import { theme as antdTheme } from 'ant-design-vue';
import type { ThemeConfig } from 'ant-design-vue/es/config-provider/context';
import { themeColor, type ThemeColor } from '@/layout/header/components/setting/constant';

/**
 * 河西锦廊 · 复古怀旧风后台主题
 * 奶油纸底 (#f5e6d3) / 提亮纸卡 (#faf0e2) / 棕褐主色 (#8b4513) / 砖红警示 (#c94c4c)
 */

export type LayoutSetting = {
  navTheme: ThemeColor;
  colorPrimary: string;
  layout: 'sidemenu' | 'topmenu';
  contentWidth: 'Fluid' | 'Fixed';
  fixedHeader: false;
  fixSiderbar: false;
  colorWeak: false;
  menu: { locale: true };
  title: string;
  pwa: false;
  iconfontUrl: string;
  cacheTabs: boolean;
};

export const defaultSetting: LayoutSetting = {
  navTheme: 'light',
  colorPrimary: '#8b4513',
  layout: 'sidemenu',
  contentWidth: 'Fluid',
  fixedHeader: false,
  fixSiderbar: false,
  colorWeak: false,
  menu: { locale: true },
  title: '河西锦廊 · 内容管理后台',
  pwa: false,
  iconfontUrl: '',
  cacheTabs: false,
};

/** 强制从 localStorage 清掉旧的深色主题和青绿主色 */
try {
  const persisted = localStorage.getItem('pinia-layout-setting');
  if (persisted) {
    const parsed = JSON.parse(persisted);
    if (parsed?.navTheme === 'dark' || parsed?.colorPrimary !== '#8b4513' || parsed?.title?.includes('vite')) {
      localStorage.removeItem('pinia-layout-setting');
      console.info('[retro-theme] cleared stale layout-setting from localStorage');
    }
  }
} catch {
  /* noop */
}

/** 复古怀旧风完整 token 覆盖 */
const RETRO_TOKENS = {
  // 主色序列
  colorPrimary: '#8b4513',
  colorInfo: '#2e4a3f',
  colorSuccess: '#2e4a3f',
  colorWarning: '#816904',
  colorError: '#c94c4c',
  colorLink: '#8b4513',

  // 页面底色 + 表面层
  colorBgBase: '#f5e6d3',
  colorBgContainer: '#faf0e2',
  colorBgLayout: '#f5e6d3',
  colorBgElevated: '#faf0e2',
  colorBgSpotlight: '#faf0e2',
  colorFillAlter: 'rgba(139, 69, 19, 0.05)',

  // 文字色
  colorTextBase: '#4a2f16',
  colorText: '#4a2f16',
  colorTextSecondary: '#6b4a2f',
  colorTextTertiary: '#8f7659',
  colorTextQuaternary: '#a89073',

  // 边框
  colorBorder: 'rgba(139, 69, 19, 0.4)',
  colorBorderSecondary: 'rgba(139, 69, 19, 0.25)',
  colorSplit: 'rgba(139, 69, 19, 0.25)',

  // 圆角 — 4px，不用大圆角
  borderRadius: 4,
  borderRadiusLG: 4,
  borderRadiusSM: 4,
  borderRadiusXS: 2,

  // 无投影，一切平贴在纸上
  boxShadow: 'none',
  boxShadowSecondary: 'none',

  // 控件
  controlHeight: 36,
  controlOutline: 'rgba(139, 69, 19, 0.12)',
  colorBgHeader: '#faf0e2',

  // 字体
  fontFamily: "'PingFang SC', 'Microsoft YaHei', 'Helvetica Neue', system-ui, sans-serif",
};

export const useLayoutSettingStore = defineStore(
  'layout-setting',
  () => {
    const layoutSetting = reactive({ ...defaultSetting });

    const themeConfig = reactive<ThemeConfig>({
      algorithm: antdTheme.defaultAlgorithm,
      token: {
        ...RETRO_TOKENS,
      },
      components: {},
    });

    const getNavTheme = computed(() => layoutSetting.navTheme);

    watchPostEffect(() => {
      if (layoutSetting.navTheme) toggleTheme(layoutSetting.navTheme);
      if (layoutSetting.colorPrimary) setColorPrimary(layoutSetting.colorPrimary);
    });

    const toggleTheme = (navTheme: ThemeColor) => {
      if (navTheme === 'realDark') document.documentElement.classList.add('dark');
      else document.documentElement.classList.remove('dark');
      themeConfig.algorithm = themeColor[navTheme] || antdTheme.defaultAlgorithm;
    };

    const setColorPrimary = (color: string) => {
      themeConfig.token!.colorPrimary = color;
    };

    const updateLayoutSetting = (settings: Partial<LayoutSetting>) => {
      Object.assign(layoutSetting, settings);
    };

    return {
      layoutSetting,
      themeConfig,
      getNavTheme,
      toggleTheme,
      setColorPrimary,
      updateLayoutSetting,
    };
  },
  { persist: true },
);
