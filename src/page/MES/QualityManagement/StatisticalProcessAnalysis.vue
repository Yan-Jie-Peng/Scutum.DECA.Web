<template>
  <div v-dialogDrag>
    <div class="container chart-container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <div class="tab-out">
                <div :class="currentTab=='7d'?'current-tab tab-item':'tab-item'" @click="clickTab('7d')">{{ $t('UI.近7日') }}</div>
                <div :class="currentTab=='30d'?'current-tab tab-item':'tab-item'" @click="clickTab('30d')">{{ $t('UI.近30日') }}</div>
                <div :class="currentTab=='tm'?'current-tab tab-item':'tab-item'" @click="clickTab('tm')">{{ $t('UI.本月') }}</div>
                <div :class="currentTab=='ty'?'current-tab tab-item':'tab-item'" @click="clickTab('ty')">{{ $t('UI.本年') }}</div>
              </div>
            </div>
            <div class="t-search-out2">
              <el-date-picker style="width:300px" v-model="searchData.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" @change="changeDate" :clearable="false">
              </el-date-picker>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{height:$store.state.maxTableHeight +'px'}">
        <el-table :height="$store.state.maxTableHeight" :data="dataList" border highlight-current-row ref="multipleTable" header-cell-class-name="table-header" v-loading="loading" default-expand-all>
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column type="expand">
            <template #default="{row}">
              <el-table max-height="400" :data="row.QcStatisticalProcessItem" border highlight-current-row ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
                <el-table-column :label="$t('UI.序号')" width="55">
                  <template #default="{$index}">{{ $index + 1 }}</template>
                </el-table-column>
                <el-table-column :label="$t('UI.产品编码')" prop="InventoryCode"> </el-table-column>
                <el-table-column :label="$t('UI.产品名称')" prop="InventoryName"> </el-table-column>
                <el-table-column :label="$t('UI.数量')" prop="Qty"> </el-table-column>
              </el-table>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.缺陷类型编码')" prop="InspDefectCode"> </el-table-column>
          <el-table-column :label="$t('UI.缺陷类型名称')" prop="InspDefectName"> </el-table-column>
          <el-table-column :label="$t('UI.数量')" prop="Qty"> </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>
<script>
let echarts = require('echarts')
export default {
  name: "StatisticalProcessAnalysis",
  data() {
    return {
      suffix: 'QCM.StatisticalProcessAnalysis.',
      canEdit: false, //是否可编辑
      loading: false,
      loadingTable: false,
      optionData0: [],
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "0",
      searchData: {
        optionValue: "",
        PageIndex: 1,
        PageSize: 20,
        DataRangeList: [this.$moment().add(-6, "days").format("YYYY-MM-DD"), this.$moment().format("YYYY-MM-DD")],
      },
      tableData: [],
      editVisible: false,
      WorkCenterList: [],
      currentTab: "7d",
      tableDate: [],
      dayVisible: false,
      dataList: [],
    };
  },
  created() { },
  components: {},
  mounted() {
    this.getData();
  },
  methods: {
    clickTab(val) {
      this.currentTab = val
      if (val == "7d") {
        this.searchData.DataRangeList = [this.$moment().add(-6, "days").format("YYYY-MM-DD"), this.$moment().format("YYYY-MM-DD")]
      } else if (val == "30d") {
        this.searchData.DataRangeList = [this.$moment().add(-29, "days").format("YYYY-MM-DD"), this.$moment().format("YYYY-MM-DD")]
      } else if (val == "tm") {
        this.searchData.DataRangeList = [this.$moment().startOf("month").format("YYYY-MM-DD"), this.$moment().endOf("month").format("YYYY-MM-DD")]
      } else if (val == "ty") {
        this.searchData.DataRangeList = [this.$moment().startOf("year").format("YYYY-MM-DD"), this.$moment().endOf("year").format("YYYY-MM-DD")]
      }
      this.getData()
    },
    changeDate() {
      this.currentTab = ""
      this.getData();
    },
    //搜索
    refreshSearch() {
      this.getData();
    },
    toSearch(v1, v2) {
      this.getData();
    },
    getData() {
      this.getQcStatisticalProcess()
    },
    getQcStatisticalProcess() {
      this.$http
        .post('/api/QcMgmtStatistic/QcStatisticalProcess?startDateTime=' + this.$moment(this.searchData.DataRangeList[0]).format("YYYY-MM-DD") + "&endDateTime=" + this.$moment(this.searchData.DataRangeList[1]).add(1, 'days').format("YYYY-MM-DD"))
        .then(res => {
          this.loading = false
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            this.dataList = result
          } else {
            let str = this.resMessage(res)
            this.$message.error(str)
          }
        })
    },
    exportExcel() { }
  }
};
</script>
<style scoped>
</style>
