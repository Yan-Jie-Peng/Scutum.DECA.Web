<template>
  <div>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <el-select :placeholder="$t('UI.能源介质')" v-model="searchData.EnergyId" filterable :clearable="false" style="width:150px !important;">
                <el-option v-for="(item, index) in EnergyList" :key="index" :value="item.EnergyId" :label="item.EnergyName"></el-option>
              </el-select>
            </div>
            <div class="t-search-out2">
              <el-select :placeholder="$t('UI.生产中心')" v-model="searchData.WorkCenterId" filterable clearable style="width:150px !important;">
                <el-option v-for="(item, index) in WorkcenterList" :key="index" :value="item.WorkCenterId" :label="item.WorkCenterName"></el-option>
              </el-select>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
            <el-button style="margin-left:10px" @click="resetSearch">{{ $t('UI.重置') }}</el-button>
          </el-row>
        </div>
      </div>

      <div class="table-main" :style="{ height:'calc(100% - 40px)' }">
        <div class="content-out">
          <el-row :gutter="20" style="height:50%">
            <el-col :span="24" style="height:calc(100% - 10px)">
              <div class="content-month">
                <div class="report-container">
                  <div class="report-container-in" style="width:calc(25% - 5px)">
                    <div class="title-content">
                      <div class="title">{{ $t('UI.年能耗') }}</div>
                      <div class="title-content-search" style="width:150px;height:28px">
                        <el-date-picker style="width:calc(100%);" v-model="searchData.time1" type="year" value-format="YYYY" format="YYYY" :placeholder="$t('UI.年份')" @change="setChart1" :clearable="false">
                        </el-date-picker>
                      </div>
                    </div>
                    <div class="report-content">
                      <div style="height:calc(100%);width:100%">
                        <div class="chart-1">
                          <div id="chart1_0" style="height:100%"></div>
                        </div>
                        <div class="chart-1-content">
                          <div class="chart-1-item-out">
                            <div class="chart1-content-item">{{ $t('UI.标准煤：200万') }}</div>
                            <div class="chart1-content-item">{{ $t('UI.碳排放：200万') }}</div>
                          </div>
                          <div class="chart-1-item-out">
                            <div class="chart1-content-item">{{ $t('UI.总成本：200元') }}</div>
                            <div class="chart1-content-item">{{ $t('UI.同比增长：10%') }}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="report-container-in" style="width:calc(25% - 5px)">
                    <div class="title-content">
                      <div class="title">{{ $t('UI.季度能耗') }}</div>
                      <div class="title-content-search" style="width:150px;height:28px">
                        <el-select :placeholder="$t('UI.季度')" v-model="searchData.time2" filterable @change="setChart2" :clearable="false">
                          <el-option value="1" :label="$t('UI.第一季度')"></el-option>
                          <el-option value="2" :label="$t('UI.第二季度')"></el-option>
                          <el-option value="3" :label="$t('UI.第三季度')"></el-option>
                          <el-option value="4" :label="$t('UI.第四季度')"></el-option>
                        </el-select>
                      </div>
                    </div>
                    <div class="report-content">
                      <div style="height:calc(100%);width:100%">
                        <div class="chart-1">
                          <div id="chart1_1" style="height:100%"></div>
                        </div>
                        <div class="chart-1-content">
                          <div class="chart-1-item-out">
                            <div class="chart1-content-item">{{ $t('UI.标准煤：200万') }}</div>
                            <div class="chart1-content-item">{{ $t('UI.碳排放：200万') }}</div>
                          </div>
                          <div class="chart-1-item-out">
                            <div class="chart1-content-item">{{ $t('UI.总成本：200元') }}</div>
                            <div class="chart1-content-item">{{ $t('UI.同比增长：10%') }}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="report-container-in" style="width:calc(25% - 5px)">
                    <div class="title-content">
                      <div class="title">{{ $t('UI.月能耗') }}</div>
                      <div class="title-content-search" style="width:150px;height:28px">
                        <el-date-picker style="width:calc(100%);" v-model="searchData.time3" type="month" value-format="YYYY-MM" format="YYYY-MM" :placeholder="$t('UI.月份')" @change="setChart3" :clearable="false">
                        </el-date-picker>
                      </div>
                    </div>
                    <div class="report-content">
                      <div style="height:calc(100%);width:100%">
                        <div class="chart-1">
                          <div id="chart1_2" style="height:100%"></div>
                        </div>
                        <div class="chart-1-content">
                          <div class="chart-1-item-out">
                            <div class="chart1-content-item">{{ $t('UI.标准煤：200万') }}</div>
                            <div class="chart1-content-item">{{ $t('UI.碳排放：200万') }}</div>
                          </div>
                          <div class="chart-1-item-out">
                            <div class="chart1-content-item">{{ $t('UI.总成本：200元') }}</div>
                            <div class="chart1-content-item">{{ $t('UI.同比增长：10%') }}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="report-container-in" style="width:calc(25% - 5px)">
                    <div class="title-content">
                      <div class="title">{{ $t('UI.周能耗') }}</div>
                      <div class="title-content-search" style="width:150px;height:28px">
                        <el-date-picker style="width:calc(100%);" v-model="searchData.time4" type="week" value-format="YYYY-MM-DD" format="YYYY[年第] ww [周]" :placeholder="$t('UI.周')" @change="setChart4" :clearable="false">
                        </el-date-picker>
                      </div>
                    </div>
                    <div class="report-content">
                      <div style="height:calc(100%);width:100%">
                        <div class="chart-1">
                          <div id="chart1_3" style="height:100%"></div>
                        </div>
                        <div class="chart-1-content">
                          <div class="chart-1-item-out">
                            <div class="chart1-content-item">{{ $t('UI.标准煤：200万') }}</div>
                            <div class="chart1-content-item">{{ $t('UI.碳排放：200万') }}</div>
                          </div>
                          <div class="chart-1-item-out">
                            <div class="chart1-content-item">{{ $t('UI.总成本：200元') }}</div>
                            <div class="chart1-content-item">{{ $t('UI.同比增长：10%') }}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </el-col>
          </el-row>
          <el-row :gutter="20" style="height:50%">
            <el-col :span="24" style="height:calc(100% - 10px);margin-bottom:20px">
              <div class="content-day">
                <div class="report-container">
                  <div class="report-container-in">
                    <div class="title-content">
                      <div class="title">{{ $t('UI.日能耗趋势分析') }}</div>
                      <div class="title-content-search">
                        <el-date-picker style="width:100%;" v-model="searchData.DataRangeList1" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" @change="setChart1" :clearable="false" :shortcuts="shortcuts">
                        </el-date-picker>
                      </div>
                    </div>
                    <div class="report-content">
                      <div style="height:calc(100%);width:100%">
                        <div id="echarts_lp1" style="height:100%"></div>
                      </div>
                    </div>
                  </div>
                  <div class="report-container-in">
                    <div class="title-content">
                      <div class="title">{{ $t('UI.24小时能耗趋势') }}</div>
                    </div>
                    <div class="report-content">

                      <div style="height:calc(100%);width:100%">
                        <div id="echarts_lp3" style="height:100%"></div>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

            </el-col>

          </el-row>

        </div>
      </div>

    </div>

  </div>
