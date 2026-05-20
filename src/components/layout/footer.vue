<template>
  <div :class="collapse ? 'bottom-collapse bottom' : 'bottom'">
  </div>
</template>

<script>
import bus from '../../assets/js/bus'
export default {
  data() {
    return {
      collapse: false,
    }
  },
  created() {
    bus.$on('collapse-content', msg => {
      this.collapse = msg
    })
  },
}
</script>

<style scoped>
.bottom {
  position: relative;
  right: 0;
  /* left: 250px; */
  height: 30px;
  bottom: 0;
  text-align: center;
  line-height: 30px;
  color: rgba(0, 0, 0, 0.45);
  font-size: 11px;
  left: 0;
}
.bottom-collapse {
  left: 0;
  /* left: 70px; */
}
</style>
