<template>
  <div class="p-4">
    <a-card :bordered="false">
      <template #title>五城管理</template>
      <template #extra>
        <a-button type="primary" @click="openEdit()">新增城市</a-button>
      </template>

      <a-table
        row-key="id"
        :loading="loading"
        :columns="columns"
        :data-source="list"
        :pagination="false"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'colorHex'">
            <span class="inline-flex items-center gap-2">
              <i class="color-block" :style="{ background: record.colorHex }" />
              {{ record.colorHex }}
            </span>
          </template>
          <template v-else-if="column.dataIndex === 'highlights'">
            <a-tag v-for="h in record.highlights" :key="h" color="orange">{{ h }}</a-tag>
          </template>
          <template v-else-if="column.dataIndex === 'action'">
            <a-space>
              <a-button size="small" type="link" @click="openEdit(record)">编辑</a-button>
              <a-popconfirm title="确认删除该城市？" @confirm="handleRemove(record)">
                <a-button size="small" type="link" danger>删除</a-button>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal
      v-model:open="modalOpen"
      :title="form.id ? '编辑城市' : '新增城市'"
      :confirm-loading="saving"
      width="640px"
      @ok="handleSubmit"
    >
      <a-form :model="form" :label-col="{ span: 5 }">
        <a-form-item label="城市名" required>
          <a-input v-model:value="form.name" placeholder="如：张掖" />
        </a-form-item>
        <a-form-item label="色系名称" required>
          <a-input v-model:value="form.color" placeholder="如：丹霞红" />
        </a-form-item>
        <a-form-item label="色值" required>
          <a-input v-model:value="form.colorHex" placeholder="#8B3A2E" style="width: 160px" />
          <i class="color-block ml-2" :style="{ background: form.colorHex || 'transparent' }" />
        </a-form-item>
        <a-form-item label="一句话定位" required>
          <a-input v-model:value="form.tagline" placeholder="如：丹霞与石窟之间" />
        </a-form-item>
        <a-form-item label="历史简介">
          <a-textarea v-model:value="form.intro" :rows="3" />
        </a-form-item>
        <a-form-item label="核心看点">
          <a-input v-model:value="highlightsText" placeholder="多个看点用逗号分隔，如：七彩丹霞,马蹄寺,大佛寺" />
        </a-form-item>
        <a-form-item label="建议停留">
          <a-input v-model:value="form.stayTime" placeholder="如：2 天" style="width: 160px" />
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
  import { citiesApi, type City } from '@/api/backend/api/hexi';

  const loading = ref(false);
  const saving = ref(false);
  const modalOpen = ref(false);
  const list = ref<City[]>([]);
  const highlightsText = ref('');
  const emptyForm: City = {
    name: '',
    color: '',
    colorHex: '#8B3A2E',
    tagline: '',
    intro: '',
    highlights: [],
    stayTime: '',
    sortOrder: 0,
  };
  const form = ref<City>({ ...emptyForm });

  const columns = [
    { title: '城市', dataIndex: 'name', width: 100 },
    { title: '色系', dataIndex: 'color', width: 100 },
    { title: '色值', dataIndex: 'colorHex', width: 150 },
    { title: '一句话定位', dataIndex: 'tagline', width: 160 },
    { title: '核心看点', dataIndex: 'highlights' },
    { title: '建议停留', dataIndex: 'stayTime', width: 100 },
    { title: '排序', dataIndex: 'sortOrder', width: 70 },
    { title: '操作', dataIndex: 'action', width: 130 },
  ];

  const fetchList = async () => {
    loading.value = true;
    try {
      const data = await citiesApi.list({ _sort: 'sortOrder', _order: 'asc' });
      list.value = data || [];
    } finally {
      loading.value = false;
    }
  };

  const openEdit = (record?: City) => {
    form.value = record ? { ...record } : { ...emptyForm };
    highlightsText.value = (form.value.highlights || []).join(',');
    modalOpen.value = true;
  };

  const handleSubmit = async () => {
    if (!form.value.name || !form.value.tagline) {
      return message.warning('请填写城市名与一句话定位');
    }
    saving.value = true;
    try {
      const payload: City = {
        ...form.value,
        highlights: highlightsText.value
          .split(/[,，]/)
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (form.value.id) {
        await citiesApi.update(form.value.id, payload);
        message.success('已更新，前台刷新即可看到变化');
      } else {
        await citiesApi.create(payload);
        message.success('已新增，前台刷新即可看到变化');
      }
      modalOpen.value = false;
      await fetchList();
    } finally {
      saving.value = false;
    }
  };

  const handleRemove = async (record: City) => {
    await citiesApi.remove(record.id!);
    message.success('已删除');
    await fetchList();
  };

  onMounted(fetchList);
</script>

<style scoped>
  .color-block {
    display: inline-block;
    width: 18px;
    height: 18px;
    border-radius: 4px;
    border: 1px solid rgb(0 0 0 / 10%);
    vertical-align: middle;
  }
</style>
