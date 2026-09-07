<template>
  <div v-dialogDrag>
    <div class="container chart-container product-yield-page">
      <SearchToolbar
        :title="$t('UI.产品良率分析')"
        :showQuick="false"
        :showQuery="false"
        @refresh="refreshSearch"
      >
        <template #actions>
          <el-date-picker
            style="width: 280px"
            v-model="searchData.DataRangeList"
            type="daterange"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            :range-separator="$t('UI.至')"
            :start-placeholder="$t('UI.开始日期')"
            :end-placeholder="$t('UI.结束日期')"
            :clearable="false"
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
          <el-button class="search-toolbar-query-btn" type="primary" plain @click="refreshSearch">
            {{ $t('UI.查询') }}
          </el-button>
        </template>
      </SearchToolbar>

      <div v-loading="loading" class="sections">
        <div v-if="loadError" class="state-panel">
          <el-empty :description="loadError">
            <el-button type="primary" @click="refreshSearch">{{ $t('UI.查询') }}</el-button>
          </el-empty>
        </div>
        <div v-else-if="!loading && isEmpty" class="state-panel">
          <el-empty :description="$t('UI.暂无数据')" />
        </div>
        <template v-else>
          <div v-for="section in sections" :key="section.key" class="section-card">
            <div class="section-head">
              <span class="section-title">{{ section.label }}</span>
            </div>
            <div class="section-charts">
              <div class="chart-panel">
                <div class="chart-vlabel">{{ rateLabel }}</div>
                <div :id="'yield-rate-' + section.key" class="chart-box"></div>
              </div>
              <div class="chart-divider"></div>
              <div class="chart-panel">
                <div class="chart-vlabel">{{ defectLabel }}</div>
                <div class="chart-unit">{{ $t('UI.单位') }} ({{ $t('UI.件') }})</div>
                <div :id="'defect-qty-' + section.key" class="chart-box"></div>
              </div>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script>
let echarts = require('echarts')

/** 合格率标准线（%） */
const RATE_STANDARD = 95
/** 左图点数超过此值时，标签隔点显示，避免重叠 */
const RATE_LABEL_DENSE = 14

export default {
  name: 'YieldAnalysis',
  data() {
    return {
      loading: false,
      loadError: '',
      chartData: null,
      searchData: {
        DataRangeList: [
          this.$moment().add(-5, 'days').format('YYYY-MM-DD'),
          this.$moment().format('YYYY-MM-DD'),
        ],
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
    rateLabel() {
      return this.$t('UI.合格率趋势分析')
    },
    defectLabel() {
      return this.$t('UI.不良产品数统计')
    },
    sections() {
      return [
        { key: 'first', label: this.$t('UI.首件检') },
        { key: 'patrol', label: this.$t('UI.巡检') },
        { key: 'fqc', label: this.$t('UI.FQC') },
      ]
    },
    isEmpty() {
      if (!this.chartData) return true
      return this.sections.every((sec) => {
        const row = this.chartData[sec.key]
        return !row || !row.dates || row.dates.length === 0
      })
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
    this.disposeCharts()
  },
  methods: {
    disposeCharts() {
      Object.keys(this.chartMap).forEach((k) => {
        if (this.chartMap[k]) this.chartMap[k].dispose()
      })
      this.chartMap = {}
    },
    refreshSearch() {
      this.getData()
    },
    async getData() {
      // TODO: 后端接口待接，当前使用模拟数据；结构已按 loading / 空数据 / 报错 统一。
      this.loading = true
      this.loadError = ''
      try {
        const mock = await this.fetchYieldData()
        this.chartData = mock
        await this.$nextTick()
        if (this.isEmpty) {
          this.disposeCharts()
          return
        }
        this.sections.forEach((sec) => {
          const row = mock[sec.key] || { dates: [], rates: [], months: [], defects: [] }
          this.renderRateChart('yield-rate-' + sec.key, row.dates, row.rates)
          this.renderDefectChart('defect-qty-' + sec.key, row.months, row.defects)
        })
        this.$nextTick(() => {
          Object.keys(this.chartMap).forEach((k) => {
            if (this.chartMap[k]) this.chartMap[k].resize()
          })
        })
      } catch (e) {
        this.chartData = null
        this.disposeCharts()
        this.loadError = (e && e.message) || this.$t('UI.加载失败')
      } finally {
        this.loading = false
      }
    },
    /** 预留真实接口：替换此方法即可 */
    fetchYieldData() {
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(this.buildMockData())
        }, 200)
      })
    },
    buildMockData() {
      const range = this.searchData.DataRangeList || []
      const start = this.$moment(range[0])
      const end = this.$moment(range[1])
      if (!range[0] || !range[1] || !start.isValid() || !end.isValid()) {
        return { first: emptyRow(), patrol: emptyRow(), fqc: emptyRow() }
      }
      const days = Math.max(1, end.diff(start, 'days') + 1)
      const dayCount = Math.min(days, 60)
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
    /** 点数多时隔点显示标签，避免重叠 */
    buildRateLabelOption(count) {
      const dense = count > RATE_LABEL_DENSE
      const step = dense ? Math.ceil(count / RATE_LABEL_DENSE) : 1
      return {
        show: true,
        position: 'top',
        distance: 6,
        align: 'center',
        color: '#e6a23c',
        fontSize: dense ? 10 : 11,
        fontWeight: 600,
        formatter: (params) => {
          if (step <= 1) return params.value
          const i = params.dataIndex
          if (i === 0 || i === count - 1 || i % step === 0) return params.value
          return ''
        },
      }
    },
    renderRateChart(domId, categories, values) {
      const chart = this.ensureChart(domId)
      if (!chart) return
      const count = (categories && categories.length) || 0
      if (!count) {
        chart.clear()
        chart.setOption({
          title: {
            text: this.$t('UI.暂无数据'),
            left: 'center',
            top: 'middle',
            textStyle: { color: '#909399', fontSize: 13, fontWeight: 'normal' },
          },
        })
        return
      }
      chart.setOption({
        legend: { show: false },
        tooltip: {
          trigger: 'axis',
          valueFormatter: (v) => v + '%',
        },
        grid: { left: 40, right: 20, top: 28, bottom: 28 },
        xAxis: {
          type: 'category',
          boundaryGap: true,
          data: categories,
          axisLine: { show: true, lineStyle: { color: '#c0c4cc' } },
          axisTick: { alignWithLabel: true },
          axisLabel: {
            color: '#606266',
            hideOverlap: true,
            interval: count > RATE_LABEL_DENSE ? 'auto' : 0,
          },
        },
        yAxis: {
          type: 'value',
          min: 0,
          max: 100,
          splitNumber: 5,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: '#606266', formatter: '{value}' },
          splitLine: { lineStyle: { color: '#ebeef5' } },
        },
        series: [
          {
            name: this.$t('UI.合格率'),
            type: 'line',
            smooth: true,
            symbol: 'circle',
            symbolSize: count > RATE_LABEL_DENSE ? 6 : 8,
            data: values,
            label: this.buildRateLabelOption(count),
            lineStyle: { color: '#f5a623', width: 2 },
            itemStyle: { color: '#f5a623', borderColor: '#fff', borderWidth: 1 },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(245, 166, 35, 0.35)' },
                { offset: 1, color: 'rgba(245, 166, 35, 0.02)' },
              ]),
            },
            markLine: {
              symbol: 'none',
              silent: true,
              label: {
                show: true,
                position: 'insideEndTop',
                formatter: `${RATE_STANDARD}%`,
                color: '#f56c6c',
                fontSize: 11,
              },
              lineStyle: {
                type: 'dashed',
                color: '#f56c6c',
                width: 1.5,
              },
              data: [{ yAxis: RATE_STANDARD }],
            },
          },
        ],
      })
    },
    renderDefectChart(domId, categories, values) {
      const chart = this.ensureChart(domId)
      if (!chart) return
      if (!categories || !categories.length) {
        chart.clear()
        chart.setOption({
          title: {
            text: this.$t('UI.暂无数据'),
            left: 'center',
            top: 'middle',
            textStyle: { color: '#909399', fontSize: 13, fontWeight: 'normal' },
          },
        })
        return
      }
      chart.setOption({
        legend: { show: false },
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
            lineStyle: { color: '#3cb371', width: 2 },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(60, 179, 113, 0.38)' },
                { offset: 1, color: 'rgba(60, 179, 113, 0.04)' },
              ]),
            },
          },
        ],
      })
    },
  },
}

