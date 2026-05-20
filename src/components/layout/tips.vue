<template>
  <div class="tips-container" v-show="show" :style="{height:show?'50px':0}">
    <i class=" s-iconfont s-icon-gantanhaoyuan"></i>
    <div class="tip-content">
      <!-- <el-tooltip class="item" effect="dark" content="说明：这是说明内容这是说明内容" placement="top-start"> -->
      <span> {{content}}</span>
      <!-- </el-tooltip> -->
    </div>
    <i class="close el-icon-close" @click="close"></i>
  </div>
</template>

<script>
export default {
  name: '',
  data() {
    return {
      show: true
    }
  },
  props: ["content"],
  created() { },
  computed: {},
  mounted() { },
  methods: {
    close() {
      this.show = false
      this.$emit("hiddenTips")
      this.$nextTick(function () {
        // let tSearchContainerMore = document.querySelector('.t-search-container-more')
        // let container = document.querySelector('.container')
        // let tableMain = document.querySelector('.table-main')
        // this.maxTableHeight = this.maxTableHeight + 70
        // tableMain.style.height = this.maxTableHeight + 'px'
        // container.style.height = container.offsetHeight + 70 + 'px'
        // console.log(this.maxTableHeight)
      })
      // this.$store.commit('setShowTips', false)
    }
  },
}
</script>
<style scoped>
.tips-container {
  position: relative;
  width: 100%;
  /* width: calc(100% - 40px); */
  margin: auto;
  height: 50px;
  background-color: #f9e9de;
  margin-bottom: 10px;
  color: #ac8165;
  line-height: 50px;
  font-size: 12px;
}
.s-icon-gantanhaoyuan {
  float: left;
  margin-left: 20px;
}
.tip-content {
  margin-left: 16px;
  float: left;
  max-width: calc(100% - 102px);
  height: 100%;
}
.tip-content span {
  width: 100%;
  display: inline-block;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
}
.close {
  position: absolute;
  width: 20px;
  text-align: center;
  right: 20px;
  height: 50px;
  line-height: 50px;
  font-size: 12px;
  cursor: pointer;
}
</style>
