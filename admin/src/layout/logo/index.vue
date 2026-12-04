<template>
  <div class="logo">
    <img class="logo-mark" src="/logo-mark.png" alt="河西锦廊" />
    <div v-show="!collapsed" class="title-wrap">
      <h2 class="title">河西锦廊</h2>
      <span class="subtitle">CONTENT ADMIN</span>
    </div>
  </div>
</template>

<script setup>
  defineProps({
    collapsed: {
      type: Boolean,
    },
  });
</script>

<style lang="less" scoped>
  .logo {
    @apply flex overflow-hidden whitespace-nowrap items-center;

    height: 64px;
    padding-left: 20px;
    gap: 10px;

    .logo-mark {
      height: 34px;
      width: auto;
      max-width: 56px;
      object-fit: contain;
      flex-shrink: 0;
    }

    .title-wrap {
      display: flex;
      flex-direction: column;
      justify-content: center;
      line-height: 1.2;
    }

    .title {
      @apply mb-0;

      font-size: 15px;
      font-weight: 700;
      letter-spacing: 0.02em;
      color: #8b4513;
    }

    .subtitle {
      font-size: 9px;
      font-weight: 500;
      letter-spacing: 0.14em;
      color: #8f7659;
      margin-top: 2px;
    }
  }
</style>
