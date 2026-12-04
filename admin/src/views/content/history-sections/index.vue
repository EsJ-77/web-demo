<template>
  <div class="p-4">
    <a-card :bordered="false">
      <template #title>历史走廊管理</template>
      <template #extra>
        <a-button type="primary" @click="openEdit()">新增走廊</a-button>
      </template>
      <a-table row-key="id" :loading="loading" :columns="columns" :data-source="list" :pagination="false">
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'action'">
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

    <a-modal v-model:open="modalOpen" :title="form.id ? '编辑走廊' : '新增走廊'" :confirm-loading="saving" width="640px" @ok="handleSubmit">
      <a-form :model="form" :label-col="{ span: 4 }">
        <a-form-item label="走廊标题" required>
          <a-input v-model:value="form.title" placeholder="如：地理走廊" />
        </a-form-item>
        <a-form-item label="走廊内容" required>
          <a-textarea v-model:value="form.content" :rows="6" placeholder="走廊的详细描述……" />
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
  import { historySectionsApi, type HistorySection } from '@/api/backend/api/hexi';

  const loading = ref(false);
  const saving = ref(false);
  const modalOpen = ref(false);
  const list = ref<HistorySection[]>([]);
  const emptyForm: HistorySection = { title: '', content: '', sortOrder: 0 };
  const form = ref<HistorySection>({ ...emptyForm });

  const columns = [
    { title: '标题', dataIndex: 'title', width: 140 },
    { title: '内容', dataIndex: 'content', ellipsis: true },
    { title: '排序', dataIndex: 'sortOrder', width: 70 },
    { title: '操作', dataIndex: 'action', width: 130 },
  ];

  const fetchList = async () => {
    loading.value = true;
    try { list.value = (await historySectionsApi.list({ _sort: 'sortOrder', _order: 'asc' })) || []; }
    finally { loading.value = false; }
  };
  const openEdit = (record?: HistorySection) => { form.value = record ? { ...record } : { ...emptyForm }; modalOpen.value = true; };
  const handleSubmit = async () => {
    if (!form.value.title) return message.warning('请填写标题');
    saving.value = true;
    try {
      if (form.value.id) { await historySectionsApi.update(form.value.id, form.value); message.success('已更新'); }
      else { await historySectionsApi.create(form.value); message.success('已新增'); }
      modalOpen.value = false; await fetchList();
    } finally { saving.value = false; }
  };
  const handleRemove = async (record: HistorySection) => { await historySectionsApi.remove(record.id!); message.success('已删除'); await fetchList(); };
  onMounted(fetchList);
</script>
