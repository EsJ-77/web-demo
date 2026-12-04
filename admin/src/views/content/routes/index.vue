<template>
  <div class="p-4">
    <a-card :bordered="false">
      <template #title>攻略路线管理</template>
      <template #extra>
        <a-space>
          <a-select
            v-model:value="typeFilter"
            allow-clear
            placeholder="按类型筛选"
            style="width: 140px"
            :options="typeOptions"
          />
          <a-button type="primary" @click="openEdit()">新增路线</a-button>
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
          <template v-if="column.dataIndex === 'cities'">
            <a-tag v-for="c in record.cities" :key="c" color="blue">{{ c }}</a-tag>
          </template>
          <template v-else-if="column.dataIndex === 'days'">
            {{ record.days }} 天
          </template>
          <template v-else-if="column.dataIndex === 'type'">
            <a-tag :color="typeColor[record.type] || 'default'">{{ record.type }}</a-tag>
          </template>
          <template v-else-if="column.dataIndex === 'action'">
            <a-space>
              <a-button size="small" type="link" @click="openEdit(record)">编辑</a-button>
              <a-popconfirm title="确认删除该路线？" @confirm="handleRemove(record)">
                <a-button size="small" type="link" danger>删除</a-button>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal
      v-model:open="modalOpen"
      :title="form.id ? '编辑路线' : '新增路线'"
      :confirm-loading="saving"
      @ok="handleSubmit"
    >
      <a-form :model="form" :label-col="{ span: 5 }">
        <a-form-item label="路线名称" required>
          <a-input v-model:value="form.name" placeholder="如：石窟艺术线" />
        </a-form-item>
        <a-form-item label="天数" required>
          <a-input-number v-model:value="form.days" :min="1" :max="30" />
        </a-form-item>
        <a-form-item label="途经城市">
          <a-input v-model:value="citiesText" placeholder="多个城市用逗号分隔，如：敦煌,张掖" />
        </a-form-item>
        <a-form-item label="类型" required>
          <a-select v-model:value="form.type" :options="typeOptions" />
        </a-form-item>
        <a-form-item label="路线描述">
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
  import { routesApi, type RouteItem } from '@/api/backend/api/hexi';

  const loading = ref(false);
  const saving = ref(false);
  const modalOpen = ref(false);
  const list = ref<RouteItem[]>([]);
  const citiesText = ref('');
  const typeFilter = ref<string>();

  const typeOptions = ['经典', '文化', '研学', '自驾'].map((v) => ({ label: v, value: v }));
  const typeColor: Record<string, string> = {
    经典: 'green',
    文化: 'orange',
    研学: 'cyan',
    自驾: 'purple',
  };

  const emptyForm: RouteItem = {
    name: '',
    days: 3,
    cities: [],
    description: '',
    type: '经典',
    sortOrder: 0,
  };
  const form = ref<RouteItem>({ ...emptyForm });

  const columns = [
    { title: '路线名称', dataIndex: 'name', width: 160 },
    { title: '天数', dataIndex: 'days', width: 80 },
    { title: '类型', dataIndex: 'type', width: 90 },
    { title: '途经城市', dataIndex: 'cities', width: 220 },
    { title: '描述', dataIndex: 'description' },
    { title: '排序', dataIndex: 'sortOrder', width: 70 },
    { title: '操作', dataIndex: 'action', width: 130 },
  ];

  const filteredList = computed(() =>
    typeFilter.value ? list.value.filter((n) => n.type === typeFilter.value) : list.value,
  );

  const fetchList = async () => {
    loading.value = true;
    try {
      const data = await routesApi.list({ _sort: 'sortOrder', _order: 'asc' });
      list.value = data || [];
    } finally {
      loading.value = false;
    }
  };

  const openEdit = (record?: RouteItem) => {
    form.value = record ? { ...record } : { ...emptyForm };
    citiesText.value = (form.value.cities || []).join(',');
    modalOpen.value = true;
  };

  const handleSubmit = async () => {
    if (!form.value.name) {
      return message.warning('请填写路线名称');
    }
    saving.value = true;
    try {
      const payload: RouteItem = {
        ...form.value,
        cities: citiesText.value
          .split(/[,，]/)
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (form.value.id) {
        await routesApi.update(form.value.id, payload);
        message.success('已更新，前台刷新即可看到变化');
      } else {
        await routesApi.create(payload);
        message.success('已新增，前台刷新即可看到变化');
      }
      modalOpen.value = false;
      await fetchList();
    } finally {
      saving.value = false;
    }
  };

  const handleRemove = async (record: RouteItem) => {
    await routesApi.remove(record.id!);
    message.success('已删除');
    await fetchList();
  };

  onMounted(fetchList);
</script>
