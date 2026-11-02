<template>
  <div class="container" v-dialogDrag>
    <!-- <el-button class="initBtn" style="right:120px" @click="Reset" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.重置') }}</el-button>
    <el-button class="initBtn" :disabled="DisabledBtn(suffix+'Add')" type="primary" @click="toInitialize">{{ $t('UI.初始化') }}</el-button>
    <el-tabs>
      <el-tab-pane :label="item.Description" v-for="item,index in SystemClientList" :key="index">
        <NavigationList :ref="'ref'+index" :SystemClient="item.Key"></NavigationList>
      </el-tab-pane>
    </el-tabs> -->
    <NavigationList SystemClient="Web"></NavigationList>
  </div>
</template>

<script>
import NavigationList from "./NavigationList"
export default {
  name: 'navigation',
  data() {
    return {
      suffix: 'SYS.Navigation.',
      SystemClientList: [
        {
          Key: 'Web',
          Description: 'Web',
        },
        // {
        //   Key: 'App',
        //   Description: 'App',
        // },
      ],
    }
  },
  components: { NavigationList },
  methods: {
    // Reset() {
    // },
    // toInitialize() {
    //   this.$confirm(this.$t('UI.确定初始化菜单吗？'), this.$t("UI.提示"), {
    //     confirmButtonText: this.$t("UI.继续"),
    //     cancelButtonText: this.$t("UI.取消"),
    //     type: 'warning'
    //   }).then(() => {
    //     this.$http.get("/api/SystemMgmt/InitNavItem?language=" + this.lang).then(res => {
    //       if (res.status == 200) {
    //         this.$message.success(this.$t('UI.操作成功'))
    //       } else {
    //         this.$message.error(this.resMessage(res))
    //       }
    //     })
    //   }).catch(() => {
    //   });
    // },
  },
}
</script>
