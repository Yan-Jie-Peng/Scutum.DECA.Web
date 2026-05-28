<template>
  <div>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="importExcel" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.导入生产月计划') }}</el-button>
          <el-button text @click="exportExcel" :disabled="DisabledBtn(suffix+'Add')"><i class="el-icon-download"></i>{{ $t('UI.下载模板') }}</el-button>
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <el-select :placeholder="$t('UI.工厂模型')" v-model="searchData.PhysicalModelType" filterable clearable @change="selectSearchPhysicalModelType">
                <el-option v-for="(item, index) in PhysicalModelTypeList" :key="index" :value="item.Key" :label="item.Description"></el-option>
              </el-select>
            </div>
            <div class="t-search-out2">
              <el-select v-if="searchData.PhysicalModelType==1003" v-model="searchData.PhysicalModelId" filterable clearable :placeholder="$t('UI.工厂对象')">
                <el-option v-for="item in WorkUnitList" :key="item.WorkUnitId" :value="item.WorkUnitId" :label="item.WorkUnitName"></el-option>
              </el-select>
              <el-select v-else-if="searchData.PhysicalModelType==1002" v-model="searchData.PhysicalModelId" filterable clearable :placeholder="$t('UI.工厂对象')">
                <el-option v-for="item in WorkCenterList" :key="item.WorkCenterId" :value="item.WorkCenterId" :label="item.WorkCenterName"></el-option>
              </el-select>
              <el-select v-else-if="searchData.PhysicalModelType==1001" v-model="searchData.PhysicalModelId" filterable clearable :placeholder="$t('UI.工厂对象')">
                <el-option v-for="item in AreaList" :key="item.AreaId" :value="item.AreaId" :label="item.AreaName"></el-option>
              </el-select>
              <el-select v-else-if="searchData.PhysicalModelType==1000" v-model="searchData.PhysicalModelId" filterable clearable :placeholder="$t('UI.工厂对象')">
                <el-option v-for="item in SiteList" :key="item.SiteId" :value="item.SiteId" :label="item.SiteName"></el-option>
              </el-select>
              <el-select v-else v-model="searchData.PhysicalModelId" filterable clearable :placeholder="$t('UI.工厂对象')">
              </el-select>
            </div>
            <div class="t-search-out2">
              <el-date-picker v-model="searchData.Month" type="month" value-format="YYYY-MM" format="YYYY-MM" :placeholder="$t('UI.月份')" :clearable="false">
              </el-date-picker>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight+55 - 80 + 'px' }">
        <el-table :height="$store.state.maxTableHeight+55 - 80" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column prop="InventoryCode" :label="$t('UI.产品编码')" width="200" fixed="left">
          </el-table-column>
          <el-table-column prop="InventoryName" :label="$t('UI.产品名称')" width="200" fixed="left">
          </el-table-column>
          <el-table-column prop="Quantity" :label="$t('UI.产量')" width="200" fixed="left">
          </el-table-column>
          <el-table-column :label="item.EnergyName" v-for="(item,index) in EnergyList" :key="index">
            <el-table-column :label="$t('UI.同比月份单位能耗')" min-width="120">
              <template #default="{row}">{{getTongBi(row,item)}}</template>
            </el-table-column>
            <el-table-column :label="$t('UI.平均每日单位能耗')" min-width="120">
              <template #default="{row}">{{getPingJun(row,item)}}</template>
            </el-table-column>
          </el-table-column>
        </el-table>
      </div>
      <div style="height:80px;width:100%;display:flex;justify-content: flex-end;margin-left: -16px;margin-top:16px">
        <div class="card-out" v-if="IsPrediction">
          <div class="card" v-for="(item,index) in EnergyList" :key="index" :style="{width:'calc(100%/'+EnergyList.length+')'}" @click="clickCard(index)">
            <div class="card-title">
              <div class="card-title-icon" v-if="item.EnergyImage">
                <el-image style="width: 100%;height:100%; cursor:pointer" fit="scale-down" :src="$getPathByServerPath(item.EnergyImage)">
                </el-image>
              </div>
              {{item.EnergyName}}
            </div>
            <div class="card-main1">
              <div class="card-num">{{ getEnergyPrediction(item) }} <span class="card-num1">{{item.EnergyUnitName}}</span></div>
            </div>
          </div>
        </div>
        <div class="btn-out">
          <el-button type="primary" @click="prediction" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.预测') }}</el-button>
        </div>
      </div>
    </div>
    <dialogImport ref="uploadExcel" v-model:visible="importVisible" @submitImport="submitImport"></dialogImport>

  </div>