function emptyRow() {
  return { dates: [], rates: [], months: [], defects: [] }
}
</script>

<style scoped>
.product-yield-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #fff;
  box-sizing: border-box;
}
.product-yield-page :deep(.search-toolbar-actions) {
  gap: 8px;
  margin-left: 0;
}
.product-yield-page :deep(.search-toolbar-actions .el-button),
.product-yield-page :deep(.search-toolbar-actions .search-toolbar-query-btn) {
  margin-left: 0 !important;
}
.sections {
  flex: 1;
  min-height: 0;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: 8px;
}
.state-panel {
  flex: 1;
  min-height: 240px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.section-card {
  position: relative;
  border-radius: 10px;
  padding: 12px 14px 10px;
  background: #fff;
  flex: 0 0 auto;
  height: 260px;
  display: flex;
  flex-direction: column;
  border: 1px solid rgba(47, 95, 158, 0.12);
  box-shadow:
    0 1px 2px rgba(31, 45, 61, 0.04),
    0 8px 20px rgba(47, 95, 158, 0.06);
  overflow: hidden;
  box-sizing: border-box;
}
.section-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 6px 0;
  flex: 0 0 auto;
}
.section-title {
  font-size: 15px;
  font-weight: 700;
  color: #1f2d3d;
  white-space: nowrap;
}
.section-charts {
  flex: 1;
  min-height: 0;
  display: flex;
  gap: 4px;
}
.chart-panel {
  flex: 1;
  min-width: 0;
  display: flex;
  position: relative;
  background: linear-gradient(180deg, #fafbfd 0%, #ffffff 48%);
  border: 1px solid #edf1f7;
  border-radius: 8px;
  padding: 4px 6px 2px 2px;
}
.chart-divider {
  width: 1px;
  margin: 8px 4px;
  background: repeating-linear-gradient(
    180deg,
    #d7dee8 0,
    #d7dee8 4px,
    transparent 4px,
    transparent 8px
  );
  flex: 0 0 auto;
}
.chart-vlabel {
  writing-mode: vertical-rl;
  text-orientation: upright;
  transform: none;
  font-size: 12px;
  color: #4b5563;
  letter-spacing: 4px;
  padding: 0 4px;
  flex: 0 0 auto;
  align-self: center;
  font-weight: 600;
  line-height: 1.35;
  white-space: nowrap;
}
.chart-unit {
  position: absolute;
  left: 30px;
  top: 6px;
  font-size: 11px;
  color: #909399;
  z-index: 1;
}
.chart-box {
  flex: 1;
  min-width: 0;
  height: 100%;
}
</style>
