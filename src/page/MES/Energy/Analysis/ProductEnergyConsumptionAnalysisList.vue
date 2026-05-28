<template>
  <div style="width:100%;height:100%">
    <div class="t-search-box">
      <div class="t-search-input-box t-search-input-box-2-btn ">
        <el-row class="t-search-container">
          <div class="t-search-out2">
            <el-select :placeholder="$t('UI.工厂模型')" v-model="searchData.PhysicalModelType" @change="selectSearchPhysicalModelType">
              <el-option v-for="(item, index) in PhysicalModelTypeList" :key="index" :value="item.Key" :label="item.Description"></el-option>
            </el-select>
          </div>
          <el-radio-group v-model="searchData.dateType" style="margin-right:10px" @change="changeDateType">
            <el-radio-button :label="$t('UI.日')"></el-radio-button>
            <el-radio-button :label="$t('UI.月')"></el-radio-button>
            <el-radio-button :label="$t('UI.年')"></el-radio-button>
          </el-radio-group>
          <div class="t-search-out2">
            <el-date-picker style="width:300px" v-model="searchData.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" :clearable="false" :shortcuts="shortcuts" v-if="searchData.dateType=='日'">
            </el-date-picker>
            <el-date-picker style="width:300px;" v-model="searchData.DataRangeList" type="monthrange" value-format="YYYY-MM" format="YYYY-MM" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" :clearable="false" v-if="searchData.dateType=='月'">
            </el-date-picker>
            <el-date-picker style="width:300px;" v-model="searchData.DataRangeList" type="yearrange" value-format="YYYY" format="YYYY" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" :clearable="false" v-if="searchData.dateType=='年'">
            </el-date-picker>
          </div>
          <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          <el-button style="margin-left:10px" @click="resetSearch">{{ $t('UI.重置') }}</el-button>
        </el-row>
      </div>
    </div>

    <div class="table-main" :style="{ height:'calc(100% - 40px)' }">
      <el-row :gutter="20" style="height:100%">
        <el-col :span="12" style="width:100%;height:100%;">
          <div class="report-container-in">
            <div class="title-content">
              <div class="title">{{ $t('UI.产品能耗趋势') }}</div>
              <div class="title-content-search" style="width:410px;height:28px">
                <el-select style="margin-right:10px" v-model="searchData.InventoryId" filterable clearable :placeholder="$t('UI.产品')" @change="refresh">
                  <el-option v-for="item in InventoryList" :key="item.InventoryId" :value="item.InventoryId" :label="item.InventoryName"></el-option>
                </el-select>
                <el-select v-if="searchData.PhysicalModelType==1003" v-model="searchData.PhysicalModelId" filterable clearable :placeholder="$t('UI.工厂对象')" @change="refresh">
                  <el-option v-for="item in WorkUnitList" :key="item.WorkUnitId" :value="item.WorkUnitId" :label="item.WorkUnitName"></el-option>
                </el-select>
                <el-select v-else-if="searchData.PhysicalModelType==1002" v-model="searchData.PhysicalModelId" filterable clearable :placeholder="$t('UI.工厂对象')" @change="refresh">
                  <el-option v-for="item in WorkCenterList" :key="item.WorkCenterId" :value="item.WorkCenterId" :label="item.WorkCenterName"></el-option>
                </el-select>
                <el-select v-else-if="searchData.PhysicalModelType==1001" v-model="searchData.PhysicalModelId" filterable clearable :placeholder="$t('UI.工厂对象')" @change="refresh">
                  <el-option v-for="item in AreaList" :key="item.AreaId" :value="item.AreaId" :label="item.AreaName"></el-option>
                </el-select>
                <el-select v-else-if="searchData.PhysicalModelType==1000" v-model="searchData.PhysicalModelId" filterable clearable :placeholder="$t('UI.工厂对象')" @change="refresh">
                  <el-option v-for="item in SiteList" :key="item.SiteId" :value="item.SiteId" :label="item.SiteName"></el-option>
                </el-select>
                <el-select v-else v-model="searchData.PhysicalModelId" filterable clearable :placeholder="$t('UI.工厂对象')">
                </el-select>
              </div>
            </div>
            <div class="report-content">
              <div id="chart_1" style="width:100%;height:calc(50%)">
              </div>
              <div style="width:100%;height:calc(50%);padding:0 20px;box-sizing:border-box">
                <el-table :height="$store.state.maxTableHeight/2+58/2-40/2-20-55/2" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header">
                  <el-table-column prop="Date" :label="$t('UI.日期')" align="center">
                  </el-table-column>
                  <el-table-column prop="Qty" :label="'产品能耗('+ EnergyUnitName +')'" align="center">
                  </el-table-column>
                  <el-table-column prop="ProdQty" :label="'产量('+ getInvUnit() +')'" align="center">
                  </el-table-column>
                  <el-table-column prop="Qty1" :label="'单位能耗('+EnergyUnitName+'/'+getInvUnit()+')'" align="center">
                  </el-table-column>
                </el-table>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :span="12">
          <div style="width:100%;height:calc(50% - 10px);margin-bottom:20px">
            <div class="report-container-in">
              <div class="title-content">
                <div class="title">{{ $t('UI.产品能耗占比') }}</div>
                <div class="title-content-search" style="width:200px;height:28px">
                  <el-select v-if="searchData.PhysicalModelType==1003" v-model="searchData.PhysicalModelID2" filterable clearable :placeholder="$t('UI.工厂对象')" @change="refresh1">
                    <el-option v-for="item in WorkUnitList" :key="item.WorkUnitId" :value="item.WorkUnitId" :label="item.WorkUnitName"></el-option>
                  </el-select>
                  <el-select v-else-if="searchData.PhysicalModelType==1002" v-model="searchData.PhysicalModelID2" filterable clearable :placeholder="$t('UI.工厂对象')" @change="refresh1">
                    <el-option v-for="item in WorkCenterList" :key="item.WorkCenterId" :value="item.WorkCenterId" :label="item.WorkCenterName"></el-option>
                  </el-select>
                  <el-select v-else-if="searchData.PhysicalModelType==1001" v-model="searchData.PhysicalModelID2" filterable clearable :placeholder="$t('UI.工厂对象')" @change="refresh1">
                    <el-option v-for="item in AreaList" :key="item.AreaId" :value="item.AreaId" :label="item.AreaName"></el-option>
                  </el-select>
                  <el-select v-else-if="searchData.PhysicalModelType==1000" v-model="searchData.PhysicalModelID2" filterable clearable :placeholder="$t('UI.工厂对象')" @change="refresh1">
                    <el-option v-for="item in SiteList" :key="item.SiteId" :value="item.SiteId" :label="item.SiteName"></el-option>
                  </el-select>
                  <el-select v-else v-model="searchData.PhysicalModelID2" filterable clearable :placeholder="$t('UI.工厂对象')">
                  </el-select>
                </div>
              </div>
              <div class="report-content">
                <div style="height:calc(100%);width:100%">
                  <div id="chart_2" style="height:100%"></div>
                </div>
              </div>
            </div>
          </div>
          <div style="width:100%;height:calc(50% - 10px)">
            <div class="report-container-in">
              <div class="title-content">
                <div class="title">{{ $t('UI.产品能耗对比') }}</div>
                <div class="title-content-search" style="width:410px;height:28px">
                  <el-select style="margin-right:10px" v-model="searchData.InventoryID3" filterable clearable :placeholder="$t('UI.产品')" @change="refresh2">
                    <el-option v-for="item in InventoryList" :key="item.InventoryId" :value="item.InventoryId" :label="item.InventoryName"></el-option>
                  </el-select>
                  <el-select v-if="searchData.PhysicalModelType==1003" v-model="searchData.PhysicalModelID3" multiple collapse-tags collapse-tags-tooltip filterable clearable :placeholder="$t('UI.工厂对象')" @change="refresh2">
                    <el-option v-for="item in WorkUnitList" :key="item.WorkUnitId" :value="item.WorkUnitId" :label="item.WorkUnitName"></el-option>
                  </el-select>
                  <el-select v-else-if="searchData.PhysicalModelType==1002" v-model="searchData.PhysicalModelID3" multiple collapse-tags collapse-tags-tooltip filterable clearable :placeholder="$t('UI.工厂对象')" @change="refresh2">
                    <el-option v-for="item in WorkCenterList" :key="item.WorkCenterId" :value="item.WorkCenterId" :label="item.WorkCenterName"></el-option>
                  </el-select>
                  <el-select v-else-if="searchData.PhysicalModelType==1001" v-model="searchData.PhysicalModelID3" multiple collapse-tags collapse-tags-tooltip filterable clearable :placeholder="$t('UI.工厂对象')" @change="refresh2">
                    <el-option v-for="item in AreaList" :key="item.AreaId" :value="item.AreaId" :label="item.AreaName"></el-option>
                  </el-select>
                  <el-select v-else-if="searchData.PhysicalModelType==1000" v-model="searchData.PhysicalModelID3" multiple collapse-tags collapse-tags-tooltip filterable clearable :placeholder="$t('UI.工厂对象')" @change="refresh2">
                    <el-option v-for="item in SiteList" :key="item.SiteId" :value="item.SiteId" :label="item.SiteName"></el-option>
                  </el-select>
                  <el-select v-else v-model="searchData.PhysicalModelID3" multiple collapse-tags collapse-tags-tooltip filterable clearable :placeholder="$t('UI.工厂对象')">
                  </el-select>
                </div>
              </div>
              <div class="report-content">
                <div style="height:calc(100%);width:100%">
                  <div id="chart_3" style="height:100%"></div>
                </div>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>
  </div>

