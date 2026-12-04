import type { RouteRecordRaw } from 'vue-router';

const moduleName = 'content';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/content',
    name: moduleName,
    redirect: { name: `${moduleName}-cities` },
    meta: {
      title: '内容管理',
      icon: 'ant-design:read-outlined',
      orderNo: 1,
    },
    children: [
      {
        path: 'cities',
        name: `${moduleName}-cities`,
        meta: { title: '五城管理', icon: 'ant-design:environment-outlined', keepAlive: false },
        component: () => import('@/views/content/cities/index.vue'),
      },
      {
        path: 'history-sections',
        name: `${moduleName}-history-sections`,
        meta: { title: '历史走廊管理', icon: 'ant-design:gold-outlined', keepAlive: false },
        component: () => import('@/views/content/history-sections/index.vue'),
      },
      {
        path: 'history-figures',
        name: `${moduleName}-history-figures`,
        meta: { title: '历史人物管理', icon: 'ant-design:user-outlined', keepAlive: false },
        component: () => import('@/views/content/history-figures/index.vue'),
      },
      {
        path: 'history-events',
        name: `${moduleName}-history-events`,
        meta: { title: '历史时间轴管理', icon: 'ant-design:history-outlined', keepAlive: false },
        component: () => import('@/views/content/history-events/index.vue'),
      },
      {
        path: 'relics',
        name: `${moduleName}-relics`,
        meta: { title: '文物景点管理', icon: 'ant-design:bank-outlined', keepAlive: false },
        component: () => import('@/views/content/relics/index.vue'),
      },
      {
        path: 'routes',
        name: `${moduleName}-routes`,
        meta: { title: '攻略路线管理', icon: 'ant-design:node-index-outlined', keepAlive: false },
        component: () => import('@/views/content/routes/index.vue'),
      },
      {
        path: 'tips',
        name: `${moduleName}-tips`,
        meta: { title: '旅游贴士管理', icon: 'ant-design:bulb-outlined', keepAlive: false },
        component: () => import('@/views/content/tips/index.vue'),
      },
      {
        path: 'foods',
        name: `${moduleName}-foods`,
        meta: { title: '当地特色管理', icon: 'ant-design:gift-outlined', keepAlive: false },
        component: () => import('@/views/content/foods/index.vue'),
      },
      {
        path: 'heritage',
        name: `${moduleName}-heritage`,
        meta: { title: '非遗风物管理', icon: 'ant-design:skin-outlined', keepAlive: false },
        component: () => import('@/views/content/heritage/index.vue'),
      },
      {
        path: 'images',
        name: `${moduleName}-images`,
        meta: { title: '图片管理', icon: 'ant-design:picture-outlined', keepAlive: false },
        component: () => import('@/views/content/images/index.vue'),
      },
    ],
  },
];

export default routes;
