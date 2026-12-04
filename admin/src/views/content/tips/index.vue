<template>
  <div class="p-4">
    <a-card :bordered="false">
      <template #title>旅游贴士管理</template>
      <template #extra>
        <a-button type="primary" @click="openEdit()">新增贴士</a-button>
      </template>
      <a-table row-key="id" :loading="loading" :columns="columns" :data-source="list" :pagination="false">
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'category'">
            <a-tag :color="categoryColor(record.category)">{{ record.category }}</a-tag>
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

    <a-modal v-model:open="modalOpen" :title="form.id ? '编辑贴士' : '新增贴士'" :confirm-loading="saving" width="560px" @ok="handleSubmit">
      <a-form :model="form" :label-col="{ span: 4 }">
        <a-form-item label="分类" required>
          <a-select v-model:value="form.category" :options="categoryOptions" allow-create placeholder="如：气候" />
        </a-form-item>
        <a-form-item label="图标">
          <a-select v-model:value="form.icon" :options="iconOptions" allow-create placeholder="如：temperature" />
        </a-form-item>
        <a-form-item label="内容" required>
          <a-textarea v-model:value="form.content" :rows="3" placeholder="贴士内容……" />
        </a-form-item>
        <a-form-item label="排序">
          <a-input-number v-model:value="form.sortOrder" :min="0" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
  import { onMounted, ref } from 'vue';
  import { message } from 'ant-design-vue';
  import { tipsApi, type Tip } from '@/api/backend/api/hexi';

  const loading = ref(false);
  const saving = ref(false);
  const modalOpen = ref(false);
  const list = ref<Tip[]>([]);
  const emptyForm: Tip = { category: '', content: '', icon: 'bulb', sortOrder: 0 };
  const form = ref<Tip>({ ...emptyForm });

  const categoryOptions = ['气候', '海拔', '防晒', '安全', '人流', '补给', '证件', '衣物', '信号', '其他'].map((v) => ({ value: v }));
  const iconOptions = ['temperature', 'mountain', 'sun', 'safety', 'people', 'water', 'id', 'clothes', 'signal', 'bulb'].map((v) => ({ value: v }));
  const categoryColor = (c: string) => ({ 气候: 'blue', 海拔: 'purple', 防晒: 'gold', 安全: 'red', 人流: 'orange', 补给: 'cyan', 证件: 'green', 衣物: 'geekblue', 信号: 'volcano' }[c] || 'default');

  const columns = [
    { title: '分类', dataIndex: 'category', width: 100 },
    { title: '内容', dataIndex: 'content', ellipsis: true },
    { title: '图标', dataIndex: 'icon', width: 100 },
    { title: '排序', dataIndex: 'sortOrder', width: 70 },
    { title: '操作', dataIndex: 'action', width: 130 },
  ];

  const fetchList = async () => {
    loading.value = true;
    try { list.value = (await tipsApi.list({ _sort: 'sortOrder', _order: 'asc' })) || []; }
    finally { loading.value = false; }
  };
  const openEdit = (record?: Tip) => { form.value = record ? { ...record } : { ...emptyForm }; modalOpen.value = true; };
  const handleSubmit = async () => {
    if (!form.value.content) return message.warning('请填写贴士内容');
    saving.value = true;
    try {
      if (form.value.id) { await tipsApi.update(form.value.id, form.value); message.success('已更新'); }
      else { await tipsApi.create(form.value); message.success('已新增'); }
      modalOpen.value = false; await fetchList();
    } finally { saving.value = false; }
  };
  const handleRemove = async (record: Tip) => { await tipsApi.remove(record.id!); message.success('已删除'); await fetchList(); };
  onMounted(fetchList);
</script>
