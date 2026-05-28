<template>
  <div class="error-page">
    <div class="error-container">
      <el-button class="btn1" @click="goBack">{{ $t('UI.返回上一页') }}</el-button>
      <el-button class="btn2" @click="goHome">{{ $t('UI.返回首页') }}</el-button>
    </div>
  </div>
</template>

<script>
export default {
  methods: {
    goBack() {
      this.$router.go(-1)
    },
    goHome() {
      this.$router.push('/home')
    }
  },
}
</script>

<style scoped>
.error-page {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background: #ffffff;
  box-sizing: border-box;
}
.error-container {
  position: absolute;
  width: 371px;
  height: 381px;
  background-image: url(../../../src/assets/img/403.png);
}
.btn1,
.btn2 {
  position: absolute;
  left: 0;
  top: 222px;
}
.btn2 {
  right: 0;
  left: auto;
}
</style>
