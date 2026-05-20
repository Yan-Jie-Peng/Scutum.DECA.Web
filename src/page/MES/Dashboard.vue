<template>
  <!-- <div style="display:flex;align-items:center;justify-content: center;">
    <el-image :src="url"></el-image>
  </div> -->
  <!-- <div id="container">
    <div class="item item-1">1</div>
    <div class="item item-2">2</div>
    <div class="item item-3">3</div>
    <div class="item item-4">4</div>
    <div class="item item-5">5</div>
    <div class="item item-6">6</div>
    <div class="item item-7">7</div>
    <div class="item item-8">8</div>
    <div class="item item-9">9</div>
  </div> -->
  <div class="main-out">
    <div class="main" v-if="load">
    </div>
  </div>
</template>

<script>
import bus from '../../assets/js/bus'
export default {
  name: 'dashboard',
  data() {
    return {
      url: require("../../assets/img/dashboard.png")
    }
  },
  components: {},
  computed: {
    load() {
      if (this.$store.state.UserName) {
        return true
      } else {
        return false
      }
    }
  },
  mounted() {

  },

  methods: {
  },
}
</script>

<style scoped>
.main-out {
  width: 100%;
  height: calc(100% - 10px) !important;
}
.main {
  display: grid;
  grid-template-columns: calc(100% / 3) calc(100% / 3) calc(100% / 3);
  grid-auto-flow: row dense;
  grid-row-gap: 16px;
  grid-column-gap: 16px;
  width: calc(100% - 32px);
  min-height: 100%;
}
.per {
  grid-column-start: 3;
  grid-column-end: 4;
  grid-row-start: 1;
  grid-row-end: 2;
}
</style>
