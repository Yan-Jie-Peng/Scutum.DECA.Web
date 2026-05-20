<template>
  <div style="width:100%;height:100%;background:#eeeeee">
    <div v-if="notShow" class="iframe-icon"></div>
    <iframe v-if="!notShow" width="100%" height="100%" :src="href" style="border: none;"></iframe>
  </div>
</template>

<script>
export default {
  name: '',
  inject: ["getGraph", "getNode"],
  data() {
    return {
      href: "",
      notShow: false,
    }
  },
  created() { },
  computed: {},
  mounted() {
    const self = this;
    const node = this.getNode();
    this.href = node.data.href
    this.notShow = node.data.notShow
    // 监听数据改变事件
    node.on("change:data", ({ current }) => {
      self.href = current.href
    })
  },
  methods: {},
}
</script>

<style scoped></style>
