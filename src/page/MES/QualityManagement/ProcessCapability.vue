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
              <el-select v-model="searchData.SipInspItemId" :placeholder="$t('UI.检测项')" clearable filterable @change="refreshSearch">
                <el-option v-for="item in SpcItemList" :key="item.SipInspItemId" :value="item.SipInspItemId" :label="item.InspItemName"></el-option>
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
        <div style="height:calc(100% - 90px)">
          <div id="chart1" style="width:100%;height:100%"></div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
let echarts = require('echarts')
export default {
  name: "ProcessCapability",
  data() {
    return {
      loading: false,
      currentTab: "30d",
      searchData: {
        InventoryId: null,
        SipInspItemId: null,
        ControlPlanStage: null,
        DataRangeList: [this.$moment().add(-29, "days").format("YYYY-MM-DD"), this.$moment().format("YYYY-MM-DD")],
      },
      InventoryList: [
        { InventoryId: 1, InventoryName: '产品A' },
        { InventoryId: 2, InventoryName: '产品B' },
      ],
      SpcItemList: [
        { SipInspItemId: 101, InspItemName: '内径' },
        { SipInspItemId: 102, InspItemName: '外径' },
        { SipInspItemId: 103, InspItemName: '长度' },
      ],
      StageList: [
        { value: 2000, label: this.$t('UI.过程检') },
        { value: 3000, label: this.$t('UI.最终检') },
      ],
      cards: [],
      result: null,
    };
  },
  mounted() {
    this.getData();
  },
  methods: {
    formatNum(v, digits = 4) {
      if (v === null || v === undefined || v === '') return ''
      return Number(v).toFixed(digits)
    },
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
      // TODO: 后端接口待接，当前使用模拟数据演示能力指数。
      // 预期接口：POST /api/QcMgmtStatistic/GetProcessCapability，返回 { Ca, Cp, Cpk, Pp, Ppk, Sigma, Mean, USL, LSL, Samples, Histogram }
      const mock = this.buildMockData()
      this.result = mock
      this.buildCards(mock)
      this.setEcharts(mock)
    },
    randn(mean, std) {
      let u = 0, v = 0
      while (u === 0) u = Math.random()
      while (v === 0) v = Math.random()
      const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v)
      return mean + z * std
    },
    buildMockData() {
      const n = 100
      const mean = 10.02
      const std = 0.05
      const USL = 10.2
      const LSL = 9.8
      const Target = 10.0
      const samples = []
      for (let i = 0; i < n; i++) samples.push(this.randn(mean, std))

      const Xbar = samples.reduce((a, b) => a + b, 0) / n
      const variance = samples.reduce((a, b) => a + (b - Xbar) * (b - Xbar), 0) / (n - 1)
      const sigmaOverall = Math.sqrt(variance)

      // 子组内变异：按 n=5 分组，用 Rbar/d2 估计短期 σ_within
      const subN = 5
      const d2 = 2.326
      let sumRange = 0
      let cnt = 0
      for (let i = 0; i < n; i += subN) {
        const group = samples.slice(i, i + subN)
        if (group.length < 2) continue
        sumRange += Math.max(...group) - Math.min(...group)
        cnt++
      }
      const sigmaWithin = (sumRange / cnt) / d2

      const M = (USL + LSL) / 2
      const T = USL - LSL
      const Ca = (Xbar - M) / (T / 2)
      const Cp = T / (6 * sigmaWithin)
      const Cpk = Math.min(USL - Xbar, Xbar - LSL) / (3 * sigmaWithin)
      const Pp = T / (6 * sigmaOverall)
      const Ppk = Math.min(USL - Xbar, Xbar - LSL) / (3 * sigmaOverall)

      // 直方图分箱
      const binCount = 20
      const binWidth = (USL - LSL) / binCount * 1.4 // 略超规格范围以包含两侧样本
      const low = LSL - (binWidth * binCount - (USL - LSL)) / 2
      const bins = []
      for (let i = 0; i < binCount; i++) {
        const center = low + binWidth * (i + 0.5)
        bins.push({ x: Number(center.toFixed(4)), count: 0 })
      }
      samples.forEach(s => {
        const idx = Math.floor((s - low) / binWidth)
        if (idx >= 0 && idx < binCount) bins[idx].count++
      })

      return { Ca, Cp, Cpk, Pp, Ppk, Sigma: sigmaOverall, Mean: Xbar, USL, LSL, Target, Samples: n, bins, binWidth }
    },
    levelColor(cpk) {
      if (cpk >= 1.33) return '#67c23a'
      if (cpk >= 1.0) return '#e6a23c'
      return '#f56c6c'
    },
    buildCards(mock) {
      this.cards = [
        { key: 'Ca', labelKey: 'UI.Ca(准确度)', value: this.formatNum(mock.Ca, 4), color: this.levelColor(Math.abs(mock.Ca) <= 0.125 ? 1.33 : Math.abs(mock.Ca) <= 0.25 ? 1.0 : 0) },
        { key: 'Cp', labelKey: 'UI.Cp(潜在能力)', value: this.formatNum(mock.Cp, 4), color: this.levelColor(mock.Cp) },
        { key: 'Cpk', labelKey: 'UI.Cpk(实际能力)', value: this.formatNum(mock.Cpk, 4), color: this.levelColor(mock.Cpk) },
        { key: 'Pp', labelKey: 'UI.Pp', value: this.formatNum(mock.Pp, 4), color: this.levelColor(mock.Pp) },
        { key: 'Ppk', labelKey: 'UI.Ppk', value: this.formatNum(mock.Ppk, 4), color: this.levelColor(mock.Ppk) },
        { key: 'Sigma', labelKey: 'UI.标准差', value: this.formatNum(mock.Sigma, 5), color: '#409eff' },
        { key: 'Mean', labelKey: 'UI.平均值', value: this.formatNum(mock.Mean, 4), color: '#409eff' },
        { key: 'USL', labelKey: 'UI.规格上限', value: this.formatNum(mock.USL, 4), color: '#909399' },
        { key: 'LSL', labelKey: 'UI.规格下限', value: this.formatNum(mock.LSL, 4), color: '#909399' },
        { key: 'N', labelKey: 'UI.样本数', value: mock.Samples, color: '#909399' },
      ]
    },
    setEcharts(mock) {
      const barData = mock.bins.map(b => [b.x, b.count])
      // 正态拟合曲线
      const sigma = mock.Sigma
      const mean = mock.Mean
      const scale = mock.bins.length * mock.binWidth
      const curve = []
      mock.bins.forEach(b => {
        const x = b.x
        const density = (1 / (sigma * Math.sqrt(2 * Math.PI))) * Math.exp(-Math.pow(x - mean, 2) / (2 * sigma * sigma))
        curve.push([x, Number((density * scale).toFixed(4))])
      })
      const option = {
        tooltip: { trigger: 'axis' },
        legend: { data: [this.$t('UI.频数'), this.$t('UI.正态分布')], top: 0 },
        grid: { left: 60, right: 30, top: 40, bottom: 40 },
        xAxis: { type: 'value', name: this.$t('UI.测量值'), scale: true, min: mock.LSL - 0.1, max: mock.USL + 0.1 },
        yAxis: { type: 'value', name: this.$t('UI.频数'), splitLine: { show: true } },
        series: [
          {
            name: this.$t('UI.频数'),
            type: 'bar',
            barWidth: mock.binWidth * 0.9,
            itemStyle: { color: 'rgba(27, 101, 185, 0.7)' },
            data: barData,
            markLine: {
              silent: true,
              symbol: 'none',
              lineStyle: { color: '#f56c6c', type: 'dashed' },
              label: { formatter: '{b}' },
              data: [
                { name: 'LSL', xAxis: mock.LSL },
                { name: 'USL', xAxis: mock.USL }
              ]
            }
          },
          {
            name: this.$t('UI.正态分布'),
            type: 'line',
            smooth: true,
            showSymbol: false,
            lineStyle: { color: '#67c23a', width: 2 },
            itemStyle: { color: '#67c23a' },
            data: curve
          }
        ]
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
  flex: 0 0 calc(10% - 9px);
  min-width: 110px;
  background: #fff;
  border: 1px solid #e5e8ed;
  border-radius: 6px;
  padding: 10px 12px;
  text-align: center;
  box-sizing: border-box;
}
.cap-card-label {
  font-size: 12px;
  color: #909399;
  margin-bottom: 6px;
  white-space: nowrap;
}
.cap-card-value {
  font-size: 18px;
  font-weight: 600;
}
</style>
