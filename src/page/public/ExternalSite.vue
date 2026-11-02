<template>
  <div class="external-site">
    <iframe v-if="url" class="external-frame" :src="url" :title="title"></iframe>
    <div v-else class="external-empty">{{ $t('UI.暂无数据') }}</div>
    <a v-if="url" class="external-open" :href="url" target="_blank" rel="noopener noreferrer">{{ $t('UI.新窗口打开') }}</a>
  </div>
</template>

<script>
export default {
  name: 'ExternalSite',
  computed: {
    navItem() {
      const id = this.$route.params.id
      let list = []
      try {
        list = this.$store.state.navigation ? JSON.parse(this.$store.state.navigation) : []
      } catch (e) {
        list = []
      }
      return (list || []).find(item => String(item.NavItemId) === String(id)) || null
    },
    url() {
      const raw = this.navItem && this.navItem.NavItemAddress != null ? String(this.navItem.NavItemAddress).trim() : ''
      if (!/^https?:\/\//i.test(raw)) return ''
      return raw
    },
    title() {
      return (this.navItem && this.navItem.NavItemName) || this.$t('UI.外部网站')
    },
  },
}
</script>

<style scoped>
.external-site {
  position: relative;
  height: 100%;
  min-height: 0;
  background: #fff;
}
.external-frame {
  width: 100%;
  height: 100%;
  border: 0;
  display: block;
}
.external-empty {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #909399;
}
.external-open {
  position: absolute;
  right: 12px;
  bottom: 12px;
  padding: 4px 10px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid #dcdfe6;
  color: #303133;
  font-size: 12px;
  text-decoration: none;
}
</style>
