<template>
  <div v-dialogDrag>
    <div class="container chart-container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn">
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
            <div class="t-search-out1" style="width:160px">
              <el-select v-model="searchData.InventoryId" :placeholder="$t('UI.产品')" clearable filterable @change="refreshSearch">
                <el-option v-for="item in InventoryList" :key="item.InventoryId" :value="item.InventoryId" :label="item.InventoryName"></el-option>
              </el-select>
            </div>
            <div class="t-search-out1" style="width:160px">
              <el-select v-model="searchData.WorkCenterId" :placeholder="$t('UI.生产中心')" clearable filterable @change="refreshSearch">
                <el-option v-for="item in WorkCenterList" :key="item.WorkCenterId" :value="item.WorkCenterId" :label="item.WorkCenterName"></el-option>
              </el-select>
            </div>
            <div class="t-search-out1" style="width:140px">
              <el-select v-model="searchData.ControlPlanStage" :placeholder="$t('UI.阶段')" clearable @change="refreshSearch">
                <el-option v-for="item in StageList" :key="item.value" :value="item.value" :label="item.label"></el-option>
              </el-select>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </el-row>
        </div>
      </div>
      <div class="content" style="height:calc(100% - 38px);overflow:auto">
        <div class="capability-cards">
          <div class="cap-card" v-for="card in cards" :key="card.key">
            <div class="cap-card-label">{{ $t(card.labelKey) }}</div>
            <div class="cap-card-value" :style="{ color: card.color }">{{ card.value }}</div>
          </div>
        </div>
        <div style="height:48%">
          <div id="chart1" style="width:100%;height:100%"></div>
        </div>
        <div class="table-main" :style="{height:'calc(52% - 100px)',marginTop:'10px'}">
          <el-table :data="dataList" border highlight-current-row header-cell-class-name="table-header" v-loading="loading" max-height="100%">
            <el-table-column prop="Day" :label="$t('UI.日期')" align="center" width="140"></el-table-column>
            <el-table-column prop="Total" :label="$t('UI.总检样本数')" align="center"></el-table-column>
            <el-table-column prop="Pass" :label="$t('UI.一次合格数')" align="center"></el-table-column>
            <el-table-column prop="Fail" :label="$t('UI.一次不合格数')" align="center"></el-table-column>
            <el-table-column :label="$t('UI.一次合格率')" align="center" width="140">
              <template #default="{ row }">
                <span :class="row.Rate >= 98 ? 'tag-status-green' : 'tag-status-orange'">{{ row.Rate }}%</span>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
