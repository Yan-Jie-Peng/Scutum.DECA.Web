<template>
  <div :style="{maxWidth:'100%',maxHeight:'100%',color:fontColor,fontSize:fontSize+'px'}">
    {{time}}
  </div>
</template>

<script>
import { defineComponent } from "vue";
import moment from 'moment'//导入文件 
let timer;
export default defineComponent({
  name: '',
  inject: ["getGraph", "getNode"],
  data() {
    return {
      time: "",
      fontColor: "#333333",
      fontSize: 16,
      formatData: "YYYY-MM-DD HH:mm:ss"
    }
  },
  created() { },
  computed: {},
  mounted() {
    const self = this;
    const node = this.getNode();
    this.fontColor = node.data.fontColor
    this.fontSize = node.data.fontSize
    this.formatData = node.data.formatData ? node.data.formatData : "YYYY-MM-DD HH:mm:ss"
    this.time = moment().format(this.formatData)
    this.setTimer()
    // 监听数据改变事件
    node.on("change:data", ({ current }) => {
      self.fontColor = current.fontColor
      self.fontSize = current.fontSize
      self.formatData = current.formatData ? current.formatData : "YYYY-MM-DD HH:mm:ss"
      this.time = moment().format(this.formatData)
    })
  },
  methods: {
    setTimer() {
      if (timer) {
        clearTimeout(timer)
      }
      timer = setTimeout(() => {
        this.time = moment().format(this.formatData)
        this.setTimer()
      }, 1000);
    },
  },
}
)
</script>

<style scoped></style>
