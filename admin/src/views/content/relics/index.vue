<template>
  <div class="p-4">
    <a-card :bordered="false">
      <template #title>文物景点管理</template>
      <template #extra>
        <a-button type="primary" @click="openEdit()">新增景点</a-button>
      </template>
      <a-table row-key="id" :loading="loading" :columns="columns" :data-source="list" :pagination="false">
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'group'">
            <a-tag :color="groupColor(record.group)">{{ record.group }}</a-tag>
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

    <a-modal v-model:open="modalOpen" :title="form.id ? '编辑景点' : '新增景点'" :confirm-loading="saving" width="640px" @ok="handleSubmit">
      <a-form :model="form" :label-col="{ span: 5 }">
        <a-form-item label="所属分组" required>
          <a-select v-model:value="form.group" :options="groupOptions" placeholder="选择或输入分组" allow-create />
        </a-form-item>
        <a-form-item label="景点名称" required>
          <a-input v-model:value="form.name" placeholder="如：莫高窟" />
        </a-form-item>
        <a-form-item label="所在地" required>
          <a-input v-model:value="form.location" placeholder="如：敦煌" />
        </a-form-item>
        <a-form-item label="简介" required>
          <a-textarea v-model:value="form.description" :rows="4" />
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
  import { relicsApi, type Relic } from '@/api/backend/api/hexi';

  const loading = ref(false);
  const saving = ref(false);
  const modalOpen = ref(false);
  const list = ref<Relic[]>([]);
  const emptyForm: Relic = { group: '', name: '', location: '', description: '', sortOrder: 0 };
  const form = ref<Relic>({ ...emptyForm });

  const groupOptions = [
    { value: '石窟艺术走廊' }, { value: '关隘与长城' }, { value: '汉唐遗存' },
  ];
  const groupColor = (g: string) => ({ '石窟艺术走廊': 'purple', '关隘与长城': 'gold', '汉唐遗存': 'cyan' }[g] || 'blue');

  const columns = [
    { title: '分组', dataIndex: 'group', width: 140 },
    { title: '景点', dataIndex: 'name', width: 160 },
    { title: '所在地', dataIndex: 'location', width: 90 },
    { title: '简介', dataIndex: 'description', ellipsis: true },
    { title: '排序', dataIndex: 'sortOrder', width: 70 },
    { title: '操作', dataIndex: 'action', width: 130 },
  ];

  const fetchList = async () => {
    loading.value = true;
    try { list.value = (await relicsApi.list({ _sort: 'sortOrder', _order: 'asc' })) || []; }
    finally { loading.value = false; }
  };
  const openEdit = (record?: Relic) => { form.value = record ? { ...record } : { ...emptyForm }; modalOpen.value = true; };
  const handleSubmit = async () => {
    if (!form.value.name) return message.warning('请填写景点名称');
    saving.value = true;
    try {
      if (form.value.id) { await relicsApi.update(form.value.id, form.value); message.success('已更新'); }
      else { await relicsApi.create(form.value); message.success('已新增'); }
      modalOpen.value = false; await fetchList();
    } finally { saving.value = false; }
  };
  const handleRemove = async (record: Relic) => { await relicsApi.remove(record.id!); message.success('已删除'); await fetchList(); };
  onMounted(fetchList);
</script>
