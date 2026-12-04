<template>
  <div class="p-4">
    <a-card :bordered="false">
      <template #title>历史时间轴管理</template>
      <template #extra>
        <a-space>
          <a-select
            v-model:value="categoryFilter"
            allow-clear
            placeholder="按分类筛选"
            style="width: 140px"
            :options="categoryOptions"
          />
          <a-button type="primary" @click="openEdit()">新增节点</a-button>
        </a-space>
      </template>

      <a-table
        row-key="id"
        :loading="loading"
        :columns="columns"
        :data-source="filteredList"
        :pagination="false"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'category'">
            <a-tag :color="categoryColor[record.category] || 'default'">
              {{ record.category }}
            </a-tag>
          </template>
          <template v-else-if="column.dataIndex === 'action'">
            <a-space>
              <a-button size="small" type="link" @click="openEdit(record)">编辑</a-button>
              <a-popconfirm title="确认删除该时间轴节点？" @confirm="handleRemove(record)">
                <a-button size="small" type="link" danger>删除</a-button>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal
      v-model:open="modalOpen"
      :title="form.id ? '编辑节点' : '新增节点'"
      :confirm-loading="saving"
      @ok="handleSubmit"
    >
      <a-form :model="form" :label-col="{ span: 5 }">
        <a-form-item label="时间" required>
          <a-input v-model:value="form.year" placeholder="如：前 138 年 / 366 年" />
        </a-form-item>
        <a-form-item label="标题" required>
          <a-input v-model:value="form.title" placeholder="如：张骞凿空西域" />
        </a-form-item>
        <a-form-item label="相关人物">
          <a-input v-model:value="form.person" placeholder="可为空" />
        </a-form-item>
        <a-form-item label="分类" required>
          <a-select v-model:value="form.category" :options="categoryOptions" />
        </a-form-item>
        <a-form-item label="描述">
          <a-textarea v-model:value="form.description" :rows="3" />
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
  import { historyEventsApi, type HistoryEvent } from '@/api/backend/api/hexi';

  const loading = ref(false);
  const saving = ref(false);
  const modalOpen = ref(false);
  const list = ref<HistoryEvent[]>([]);
  const categoryFilter = ref<string>();

  const categoryOptions = ['人物', '事件', '遗迹', '当代'].map((v) => ({ label: v, value: v }));
  const categoryColor: Record<string, string> = {
    人物: 'blue',
    事件: 'green',
    遗迹: 'orange',
    当代: 'purple',
  };

  const emptyForm: HistoryEvent = {
    year: '',
    title: '',
    person: '',
    category: '事件',
    description: '',
    sortOrder: 0,
  };
  const form = ref<HistoryEvent>({ ...emptyForm });

  const columns = [
    { title: '时间', dataIndex: 'year', width: 130 },
    { title: '标题', dataIndex: 'title', width: 200 },
    { title: '相关人物', dataIndex: 'person', width: 140 },
    { title: '分类', dataIndex: 'category', width: 90 },
    { title: '描述', dataIndex: 'description' },
    { title: '排序', dataIndex: 'sortOrder', width: 70 },
    { title: '操作', dataIndex: 'action', width: 130 },
  ];

  const filteredList = computed(() =>
    categoryFilter.value ? list.value.filter((n) => n.category === categoryFilter.value) : list.value,
  );

  const fetchList = async () => {
    loading.value = true;
    try {
      const data = await historyEventsApi.list({ _sort: 'sortOrder', _order: 'asc' });
      list.value = data || [];
    } finally {
      loading.value = false;
    }
  };

  const openEdit = (record?: HistoryEvent) => {
    form.value = record ? { ...record } : { ...emptyForm };
    modalOpen.value = true;
  };

  const handleSubmit = async () => {
    if (!form.value.year || !form.value.title) {
      return message.warning('请填写时间与标题');
    }
    saving.value = true;
    try {
      if (form.value.id) {
        await historyEventsApi.update(form.value.id, form.value);
        message.success('已更新，前台刷新即可看到变化');
      } else {
        await historyEventsApi.create(form.value);
        message.success('已新增，前台刷新即可看到变化');
      }
      modalOpen.value = false;
      await fetchList();
    } finally {
      saving.value = false;
    }
  };

  const handleRemove = async (record: HistoryEvent) => {
    await historyEventsApi.remove(record.id!);
    message.success('已删除');
    await fetchList();
  };

  onMounted(fetchList);
</script>
