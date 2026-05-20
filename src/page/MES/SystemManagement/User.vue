<template>
  <div v-dialogDrag>
    <div class="container">
      <el-tabs v-model="activeName">
        <el-tab-pane :label="$t('UI.Ctl_Used_Title')" name="first">
          <UserList type="true" @reloadData="reloadData0" ref="list1"></UserList>
        </el-tab-pane>
        <el-tab-pane :label="$t('UI.Ctl_UnUsed_Title')" name="second">
          <UserList type="false" @reloadData="reloadData0" ref="list2"></UserList>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script>
import UserList from "./UserList"
export default {
  name: 'User',
  data() {
    return {
      activeName: "first"
    }
  },
  created() { },
  components: { UserList },
  mounted() { },
  methods: {
    reloadData0() {
      this.$refs.list1.getData()
      this.$refs.list2.getData()
    }
  },
}
</script>
<style scoped>
>>> .el-tabs--top {
  height: 100%;
}
>>> .el-tabs__content {
  height: calc(100% - 55px);
}
>>> .el-tab-pane {
  height: 100%;
}
>>> .el-tabs__nav-wrap {
  width: 100%;
}
</style>

