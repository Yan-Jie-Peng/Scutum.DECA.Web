<template>
  <div class="left-sidebar">
    <div style="padding-top:24px">
      <div :class="type=='IIOT'?'tag-left tag-left-current':'tag-left'" @click="toRoute('/IIOT/home','IIOT')"><span>IIOT</span></div>
      <div :class="type=='MES'?'tag-left tag-left-current':'tag-left'" @click="toRoute('/MES/home','MES')"><span>MES</span></div>
      <!-- <div class="tag-left" >SCADA</div> -->
      <!-- <div class="tag-left" @click="toRoute('/DataAcquisition/home')">HMI</div> -->
    </div>
  </div>
</template>

<script>
export default {
  name: '',

  data() {
    return {
      currentPath: "",
      type: this.$store.state.leftType ? this.$store.state.leftType : "IIOT",
      navType: this.$store.state.navType,
    };
  },

  mounted() {
    let route = this.$route
    this.currentPath = route.path
    this.setLeftCurrent()
  },
  watch: {
    navType(newv) {
      this.setLeftCurrent()
    }
  },
  methods: {
    toRoute(url, type) {
      this.type = type
      this.$store.commit("setLeftType", type)
      // this.currentPath = url
      // this.$router.push(url)
    },
    //左侧菜单定位
    setLeftCurrent() {
      if (!this.$store.state.navType) {
        return
      }
      let data = JSON.parse(this.$store.state.navType)
      let route = this.$route.path
      let obj = data[route]
      if (obj) {
        this.type = obj
        this.$store.commit("setLeftType", this.type)
      }

    }
  },
};
</script>

<style lang="less" scoped>
.left-sidebar {
  display: block;
  position: absolute;
  background: #f5f5f5;
  width: 38px;
  left: 0;
  top: 50px;
  bottom: 0;
  overflow: hidden;
  z-index: 1;
}
.tag-left {
  position: relative;
  width: 38px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 8px;
  cursor: pointer;
  &:after {
    position: absolute;
    content: "";
    width: 4px;
    height: 100%;
    left: 0;
    background: #b8b8b8;
  }
  &:hover:after {
    background: red;
  }
  span {
    transform: rotate(90deg);
  }
}
.tag-left-current {
  &:after {
    background: red;
  }
}
</style>