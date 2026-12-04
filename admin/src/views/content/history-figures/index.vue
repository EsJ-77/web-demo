<template>
  <div class="p-4">
    <a-card :bordered="false">
      <template #title>历史人物管理</template>
      <template #extra>
        <a-button type="primary" @click="openEdit()">新增人物</a-button>
      </template>
      <a-table row-key="id" :loading="loading" :columns="columns" :data-source="list" :pagination="false">
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'isHighlight'">
            <a-tag :color="record.isHighlight ? 'red' : 'default'">{{ record.isHighlight ? '核心人物' : '次要人物' }}</a-tag>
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

    <a-modal v-model:open="modalOpen" :title="form.id ? '编辑人物' : '新增人物'" :confirm-loading="saving" width="640px" @ok="handleSubmit">
      <a-form :model="form" :label-col="{ span: 4 }">
        <a-form-item label="姓名" required>
          <a-input v-model:value="form.name" placeholder="如：张骞" />
        </a-form-item>
        <a-form-item label="角色" required>
          <a-input v-model:value="form.role" placeholder="如：凿空者" />
        </a-form-item>
        <a-form-item label="人物事迹" required>
          <a-textarea v-model:value="form.quote" :rows="4" placeholder="一句话人物事迹……" />
        </a-form-item>
        <a-form-item label="核心人物">
          <a-switch v-model:checked="form.isHighlight" />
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
  import { historyFiguresApi, type HistoryFigure } from '@/api/backend/api/hexi';

  const loading = ref(false);
  const saving = ref(false);
  const modalOpen = ref(false);
  const list = ref<HistoryFigure[]>([]);
  const emptyForm: HistoryFigure = { name: '', role: '', quote: '', isHighlight: false, sortOrder: 0 };
  const form = ref<HistoryFigure>({ ...emptyForm });

  const columns = [
    { title: '姓名', dataIndex: 'name', width: 140 },
    { title: '角色', dataIndex: 'role', width: 130 },
    { title: '核心', dataIndex: 'isHighlight', width: 110 },
    { title: '事迹', dataIndex: 'quote', ellipsis: true },
    { title: '排序', dataIndex: 'sortOrder', width: 70 },
    { title: '操作', dataIndex: 'action', width: 130 },
  ];

  const fetchList = async () => {
    loading.value = true;
    try { list.value = (await historyFiguresApi.list({ _sort: 'sortOrder', _order: 'asc' })) || []; }
    finally { loading.value = false; }
  };
  const openEdit = (record?: HistoryFigure) => { form.value = record ? { ...record } : { ...emptyForm }; modalOpen.value = true; };
  const handleSubmit = async () => {
    if (!form.value.name || !form.value.role) return message.warning('请填写姓名和角色');
    saving.value = true;
    try {
      if (form.value.id) { await historyFiguresApi.update(form.value.id, form.value); message.success('已更新'); }
      else { await historyFiguresApi.create(form.value); message.success('已新增'); }
      modalOpen.value = false; await fetchList();
    } finally { saving.value = false; }
  };
  const handleRemove = async (record: HistoryFigure) => { await historyFiguresApi.remove(record.id!); message.success('已删除'); await fetchList(); };
  onMounted(fetchList);
</script>
