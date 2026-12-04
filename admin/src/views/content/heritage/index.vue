<template>
  <div class="p-4">
    <a-card :bordered="false">
      <template #title>非遗风物管理</template>
      <template #extra>
        <a-button type="primary" @click="openEdit()">新增非遗</a-button>
      </template>
      <a-table row-key="id" :loading="loading" :columns="columns" :data-source="list" :pagination="false">
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'city'">
            <a-tag :color="cityColor(record.city)">{{ record.city }}</a-tag>
          </template>
          <template v-else-if="column.dataIndex === 'kind'">
            <a-tag color="#8b4513">{{ record.kind }}</a-tag>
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

    <a-modal v-model:open="modalOpen" :title="form.id ? '编辑非遗' : '新增非遗'" :confirm-loading="saving" width="640px" @ok="handleSubmit">
      <a-form :model="form" :label-col="{ span: 4 }">
        <a-form-item label="名称" required>
          <a-input v-model:value="form.name" placeholder="如：敦煌曲子戏" />
        </a-form-item>
        <a-form-item label="所属城市" required>
          <a-select v-model:value="form.city" :options="cityOptions" />
        </a-form-item>
        <a-form-item label="门类" required>
          <a-select v-model:value="form.kind" :options="kindOptions" allow-create placeholder="如：传统技艺" />
        </a-form-item>
        <a-form-item label="介绍" required>
          <a-textarea v-model:value="form.intro" :rows="4" placeholder="介绍源流、技艺或表演特点……" />
        </a-form-item>
        <a-form-item label="体验方式" required>
          <a-textarea v-model:value="form.experience" :rows="3" placeholder="在哪里看、如何体验……" />
        </a-form-item>
        <a-form-item label="图片地址">
          <a-input v-model:value="form.imageUrl" placeholder="assets/img/xxx.jpg" />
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
  import { heritageApi, type Heritage } from '@/api/backend/api/hexi';

  const loading = ref(false);
  const saving = ref(false);
  const modalOpen = ref(false);
  const list = ref<Heritage[]>([]);
  const emptyForm: Heritage = { name: '', city: '敦煌', kind: '传统技艺', intro: '', experience: '', sortOrder: 0 };
  const form = ref<Heritage>({ ...emptyForm });

  const CITIES = ['敦煌', '张掖', '武威', '嘉峪关', '酒泉'];
  const cityOptions = CITIES.map((v) => ({ value: v, label: v }));
  const kindOptions = ['曲艺', '口头文学', '传统技艺', '传统舞蹈', '传统美术', '民俗'].map((v) => ({ value: v }));
  const CITY_COLORS: Record<string, string> = {
    敦煌: '#C89B3C', 张掖: '#8B3A2E', 武威: '#4A7C59', 嘉峪关: '#3D5A6C', 酒泉: '#33658A',
  };
  const cityColor = (city: string) => CITY_COLORS[city] || 'default';

  const columns = [
    { title: '名称', dataIndex: 'name', width: 160 },
    { title: '城市', dataIndex: 'city', width: 90 },
    { title: '门类', dataIndex: 'kind', width: 110 },
    { title: '介绍', dataIndex: 'intro', ellipsis: true },
    { title: '体验方式', dataIndex: 'experience', ellipsis: true },
    { title: '排序', dataIndex: 'sortOrder', width: 70 },
    { title: '操作', dataIndex: 'action', width: 130, fixed: 'right' as const },
  ];

  const fetchList = async () => {
    loading.value = true;
    try {
      list.value = (await heritageApi.list({ _sort: 'sortOrder', _order: 'asc' })) || [];
    } finally {
      loading.value = false;
    }
  };
  const openEdit = (record?: Heritage | Record<string, any>) => {
    form.value = record ? ({ ...record } as Heritage) : { ...emptyForm };
    modalOpen.value = true;
  };
  const handleSubmit = async () => {
    if (!form.value.name) return message.warning('请填写名称');
    if (!form.value.city) return message.warning('请选择所属城市');
    if (!form.value.kind) return message.warning('请填写门类');
    if (!form.value.intro) return message.warning('请填写介绍');
    if (!form.value.experience) return message.warning('请填写体验方式');
    saving.value = true;
    try {
      if (form.value.id) {
        await heritageApi.update(form.value.id, form.value);
        message.success('已更新');
      } else {
        await heritageApi.create(form.value);
        message.success('已新增');
      }
      modalOpen.value = false;
      await fetchList();
    } finally {
      saving.value = false;
    }
  };
  const handleRemove = async (record: Heritage | Record<string, any>) => {
    await heritageApi.remove(Number(record.id));
    message.success('已删除');
    await fetchList();
  };

  onMounted(fetchList);
</script>
