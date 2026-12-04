<template>
  <div class="p-4">
    <a-card :bordered="false">
      <template #title>当地特色管理（美食 / 伴手礼）</template>
      <template #extra>
        <a-button type="primary" @click="openEdit()">新增</a-button>
      </template>

      <!-- 筛选条 -->
      <div style="margin-bottom:16px;display:flex;gap:12px;flex-wrap:wrap">
        <a-select v-model:value="filterCategory" :options="categoryFilterOptions" allow-clear placeholder="分类" style="width:120px" />
        <a-select v-model:value="filterCity" :options="cityOptions" allow-clear placeholder="城市" style="width:140px" />
        <a-input v-model:value="filterKeyword" placeholder="搜索名称…" allow-clear style="width:220px" />
      </div>

      <a-table row-key="id" :loading="loading" :columns="columns" :data-source="filteredList" :pagination="false">
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'category'">
            <a-tag :color="record.category === '美食' ? '#8b4513' : '#816904'">{{ record.category }}</a-tag>
          </template>
          <template v-else-if="column.dataIndex === 'city'">
            <a-tag :color="cityColor(record.city)">{{ record.city }}</a-tag>
          </template>
          <template v-else-if="column.dataIndex === 'imageUrl'">
            <a-image v-if="record.imageUrl" :src="'/' + record.imageUrl" :width="64" :height="46" style="object-fit:cover" />
            <span v-else style="color:#8f7659">未设置</span>
          </template>
          <template v-else-if="column.dataIndex === 'action'">
            <a-space>
              <a-button size="small" type="link" @click="openEdit(record)">编辑</a-button>
              <a-popconfirm title="确认删除？" @confirm="handleRemove(record)">
                <a-button size="small" type="link" danger>删除</a-button>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal v-model:open="modalOpen" :title="form.id ? '编辑特色' : '新增特色'" :confirm-loading="saving" width="600px" @ok="handleSubmit">
      <a-form :model="form" :label-col="{ span: 4 }">
        <a-form-item label="名称" required>
          <a-input v-model:value="form.name" placeholder="如：敦煌驴肉黄面" />
        </a-form-item>
        <a-form-item label="分类" required>
          <a-radio-group v-model:value="form.category">
            <a-radio value="美食">美食</a-radio>
            <a-radio value="特产">特产</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item label="所属城市" required>
          <a-select v-model:value="form.city" :options="cityOptions" />
        </a-form-item>
        <a-form-item label="价格档">
          <a-input v-model:value="form.priceLevel" placeholder="如：¥30-50 或 ¥60-180/斤" />
        </a-form-item>
        <a-form-item label="描述" required>
          <a-textarea v-model:value="form.description" :rows="4" placeholder="一句话介绍……" />
        </a-form-item>
        <a-form-item label="图片">
          <a-input v-model:value="form.imageUrl" placeholder="如：assets/img/foods/搓鱼面.jpg" allow-clear>
            <template #addonAfter>
              <a-upload :show-upload-list="false" accept="image/*" :before-upload="handleUploadImage">
                <span style="cursor:pointer">上传</span>
              </a-upload>
            </template>
          </a-input>
          <div v-if="form.imageUrl" style="margin-top:8px">
            <a-image :src="'/' + form.imageUrl" :width="120" :height="86" style="object-fit:cover" />
          </div>
        </a-form-item>
        <a-form-item label="排序">
          <a-input-number v-model:value="form.sortOrder" :min="0" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue';
  import { message } from 'ant-design-vue';
  import { localFoodsApi, imagesApi, type LocalFood } from '@/api/backend/api/hexi';

  const loading = ref(false);
  const saving = ref(false);
  const modalOpen = ref(false);
  const list = ref<LocalFood[]>([]);
  const filterCategory = ref<string | undefined>();
  const filterCity = ref<string | undefined>();
  const filterKeyword = ref('');

  const emptyForm: LocalFood = {
    name: '',
    category: '美食',
    city: '敦煌',
    priceLevel: '',
    description: '',
    imageUrl: '',
    sortOrder: 0,
  };
  const form = ref<LocalFood>({ ...emptyForm });

  const CITIES = ['敦煌', '张掖', '武威', '嘉峪关', '酒泉'];
  const cityOptions = CITIES.map((v) => ({ value: v, label: v }));
  const categoryFilterOptions = [
    { value: '美食', label: '美食' },
    { value: '特产', label: '特产' },
  ];
  const CITY_COLORS: Record<string, string> = {
    敦煌: '#C89B3C', 张掖: '#8B3A2E', 武威: '#4A7C59', 嘉峪关: '#3D5A6C', 酒泉: '#33658A',
  };
  const cityColor = (c: string) => CITY_COLORS[c] || 'default';

  const filteredList = computed(() => {
    return list.value.filter((item) => {
      if (filterCategory.value && item.category !== filterCategory.value) return false;
      if (filterCity.value && item.city !== filterCity.value) return false;
      if (filterKeyword.value && !item.name.includes(filterKeyword.value)) return false;
      return true;
    });
  });

  const columns = [
    { title: '分类', dataIndex: 'category', width: 90 },
    { title: '城市', dataIndex: 'city', width: 90 },
    { title: '名称', dataIndex: 'name', width: 180 },
    { title: '价格档', dataIndex: 'priceLevel', width: 130 },
    { title: '图片', dataIndex: 'imageUrl', width: 90 },
    { title: '描述', dataIndex: 'description', ellipsis: true },
    { title: '排序', dataIndex: 'sortOrder', width: 70 },
    { title: '操作', dataIndex: 'action', width: 130, fixed: 'right' },
  ];

  const fetchList = async () => {
    loading.value = true;
    try {
      list.value = (await localFoodsApi.list({ _sort: 'sortOrder', _order: 'asc' })) || [];
    } finally {
      loading.value = false;
    }
  };
  const openEdit = (record?: LocalFood) => {
    form.value = record ? { ...record } : { ...emptyForm };
    modalOpen.value = true;
  };
  const handleSubmit = async () => {
    if (!form.value.name) return message.warning('请填写名称');
    if (!form.value.city) return message.warning('请选择所属城市');
    if (!form.value.description) return message.warning('请填写描述');
    saving.value = true;
    try {
      if (form.value.id) {
        await localFoodsApi.update(form.value.id, form.value);
        message.success('已更新');
      } else {
        await localFoodsApi.create(form.value);
        message.success('已新增');
      }
      modalOpen.value = false;
      await fetchList();
    } finally {
      saving.value = false;
    }
  };
  const handleUploadImage = async (file: File) => {
    const res = await imagesApi.upload('foods', file);
    form.value.imageUrl = res.path;
    message.success(`已上传：${res.path}`);
    return false;
  };

  const handleRemove = async (record: LocalFood) => {
    await localFoodsApi.remove(record.id!);
    message.success('已删除');
    await fetchList();
  };

  onMounted(fetchList);
</script>
