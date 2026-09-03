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
      <div class="content" style="height:calc(100% - 38px)">
        <div style="height:56%">
          <div id="chart1" style="width:100%;height:100%"></div>
        </div>
        <div class="table-main" :style="{height:'calc(44% - 10px)',marginTop:'10px'}">
          <el-table :data="subgroupList" border highlight-current-row header-cell-class-name="table-header" v-loading="loading" max-height="100%">
            <el-table-column type="index" :label="$t('UI.序号')" width="70" align="center"></el-table-column>
            <el-table-column prop="Seq" :label="$t('UI.子组')" align="center"></el-table-column>
            <el-table-column prop="Mean" :label="$t('UI.样本均值')" align="center">
              <template #default="{ row }">{{ formatNum(row.Mean) }}</template>
            </el-table-column>
            <el-table-column prop="Range" :label="$t('UI.样本极差')" align="center">
              <template #default="{ row }">{{ formatNum(row.Range) }}</template>
            </el-table-column>
            <el-table-column :label="$t('UI.状态')" align="center" width="120">
              <template #default="{ row }">
                <span :class="row.OOC ? 'tag-status-red' : 'tag-status-green'">{{ row.OOC ? $t('UI.失控') : $t('UI.受控') }}</span>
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
  name: "SpcControlChart",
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
      subgroupList: [],
      // 控制限结果，便于后续真实接口替换
      limit: { CL: 0, UCL: 0, LCL: 0, Rbar: 0, RUCL: 0 },
    };
  },
  mounted() {
    this.getData();
  },
  methods: {
    formatNum(v) {
      if (v === null || v === undefined || v === '') return ''
      return Number(v).toFixed(4)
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
      // TODO: 后端接口待接，当前使用模拟数据演示控制图。
      // 预期接口：POST /api/QcMgmtStatistic/GetSpcControlChart，返回 { subgroups, CL, UCL, LCL, Rbar, RUCL }
      const mock = this.buildMockData()
      this.subgroupList = mock.subgroups
      this.limit = mock.limit
      this.setEcharts(mock)
    },
    // 标准正态随机数（Box-Muller）
    randn(mean, std) {
      let u = 0, v = 0
      while (u === 0) u = Math.random()
      while (v === 0) v = Math.random()
      const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v)
      return mean + z * std
    },
    buildMockData() {
      const nSub = 25 // 子组数
      const n = 5 // 每组样本数
      const mean = 10.0
      const std = 0.05
      // d2/d4 (n=5)
      const d2 = 2.326
      const D4 = 2.114
      const subgroups = []
      let sumRange = 0
      for (let i = 0; i < nSub; i++) {
        // 人为制造两个超限子组
        let shift = 0
        if (i === 12) shift = 0.12
        if (i === 20) shift = -0.13
        const samples = []
        for (let j = 0; j < n; j++) {
          samples.push(this.randn(mean + shift, std))
        }
        const smean = samples.reduce((a, b) => a + b, 0) / n
        const srange = Math.max(...samples) - Math.min(...samples)
        sumRange += srange
        subgroups.push({ Seq: i + 1, Mean: smean, Range: srange, Samples: samples })
      }
      const Rbar = sumRange / nSub
      const sigma = Rbar / d2
      const CL = mean
      const UCL = CL + 3 * sigma / Math.sqrt(n)
      const LCL = CL - 3 * sigma / Math.sqrt(n)
      const RUCL = D4 * Rbar
      subgroups.forEach((g) => {
        g.OOC = g.Mean > UCL || g.Mean < LCL || g.Range > RUCL
      })
      return { subgroups, limit: { CL, UCL, LCL, Rbar, RUCL } }
    },
    setEcharts(mock) {
      const labels = mock.subgroups.map(g => g.Seq)
      const means = mock.subgroups.map(g => Number(g.Mean.toFixed(4)))
      const ranges = mock.subgroups.map(g => Number(g.Range.toFixed(4)))
      const lim = mock.limit
      const option = {
        tooltip: { trigger: 'axis' },
        legend: { data: [this.$t('UI.样本均值'), this.$t('UI.样本极差')], top: 0 },
        grid: [
          { left: 70, right: 40, top: 36, height: '38%' },
          { left: 70, right: 40, top: '60%', height: '24%' }
        ],
        xAxis: [
          { type: 'category', data: labels, gridIndex: 0, name: this.$t('UI.子组') },
          { type: 'category', data: labels, gridIndex: 1, name: this.$t('UI.子组') }
        ],
        yAxis: [
          { type: 'value', gridIndex: 0, scale: true, splitLine: { show: true }, splitNumber: 5 },
          { type: 'value', gridIndex: 1, scale: true, splitLine: { show: true }, splitNumber: 4 }
        ],
        series: [
          {
            name: this.$t('UI.样本均值'),
            type: 'line',
            xAxisIndex: 0,
            yAxisIndex: 0,
            symbolSize: 6,
            lineStyle: { color: '#1b65b9' },
            itemStyle: { color: '#1b65b9' },
            data: means.map((v, idx) => ({
              value: v,
              itemStyle: { color: mock.subgroups[idx].OOC ? '#f56c6c' : '#1b65b9' }
            })),
            markLine: {
              silent: true,
              symbol: 'none',
              label: { position: 'end' },
              data: [
                { name: 'UCL', yAxis: Number(lim.UCL.toFixed(4)), lineStyle: { color: '#e6a23c', type: 'dashed' } },
                { name: 'CL', yAxis: Number(lim.CL.toFixed(4)), lineStyle: { color: '#909399', type: 'solid' } },
                { name: 'LCL', yAxis: Number(lim.LCL.toFixed(4)), lineStyle: { color: '#e6a23c', type: 'dashed' } }
              ]
            }
          },
          {
            name: this.$t('UI.样本极差'),
            type: 'line',
            xAxisIndex: 1,
            yAxisIndex: 1,
            symbolSize: 6,
            lineStyle: { color: '#67c23a' },
            itemStyle: { color: '#67c23a' },
            data: ranges,
            markLine: {
              silent: true,
              symbol: 'none',
              label: { position: 'end' },
              data: [
                { name: 'UCL', yAxis: Number(lim.RUCL.toFixed(4)), lineStyle: { color: '#e6a23c', type: 'dashed' } },
                { name: 'CL', yAxis: Number(lim.Rbar.toFixed(4)), lineStyle: { color: '#909399', type: 'solid' } }
              ]
            }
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
.tag-status-green {
  color: #67c23a;
  background: #f0f9eb;
  padding: 2px 8px;
  border-radius: 4px;
}
.tag-status-red {
  color: #f56c6c;
  background: #fef0f0;
  padding: 2px 8px;
  border-radius: 4px;
}
</style>