</template>
<script>
import { bottom } from '@antv/x6/lib/registry/port-layout/line';
let echarts = require('echarts')
export default {
  name: "ProductEnergyConsumptionAnalysis",
  data() {
    return {
      suffix: 'ENM.ProductEnergyConsumptionAnalysis.',
      canEdit: false, //是否可编辑
      loading: false,
      edit_loading: false, //防止重复提交
      dialogName: "",
      currentCard: 0,
      activeName: "first",
      tableData: [],
      editVisible: false,
      TotalCount: 0,
      formData: {},
      searchData: {
        InventoryId: "",
        InventoryID3: "",
        dateType: this.$t('UI.月'),
        DataRangeList: [this.$moment().add(-11, "months").format("YYYY-MM-DD"), this.$moment().format("YYYY-MM-DD")],
      },
      shortcuts: [],
      PhysicalModelTypeList: [],
      WorkCenterList: [],
      WorkUnitList: [],
      AreaList: [],
      SiteList: [],
      InventoryList: [],
      EnergyPdConsRecords: [],
      DateEnergyPdConsRecords: []
    };
  },
  props: ["EnergyId", "EnergyUnitName", "EnergyList"],
  created() { },
  components: {},
  async mounted() {
    let doc = this
    // this.getEnergy()
    Promise.all([this.getWorkCenter(),
    this.getWorkUnit(),
    this.getArea(),
    this.getSite(),
    this.getPhysicalModelType(),
    this.getInventory(),
    this.getIndicatorPhysical()]).then(() => {
      if (this.PhysicalModelTypeList.length > 0) {
        this.searchData.PhysicalModelType = this.PhysicalModelTypeList[0].Key
        if (this.searchData.PhysicalModelType == 1000 && this.SiteList.length > 0) {
          this.searchData.PhysicalModelId = this.SiteList[0].SiteId
          this.searchData.PhysicalModelID2 = this.SiteList[0].SiteId
          this.searchData.PhysicalModelID3 = this.SiteList.map(a => { return a.SiteId })
        }
        if (this.searchData.PhysicalModelType == 1001 && this.AreaList.length > 0) {
          this.searchData.PhysicalModelId = this.AreaList[0].AreaId
          this.searchData.PhysicalModelID2 = this.AreaList[0].AreaId
          this.searchData.PhysicalModelID3 = this.AreaList.map(a => { return a.AreaId })
        }
        if (this.searchData.PhysicalModelType == 1002 && this.WorkCenterList.length > 0) {
          this.searchData.PhysicalModelId = this.WorkCenterList[0].WorkCenterId
          this.searchData.PhysicalModelID2 = this.WorkCenterList[0].WorkCenterId
          this.searchData.PhysicalModelID3 = this.WorkCenterList.map(a => { return a.WorkCenterId })
        }
        if (this.searchData.PhysicalModelType == 1003 && this.WorkUnitList.length > 0) {
          this.searchData.PhysicalModelId = this.WorkUnitList[0].WorkUnitId
          this.searchData.PhysicalModelID2 = this.WorkUnitList[0].WorkUnitId
          this.searchData.PhysicalModelID3 = this.WorkUnitList.map(a => { return a.WorkUnitId })
        }
        this.getData()
      }
    })
    const quarter = Math.floor((doc.$moment().month() + 1) / 3)//当前季度
    const firstDayOfQuarter = doc.$moment().quarter(quarter).startOf('quarter');//本季度第一天
    const lastDayOfQuarter = doc.$moment().quarter(quarter).endOf('quarter');//本季度最后一天
    this.shortcuts = [
      {
        text: this.$t('UI.今日'),
        value: function () {
          return [doc.$moment().format("YYYY-MM-DD"), doc.$moment().format("YYYY-MM-DD")]
        }
      },
      {
        text: this.$t('UI.本周'),
        value: function () {
          return [doc.$moment().locale('zh-cn').startOf("week").format("YYYY-MM-DD"), doc.$moment().format("YYYY-MM-DD")]
        }
      },
      {
        text: this.$t('UI.本月'),
        value: function () {
          return [doc.$moment().startOf("month").format("YYYY-MM-DD"), doc.$moment().format("YYYY-MM-DD")]
        }
      },
      {
        text: this.$t('UI.当季'),
        value: function () {
          return [firstDayOfQuarter, lastDayOfQuarter]
        }
      },
      {
        text: this.$t('UI.当年'),
        value: function () {
          return [doc.$moment().startOf("year").format("YYYY-MM-DD"), doc.$moment().format("YYYY-MM-DD")]
        }
      },
    ]
  },
  methods: {
    getInvUnit() {
      let arr = this.InventoryList.filter(a => { return a.InventoryId == this.searchData.InventoryId })
      if (arr.length > 0) {
        return arr[0].MainUnitName
      }
    },
    selectSearchPhysicalModelType() {
      this.searchData.PhysicalModelId = ""
      this.searchData.PhysicalModelID2 = ""
      this.searchData.PhysicalModelID3 = []
      if (this.searchData.PhysicalModelType == 1000 && this.SiteList.length > 0) {
        this.searchData.PhysicalModelId = this.SiteList[0].SiteId
        this.searchData.PhysicalModelID2 = this.SiteList[0].SiteId
        this.searchData.PhysicalModelID3 = this.SiteList.map(a => { return a.SiteId })
      }
      if (this.searchData.PhysicalModelType == 1001 && this.AreaList.length > 0) {
        this.searchData.PhysicalModelId = this.AreaList[0].AreaId
        this.searchData.PhysicalModelID2 = this.AreaList[0].AreaId
        this.searchData.PhysicalModelID3 = this.AreaList.map(a => { return a.AreaId })
      }
      if (this.searchData.PhysicalModelType == 1002 && this.WorkCenterList.length > 0) {
        this.searchData.PhysicalModelId = this.WorkCenterList[0].WorkCenterId
        this.searchData.PhysicalModelID2 = this.WorkCenterList[0].WorkCenterId
        this.searchData.PhysicalModelID3 = this.WorkCenterList.map(a => { return a.WorkCenterId })
      }
      if (this.searchData.PhysicalModelType == 1003 && this.WorkUnitList.length > 0) {
        this.searchData.PhysicalModelId = this.WorkUnitList[0].WorkUnitId
        this.searchData.PhysicalModelID2 = this.WorkUnitList[0].WorkUnitId
        this.searchData.PhysicalModelID3 = this.WorkUnitList.map(a => { return a.WorkUnitId })
      }
      this.getData()
    },
    changeDateType(val) {
      if (val == this.$t('UI.日')) {
        this.searchData.DataRangeList = [this.$moment().add(-9, "days").format("YYYY-MM-DD"), this.$moment().format("YYYY-MM-DD")]
      }
      if (val == this.$t('UI.月')) {
        this.searchData.DataRangeList = [this.$moment().add(-11, "month").format("YYYY-MM"), this.$moment().format("YYYY-MM")]
      }
      if (val == this.$t('UI.年')) {
        this.searchData.DataRangeList = [this.$moment().add(-4, "years").format("YYYY"), this.$moment().format("YYYY")]
      }
    },
    resetSearch() {
      this.searchData = {
        InventoryId: this.InventoryList.length > 0 ? this.InventoryList[0].InventoryId : "",
        InventoryID3: this.InventoryList.length > 0 ? this.InventoryList[0].InventoryId : "",
        dateType: this.$t('UI.月'),
        DataRangeList: [this.$moment().add(-11, "months").format("YYYY-MM-DD"), this.$moment().format("YYYY-MM-DD")],
      }
      if (this.PhysicalModelTypeList.length > 0) {
        this.searchData.PhysicalModelType = this.PhysicalModelTypeList[0].Key
        if (this.searchData.PhysicalModelType == 1000 && this.SiteList.length > 0) {
          this.searchData.PhysicalModelId = this.SiteList[0].SiteId
          this.searchData.PhysicalModelID2 = this.SiteList[0].SiteId
          this.searchData.PhysicalModelID3 = this.SiteList.map(a => { return a.SiteId })
        }
        if (this.searchData.PhysicalModelType == 1001 && this.AreaList.length > 0) {
          this.searchData.PhysicalModelId = this.AreaList[0].AreaId
          this.searchData.PhysicalModelID2 = this.AreaList[0].AreaId
          this.searchData.PhysicalModelID3 = this.AreaList.map(a => { return a.AreaId })
        }
        if (this.searchData.PhysicalModelType == 1002 && this.WorkCenterList.length > 0) {
          this.searchData.PhysicalModelId = this.WorkCenterList[0].WorkCenterId
          this.searchData.PhysicalModelID2 = this.WorkCenterList[0].WorkCenterId
          this.searchData.PhysicalModelID3 = this.WorkCenterList.map(a => { return a.WorkCenterId })
        }
        if (this.searchData.PhysicalModelType == 1003 && this.WorkUnitList.length > 0) {
          this.searchData.PhysicalModelId = this.WorkUnitList[0].WorkUnitId
          this.searchData.PhysicalModelID2 = this.WorkUnitList[0].WorkUnitId
          this.searchData.PhysicalModelID3 = this.WorkUnitList.map(a => { return a.WorkUnitId })
        }
      }
      this.getData()
    },
    //搜索
    refreshSearch() {
      this.getData();
    },
    refresh() {
      this.$nextTick(() => {
        this.setChart1()
      })
    },
    refresh1() {
      this.$nextTick(() => {
        this.setChart2()
      })
    },
    refresh2() {
      this.$nextTick(() => {
        this.setChart3()
      })
    },
    getData() {
      let startDate, endDate
      if (this.searchData.dateType == this.$t('UI.日')) {
        startDate = this.$moment(this.searchData.DataRangeList[0]).format("YYYY-MM-DD")
        endDate = this.$moment(this.searchData.DataRangeList[1]).add(1, 'day').format("YYYY-MM-DD")
      }
      if (this.searchData.dateType == this.$t('UI.月')) {
        startDate = this.$moment(this.searchData.DataRangeList[0]).startOf("month").format("YYYY-MM-DD")
        endDate = this.$moment(this.searchData.DataRangeList[1]).endOf("month").add(1, 'day').format("YYYY-MM-DD")
      }
      if (this.searchData.dateType == this.$t('UI.年')) {
        startDate = this.$moment(this.searchData.DataRangeList[0]).startOf("year").format("YYYY-MM-DD")
        endDate = this.$moment(this.searchData.DataRangeList[1]).endOf("year").add(1, 'day').format("YYYY-MM-DD")
      }
      var sortFilter = {};
      var filters = [];
      if (this.EnergyId) {
        filters.push({
          FieldName: "EnergyId",
          FieldValues: [this.EnergyId],
          Operator: "Equals"
        });
      }
      if (this.searchData.PhysicalModelType) {
        filters.push({
          FieldName: "PhysicalModelType",
          FieldValues: [this.searchData.PhysicalModelType],
          Operator: "Equals"
        });
      }
      if (this.searchData.DataRangeList && this.searchData.DataRangeList.length > 0) {
        filters.push({ FieldName: 'StatsDate', FieldValues: [startDate], Operator: 'IsGreaterThanOrEqaulTo' })
        filters.push({ FieldName: 'StatsDate', FieldValues: [endDate], Operator: 'IsLessThan' })
      }
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/EnergyMgmt/GetEnergyPdConsRecords", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.EnergyPdConsRecords = JSON.parse(res.data).Collection
              let date = this.getDatesInRange(this.$moment(this.searchData.DataRangeList[0]), this.$moment(this.searchData.DataRangeList[1]), this.searchData.dateType)
              let json = []
              date.forEach(item => {
                let arr
                if (this.searchData.dateType == this.$t('UI.日')) {
                  arr = this.EnergyPdConsRecords.filter(a => { return this.$moment(a.StatsDate).format('YYYY-MM-DD') == item })
                }
                if (this.searchData.dateType == this.$t('UI.月')) {
                  arr = this.EnergyPdConsRecords.filter(a => { return this.$moment(a.StatsDate).format('YYYY-MM') == item })
                }
                if (this.searchData.dateType == this.$t('UI.年')) {
                  arr = this.EnergyPdConsRecords.filter(a => { return this.$moment(a.StatsDate).format('YYYY') == item })
                }
                let obj = {
                  Date: item,
                  EnergyPdConsRecords: arr
                }
                json.push(obj)
              })
              this.DateEnergyPdConsRecords = json
              this.$nextTick(() => {
                this.setChart1()
                this.setChart2()
                this.setChart3()
              })
            } else {
              this.$message.error(this.resMessage(res));
            }
          })
      })
    },

    setChart1() {
      let date = this.DateEnergyPdConsRecords.map(a => { return a.Date })
      let data = []
      let data1 = []
      let tableData = []
      this.DateEnergyPdConsRecords.forEach(item => {
        let arr = item.EnergyPdConsRecords.filter(a => { return a.ProductId == this.searchData.InventoryId && a.PhysicalModelId == this.searchData.PhysicalModelId })
        let sum = arr.reduce((sum, a) => { return sum + a.StatsValue }, 0)
        data.push(parseFloat(sum.toFixed(2)))
        // let sum1 = arr.reduce((sum, a) => { return sum + (a.ProdQty == 0 ? 0 : (a.StatsValue / a.ProdQty)) }, 0)
        // data1.push(parseFloat(sum1.toFixed(2)))
        let sum2 = arr.reduce((sum, a) => { return sum + a.ProdQty }, 0)
        let sum1 = sum2 ? (sum / sum2) : 0
        data1.push(parseFloat(sum1.toFixed(2)))
        let obj = {
          Date: item.Date,
          Qty: parseFloat(sum.toFixed(2)),
          Qty1: parseFloat(sum1.toFixed(2)),
          ProdQty: parseFloat(sum2.toFixed(2))
        }
        tableData.push(obj)
      })
      this.tableData = tableData

      let option = {
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          top: 10,
          data: [this.$t('UI.产品能耗'), this.$t('UI.单位能耗')]
        },
        grid: {
          top: 40,
          left: 20,
          right: 20,
          bottom: 20,
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: date
        },
        yAxis: [{
          type: 'value',
          alignTicks: true,
        }, {
          type: 'value',
          alignTicks: true,
          position: "right",
        }],
        series: [{
          name: this.$t('UI.产品能耗'),
          data: data,
          type: 'line',
          smooth: false
        }, {
          name: this.$t('UI.单位能耗'),
          data: data1,
          type: 'line',
          yAxisIndex: 1,
          smooth: false
        }]
      };
      echarts.init(document.getElementById("chart_1")).dispose();
      let myChart = echarts.init(document.getElementById("chart_1"));
      myChart.setOption(option);
    },
    setChart2() {
      let source = [['product', this.$t('UI.总能耗'), this.$t('UI.单位能耗')]]
      let ids = []
      this.EnergyPdConsRecords.forEach(item => {
        if (!ids.includes(item.ProductId)) {
          ids.push(item.ProductId)
          let arr = this.EnergyPdConsRecords.filter(a => { return a.ProductId == item.ProductId && a.PhysicalModelId == this.searchData.PhysicalModelID2 })
          let sum = arr.reduce((sum, a) => { return sum + a.StatsValue }, 0)
          let sum2 = arr.reduce((sum, a) => { return sum + a.ProdQty }, 0)
          let sum1 = sum2 ? (sum / sum2) : 0
          source.push([item.ProductName, parseFloat(sum.toFixed(2)), parseFloat(sum1.toFixed(2))])
        }
      })
      let option = {
        legend: { bottom: 10 },
        tooltip: {},
        title: [
          {
            text: this.$t('UI.总能耗'),
            left: "25%",
            top: "65%",
            textAlign: "center",
            textStyle: {
              fontSize: "14",
              // color: "#fff",
            },
          },
          {
            text: this.$t('UI.单位能耗'),
            left: "75%",
            top: "65%",
            textAlign: "center",
            textStyle: {
              fontSize: "14",
              // color: "#fff",
            },
          },
        ],
        dataset: {
          source: source
          // [
          //   ['product', this.$t('UI.总能耗'), this.$t('UI.单位能耗')],
          //   ['Milk Tea', 86.5, 92.1],
          //   ['Matcha Latte', 41.1, 30.4],
          //   ['Cheese Cocoa', 24.1, 67.2],
          //   ['Walnut Brownie', 55.2, 67.1],
          // ]
        },
        series: [
          {
            type: 'pie',
            radius: '40%',
            center: ['25%', '35%'],
            encode: {
              itemName: 'product',
              value: this.$t('UI.总能耗')
            }
          },
          {
            type: 'pie',
            radius: '40%',
            center: ['75%', '35%'],
            encode: {
              itemName: 'product',
              value: this.$t('UI.单位能耗')
            }
          },
        ]
      };
      echarts.init(document.getElementById("chart_2")).dispose();
      let myChart = echarts.init(document.getElementById("chart_2"));
      myChart.setOption(option);
    },
    setChart3() {
      let date = this.DateEnergyPdConsRecords.map(a => { return a.Date })
      let name = []
      let ids = []
      let arr = this.EnergyPdConsRecords.filter(a => { return a.ProductId == this.searchData.InventoryID3 && this.searchData.PhysicalModelID3.includes(a.PhysicalModelId) })
      arr.forEach(item => {
        if (!ids.includes(item.PhysicalModelId)) {
          ids.push(item.PhysicalModelId)
          if (this.searchData.PhysicalModelType == 1000) {
            let arr = this.SiteList.filter(a => { return a.SiteId == item.PhysicalModelId })
            if (arr.length > 0) {
              name.push(arr[0].SiteName)
            }
          }
          if (this.searchData.PhysicalModelType == 1001) {
            let arr = this.AreaList.filter(a => { return a.AreaId == item.PhysicalModelId })
            if (arr.length > 0) {
              name.push(arr[0].AreaName)
            }
          }
          if (this.searchData.PhysicalModelType == 1002) {
            let arr = this.WorkCenterList.filter(a => { return a.WorkCenterId == item.PhysicalModelId })
            if (arr.length > 0) {
              name.push(arr[0].WorkCenterName)
            }
          }
          if (this.searchData.PhysicalModelType == 1003) {
            let arr = this.WorkUnitList.filter(a => { return a.WorkUnitId == item.PhysicalModelId })
            if (arr.length > 0) {
              name.push(arr[0].WorkUnitName)
            }
          }
        }
      })
      let series = []
      ids.forEach((id, index) => {
        let data = []
        this.DateEnergyPdConsRecords.forEach(item => {
          let arr = item.EnergyPdConsRecords.filter(a => { return a.ProductId == this.searchData.InventoryID3 && a.PhysicalModelId == id })
          let sum = arr.reduce((sum, a) => { return sum + a.StatsValue }, 0)
          let sum2 = arr.reduce((sum, a) => { return sum + a.ProdQty }, 0)
          let sum1 = sum2 ? (sum / sum2) : 0
          data.push(parseFloat(sum1.toFixed(2)))
        })
        let obj = {
          name: name[index],
          type: 'bar',
          barGap: 0,
          emphasis: {
            focus: 'series'
          },
          data: data
        }
        series.push(obj)
      })
      let option = {
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          }
        },
        legend: {
          bottom: 10,
          data: name
        },
        grid: {
          top: 20,
          left: 20,
          right: 20,
          bottom: 40,
          containLabel: true
        },
        xAxis: [
          {
            type: 'category',
            axisTick: { show: false },
            data: date
          }
        ],
        yAxis: [
          {
            type: 'value'
          }
        ],
        series: series
      };
      echarts.init(document.getElementById("chart_3")).dispose();
      let myChart = echarts.init(document.getElementById("chart_3"));
      myChart.setOption(option);

    },
    getValue0(value, num) {
      return parseFloat((value * num).toFixed(2))
    },
    getDatesInRange(start, end, type) {
      let dates = [];
      if (type == this.$t('UI.日')) {
        let currentDate = start.startOf('day');
        while (currentDate.isSameOrBefore(end)) {
          dates.push(this.$moment(currentDate.clone()).format("YYYY-MM-DD"));
          currentDate.add(1, 'days');
        }
      }
      if (type == this.$t('UI.月')) {
        let currentDate = start.startOf('month');
        while (currentDate.isSameOrBefore(end)) {
          dates.push(this.$moment(currentDate.clone()).format("YYYY-MM"));
          currentDate.add(1, 'months');
        }
      }
      if (type == this.$t('UI.年')) {
        let currentDate = start.startOf('year');
        while (currentDate.isSameOrBefore(end)) {
          dates.push(this.$moment(currentDate.clone()).format("YYYY"));
          currentDate.add(1, 'years');
        }
      }
      return dates;
    },
    randomNum(maxNum, minNum, decimalNum) {
      // 获取指定范围内的随机数, decimalNum指小数保留多少位
      var max = 0,
        min = 0;
      minNum <= maxNum ? (min = minNum, max = maxNum) : (min = maxNum, max = minNum);
      switch (arguments.length) {
        case 1:
          return Math.floor(Math.random() * (max + 1));
          break;
        case 2:
          return Math.floor(Math.random() * (max - min + 1) + min);
          break;
        case 3:
          return parseFloat((Math.random() * (max - min) + min).toFixed(decimalNum));
          break;
        default:
          return Math.random();
          break;
      }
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
    getInventory: function () {
      var doc = this;
      var url = "/api/MasterData/GetInventoryList";
      var sortFilter = {}
      var filter = [];
      sortFilter.Filters = filter;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == "200") {
          doc.InventoryList = JSON.parse(res.data).Collection;
          if (this.InventoryList.length > 0) {
            this.searchData.InventoryId = this.InventoryList[0].InventoryId
            this.searchData.InventoryID3 = this.InventoryList[0].InventoryId
          }
        }
      })
    },
    getIndicatorPhysical() {
      return new Promise(resolve => {
        var doc = this;
        var url = "/api/IndicatorPhysical/GetList";
        var sortFilter = {}
        var filter = [];
        filter.push({
          FieldName: "IndicatorName",
          FieldValues: [this.searchData.dateType + this.$t('UI.能耗')],
          Operator: "Equals"
        });
        filter.push({
          FieldName: "PhysicalModelType",
          FieldValues: [this.dateType],
          Operator: "Equals"
        });
        filter.push({
          FieldName: "PhysicalModelId",
          FieldValues: [this.PhysicalModelId],
          Operator: "Equals"
        });
        sortFilter.Filters = filter;
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == "200") {
            doc.IndicatorPhysicalList = JSON.parse(res.data).Collection;
            resolve()
          }
        });
      })
    }
  }
};
</script>
<style scoped>
.content-out {
  position: relative;
  width: 100%;
  height: 100%;
}
.content-day,
.content-month,
.content-area {
  position: relative;
  height: 100%;
  width: 100%;
  box-sizing: border-box;
  background-color: #ffffff;
}

