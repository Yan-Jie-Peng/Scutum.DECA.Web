<template>
  <div>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-row class="t-search-container">
            <!-- <div class="t-search-out2">
              <el-select v-model="searchData.GaugeId" filterable clearable placeholder="仪表" style="width:150px ">
                <el-option v-for="(item, index) in GaugeList" :key="index" :value="item.GaugeId" :label="item.GaugeName">
                </el-option>
              </el-select>
            </div> -->
            <div class="t-search-out2">
              <el-date-picker style="width:400px !important" v-model="searchData.DataRangeList" type="datetimerange" value-format="YYYY-MM-DD HH:mm:ss" format="YYYY-MM-DD HH:mm:ss" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始时间')" :end-placeholder="$t('UI.结束时间')">
              </el-date-picker>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </el-row>
        </div>
      </div>

      <div class="table-main" :style="{ height: $store.state.maxTableHeight+70 + 'px' }">
        <el-table stripe :height="$store.state.maxTableHeight+70" :data="tableData" border ref="multipleTableMain" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="EnergyAreaName" :label="$t('UI.区域')">
          </el-table-column>
          <el-table-column prop="EnergyName" :label="$t('UI.能源介质')">
          </el-table-column>
          <el-table-column prop="MeterName" :label="$t('UI.仪表')">
          </el-table-column>
          <el-table-column prop="StartValue" :label="$t('UI.起始值')">
          </el-table-column>
          <el-table-column prop="EndValue" :label="$t('UI.结束值')">
          </el-table-column>
          <el-table-column prop="Difference" :label="$t('UI.能耗值')">
          </el-table-column>
          <!-- <el-table-column prop="UnitName" label="单位">
          </el-table-column> -->
        </el-table>
      </div>

    </div>

  </div>
</template>
<script>
export default {
  name: "GaugeHistory",
  data() {
    return {
      canEdit: false, //是否可编辑
      loading: false,
      edit_loading: false, //防止重复提交
      dialogName: "",
      activeName: "first",
      searchData: {
        PageIndex: 1,
        PageSize: 20,
        DataRangeList: [this.$moment().format("YYYY-MM-DD 00:00:00"), this.$moment().format("YYYY-MM-DD HH:mm:ss")]
      },
      tableData: [],
      editVisible: false,
      StorehouseList: [],
      TotalCount: 0,
      formData: {},
      GaugeList: [],
      loadingExport: false,
    };
  },
  created() { },
  components: {},
  mounted() {
    this.getData();
  },
  methods: {

    //搜索
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    toSearch(v1, v2) {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    getData() {
      //查询条件
      var sortFilter = {
        // PageIndex: this.searchData.PageIndex,
        // PageSize: this.searchData.PageSize
      };
      var filters = [];

      let url = "/api/EnergyMgmt/GetMeterHistory"
      if (this.searchData.DataRangeList && this.searchData.DataRangeList.length > 0) {
        url = "/api/EnergyMgmt/GetMeterHistory?startDateTime=" + this.searchData.DataRangeList[0] + "&&endDateTime=" + this.searchData.DataRangeList[1]
      }
      sortFilter.Filters = filters;
      this.loading = true;
      this.$http
        .post(url, JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.tableData = result;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
          this.loading = false;
        });
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.searchData.PageIndex = val;
      this.getData();
    },

    handleExport() {
      //查询条件
      var sortFilter = {
        PageIndex: this.searchData.PageIndex,
        PageSize: this.searchData.PageSize
      };
      var filters = [];

      if (this.searchData.GaugeId) {
        filters.push({
          FieldName: "GaugeId",
          Value: this.searchData.GaugeId,
          Operator: "Equals"
        });
      }
      let url = "/api/EnergyReport/GetGaugeHistory"
      if (this.searchData.DataRangeList && this.searchData.DataRangeList.length > 0) {
        url = "/api/EnergyReport/GetGaugeHistory?startDateTime=" + this.searchData.DataRangeList[0] + "&&endDateTime=" + this.searchData.DataRangeList[1]
      }
      sortFilter.Filters = filters;
      this.loadingExport = true
      this.$http
        .post(url, JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false;
          if (res.status == 1) {
            let result = JSON.parse(res.result);
            let aoa = []
            aoa = [
              [
                this.$store.state.SystemName != 'FuChanWu' ? this.$t('UI.酒库') : this.$t('UI.车间'),
                this.$store.state.SystemName != 'FuChanWu' ? this.$t('UI.库区') : this.$t('UI.区域'),
                this.$t('UI.能源介质'),
                this.$t('UI.仪表'),
                this.$t('UI.起始值'),
                this.$t('UI.结束值'),
                this.$t('UI.能耗值'),
                this.$t('UI.单位'),
              ],
            ];


            for (var i = 0; i < result.length; i++) {
              let arr = []
              arr = [
                result[i].StorehouseName,
                result[i].StorehouseAreaName,
                result[i].EnergyName,
                result[i].GaugeName,
                result[i].StartValue,
                result[i].EndValue,
                result[i].Difference,
                result[i].UnitName,

              ];
              aoa.push(arr);
            }
            var sheet = this.XLSX.utils.aoa_to_sheet(aoa);
            let excelNmae =
              this.$t('UI.仪表计量') +
              this.$moment(Date.now()).format("YYYYMMDDHHmmss") +
              ".xlsx";
            this.openDownloadDialog(this.sheet2blob(sheet), excelNmae);
            this.loadingExport = false
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
        });
    },
  }
};
</script>
<style scoped>
.labelno >>> .el-form-item__content {
  margin-left: 0px !important;
}
.trueTag {
  border: 0px;
  background-color: transparent;
  font-size: 50px;
  height: 10px;
  line-height: 10px;
  vertical-align: middle;
}
.falseTag {
  border: 0px;
  background-color: transparent;
  color: #f7f3f3;
  font-size: 50px;
  height: 10px;
  line-height: 10px;
  vertical-align: middle;
}
>>> .el-transfer-panel:first-child {
  margin-left: 50px !important;
}
</style>
