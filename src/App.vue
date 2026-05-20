<template>
  <div id="app">
    <el-config-provider :locale="locale">
      <router-view></router-view>
    </el-config-provider>
  </div>
</template>
<script>
import zhCn from 'element-plus/lib/locale/lang/zh-cn'
let timerS;
export default {
  data() {
    return {
      locale: zhCn

    }
  },
  mounted() {
    let doc = this
    window.addEventListener('resize', function () {
      doc.$store.commit("setMaxTableHeight", window.innerHeight - 240);
    })

  },
  methods: {
  }
}
</script>

<style>
</style>