let echarts = require('echarts')
export default {
  name: "FirstPassYield",
  data() {
    return {
      loading: false,
      currentTab: "7d",
      searchData: {
        InventoryId: null,
        WorkCenterId: null,
        ControlPlanStage: null,
        DataRangeList: [this.$moment().add(-6, "days").format("YYYY-MM-DD"), this.$moment().format("YYYY-MM-DD")],
      },
      InventoryList: [
        { InventoryId: 1, InventoryName: '产品A' },
        { InventoryId: 2, InventoryName: '产品B' },
      ],
      WorkCenterList: [
        { WorkCenterId: 1, WorkCenterName: '装配线1' },
        { WorkCenterId: 2, WorkCenterName: '装配线2' },
        { WorkCenterId: 3, WorkCenterName: '测试线1' },
      ],
      StageList: [
        { value: 2000, label: this.$t('UI.过程检') },
        { value: 3000, label: this.$t('UI.最终检') },
      ],
      cards: [],
      dataList: [],
      option1: {
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
        },
        grid: { left: 50, right: 50, top: 40, bottom: 30 },
        xAxis: { type: 'category', data: [] },
        yAxis: [
          {
            splitLine: { show: true },
            axisLine: { lineStyle: { color: "#333" } },
            axisLabel: { formatter: "{value} " },
            splitNumber: 5
          },
          {
            splitLine: { show: false },
            axisLine: { lineStyle: { color: "#333" } },
            axisLabel: { formatter: "{value} %" },
            min: 0,
            max: 100,
            splitNumber: 5
          }
        ],
        series: [
          {
            name: this.$t('UI.一次合格数'),
            type: 'bar',
            stack: 'total',
            itemStyle: { color: "rgba(27, 101, 185, 1)" },
            data: []
          },
          {
            name: this.$t('UI.一次不合格数'),
            type: 'bar',
            stack: 'total',
            itemStyle: { color: "rgba(245, 108, 108, 0.8)" },
            data: []
          },
          {
            name: this.$t('UI.一次合格率'),
            type: 'line',
            smooth: false,
            yAxisIndex: 1,
            tooltip: { valueFormatter: (value) => value + '%' },
            itemStyle: { color: "rgba(74, 192, 109, 1)" },
            data: []
          },
        ],
        dataZoom: {
          show: true,
          height: 10,
          realtime: true,
          startValue: 0,
          endValue: 30,
          xAxisIndex: [0, 1]
        }
      },
    };
  },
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
    refreshSearch() {
      this.getData();
    },
    getData() {
      // TODO: 后端接口待接，当前使用模拟数据演示一次合格率。
      // 预期接口：POST /api/QcMgmtStatistic/GetFirstPassYield，返回 { summary, trend: [{Day, Total, Pass, Fail, Rate}] }
      const mock = this.buildMockData()
      this.dataList = mock.trend
      this.buildCards(mock)
      this.setEcharts(mock)
    },
    buildMockData() {
      const days = this.currentTab == '7d' ? 7 : this.currentTab == '30d' ? 30 : this.currentTab == 'tm' ? 30 : 365
      const trend = []
      const end = this.$moment(this.searchData.DataRangeList[1])
      for (let i = days - 1; i >= 0; i--) {
        const day = end.clone().subtract(i, 'days')
        const total = 80 + Math.floor(Math.random() * 70)
        const fail = 1 + Math.floor(Math.random() * 12)
        const pass = total - fail
        trend.push({
          Day: day.format('YYYY-MM-DD'),
          Total: total,
          Pass: pass,
          Fail: fail,
          Rate: Number((pass / total * 100).toFixed(2))
        })
      }
      const sumTotal = trend.reduce((a, b) => a + b.Total, 0)
      const sumPass = trend.reduce((a, b) => a + b.Pass, 0)
      const sumFail = trend.reduce((a, b) => a + b.Fail, 0)
      return {
        trend,
        summary: {
          Total: sumTotal,
          Pass: sumPass,
          Fail: sumFail,
          Rate: Number((sumPass / sumTotal * 100).toFixed(2))
        }
      }
    },
    buildCards(mock) {
      const s = mock.summary
      this.cards = [
        { key: 'Total', labelKey: 'UI.总检样本数', value: s.Total, color: '#409eff' },
        { key: 'Pass', labelKey: 'UI.一次合格数', value: s.Pass, color: '#67c23a' },
        { key: 'Fail', labelKey: 'UI.一次不合格数', value: s.Fail, color: '#f56c6c' },
        { key: 'Rate', labelKey: 'UI.一次合格率', value: s.Rate + '%', color: s.Rate >= 98 ? '#67c23a' : '#e6a23c' },
      ]
    },
    setEcharts(mock) {
      let option = JSON.parse(JSON.stringify(this.option1))
      let date = []
      let pass = []
      let fail = []
      let rate = []
      mock.trend.forEach(item => {
        date.push(this.$moment(item.Day).format('MM-DD'))
        pass.push(item.Pass)
        fail.push(item.Fail)
        rate.push(item.Rate)
      })
      option.xAxis.data = date
      option.series[0].data = pass
      option.series[1].data = fail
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
      window.addEventListener('resize', () => myChart.resize())
    },
    exportExcel() { }
  }
};
</script>
<style scoped>
.capability-cards {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 10px;
}
.cap-card {
  flex: 0 0 calc(25% - 8px);
  min-width: 160px;
  background: #fff;
  border: 1px solid #e5e8ed;
  border-radius: 6px;
  padding: 12px 16px;
  text-align: center;
  box-sizing: border-box;
}
.cap-card-label {
  font-size: 12px;
  color: #909399;
  margin-bottom: 6px;
}
.cap-card-value {
  font-size: 22px;
  font-weight: 600;
}
.tag-status-green {
  color: #67c23a;
  background: #f0f9eb;
  padding: 2px 8px;
  border-radius: 4px;
}
.tag-status-orange {
  color: #e6a23c;
  background: #fdf6ec;
  padding: 2px 8px;
  border-radius: 4px;
}
</style>
