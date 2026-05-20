<template>
  <div class="componentOut" :style="`--lineColor: ${lineColor}`">
    <el-progress :percentage="percentage" :stroke-width='strokeWidth' :color="inColor" :show-text="showText" :text-inside="textInside" />
  </div>
</template>

<script>
import 'element-plus/dist/index.css'
import { ElProgress } from 'element-plus'
export default {
  name: '',
  inject: ["getGraph", "getNode"],
  data() {
    return {
      percentage: 0,//百分比 最大100
      strokeWidth: 0,//进度条宽度
      lineColor: "",//进度条背景色
      inColor: "",//进度条颜色
      showText: "",//是否显示数值
      textInside: "",//、数值位置
    }
  },
  components: { ElProgress },
  created() { },
  computed: {},
  mounted() {
    const self = this;
    const node = this.getNode();
    this.percentage = node.data.percentage
    this.strokeWidth = node.data.strokeWidth
    this.lineColor = node.data.lineColor
    this.inColor = node.data.inColor
    this.showText = node.data.showText
    this.textInside = node.data.textInside
    // 监听数据改变事件
    node.on("change:data", ({ current }) => {
      self.percentage = current.percentage
      self.strokeWidth = current.strokeWidth
      self.lineColor = current.lineColor
      self.inColor = current.inColor
      self.showText = current.showText
      self.textInside = current.textInside
    })
  },
  methods: {},
}
</script>

<style scoped lang="less">
.componentOut {
  width: 100%;
  height: 100%;
  // background: #eeeeee;
}
/deep/.el-progress-bar__outer {
  background-color: var(--lineColor);
}
</style>
