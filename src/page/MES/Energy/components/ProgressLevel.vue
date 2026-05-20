<template>
  <div class="componentOut" :style="`--lineColor: ${lineColor};--borderColor:${borderColor};--borderWidth:${borderWidth+'px'};--radiusWidth:${radiusWidth+'px'}`">
    <!-- <el-progress :percentage="percentage" :stroke-width='strokeWidth' :color="inColor" :show-text='false' /> -->
    <div :style="{height:strokeWidth+'px',width:'100%',borderRadius:radiusWidth+'px',borderWidth:borderWidth+'px',borderColor:borderColor}" class="progressOut">
      <div class="progressIn0" :style="{backgroundColor:lineColor,left:getPercentBack(percentage),right:0+'px',top:0+'px',bottom:(0)+'px'}"></div>
      <div class="progressIn" :style="{right:getPercentIn(percentage),backgroundColor:inColor,left:0+'px',top:0+'px',bottom:(0)+'px'}"> </div>
    </div>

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
      radiusWidth: 0,//圆角
      borderWidth: 0,//边框宽度,
      borderColor: "#000000",//边框颜色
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
    this.radiusWidth = node.data.radiusWidth
    this.borderWidth = node.data.borderWidth
    this.borderColor = node.data.borderColor
    // 监听数据改变事件
    node.on("change:data", ({ current }) => {
      self.percentage = current.percentage
      self.strokeWidth = current.strokeWidth
      self.lineColor = current.lineColor
      self.inColor = current.inColor
      self.radiusWidth = current.radiusWidth
      self.borderWidth = current.borderWidth
      self.borderColor = current.borderColor
    })
  },
  methods: {
    getPercentBack(percentage) {
      return "calc(" + percentage + '%' + " - 0px" + ")"
    },
    getPercentIn(percentage) {
      return "calc(" + (100 - percentage) + '%' + ")"
    }
  },
}
</script>

<style scoped lang="less">
.componentOut {
  width: 100%;
  height: 100%;
  // background: #eeeeee;
}
.progressOut {
  position: relative;
  overflow: hidden;
  box-sizing: border-box;
  border-style: solid;
}
.progressIn1 {
  position: absolute;
  box-sizing: border-box;
  border-style: solid;
  width: 100%;
  left: 0;
  top: 0;
  bottom: 0;
}
.progressIn0 {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  // border-top: var(--borderWidth) solid var(--borderColor);
  // border-right: var(--borderWidth) solid var(--borderColor);
  // border-bottom: var(--borderWidth) solid var(--borderColor);
  // border-top-right-radius: var(--radiusWidth);
  // border-bottom-right-radius: var(--radiusWidth);
  box-sizing: border-box;
}
.progressIn {
  position: absolute;
  max-width: 100%;
  left: 0;
  // border-top: var(--borderWidth) solid var(--borderColor);
  // border-left: var(--borderWidth) solid var(--borderColor);
  // border-bottom: var(--borderWidth) solid var(--borderColor);
  // border-top-left-radius: var(--radiusWidth);
  // border-bottom-left-radius: var(--radiusWidth);
  box-sizing: border-box;
  // height: 100%;
  // bottom: 0;
}
// /deep/.el-progress-bar__outer {
//   background-color: var(--lineColor);
//   border-radius: 0;
// }
// /deep/.el-progress-bar__inner {
//   border-radius: 0;
// }
</style>
