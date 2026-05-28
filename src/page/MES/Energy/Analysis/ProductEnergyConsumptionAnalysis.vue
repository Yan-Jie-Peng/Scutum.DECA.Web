<template>
  <div v-dialogDrag>
    <div class="container" v-loading="loading">
      <el-tabs v-model="activeName" @tab-click="clickTab">
        <el-tab-pane :label="item.EnergyName" :name="item.EnergyId+''" v-for="(item,index) in classItems" :key="item.EnergyId">
          <ProductEnergyConsumptionAnalysisList v-if="activeName==item.EnergyId+''" :ref="'Energy'+index" :EnergyId="item.EnergyId" :EnergyUnitName="item.EnergyUnitName" :EnergyList="classItems"> </ProductEnergyConsumptionAnalysisList>
        </el-tab-pane>
        <div style="font-size:14px;color:#909399;text-align:center;margin-top:50px" v-if="classItems.length==0&&!loading">{{ $t('UI.暂无数据') }}</div>
      </el-tabs>
    </div>
  </div>
</template>

<script>
import ProductEnergyConsumptionAnalysisList from "./ProductEnergyConsumptionAnalysisList"
import bus from "@/assets/js/bus"
let timerS;
export default {
  name: 'ProductEnergyConsumptionAnalysis',
  data() {
    return {
      suffix: 'ENM.ProductEnergyConsumptionAnalysis.',
      loading: true,
      activeName: "0",
      EnergyList: [],
      classItems: [],
      editVisible: false,
      DetailItems: [],
      showSetting: false,
      listVisible: true,
      edit_loading: false,
      formData: {},
      ruleForm: {},
      tabClicks: [],
      showList: false
    }
  },
  created() { },
  components: { ProductEnergyConsumptionAnalysisList },
  mounted() {
    this.getEnergy()
  },
  methods: {
    clickTab() {
    },
    getEnergy: function () {
      var doc = this;
      var url = '/api/EnergyMgmt/GetEnergyList';
      var sortFilter = {};
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        this.loading = false
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection
          this.classItems = result
          this.activeName = doc.classItems.length > 0 ? doc.classItems[0].EnergyId + "" : ""
          this.clickTab()
        }
      });
    },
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
>>> .el-button:active {
  border: none;
}
</style>

