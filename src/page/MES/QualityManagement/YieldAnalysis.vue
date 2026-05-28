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
      <div class="content" style="height:calc(100% - 38px)">
        <div class="content-row" style="height:calc(100%)">
          <div id="chart1" style="width:100%;height:100%"></div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
let echarts = require('echarts')
export default {
  name: "YieldAnalysis",
  data() {
    return {
      suffix: 'QCM.YieldAnalysis.',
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
      option1: {
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          },
        },
        grid: {
          left: 50,
          right: 50,
          top: 40,
          bottom: 30
        },
        xAxis: {
          type: 'category',
          data: []
        },
        yAxis: [{
          splitLine: { show: true },
          axisLine: {
            lineStyle: {
              color: "#333",
            },
          },
          axisLabel: {
            formatter: "{value} ",
          },
          splitNumber: 5
        }, {
          splitLine: { show: false },
          axisLine: {
            lineStyle: {
              color: "#333",
            },
          },
          axisLabel: {
            formatter: "{value} %",
          },
          splitNumber: 5
        }],
        series: [
          {
            name: this.$t('UI.合格数量'),
            type: 'bar',
            stack: 'total',
            itemStyle: {
              color: "rgba(27, 101, 185, 1)",
            },
            data: []
          },
          {
            name: this.$t('UI.不合格数量'),
            type: 'bar',
            stack: 'total',
            itemStyle: {
              color: "rgba(27, 101, 185, 0.3)",
            },
            data: []
          },

          {
            name: this.$t('UI.良率'),
            type: 'line',
            smooth: false,
            yAxisIndex: 1,
            tooltip: { valueFormatter: (value) => value + this.$t('UI.基') },
            itemStyle: {
              normal: {
                color: "rgba(74, 192, 109, 1)",
              },
            },
            data: []
          },
        ],
        dataZoom: {
          show: true,
          height: 10,
          realtime: true,
          startValue: 0,
          endValue: 30,
          xAxisIndex: [
            0,
            1
          ],
          textStyle: false
        }
      },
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
      this.getQcPassRateTrend()
    },
    getQcPassRateTrend() {
      this.$http
        .post('/api/QcMgmtStatistic/QcPassRateTrend?startDateTime=' + this.$moment(this.searchData.DataRangeList[0]).format("YYYY-MM-DD") + "&endDateTime=" + this.$moment(this.searchData.DataRangeList[1]).add(1, 'days').format("YYYY-MM-DD"))
        .then(res => {
          this.loading = false
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            if (result) {
              this.setEcharts1(result)
            } else {
              echarts.init(document.getElementById("chart1")).dispose();
            }
          } else {
            let str = this.resMessage(res)
            this.$message.error(str)
          }
        })
    },
    setEcharts1(result) {
      let doc = this
      let option = JSON.parse(JSON.stringify(this.option1))
      let date = []
      let qty = []
      let qty1 = []
      let rate = []
      result.forEach(item => {
        date.push(this.$moment(item.Day).format('MM-DD'))
        qty.push(item.PassQty)
        qty1.push(item.UnPassQty)
        rate.push(parseFloat((item.Rate * 100).toFixed(2)))
      })
      option.xAxis.data = date
      option.series[0].data = qty
      option.series[1].data = qty1
      option.series[2].data = rate
      option.series[2].tooltip.valueFormatter = (value) => value + '%'
      if (date.length > 30) {
        option.dataZoom.show = true
        option.grid.bottom = 90
      } else {
        option.dataZoom.show = false
        option.grid.bottom = 30
      }
      echarts.init(document.getElementById("chart1")).dispose();
      let myChart = echarts.init(document.getElementById("chart1"));
      myChart.setOption(option);
    },
    exportExcel() { }
  }
};
</script>
<style scoped>
</style>
