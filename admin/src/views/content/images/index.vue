<template>
  <div class="p-4">
    <a-card :bordered="false">
      <template #title>图片管理</template>
      <template #extra>
        <a-space>
          <a-button :loading="loading" @click="fetchList">刷新</a-button>
          <a-upload :show-upload-list="false" accept="image/*" :before-upload="handleUpload">
            <a-button type="primary" :loading="uploading">上传图片</a-button>
          </a-upload>
        </a-space>
      </template>

      <a-alert
        type="info"
        show-icon
        style="margin-bottom:16px"
        message="图片保存在前台 static 目录 frontend/assets/img 下，上传后复制路径即可填入内容的「图片」字段。"
      />

      <a-radio-group v-model:value="currentDir" button-style="solid" style="margin-bottom:20px" @change="fetchList">
        <a-radio-button v-for="d in dirs" :key="d.name" :value="d.name">
          {{ dirLabel(d.name) }}（{{ d.count }}）
        </a-radio-button>
      </a-radio-group>

      <a-spin :spinning="loading">
        <a-empty v-if="!list.length" description="这个目录还没有图片" />
        <div v-else class="img-grid">
          <a-card v-for="item in list" :key="item.path" size="small" :body-style="{ padding: '10px' }">
            <a-image :src="item.url" :width="'100%'" :height="140" style="object-fit:cover" />
            <div class="img-name" :title="item.name">{{ item.name }}</div>
            <div class="img-size">{{ formatSize(item.size) }}</div>
            <a-space size="small">
              <a-button size="small" type="link" @click="copyPath(item.path)">复制路径</a-button>
              <a-popconfirm title="确认删除这张图片？" @confirm="handleRemove(item)">
                <a-button size="small" type="link" danger>删除</a-button>
              </a-popconfirm>
            </a-space>
          </a-card>
        </div>
      </a-spin>
    </a-card>
  </div>
</template>

<script setup lang="ts">
  import { onMounted, ref } from 'vue';
  import { message } from 'ant-design-vue';
  import { imagesApi, type ImageDir, type ImageFile } from '@/api/backend/api/hexi';

  const DIR_LABELS: Record<string, string> = {
    '': '根目录',
    foods: '特色小吃',
    souvenirs: '伴手礼',
    cities: '城市配图',
  };

  const loading = ref(false);
  const uploading = ref(false);
  const dirs = ref<ImageDir[]>([]);
  const currentDir = ref('foods');
  const list = ref<ImageFile[]>([]);

  const dirLabel = (name: string) => DIR_LABELS[name] ?? name;

  const formatSize = (size: number) => (size > 1024 * 1024 ? `${(size / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(size / 1024))} KB`);

  const fetchDirs = async () => {
    const res = await imagesApi.dirs();
    dirs.value = res?.dirs || [];
    if (dirs.value.length && !dirs.value.some((d) => d.name === currentDir.value)) {
      currentDir.value = dirs.value[0].name;
    }
  };

  const fetchList = async () => {
    loading.value = true;
    try {
      list.value = (await imagesApi.list(currentDir.value)) || [];
    } finally {
      loading.value = false;
    }
  };

  const handleUpload = async (file: File) => {
    uploading.value = true;
    try {
      await imagesApi.upload(currentDir.value, file);
      message.success('上传成功');
      await Promise.all([fetchDirs(), fetchList()]);
    } finally {
      uploading.value = false;
    }
    return false;
  };

  const handleRemove = async (item: ImageFile) => {
    await imagesApi.remove(item.dir, item.name);
    message.success('已删除');
    await Promise.all([fetchDirs(), fetchList()]);
  };

  const copyPath = async (path: string) => {
    try {
      await navigator.clipboard.writeText(path);
      message.success(`已复制：${path}`);
    } catch {
      message.warning(`请手动复制：${path}`);
    }
  };

  onMounted(async () => {
    await fetchDirs();
    await fetchList();
  });
</script>

<style scoped>
  .img-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 14px;
  }
  .img-name {
    margin-top: 8px;
    font-size: 13px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .img-size {
    font-size: 12px;
    color: #8f7659;
    margin-bottom: 4px;
  }
</style>