.report-container {
  position: relative;
  width: 100%;
  height: 100%;
  /* padding: 20px 16px; */
  box-sizing: border-box;
  display: flex;
  justify-content: space-between;
  /* margin: auto; */
  /* border-radius: 6px; */
  /* margin-top: 9px; */
  /* border: 1px solid #e5e8ed; */
}
.report-container-in {
  position: relative;
  width: 100%;
  height: 100%;
  border: 1px solid #e5e8ed;
  box-sizing: border-box;
}
.title-content {
  position: relative;
  line-height: 20px;
  background-color: #f2f5fc !important;
  height: 40px;
  align-items: center;
  overflow: auto;
  display: flex;
  justify-content: space-between;
  padding: 0 12px;
  box-sizing: border-box;
}
.title-content-search {
  width: 240px;
  display: flex;
}
/* .report-container:after {
  position: absolute;
  content: "";
  left: 12px;
  right: 12px;
  height: 1px;
  top: 54px;
  background-color: #f6f6f8;
} */

.title-icon {
  float: left;
  font-size: 20px;
  margin-right: 10px;
  line-height: 23px;
}

.title {
  font-size: 15px;
  color: #5d6271;
  float: left;
  font-weight: bold;
  flex-wrap: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.report-content {
  position: relative;
  margin: auto;
  height: calc(100% - 40px);
  /* padding: 0 16px 12px 16px; */
}
.t-search-out2 >>> .el-input__wrapper {
  height: 30px;
  line-height: 30px !important;
}
.chart-1 {
  position: relative;
  width: 100%;
  height: calc(100% - 55px);
}
.chart-1-content {
  position: relative;
  padding: 0 20px 0px 20px;
}
.chart-1-item-out {
  position: relative;
  height: 24px;
  line-height: 24px;
  display: flex;
  justify-content: space-between;
}
.chart1-content-item {
  font-size: 14px;
  white-space: nowrap;
  display: flex;
  align-items: center;
  justify-content: center;
}
.card-out {
  position: relative;
  width: calc(100% + 16px);
  height: 100%;
  display: flex;
  overflow: auto;
  margin: -8px;
}
.card {
  position: relative;
  min-width: 120px;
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
>>> .t-search-container .el-radio-button--small .el-radio-button__inner {
  padding: 7px 11px;
  font-size: 14px;
}
>>> .el-tag.is-closable {
  max-width: 140px !important;
}
</style>
