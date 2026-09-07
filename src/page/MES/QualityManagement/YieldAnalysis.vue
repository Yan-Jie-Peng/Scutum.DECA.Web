<template>
  <div v-dialogDrag>
    <div class="container chart-container product-yield-page">
      <div class="page-toolbar">
        <div class="page-title">{{ $t('UI.产品良率分析') }}</div>
        <div class="page-filters">
          <el-date-picker
            v-model="searchData.StartDate"
            type="date"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            :placeholder="$t('UI.开始日期')"
            :clearable="false"
            style="width: 150px"
          />
          <el-date-picker
            v-model="searchData.EndDate"
            type="date"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            :placeholder="$t('UI.结束日期')"
            :clearable="false"
            style="width: 150px"
          />
          <el-select
            v-model="searchData.WorkCenterId"
            :placeholder="$t('UI.车间')"
            clearable
            filterable
            style="width: 160px"
          >
            <el-option
              v-for="item in WorkCenterList"
              :key="item.WorkCenterId"
              :value="item.WorkCenterId"
              :label="item.WorkCenterName"
            />
          </el-select>
          <el-button type="primary" @click="refreshSearch">{{ $t('UI.查询') }}</el-button>
        </div>
      </div>

      <div v-loading="loading" class="sections">
        <div v-for="section in sections" :key="section.key" class="section-card">
          <div class="section-title">{{ section.label }}</div>
          <div class="section-charts">
            <div class="chart-panel">
              <div class="chart-vlabel">{{ $t('UI.合格率趋势分析') }}</div>
              <div :id="'yield-rate-' + section.key" class="chart-box"></div>
            </div>
            <div class="chart-panel">
              <div class="chart-vlabel">{{ $t('UI.不良产品数统计') }}</div>
              <div class="chart-unit">{{ $t('UI.单位') }} ({{ $t('UI.件') }})</div>
              <div :id="'defect-qty-' + section.key" class="chart-box"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
let echarts = require('echarts')

