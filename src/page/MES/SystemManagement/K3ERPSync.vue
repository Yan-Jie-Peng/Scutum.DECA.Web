<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="main-out">
        <el-button @click="K3ERPSync" v-loading.fullscreen="loadingERPSync" element-loading-custom-class="darkLoading" element-loading-background="rgba(0,0,0,0.7)" :element-loading-text="$t($store.state.ERPSyncLoading)">{{ $t('UI.一键同步') }}</el-button>
        <div class="text-out">
          <div class="text-item" v-for="item,index in textList" :key="index">
            <div class="text-left">{{item.text}}</div>
            <div class="text-right" :class="item.response==1?'success-res':item.response==2?'error-res':''">{{item.response==1?'同步成功':item.response==2?'同步失败':''}}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
export default {
  name: "K3ERPSync",
  data() {
    return {
      suffix: 'System:K3ERPSync:',
      SystemSettingTypeList: [],
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [],
      edit_loading: false, //防止重复提交
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      editVisible: false,
      TotalCount: 0,
      formData: {},
      loadingERPSync: false,
      IsContinue: true,
      textList: [{ text: this.$t('UI.1.同步原材料分类'), url: "/api/K3ERPSync/PurchaseInventoryClassSync", url1: "/api/K3ERPSync/PurchaseInventoryClass2Sync", response: "" },
      { text: this.$t('UI.2.同步原材料'), url: "/api/K3ERPSync/PurchaseInventorySync", url1: "/api/K3ERPSync/PurchaseInventory2Sync", response: "" },
      { text: this.$t('UI.3.同步产成品分类'), url: "/api/K3ERPSync/SelfInventoryClassSync", url1: "/api/K3ERPSync/SelfInventoryClass2Sync", response: "" },
      { text: this.$t('UI.4.同步产成品'), url: "/api/K3ERPSync/SelfInventorySync", url1: "/api/K3ERPSync/SelfInventory2Sync", response: "" },
      { text: this.$t('UI.5.同步工艺路线'), url: "/api/K3ERPSync/ProcessFlowSync", url1: "/api/K3ERPSync/ProcessFlow2Sync", response: "" },
      { text: this.$t('UI.6.同步工单'), url: "/api/K3ERPSync/ManufacturingOrderSync", url1: "/api/K3ERPSync/ManufacturingOrder2Sync", response: "" },
      { text: this.$t('UI.7.同步工单'), url: "/api/K3ERPSync/WorkOrderSync", url1: "/api/K3ERPSync/WorkOrder2Sync", response: "" },
      { text: this.$t('UI.8.同步工单需求'), url: "/api/K3ERPSync/MORequirementSync", url1: "/api/K3ERPSync/MORequirement2Sync", response: "" }]
    };
  },
  created() { },
  mounted() {
  },
  methods: {
    K3ERPSync() {
      let doc = this
      doc.IsContinue = true
      doc.textList = [{ text: this.$t('UI.1.同步原材料分类'), url: "/api/K3ERPSync/PurchaseInventoryClassSync", url1: "/api/K3ERPSync/PurchaseInventoryClass2Sync", response: "" },
      { text: this.$t('UI.2.同步原材料'), url: "/api/K3ERPSync/PurchaseInventorySync", url1: "/api/K3ERPSync/PurchaseInventory2Sync", response: "" },
      { text: this.$t('UI.3.同步产成品分类'), url: "/api/K3ERPSync/SelfInventoryClassSync", url1: "/api/K3ERPSync/SelfInventoryClass2Sync", response: "" },
      { text: this.$t('UI.4.同步产成品'), url: "/api/K3ERPSync/SelfInventorySync", url1: "/api/K3ERPSync/SelfInventory2Sync", response: "" },
      { text: this.$t('UI.5.同步工艺路线'), url: "/api/K3ERPSync/ProcessFlowSync", url1: "/api/K3ERPSync/ProcessFlow2Sync", response: "" },
      { text: this.$t('UI.6.同步订单'), url: "/api/K3ERPSync/ManufacturingOrderSync", url1: "/api/K3ERPSync/ManufacturingOrder2Sync", response: "" },
      { text: this.$t('UI.7.同步工单'), url: "/api/K3ERPSync/WorkOrderSync", url1: "/api/K3ERPSync/WorkOrder2Sync", response: "" },
      { text: this.$t('UI.8.同步工单需求'), url: "/api/K3ERPSync/MORequirementSync", url1: "/api/K3ERPSync/MORequirement2Sync", response: "" }]
      this.$confirmERPSync(function () {
        doc.loadingERPSync = true
        let promise = Promise.resolve();
        doc.textList.forEach((item, index) => {
          promise = promise.then(() => {
            if (doc.IsContinue == true) {
              let p1 = function () {
                return new Promise(function (resolve, reject) {
                  doc.$http
                    .get(item.url)
                    .then((res) => {
                      resolve(res);
                    });
                });
              };
              let p2 = function () {
                return new Promise(function (resolve, reject) {
                  doc.$http
                    .get(item.url1)
                    .then((res) => {
                      resolve(res);
                    });
                });
              };
              return new Promise(function (resolve, reject) {
                Promise.all([p1(), p2()]).then(([e1, e2]) => {
                  if (e1.status == 200 && e2.status == 200) {
                    item.response = 1
                    resolve()
                  } else if (e1.status != 200) {
                    doc.IsContinue = false
                    item.response = 2
                    doc.$message.error(doc.resMessage(e1.message))
                    reject()
                  } else if (e2.status != 200) {
                    doc.IsContinue = false
                    item.response = 2
                    doc.$message.error(doc.resMessage(e2.message))
                    reject()
                  }
                });
              })
            }
          })
        })
        promise.then((res) => {
          console.log(doc.textList)
          doc.loadingERPSync = false
        }, (err) => {
          console.log(doc.textList)
          doc.loadingERPSync = false
        })
      })
    },
  }
};


</script>
<style scoped>
.el-button {
  background-color: var(--color-theme1) !important;
  color: #ffffff !important;
  border: none !important;
  width: 100%;
  height: 60px;
  font-size: 24px;
}
.main-out {
  width: 640px;
  margin: 90px auto 0;
}
.text-out {
  width: 100%;
  margin-top: 30px;
}
.text-item {
  display: flex;
  line-height: 40px;
  font-size: 18px;
}
.text-left {
  width: calc(100% - 100px);
}
.text-right {
  width: 100px;
}
.success-res {
  color: #67c23a;
}
.error-res {
  color: var(--color-theme1);
}
</style>
