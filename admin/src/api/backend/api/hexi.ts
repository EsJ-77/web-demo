import { request } from '@/utils/request';

/** ============ 河西锦廊 · 内容资源接口（json-server） ============ */

export interface City {
  id?: number;
  name: string;
  color: string;
  colorHex: string;
  tagline: string;
  intro: string;
  highlights: string[];
  stayTime: string;
  sortOrder?: number;
}

export interface HistorySection {
  id?: number;
  title: string;
  content: string;
  sortOrder?: number;
}

export interface HistoryFigure {
  id?: number;
  name: string;
  role: string;
  quote: string;
  isHighlight: boolean;
  sortOrder?: number;
}

export interface HistoryEvent {
  id?: number;
  year: string;
  title: string;
  person: string;
  category: string;
  description: string;
  sortOrder?: number;
}

export interface Relic {
  id?: number;
  group: string;
  name: string;
  location: string;
  description: string;
  sortOrder?: number;
}

export interface RouteItem {
  id?: number;
  name: string;
  days: number;
  cities: string[];
  description: string;
  type: string;
  sortOrder?: number;
}

export interface Tip {
  id?: number;
  category: string;
  content: string;
  icon: string;
  sortOrder?: number;
}

export interface LocalFood {
  id?: number;
  name: string;
  category: '美食' | '特产';
  city: string;
  priceLevel: string;
  description: string;
  imageUrl?: string;
  sortOrder?: number;
}

export interface Heritage {
  id?: number;
  name: string;
  city: string;
  kind: string;
  intro: string;
  experience: string;
  imageUrl?: string;
  sortOrder?: number;
}

export interface ImageFile {
  name: string;
  dir: string;
  path: string;
  url: string;
  size: number;
  mtime: number;
}

export interface ImageDir {
  name: string;
  count: number;
}

const createCrudApi = <T>(resource: string) => ({
  list: (params?: Record<string, any>) =>
    request<T[]>(`/${resource}`, { method: 'GET', params }),
  detail: (id: number) => request<T>(`/${resource}/${id}`, { method: 'GET' }),
  create: (data: T) =>
    request<T>(`/${resource}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      data,
    }),
  update: (id: number, data: Partial<T>) =>
    request<T>(`/${resource}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      data,
    }),
  remove: (id: number) => request(`/${resource}/${id}`, { method: 'DELETE' }),
});

export const citiesApi = createCrudApi<City>('cities');
export const historySectionsApi = createCrudApi<HistorySection>('historySections');
export const historyFiguresApi = createCrudApi<HistoryFigure>('historyFigures');
export const historyEventsApi = createCrudApi<HistoryEvent>('historyEvents');
export const relicsApi = createCrudApi<Relic>('relics');
export const routesApi = createCrudApi<RouteItem>('routes');
export const tipsApi = createCrudApi<Tip>('tips');
export const localFoodsApi = createCrudApi<LocalFood>('localFoods');
export const heritageApi = createCrudApi<Heritage>('heritage');

/** 图片管理（读取 frontend/assets/img 目录） */
export const imagesApi = {
  dirs: () => request<{ dirs: ImageDir[] }>('/images/dirs', { method: 'GET' }),
  list: (dir = '') => request<ImageFile[]>('/images', { method: 'GET', params: { dir } }),
  upload: (dir: string, file: File) =>
    request<{ name: string; dir: string; path: string }>('/images/upload', {
      method: 'POST',
      params: { dir, name: file.name },
      data: file,
      headers: { 'Content-Type': file.type || 'application/octet-stream' },
      timeout: 60000,
    }),
  remove: (dir: string, name: string) =>
    request('/images', { method: 'DELETE', params: { dir, name } }),
};