export default {
  name: 'YieldAnalysis',
  data() {
    return {
      loading: false,
      searchData: {
        StartDate: this.$moment().add(-5, 'days').format('YYYY-MM-DD'),
        EndDate: this.$moment().format('YYYY-MM-DD'),
        WorkCenterId: null,
      },
      WorkCenterList: [
        { WorkCenterId: 1, WorkCenterName: '装配车间' },
        { WorkCenterId: 2, WorkCenterName: '测试车间' },
        { WorkCenterId: 3, WorkCenterName: '包装车间' },
      ],
      chartMap: {},
      _onResize: null,
    }
  },
  computed: {
    sections() {
      return [
        { key: 'first', label: this.$t('UI.首件检') },
        { key: 'patrol', label: this.$t('UI.巡检') },
        { key: 'fqc', label: this.$t('UI.FQC') },
      ]
    },
  },
  mounted() {
    this.getData()
    this._onResize = () => {
      Object.keys(this.chartMap).forEach((k) => {
        const c = this.chartMap[k]
        if (c) c.resize()
      })
    }
    window.addEventListener('resize', this._onResize)
  },
  beforeUnmount() {
    window.removeEventListener('resize', this._onResize)
    Object.keys(this.chartMap).forEach((k) => {
      if (this.chartMap[k]) this.chartMap[k].dispose()
    })
    this.chartMap = {}
  },
  methods: {
    refreshSearch() {
      this.getData()
    },
    getData() {
      // TODO: 后端接口待接，当前使用模拟数据。
      this.loading = true
      const mock = this.buildMockData()
      this.$nextTick(() => {
        this.sections.forEach((sec) => {
          const row = mock[sec.key]
          this.renderRateChart('yield-rate-' + sec.key, row.dates, row.rates)
          this.renderDefectChart('defect-qty-' + sec.key, row.months, row.defects)
        })
        this.loading = false
      })
    },
    buildMockData() {
      const start = this.$moment(this.searchData.StartDate)
      const end = this.$moment(this.searchData.EndDate)
      const days = Math.max(1, end.diff(start, 'days') + 1)
      const dayCount = Math.min(days, 14)
      const seed = (this.searchData.WorkCenterId || 0) + dayCount

      const buildSection = (offset) => {
        const dates = []
        const rates = []
        const months = []
        const defects = []
        for (let i = 0; i < dayCount; i++) {
          const d = start.clone().add(i, 'days')
          dates.push(d.format('M/D'))
          const base = 40 + offset * 8 + i * 6 + ((seed + offset) % 7)
          rates.push(Math.min(99, Math.round(base + Math.sin(i + offset) * 4)))
        }
        for (let i = 0; i < 8; i++) {
          months.push(start.clone().subtract(7 - i, 'months').format('YYYY-M'))
          defects.push(Math.round(80 + Math.cos(i + offset) * 40 + ((seed + i) % 30) + offset * 10))
        }
        return { dates, rates, months, defects }
      }

      return {
        first: buildSection(0),
        patrol: buildSection(1),
        fqc: buildSection(2),
      }
    },
    ensureChart(domId) {
      const el = document.getElementById(domId)
      if (!el) return null
      if (this.chartMap[domId]) {
        this.chartMap[domId].dispose()
      }
      const chart = echarts.init(el)
      this.chartMap[domId] = chart
      return chart
    },
    renderRateChart(domId, categories, values) {
      const chart = this.ensureChart(domId)
      if (!chart) return
      chart.setOption({
        tooltip: { trigger: 'axis' },
        grid: { left: 42, right: 16, top: 28, bottom: 28 },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: categories,
          axisLine: { lineStyle: { color: '#c0c4cc' } },
          axisLabel: { color: '#606266' },
        },
        yAxis: {
          type: 'value',
          min: 0,
          max: 100,
          splitNumber: 4,
          axisLabel: { color: '#606266', formatter: '{value}' },
          splitLine: { lineStyle: { color: '#ebeef5' } },
        },
        series: [
          {
            type: 'line',
            smooth: true,
            symbol: 'circle',
            symbolSize: 7,
            data: values,
            label: {
              show: true,
              position: 'top',
              color: '#e6a23c',
              fontSize: 11,
            },
            lineStyle: { color: '#f5a623', width: 2 },
            itemStyle: { color: '#f5a623' },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(245, 166, 35, 0.45)' },
                { offset: 1, color: 'rgba(245, 166, 35, 0.05)' },
              ]),
            },
          },
        ],
      })
    },
    renderDefectChart(domId, categories, values) {
      const chart = this.ensureChart(domId)
      if (!chart) return
      chart.setOption({
        tooltip: { trigger: 'axis' },
        grid: { left: 42, right: 16, top: 36, bottom: 28 },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: categories,
          axisLine: { lineStyle: { color: '#c0c4cc' } },
          axisLabel: { color: '#606266', fontSize: 10 },
        },
        yAxis: {
          type: 'value',
          min: 0,
          splitNumber: 5,
          axisLabel: { color: '#606266' },
          splitLine: { lineStyle: { color: '#ebeef5' } },
        },
        series: [
          {
            type: 'line',
            smooth: true,
            symbol: 'none',
            data: values,
            lineStyle: { color: '#67c23a', width: 2 },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(103, 194, 58, 0.4)' },
                { offset: 1, color: 'rgba(103, 194, 58, 0.05)' },
              ]),
            },
          },
        ],
      })
    },
  },
}
</script>

<style scoped>
.product-yield-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #fff;
  padding: 12px 16px;
  box-sizing: border-box;
}
.page-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}
.page-title {
  font-size: 20px;
  font-weight: 700;
  color: #1f2d3d;
}
.page-filters {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.sections {
  flex: 1;
  min-height: 0;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.section-card {
  border: 1px solid #8eb8e8;
  border-radius: 2px;
  padding: 8px 10px 6px;
  background: #fff;
  flex: 1;
  min-height: 220px;
  display: flex;
  flex-direction: column;
}
.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 4px;
}
.section-charts {
  flex: 1;
  min-height: 180px;
  display: flex;
  gap: 8px;
}
.chart-panel {
  flex: 1;
  min-width: 0;
  display: flex;
  position: relative;
}
.chart-vlabel {
  writing-mode: vertical-rl;
  transform: rotate(180deg);
  font-size: 12px;
  color: #606266;
  letter-spacing: 2px;
  padding: 0 2px;
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
}
.chart-unit {
  position: absolute;
  left: 28px;
  top: 2px;
  font-size: 11px;
  color: #909399;
  z-index: 1;
}
.chart-box {
  flex: 1;
  min-width: 0;
  height: 100%;
  min-height: 170px;
}
</style>
