<template>
  <div class="container">
    <!-- <el-tabs v-model="activeName"> -->
    <!-- <el-tab-pane label="呼叫类型" name="first">
        <RequestType @refreshRequestType="refreshRequestType" ref="RequestType"></RequestType>
      </el-tab-pane> -->
    <!-- <el-tab-pane label="呼叫策略" name="second"> -->
    <RequestPolicy ref="RequestPolicy"></RequestPolicy>
    <!-- </el-tab-pane> -->
    <!-- </el-tabs> -->
  </div>
</template>

<script>
import RequestPolicy from './RequestPolicy.vue';
import RequestType from './RequestType.vue';
export default {
  name: 'HypaspistManagementStudioRequestSet',

  data() {
    return {
      activeName: "first"
    };
  },
  components: { RequestPolicy, RequestType },
  mounted() {

  },

  methods: {
    refreshRequestType() {
      this.$refs.RequestPolicy.getRequestType()
    }
  },
};
</script>

<style lang="less" scoped>
</style>