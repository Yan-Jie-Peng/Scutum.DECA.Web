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
        <div v-for="section in sections" :key="section.key" class="section-card" :class="'tone-' + section.key">
          <div class="section-head">
            <span class="section-title">{{ section.label }}</span>
            <span class="section-head-line"></span>
          </div>
          <div class="section-charts">
            <div class="chart-panel">
              <div class="chart-vlabel">{{ section.rateLabel }}</div>
              <div :id="'yield-rate-' + section.key" class="chart-box"></div>
            </div>
            <div class="chart-divider"></div>
            <div class="chart-panel">
              <div class="chart-vlabel">{{ section.defectLabel }}</div>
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

/** 合格率标准线（%） */
const RATE_STANDARD = 95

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
        {
          key: 'first',
          label: this.$t('UI.首件检'),
          rateLabel: this.$t('UI.首件检验良率统计'),
          defectLabel: this.$t('UI.首件异常汇总'),
        },
        {
          key: 'patrol',
          label: this.$t('UI.巡检'),
          rateLabel: this.$t('UI.巡检良率统计'),
          defectLabel: this.$t('UI.巡检异常汇总'),
        },
        {
          key: 'fqc',
          label: this.$t('UI.FQC'),
          rateLabel: this.$t('UI.FQC检验良率统计'),
          defectLabel: this.$t('UI.FQC异常汇总'),
        },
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
        tooltip: {
          trigger: 'axis',
          valueFormatter: (v) => v + '%',
        },
        legend: {
          show: true,
          right: 8,
          top: 0,
          itemWidth: 16,
          itemHeight: 8,
          textStyle: { color: '#606266', fontSize: 11 },
          data: [this.$t('UI.合格率'), this.$t('UI.标准线')],
        },
        grid: { left: 42, right: 16, top: 36, bottom: 28 },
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
            name: this.$t('UI.合格率'),
            type: 'line',
            smooth: true,
            symbol: 'circle',
            symbolSize: 8,
            data: values,
            label: {
              show: true,
              position: 'inside',
              distance: 0,
              color: '#fff',
              fontSize: 11,
              fontWeight: 600,
              backgroundColor: '#f5a623',
              borderRadius: 8,
              padding: [2, 5],
            },
            lineStyle: { color: '#f5a623', width: 2 },
            itemStyle: { color: '#f5a623', borderColor: '#fff', borderWidth: 1 },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(245, 166, 35, 0.4)' },
                { offset: 1, color: 'rgba(245, 166, 35, 0.04)' },
              ]),
            },
            markLine: {
              symbol: 'none',
              silent: true,
              label: {
                show: true,
                position: 'insideEndTop',
                formatter: `${this.$t('UI.标准线')} ${RATE_STANDARD}%`,
                color: '#f56c6c',
                fontSize: 11,
              },
              lineStyle: {
                type: 'dashed',
                color: '#f56c6c',
                width: 1.5,
              },
              data: [{ yAxis: RATE_STANDARD, name: this.$t('UI.标准线') }],
            },
          },
          {
            // 仅用于图例展示标准线
            name: this.$t('UI.标准线'),
            type: 'line',
            data: [],
            lineStyle: { type: 'dashed', color: '#f56c6c', width: 1.5 },
            itemStyle: { color: '#f56c6c' },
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
</script>

<style scoped>
.product-yield-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: linear-gradient(180deg, #f5f7fb 0%, #eef2f8 100%);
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
  gap: 14px;
}
.section-card {
  position: relative;
  border-radius: 10px;
  padding: 12px 14px 10px;
  background: #fff;
  flex: 1;
  min-height: 220px;
  display: flex;
  flex-direction: column;
  border: 1px solid rgba(47, 95, 158, 0.12);
  box-shadow:
    0 1px 2px rgba(31, 45, 61, 0.04),
    0 8px 20px rgba(47, 95, 158, 0.06);
  overflow: hidden;
}
.section-card::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  background: linear-gradient(180deg, #4c8dff 0%, #7eb6ff 100%);
}
.section-card.tone-first::before {
  background: linear-gradient(180deg, #f5a623 0%, #f7c56a 100%);
}
.section-card.tone-patrol::before {
  background: linear-gradient(180deg, #3b82f6 0%, #93c5fd 100%);
}
.section-card.tone-fqc::before {
  background: linear-gradient(180deg, #10b981 0%, #6ee7b7 100%);
}
.section-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 6px 6px;
}
.section-title {
  font-size: 15px;
  font-weight: 700;
  color: #1f2d3d;
  white-space: nowrap;
}
.section-head-line {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, rgba(47, 95, 158, 0.25), rgba(47, 95, 158, 0));
}
.section-charts {
  flex: 1;
  min-height: 180px;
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
  transform: rotate(180deg);
  font-size: 12px;
  color: #4b5563;
  letter-spacing: 3px;
  padding: 4px 2px;
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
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
  min-height: 170px;
}
</style>