</template>
<script>
let echarts = require('echarts')
export default {
  name: "AreaEnergyConsumption",
  data() {
    return {
      UnitCode: "",
      valueEnergy: "",
      canEdit: false, //是否可编辑
      loading: false,

      edit_loading: false, //防止重复提交
      dialogName: "",
      activeName: "first",

      tableData: [],
      currentDay: "",
      editVisible: false,
      StorehouseList: [],
      WorkcenterList: [],
      EnergyList: [],
      TotalCount: 0,
      formData: {},
      searchData: {
        // time1: this.$moment().format("YYYY"),
        // time2: "",
        // time3: this.$moment().format("YYYY-MM"),
        // time4: this.$moment().locale('zh-cn').startOf("week").format("YYYY-MM-DD"),
        // DataRangeList1: [this.$moment().subtract(29, 'days').format("YYYY-MM-DD"), this.$moment().format("YYYY-MM-DD")],
      },
      shortcuts: [],
      optionGauge: {
        tooltip: {
          trigger: 'item'
        },
        series: [
          {
            type: 'gauge',
            splitNumber: 6,
            // min: 0,
            // max: 60,
            axisLine: {
              lineStyle: {
                width: 8,
                color: [
                  [0.6, '#77ba5b'],
                  [0.8, '#fba42b'],
                  [1, '#ef413b']
                ]
              }
            },
            pointer: {
              itemStyle: {
                color: 'auto'
              }
            },
            axisTick: {
              distance: -10,
              length: 6,
              lineStyle: {
                color: '#fff',
                width: 2
              }
            },
            splitLine: {
              distance: -12,
              length: 12,
              lineStyle: {
                color: '#fff',
                width: 2
              }
            },
            axisLabel: {
              color: 'inherit',
              distance: 16,
              fontSize: 14
            },
            detail: {
              valueAnimation: true,
              // formatter: '{value} km/h',
              // color: 'inherit',
              color: "#999999",
              offsetCenter: [0, '80%'],
              fontSize: 14
            },
            data: [
              {
                value: 45
              }
            ]
          }
        ]
      },
    };
  },
  created() { },
  components: {},
  async mounted() {
    let doc = this
    this.shortcuts = [
      {
        text: this.$t('UI.近7日'),
        value: function () {
          return [doc.$moment().subtract(6, 'days').format("YYYY-MM-DD"), doc.$moment().format("YYYY-MM-DD")]
        }
      },
      {
        text: this.$t('UI.近30日'),
        value: function () {
          return [doc.$moment().subtract(29, 'days').format("YYYY-MM-DD"), doc.$moment().format("YYYY-MM-DD")]
        }
      },
    ]
    this.resetSearch()
    await this.InitEnergyList()
    await this.InitWorkcenterList()
    if (this.EnergyList.length > 0) {
      this.refreshSearch()
    }
  },
  methods: {
    getData(start, end) {
      return new Promise((resolve, reject) => {
        if (!this.searchData.EnergyId) {
          reject()
          return
        }
        let url = "/api/EnergyReport/DailyWorkCenterEnergyConsumption?startTime=" + start + "&endTime=" + end + "&EnergyId=" + this.searchData.EnergyId
        if (this.searchData.WorkCenterId) {
          url = url + "&WorkCenterId=" + this.searchData.WorkCenterId
        }
        this.$http.post(url).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            resolve(result)
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
            reject()
          }
        })
      })

    },
    setChart1() {
      let item = {
        StdValue: 2,
        AlmValue: 3,
        ComprehensiveEnergyConsumption: 4,
        DayEnergyConsumption: [1, 2, 3, 4, 5, 6, 7]
      }
      this.setEchartsGauge(item, 0)
      let start = this.$moment().year(this.searchData.time1).startOf("year").format("YYYY-MM-DD")
      let end = this.$moment().year(this.searchData.time1).endOf("year").format("YYYY-MM-DD")
      this.getData(start, end).then(res => {
        console.log(res)
      })
    },
    setChart2() {

      const quarter = this.searchData.time2//选择的季度
      const firstDayOfQuarter = this.$moment().quarter(quarter).startOf('quarter');//季度第一天
      const lastDayOfQuarter = this.$moment().quarter(quarter).endOf('quarter');//季度最后一天
      let start = this.$moment(firstDayOfQuarter).format("YYYY-MM-DD")
      let end = this.$moment(lastDayOfQuarter).format("YYYY-MM-DD")
      let item = {
        StdValue: 2,
        AlmValue: 3,
        ComprehensiveEnergyConsumption: 4,
        DayEnergyConsumption: [1, 2, 3, 4, 5, 6, 7]
      }
      this.setEchartsGauge(item, 1)
    },
    setChart3() {
      let item = {
        StdValue: 2,
        AlmValue: 3,
        ComprehensiveEnergyConsumption: 4,
        DayEnergyConsumption: [1, 2, 3, 4, 5, 6, 7]
      }
      this.setEchartsGauge(item, 2)
    },
    setChart4() {
      let item = {
        StdValue: 2,
        AlmValue: 3,
        ComprehensiveEnergyConsumption: 4,
        DayEnergyConsumption: [1, 2, 3, 4, 5, 6, 7]
      }
      this.setEchartsGauge(item, 3)
    },

    InitWorkcenterList() {
      return new Promise(resolve => {
        var doc = this;
        var url = "/api/FactoryModel/GetWorkCenterList";
        var sortFilter = {}
        var filter = [];

        sortFilter.Filters = filter;
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == "200") {
            doc.WorkcenterList = JSON.parse(res.data).Collection;
            resolve()
          }
        });
      })

    },
    InitEnergyList: function () {
      return new Promise(resolve => {
        var doc = this;
        var url = "/api/EnergyMgmt/GetEnergyList";
        var sortFilter = {}
        var filter = [];
        sortFilter.Filters = filter;
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == "200") {
            doc.EnergyList = JSON.parse(res.data).Collection;
            console.log(doc.EnergyList)
            if (doc.EnergyList.length > 0) {
              this.searchData.EnergyId = doc.EnergyList[0].EnergyId
              this.UnitCode = doc.EnergyList[0].UnitCode
            }
            resolve()
          }
        });
      })
    },
    resetSearch() {
      this.searchData = {
        time1: this.$moment().format("YYYY"),
        time2: "",
        time3: this.$moment().format("YYYY-MM"),
        time4: this.$moment().locale('zh-cn').startOf("week").format("YYYY-MM-DD"),
        DataRangeList1: [this.$moment().subtract(29, 'days').format("YYYY-MM-DD"), this.$moment().format("YYYY-MM-DD")],
        EnergyId: this.EnergyList.length > 0 ? this.EnergyList[0].EnergyId : ""
      }
      let currentMonth = this.$moment().format("MM")
      if (parseInt(currentMonth) >= 1 && parseInt(currentMonth) <= 3) {
        this.searchData.time2 = "1"
      }
      if (parseInt(currentMonth) >= 4 && parseInt(currentMonth) <= 6) {
        this.searchData.time2 = "2"
      }
      if (parseInt(currentMonth) >= 7 && parseInt(currentMonth) <= 9) {
        this.searchData.time2 = "3"
      }
      if (parseInt(currentMonth) >= 10 && parseInt(currentMonth) <= 12) {
        this.searchData.time2 = "4"
      }
    },
    //搜索
    refreshSearch() {
      if (!this.searchData.EnergyId) {
        this.$message.warning(this.$t('UI.请选择能源介质'))
        return
      }

      let energy = this.EnergyList.find(a => {
        return a.EnergyId == this.searchData.EnergyId
      })
      this.UnitCode = energy.EnergyUnitCode
      this.setChart1()
      this.setChart2()
      this.setChart3()
      this.setChart4()
      this.setChart5()
    },

    //标煤
    getValue1(value) {
      return this.valueEnergy ? parseFloat((value * this.valueEnergy.ThermalExchangeRate).toFixed(2)) : 0
    },
    //碳排放
    getValue2(value) {
      return this.valueEnergy ? parseFloat((value * this.valueEnergy.Co2eqExchageRate).toFixed(2)) : 0
    },

    setEchartsGauge(item, index) {

      let option = JSON.parse(JSON.stringify(this.optionGauge))
      let max = parseFloat((item.AlmValue * 1.2).toFixed(2))
      let min = 0
      let first = (item.StdValue / max).toFixed(2)
      let second = (item.AlmValue / max).toFixed(2)
      option.series[0].data[0].value = parseFloat((item.ComprehensiveEnergyConsumption / item.DayEnergyConsumption.length).toFixed(2))
      option.series[0].min = min
      option.series[0].max = max
      option.series[0].axisLine.lineStyle.color = [
        [first, '#77ba5b'],
        [second, '#fba42b'],
        [1, '#ef413b']]
      echarts.init(document.getElementById("chart1_" + index)).dispose();
      let myChart = echarts.init(document.getElementById('chart1_' + index));
      myChart.setOption(option);
    },
    //每日能耗趋势
    setChart5() {
      let doc = this
      if (!this.searchData.EnergyId) {
        return
      }

      this.valueEnergy = this.EnergyList.find(a => {
        return a.EnergyId == this.searchData.EnergyId
      })
      //查询条件

      let color2 = new echarts.graphic.LinearGradient(0, 0, 0, 1, [//选中的颜色
        { offset: 0, color: 'rgba(218,71,103,0.5)' },
        { offset: 0.5, color: 'rgba(218,71,103,1)' },
        { offset: 1, color: 'rgba(218,71,103,1)' }
      ])
      let color1 = new echarts.graphic.LinearGradient(0, 0, 0, 1, [
        { offset: 0, color: 'rgba(0,214,214,0.3)' },
        { offset: 0.5, color: 'rgba(0,214,214,1)' },
        { offset: 1, color: 'rgba(0,214,214,1)' }
      ])
      this.loading = true;
      let url = "/api/EnergyReport/GetStorehouseAreaEnergyConsumptionByDay?startDateTime=" + this.searchData.DataRangeList1[0] + "&endDateTime=" + this.searchData.DataRangeList1[1]
      if (this.searchData.EnergyId) {
        url = url + "&EnergyId=" + this.searchData.EnergyId
      }
      if (this.searchData.WorkCenterId) {
        url = url + "&WorkCenterId=" + this.searchData.WorkCenterId
      }
      // this.$http
      //   .post(url, "")
      //   .then(res => {
      //     this.loading = false;
      //     if (res.status == 200) {
      // let result = JSON.parse(res.data);
      let result = [{ "Day": "2025-11-07", "Value": 491 }, { "Day": "2025-11-08", "Value": 360 }, { "Day": "2025-11-09", "Value": 351 }, { "Day": "2025-11-10", "Value": 335 }, { "Day": "2025-11-11", "Value": 315 }, { "Day": "2025-11-12", "Value": 396 }, { "Day": "2025-11-13", "Value": 415 }, { "Day": "2025-11-14", "Value": 398 }, { "Day": "2025-11-15", "Value": 481 }, { "Day": "2025-11-16", "Value": 465 }, { "Day": "2025-11-17", "Value": 492 }, { "Day": "2025-11-18", "Value": 355 }, { "Day": "2025-11-19", "Value": 311 }, { "Day": "2025-11-20", "Value": 434 }, { "Day": "2025-11-21", "Value": 314 }, { "Day": "2025-11-22", "Value": 300 }, { "Day": "2025-11-23", "Value": 439 }, { "Day": "2025-11-24", "Value": 393 }, { "Day": "2025-11-25", "Value": 337 }, { "Day": "2025-11-26", "Value": 314 }, { "Day": "2025-11-27", "Value": 334 }, { "Day": "2025-11-28", "Value": 406 }, { "Day": "2025-11-29", "Value": 323 }, { "Day": "2025-11-30", "Value": 339 }, { "Day": "2025-12-01", "Value": 396 }, { "Day": "2025-12-02", "Value": 356 }, { "Day": "2025-12-03", "Value": 466 }, { "Day": "2025-12-04", "Value": 381 }, { "Day": "2025-12-05", "Value": 478 }, { "Day": "2025-12-06", "Value": 475 }]
      let arrX = []
      let arrY = []
      let arrY0 = []
      result.forEach((item, index) => {
        arrY0.push(item.Value)
        arrX.push(item.Day)
        if (index != result.length - 1) {
          arrY.push({
            value: item.Value,
            itemStyle: {
              color: color1
            }
          })

        } else {
          arrY.push({
            value: item.Value,
            itemStyle: {
              color: color2
            }
          })

        }
      })

      // 计算平均值
      var sum = arrY0.reduce((a, b) => a + b, 0);
      var average = (sum / arrY0.length).toFixed(0);
      echarts.init(document.getElementById("echarts_lp1")).dispose();
      let myChart = echarts.init(document.getElementById('echarts_lp1'));

      let option = {
        title: {
        },
        grid: {
          top: 20,
          left: 10,
          right: 50,
          bottom: 5,
          containLabel: true
        },
        tooltip: {
          trigger: 'axis',
          confine: true,
          formatter: function (params) {
            // params 是一个数组，数组中包含每个系列的数据信息
            let result = `<div >${params[0].axisValue}</div>`;
            params.forEach(function (item) {
              result += item.marker +
                `<span style="color: #000;">${item.value}</span>` + `<span style="color: #000;"> ${doc.UnitCode}</span>` +
                `<span style="color: #000;">（标煤：` + doc.getValue1(item.value) + `<span style="color: #000;"> ${doc.UnitCode}</span>` + `；</span>` +
                `<span style="color: #000;">碳排放：` + doc.getValue2(item.value) + `<span style="color: #000;"> ${doc.UnitCode}</span>` + `）</span>`
            });
            return result;
          }
        },
        xAxis: {
          data: arrX,
          axisLabel: {
            // inside: true,
            color: '#999'
          },
          axisTick: {
            show: false
          },
          axisLine: {
            show: false
          },
          z: 10
        },
        yAxis: {
          axisLine: {
            show: false
          },
          axisTick: {
            show: false
          },
          axisLabel: {
            color: '#999'
          }
        },
        dataZoom: [
          {
            type: 'inside'
          }
        ],
        series: [
          {
            type: 'bar',
            barMaxWidth: '50',
            showBackground: true,
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: '#00d6d6' },
                { offset: 0.5, color: '#00d6d6' },
                { offset: 1, color: '#fff' }
              ])
            },
            // emphasis: {
            //   itemStyle: {
            //     color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            //       { offset: 0, color: '#2378f7' },
            //       { offset: 0.7, color: '#2378f7' },
            //       { offset: 1, color: '#83bff6' }
            //     ])
            //   }
            // },
            data: arrY,
            markLine: {
              data: [
                {
                  type: 'average',
                  name: average
                }
              ],
              symbol: ['none', 'none'], // 去掉标记的箭头
              label: {
                position: 'end', // 标签位置
                formatter: '{b}' // 标签格式
              }
            }
          }
        ]
      }
      myChart.setOption(option);
      myChart.on("click", function (params) {

        doc.setChart6(params.name)
        if (params.componentType === 'series') {
          var dataIndex = params.dataIndex;
          // 设置选中的柱子颜色
          myChart.setOption({
            series: [{
              type: 'bar',
              data: option.series[0].data.map(function (value, index) {
                return {
                  value: value.value,
                  itemStyle: {
                    color: index === dataIndex ? color2 : color1 // 点击的柱子颜色
                  }
                };
              })
            }]
          });
        }
      })
      window.addEventListener("resize", function () {
        myChart.resize();
      });

      if (result.length > 0) {
        this.setChart6(result[result.length - 1].Day)

      }
      // } else {
      //   let str = this.resMessage(res);
      //   this.$message.error(str);
      // }
      // })
      // .catch(e => {
      //   this.loading = false;
      // });

    },
    //24小时能耗趋势
    setChart6(Day) {
      this.currentDay = Day
      let url1 = "/api/EnergyReport/GetStorehouseAreaEnergyConsumptionByHour?dayDate=" + Day + "&WorkCenterId=" + this.searchData.WorkCenterId + "&EnergyId=" + this.searchData.EnergyId
      // this.$http.post(url1).then(res => {
      //   if (res.status == 200) {
      // let result = JSON.parse(res.data)
      let result = [{ "Day": "01", "Value": 402 }, { "Day": "02", "Value": 303 }, { "Day": "03", "Value": 372 }, { "Day": "04", "Value": 326 }, { "Day": "05", "Value": 461 }, { "Day": "06", "Value": 412 }, { "Day": "07", "Value": 463 }, { "Day": "08", "Value": 346 }, { "Day": "09", "Value": 331 }, { "Day": "10", "Value": 353 }, { "Day": "11", "Value": 331 }, { "Day": "12", "Value": 317 }, { "Day": "13", "Value": 308 }, { "Day": "14", "Value": 336 }, { "Day": "15", "Value": 437 }, { "Day": "16", "Value": 316 }, { "Day": "17", "Value": 452 }, { "Day": "18", "Value": 375 }, { "Day": "19", "Value": 320 }, { "Day": "20", "Value": 449 }, { "Day": "21", "Value": 317 }, { "Day": "22", "Value": 419 }, { "Day": "23", "Value": 439 }, { "Day": "00", "Value": 352 }]
      let arrX = []
      let arrY = []
      result.forEach(item => {
        arrX.push(item.Day)
        arrY.push(item.Value)
      })
      echarts.init(document.getElementById("echarts_lp3")).dispose();
      let myChart = echarts.init(document.getElementById('echarts_lp3'));
      let doc = this
      let option = {
        grid: {
          top: 20,
          left: 10,
          right: 10,
          bottom: 5,
          containLabel: true
        },

        legend: {},
        tooltip: {
          trigger: 'axis',
          confine: true,
          formatter: function (params) {
            // params 是一个数组，数组中包含每个系列的数据信息
            let result = `<div >${params[0].axisValue}</div>`;
            params.forEach(function (item) {
              result += item.marker +
                `<span style="color: #000;">${item.value}</span>` + `<span style="color: #000;"> ${doc.UnitCode}</span>` +
                `<span style="color: #000;">（标煤：` + doc.getValue1(item.value) + `<span style="color: #000;"> ${doc.UnitCode}</span>` + `；</span>` +
                `<span style="color: #000;">碳排放：` + doc.getValue2(item.value) + `<span style="color: #000;"> ${doc.UnitCode}</span>` + `）</span>`
            });
            return result;
          }
        },

        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: arrX,
          splitLine: {
            show: true, // 显示网格线
            lineStyle: {
              // 网格线的样式
              color: 'rgba(0,0,0,0.1)', // 颜色
              // type: 'dashed' // 线型
            }
          }
        },
        yAxis: {
          type: 'value',

          splitLine: {
            show: true, // 显示网格线
            lineStyle: {
              // 网格线的样式
              color: 'rgba(0,0,0,0.1)', // 颜色
              // type: 'dashed' // 线型
            }
          }
        },
        series: [
          {
            data: arrY,
            type: 'line',
            symbol: 'none',
            // smooth: true,
            lineStyle: {
              color: "rgba(218,71,103,1)"
            },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1,
                [
                  {
                    offset: 0,
                    color: 'rgba(218,71,103,1)', // 0% 处的颜色
                  },
                  {
                    offset: 1,
                    color: 'rgba(218,71,103,0.3)', // 100% 处的颜色
                  },
                ],
                false)
            }
          }
        ]
      }

      myChart.setOption(option);
      window.addEventListener("resize", function () {
        myChart.resize();
      });
      //   }
      // })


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
  width: calc(50% - 5px);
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
</style>
