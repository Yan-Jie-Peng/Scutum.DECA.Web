<template>
  <div style="width:100%;height:100%">
    <SearchToolbar :title="$t('UI.多级能耗分析')" :show-quick="false" :show-query="false" :show-refresh="false">
      <template #actions>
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
      </template>
    </SearchToolbar>

    <div class="table-main" :style="{ height:'calc(100% - 38px)' }">
      <el-row :gutter="20" style="height:100%">
        <el-col :span="12">
          <div style="border: 1px solid #e5e8ed;width:100%;height:100%;padding:20px;box-sizing:border-box">
            <div style="width:100%;height:100px">
              <div class="card-out" v-if="EnergyList.length>0">
                <div :class="currentCard==index?'card card-current':'card'" v-for="(item,index) in EnergyList" :key="index" :style="{width:'calc(100%/'+EnergyList.length+')'}" @click="clickCard(index)">
                  <div class="card-title">
                    <div class="card-title-icon" v-if="item.EnergyImage">
                      <el-image style="width: 100%;height:100%; cursor:pointer" fit="scale-down" :src="$getPathByServerPath(item.EnergyImage)">
                      </el-image>
                    </div>
                    {{item.EnergyName}}
                  </div>
                  <div class="card-main1">
                    <div class="card-num">{{ item.EnergyConsumption }} <span class="card-num1">{{item.EnergyUnitName}}</span></div>
                  </div>
                </div>
              </div>
            </div>
            <div id="chart_1" style="width:100%;height:calc(50% - 50px)">
            </div>
            <div style="width:100%;height:calc(50% - 50px)">
              <el-table :height="$store.state.maxTableHeight/2-50+58/2-20" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header">
                <el-table-column prop="Date" :label="$t('UI.日期')" align="center">
                </el-table-column>
                <el-table-column prop="Qty" :label="'能耗('+ EnergyList[currentCard]?EnergyList[currentCard].EnergyUnitName:'' +')'" align="center">
                </el-table-column>
              </el-table>
            </div>
          </div>
        </el-col>
        <el-col :span="12">
          <div style="width:100%;height:calc(50% - 10px);margin-bottom:20px">
            <div class="report-container-in">
              <div class="title-content">
                <div class="title">综合能耗(kgce)</div>
                <div class="title-content-search">
                  {{total1}}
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
                <div class="title">CO₂排放量(kgCO₂e)</div>
                <div class="title-content-search">
                  {{total2}}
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
let echarts = require('echarts')
export default {
  name: "EnergyConsumptionAnalysisList",
  data() {
    return {
      suffix: 'ENM.EnergyConsumptionAnalysis.',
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
        dateType: this.$t('UI.月'),
        DataRangeList: [this.$moment().add(-11, "months").format("YYYY-MM-DD"), this.$moment().format("YYYY-MM-DD")],
        time1: this.$moment().format("YYYY-MM"),
        time2: this.$moment().format("YYYY")
      },
      shortcuts: [],
      EnergyList: [],
      total1: 0,
      total2: 0,
      option: {
        tooltip: {
          trigger: 'axis',
        },
        grid: {
          top: 20,
          left: 20,
          right: 20,
          bottom: 20,
          containLabel: true
        },
        xAxis: {
          data: [],
          axisLabel: {
            inside: false,
            textStyle: {
              // color: "#fff",
            },
          },
          axisTick: {
            show: false,
          },
          axisLine: {
            show: false,
          },
          z: 10,
        },
        yAxis: {
          axisLine: {
            show: false,
          },
          axisTick: {
            show: false,
          },
          axisLabel: {
            textStyle: {
              color: "#999",
            },
          },
        },
        dataZoom: [
          {
            type: "inside",
          },
        ],
        series: [
          // {
          //   // For shadow
          //   type: "bar",
          //   itemStyle: {
          //     normal: {
          //       color: "rgba(0,0,0,0.05)",
          //     },
          //   },
          //   barGap: "-100%",
          //   barCategoryGap: "40%",
          //   data: [],
          //   animation: false,
          // },
          {
            type: "bar",
            itemStyle: {
              normal: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  {
                    offset: 0,
                    color: "#3DC7BE",
                  },
                  {
                    offset: 1,
                    color: "#2471A3",
                  },
                ]),
                barBorderRadius: 30,
              },
              emphasis: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  {
                    offset: 0,
                    color: "#2378f7",
                  },
                  {
                    offset: 0.7,
                    color: "#2378f7",
                  },
                  {
                    offset: 1,
                    color: "#83bff6",
                  },
                ]),
              },
            },
            showBackground: true,
            backgroundStyle: {
              color: 'rgba(180, 180, 180, 0.2)'
            },
            data: [],
          },
        ],
        label: {
          normal: {
            show: true,
            position: "top",
            formatter: "{c}",
          },
        },
      }
    };
  },
  props: ["PhysicalModelId", "PhysicalModelType"],
  created() { },
  components: {},
  async mounted() {
    let doc = this
    this.getIndicatorPhysical()
    this.getEnergy().then(() => {
      this.getData()
    }).catch(() => {
      this.getData()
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
    clickCard(index) {
      this.currentCard = index
      this.setChart1()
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
        dateType: this.$t('UI.月'),
        DataRangeList: [this.$moment().add(-11, "month").format("YYYY-MM"), this.$moment().format("YYYY-MM")]
      }
      this.getData()
    },
    //搜索
    refreshSearch() {
      this.getData();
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
      if (this.PhysicalModelId) {
        filters.push({
          FieldName: "PhysicalModelId",
          FieldValues: [this.PhysicalModelId],
          Operator: "Equals"
        });
      }
      if (this.PhysicalModelType) {
        filters.push({
          FieldName: "PhysicalModelType",
          FieldValues: [this.PhysicalModelType],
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
          .post("/api/EnergyMgmt/GetEnergyConsRecords", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.EnergyConsRecord = JSON.parse(res.data).Collection
              let date = this.getDatesInRange(this.$moment(this.searchData.DataRangeList[0]), this.$moment(this.searchData.DataRangeList[1]), this.searchData.dateType)
              this.EnergyList.forEach(item0 => {
                let json = []
                let energyData = this.EnergyConsRecord.filter(a => { return a.EnergyId == item0.EnergyId })
                date.forEach(item => {
                  let arr
                  if (this.searchData.dateType == this.$t('UI.日')) {
                    arr = energyData.filter(a => { return this.$moment(a.StatsDate).format('YYYY-MM-DD') == item })
                  }
                  if (this.searchData.dateType == this.$t('UI.月')) {
                    arr = energyData.filter(a => { return this.$moment(a.StatsDate).format('YYYY-MM') == item })
                  }
                  if (this.searchData.dateType == this.$t('UI.年')) {
                    arr = energyData.filter(a => { return this.$moment(a.StatsDate).format('YYYY') == item })
                  }
                  let sum = arr.reduce((sum, a) => { return sum + a.StatsValue }, 0)
                  let obj = {
                    Date: item,
                    Qty: sum
                  }
                  json.push(obj)
                })
                item0.EnergyConsRecord = json
                item0.EnergyConsumption = json.reduce((sum, a) => { return sum + a.Qty }, 0)
              })
              this.$nextTick(() => {
                this.setChart1(date)
                this.setChart2(date)
                this.setChart3(date)
              })
              resolve(JSON.parse(res.data).Collection)
            } else {
              this.$message.error(this.resMessage(res));
            }
          })
      })
    },

    setChart1() {
      let name = ""
      let date = []
      let data = []
      this.tableData = []
      if (this.EnergyList[this.currentCard]) {
        name = this.EnergyList[this.currentCard].EnergyName
        date = this.EnergyList[this.currentCard].EnergyConsRecord.map(a => { return a.Date })
        data = this.EnergyList[this.currentCard].EnergyConsRecord.map(a => { return a.Qty })
        this.tableData = this.EnergyList[this.currentCard].EnergyConsRecord
      }

      let option = {
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          top: 10,
          data: [name]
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
        yAxis: {
          type: 'value'
        },
        series: [{
          name: name,
          data: data,
          type: 'line',
          smooth: false
        }]
      };
      echarts.init(document.getElementById("chart_1")).dispose();
      let myChart = echarts.init(document.getElementById("chart_1"));
      myChart.setOption(option);
    },
    setChart2(date) {
      let option = JSON.parse(JSON.stringify(this.option))
      let data = []
      date.forEach((item, index) => {
        let qty = this.EnergyList.reduce((sum, a) => { return sum + a.EnergyConsRecord[index].Qty * a.ThermalExchangeRate }, 0)
        data.push(parseFloat(qty.toFixed(2)))
      })
      this.total1 = data.reduce((sum, a) => { return sum + a }, 0)
      option.xAxis.data = date
      option.series[0].data = data
      option.tooltip.formatter = function (params) {
        return params[0].name +
          "<br />" +
          params[0].marker +
          params[0].data
      }
      echarts.init(document.getElementById("chart_2")).dispose();
      let myChart = echarts.init(document.getElementById("chart_2"));
      myChart.setOption(option);
    },
    setChart3(date) {
      let option = JSON.parse(JSON.stringify(this.option))
      let data = []
      date.forEach((item, index) => {
        let qty = this.EnergyList.reduce((sum, a) => { return sum + a.EnergyConsRecord[index].Qty * a.Co2eqExchageRate }, 0)
        data.push(parseFloat(qty.toFixed(2)))
      })
      this.total2 = data.reduce((sum, a) => { return sum + a }, 0)
      option.xAxis.data = date
      option.series[0].data = data
      option.tooltip.formatter = function (params) {
        return params[0].name +
          "<br />" +
          params[0].marker +
          params[0].data
      }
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
    getEnergy: function () {
      return new Promise(resolve => {
        var doc = this;
        var url = "/api/EnergyMgmt/GetEnergyList";
        var sortFilter = {}
        var filter = [];
        sortFilter.Filters = filter;
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == "200") {
            doc.EnergyList = JSON.parse(res.data).Collection;
            resolve()
          }
        });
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
  min-width: 80px;
  padding: 0 20px;
  line-height: 28px;
  border-radius: 14px;
  background: #ffffff;
  box-sizing: border-box;
  text-align: center;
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
</style>