</template>

<script>
import dialogImport from "@/components/common/dialogImport.vue";
export default {
  name: "EnergyConsumptionPrediction",
  data() {
    return {
      suffix: 'ENM.EnergyConsumptionPrediction.',
      canEdit: false, //是否可编辑
      loading: false,

      edit_loading: false, //防止重复提交
      activeName: "detail",
      searchData: {
        PageIndex: 1,
        PageSize: 20,
        EnergyId: ""
      },
      tableData: [],
      EnergyList: [],
      ruleForm: {
        PumpCode: [
          { required: true, message: this.$t('UI.请输入编码'), trigger: "change" }
        ],
        PumpName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: "change" }
        ],
      },
      importVisible: false, //数据导入
      editVisible: false,
      TotalCount: 0,
      formData: {},
      ParamTypeList: [],
      DAQTagItemList: [],
      DetailItems: [],
      noData: false,
      allObj: {},
      levelArr: [],
      dataArr: [],
      listDuration: [],
      listAll: [],
      PhysicalModelTypeList: [],
      WorkCenterList: [],
      WorkUnitList: [],
      AreaList: [],
      SiteList: [],
      InventoryList: [],
      TongBiEnergyPdConsRecords: [],
      PingJunEnergyPdConsRecords: [],
      IsPrediction: false
    };
  },
  components: { dialogImport },
  created() { },
  computed: {},
  mounted() {
    this.InitEnergyList()
    this.getWorkCenter()
    this.getWorkUnit()
    this.getArea()
    this.getSite()
    this.getPhysicalModelType()
    this.getInventory()
  },
  watch: {},
  methods: {
    getEnergyPrediction(energy) {
      let total = 0
      if (this.IsPrediction) {
        this.tableData.forEach(item => {
          let arr = this.TongBiEnergyPdConsRecords.filter(a => { return a.EnergyId == energy.EnergyId && item.InventoryId == a.ProductId })
          if (arr.length > 0) {
            let sum = arr.reduce((sum, a) => { return sum + a.StatsValue }, 0)
            let sum2 = arr.reduce((sum, a) => { return sum + a.ProdQty }, 0)
            let sum1 = sum2 ? (sum / sum2) : 0
            // let sum = arr.reduce((sum, a) => { return sum + (a.ProdQty == 0 ? 0 : (a.StatsValue / a.ProdQty)) }, 0)
            total += sum1 * item.Quantity
          } else {
            let arr1 = this.PingJunEnergyPdConsRecords.filter(a => { return a.EnergyId == energy.EnergyId && item.InventoryId == a.ProductId })
            if (arr1.length > 0) {
              let sum1 = arr1.reduce((sum, a) => { return sum + (a.ProdQty == 0 ? 0 : (a.StatsValue / a.ProdQty)) }, 0)
              let avgsum = sum1 / arr1.length
              // let days = this.$moment(this.searchData.Month).endOf("month").diff(this.$moment(this.searchData.Month).startOf("month"), 'days') + 1
              total += avgsum * item.Quantity//* days
            }
          }
        })
      }
      return parseFloat(total.toFixed(2))
    },
    prediction() {
      if (this.tableData.length > 0) {
        this.IsPrediction = true
      }
    },
    getTongBi(row, item) {
      let arr = this.TongBiEnergyPdConsRecords.filter(a => { return a.EnergyId == item.EnergyId && row.InventoryId == a.ProductId })
      if (arr.length > 0) {
        let sum = arr.reduce((sum, a) => { return sum + a.StatsValue }, 0)
        let sum2 = arr.reduce((sum, a) => { return sum + a.ProdQty }, 0)
        let sum1 = sum2 ? (sum / sum2) : 0
        // let sum = arr.reduce((sum, a) => { return sum + (a.ProdQty == 0 ? 0 : (a.StatsValue / a.ProdQty)) }, 0)
        return parseFloat(sum1.toFixed(2))
      } else {
        return '-'
      }
    },
    getPingJun(row, item) {
      let arr = this.PingJunEnergyPdConsRecords.filter(a => { return a.EnergyId == item.EnergyId && row.InventoryId == a.ProductId })
      if (arr.length > 0) {
        let sum = arr.reduce((sum, a) => { return sum + (a.ProdQty == 0 ? 0 : (a.StatsValue / a.ProdQty)) }, 0)
        return parseFloat((sum / arr.length).toFixed(2))
      } else {
        return '-'
      }
    },
    selectSearchPhysicalModelType() {
      this.searchData.PhysicalModelId = ""
    },
    getWorkCenter() {
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetWorkCenterList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.WorkCenterList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getWorkUnit() {
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetWorkUnitList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.WorkUnitList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getArea() {
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetAreaList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.AreaList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getSite() {
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: "SiteId", FieldValues: [this.$store.state.defaultSiteId], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetSiteList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.SiteList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getPhysicalModelType() {
      var doc = this;
      return new Promise((resolve, reject) => {
        var url = "/api/SystemMgmt/GetDictionaryByEnumType";
        var filter = { type: "PhysicalModelType" };
        this.$http.get(url, filter).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.PhysicalModelTypeList = result
            this.PhysicalModelTypeList.forEach(item => {
              item.Key = parseInt(item.Key)
            })
            resolve()
          }
        });
      })
    },
    InitEnergyList: function () {
      var doc = this;
      var url = "/api/EnergyMgmt/GetEnergyList";
      var sortFilter = {}
      var filter = [];
      sortFilter.Filters = filter;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == "200") {
          doc.EnergyList = JSON.parse(res.data).Collection;
        }
      });
    },
    getInventory: function () {
      var doc = this;
      var url = "/api/MasterData/GetInventoryList";
      var sortFilter = {}
      var filter = [];
      sortFilter.Filters = filter;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == "200") {
          doc.InventoryList = JSON.parse(res.data).Collection;
        }
      })
    },
    handleAdd() {
      this.editVisible = true;
      this.dialogName = this.$t('UI.新增');
    },
    refreshSearch() {
      if (!this.searchData.PhysicalModelType) {
        this.$message.warning(this.$t('UI.请选择工厂模型'))
        return
      }
      if (!this.searchData.PhysicalModelId) {
        this.$message.warning(this.$t('UI.请选择工厂对象'))
        return
      }
      if (!this.searchData.Month) {
        this.$message.warning(this.$t('UI.请选择预测月份'))
        return
      }
      this.getData()
    },
    getData() {
      this.IsPrediction = false
      this.TongBiEnergyPdConsRecords = []
      this.PingJunEnergyPdConsRecords = []
      if (!this.searchData.PhysicalModelType) {
        // this.$message.warning(this.$t('UI.请选择工厂模型'))
        return
      }
      if (!this.searchData.PhysicalModelId) {
        // this.$message.warning(this.$t('UI.请选择工厂对象'))
        return
      }
      if (!this.searchData.Month) {
        // this.$message.warning(this.$t('UI.请选择预测月份'))
        return
      }
      this.getDataTongBi()
      this.getDataPingJun()
    },
    getDataTongBi() {
      var sortFilter = {};
      var filters = [];
      if (this.searchData.PhysicalModelType) {
        filters.push({
          FieldName: "PhysicalModelType",
          FieldValues: [this.searchData.PhysicalModelType],
          Operator: "Equals"
        });
      }
      if (this.searchData.PhysicalModelId) {
        filters.push({
          FieldName: "PhysicalModelId",
          FieldValues: [this.searchData.PhysicalModelId],
          Operator: "Equals"
        });
      }
      if (this.searchData.Month) {
        filters.push({ FieldName: 'StatsDate', FieldValues: [this.$moment(this.searchData.Month).subtract(1, 'years').startOf("month").format("YYYY-MM-DD")], Operator: 'IsGreaterThanOrEqaulTo' })
        filters.push({ FieldName: 'StatsDate', FieldValues: [this.$moment(this.searchData.Month).subtract(1, 'years').endOf("month").add(1, 'day').format("YYYY-MM-DD")], Operator: 'IsLessThan' })
      }
      this.loading = true
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/EnergyMgmt/GetEnergyPdConsRecords", JSON.stringify(sortFilter))
          .then(res => {
            this.loading = false
            if (res.status == 200) {
              this.TongBiEnergyPdConsRecords = JSON.parse(res.data).Collection
            } else {
              this.$message.error(this.resMessage(res));
            }
          })
      })
    },
    getDataPingJun() {
      var sortFilter = {};
      var filters = [];
      if (this.searchData.PhysicalModelType) {
        filters.push({
          FieldName: "PhysicalModelType",
          FieldValues: [this.searchData.PhysicalModelType],
          Operator: "Equals"
        });
      }
      if (this.searchData.PhysicalModelId) {
        filters.push({
          FieldName: "PhysicalModelId",
          FieldValues: [this.searchData.PhysicalModelId],
          Operator: "Equals"
        });
      }
      if (this.searchData.Month) {
        filters.push({ FieldName: 'StatsDate', FieldValues: [this.$moment(this.searchData.Month).subtract(6, 'months').startOf("month").format("YYYY-MM-DD")], Operator: 'IsGreaterThanOrEqaulTo' })
        filters.push({ FieldName: 'StatsDate', FieldValues: [this.$moment(this.searchData.Month).endOf("month").add(1, 'day').format("YYYY-MM-DD")], Operator: 'IsLessThan' })
      }
      this.loading = true
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/EnergyMgmt/GetEnergyPdConsRecords", JSON.stringify(sortFilter))
          .then(res => {
            this.loading = false
            if (res.status == 200) {
              this.PingJunEnergyPdConsRecords = JSON.parse(res.data).Collection
            } else {
              this.$message.error(this.resMessage(res));
            }
          })
      })
    },
    //导入
    importExcel() {
      this.importVisible = true;
    },
    submitImport(excelData) {
      console.log(excelData)
      if (excelData.length == 0) {
        this.$message.warning(this.$t('UI.请先上传导入文件'))
        return
      }
      let json = []
      excelData.forEach(item => {
        if (item[this.$t('UI.产量')]) {
          let arr = this.InventoryList.filter(a => { return a.InventoryCode == item[this.$t('UI.产品编码')] })
          if (arr.length > 0) {
            let obj = {
              InventoryId: arr[0].InventoryId,
              InventoryCode: arr[0].InventoryCode,
              InventoryName: arr[0].InventoryName,
              Quantity: item[this.$t('UI.产量')],
            }
            json.push(obj)
          }
        }
      })
      this.$message.success(this.$t('UI.导入成功'));
      this.importVisible = false;
      this.tableData = json
      this.getData()
    },
    exportExcel() {
      var doc = this;
      var url = "/api/MasterData/GetInventoryList";
      var sortFilter = {}
      var filter = [];
      sortFilter.Filters = filter;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == "200") {
          var result = JSON.parse(res.data).Collection;
          var aoa = [
            [
              this.$t('UI.产品编码'),
              this.$t('UI.产品名称'),
              this.$t('UI.产量'),
            ],
          ];

          for (var i = 0; i < result.length; i++) {

            let arr = [
              result[i].InventoryCode,
              result[i].InventoryName,
              "",
            ];
            aoa.push(arr);
          }
          var sheet = this.XLSX.utils.aoa_to_sheet(aoa);
          let excelNmae =
            this.$t('UI.生产月计划') +
            this.$moment(Date.now()).format("YYYYMMDDHHmmss") +
            ".xlsx";
          this.openDownloadDialog(this.sheet2blob(sheet), excelNmae);
        }
      })
    },
  }
};
</script>
<style scoped>
.card-out {
  position: relative;
  width: calc(100% + 16px - 140px);
  height: 100%;
  display: flex;
  overflow: auto;
  margin: -8px;
  flex-direction: row-reverse;
}
.card {
  position: relative;
  min-width: 120px;
  max-width: 250px;
  height: calc(100% - 16px);
  background: #ffffff;
  padding: 12px;
  box-sizing: border-box;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  margin: 8px;
  box-shadow: 0 2px 8px 0 rgba(0, 0, 0, 0.1);
  cursor: pointer;
}
.card-current {
  background: var(--color-theme2);
  color: #ffffff;
  box-shadow: 0 2px 8px 0 rgba(128, 118, 163, 0.1);
}
.card-title {
  font-weight: bold;
  height: 30px;
  line-height: 30px;
  display: flex;
}
.card-title-icon {
  width: 30px;
  height: 30px;
  border-radius: 6px;
  text-align: center;
  margin-right: 12px;
}
.card-main1 {
  height: calc(100% - 30px);
  display: flex;
  flex-wrap: wrap;
  align-content: flex-end;
}
.card-num {
  width: 100%;
  font-size: 14px;
  line-height: 14px;
  text-align: right;
  font-weight: bold;
}
.card-num1 {
  width: 100%;
  font-size: 12px;
  line-height: 14px;
  text-align: right;
}
.btn-out {
  width: 120px;
  height: 100%;
  margin: -8px;
  margin-left: 12px;
}
.btn-out .el-button--small {
  height: calc(100% - 16px);
  width: 100%;
  font-size: 20px;
  margin: 8px;
}
</style>