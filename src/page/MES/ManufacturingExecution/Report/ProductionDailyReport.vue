<template>
  <div class="container daily-report">
    <div class="t-search-box">
      <div class="t-search-input-box t-search-input-box-2-btn search-header">
        <div class="panel-title">{{ $t('UI.生产日报') }}</div>
        <el-row class="t-search-container">
          <div class="t-search-out1" style="width:180px">
            <el-date-picker
              v-model="searchData.ReportDate"
              type="date"
              value-format="YYYY-MM-DD"
              format="YYYY-MM-DD"
              :placeholder="$t('UI.日期')"
              :clearable="false"
              style="width:100%"
            />
          </div>
          <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
        </el-row>
      </div>
    </div>

    <el-tabs v-model="activeAreaId" @tab-change="onAreaTabChange" v-if="AreaList.length > 0">
      <el-tab-pane
        v-for="area in AreaList"
        :key="getAreaId(area)"
        :label="area.AreaName"
        :name="String(getAreaId(area))"
      />
    </el-tabs>

    <div class="daily-report-body" v-loading="loading">
      <div class="kpi-row">
        <div class="kpi-card" v-for="item in kpiList" :key="item.key">
          <div class="kpi-title">{{ item.label }}</div>
          <div class="kpi-value">{{ item.value }}</div>
          <div class="kpi-compare">
            <span class="kpi-compare-label">{{ $t('UI.同期对比') }}</span>
            <span class="kpi-compare-value" :class="compareClass(item.compare)">
              {{ formatCompare(item.compare) }}
              <i
                v-if="compareClass(item.compare)"
                class="scutumfont"
                :class="compareClass(item.compare) === 'up' ? 'scutum-xiangshang4' : 'scutum-xiangxia4'"
              ></i>
            </span>
          </div>
        </div>
      </div>

      <div class="main-grid">
        <div class="col-left">
          <div class="panel-box">
            <div class="section-title">
              <i class="scutumfont scutum-qushi"></i>
              <span>{{ $t('UI.近7日OEE趋势') }}</span>
            </div>
            <div ref="chartOee" class="chart-box"></div>
          </div>
          <div class="panel-box">
            <div class="section-title">
              <i class="scutumfont scutum-qushi"></i>
              <span>{{ $t('UI.近7日合格率趋势') }}</span>
            </div>
            <div ref="chartYield" class="chart-box"></div>
          </div>
          <div class="panel-box">
            <div class="section-title">
              <i class="scutumfont scutum-qushi"></i>
              <span>{{ $t('UI.近7日停线时长趋势') }}</span>
            </div>
            <div ref="chartDowntime" class="chart-box"></div>
          </div>
        </div>

        <div class="col-mid">
          <div class="panel-box">
            <div class="section-title">
              <i class="scutumfont scutum-shengchanjihuadachengshuai"></i>
              <span>{{ $t('UI.生产中心概况') }}</span>
            </div>
            <div class="table-wrap">
              <el-table
                :data="workCenterOverview"
                border
                size="small"
                height="100%"
                :default-sort="{ prop: 'WorkCenterCode', order: 'ascending' }"
                header-cell-class-name="table-header"
              >
                <el-table-column prop="WorkCenterCode" :label="$t('UI.生产中心')" sortable min-width="100" show-overflow-tooltip>
                  <template #default="{ row }">{{ row.WorkCenterName || row.WorkCenterCode }}</template>
                </el-table-column>
                <el-table-column prop="Oee" :label="$t('UI.OEE')" sortable width="90" align="right">
                  <template #default="{ row }">{{ formatPercent(row.Oee) }}</template>
                </el-table-column>
                <el-table-column prop="YieldRate" :label="$t('UI.合格率')" sortable width="90" align="right">
                  <template #default="{ row }">{{ formatPercent(row.YieldRate) }}</template>
                </el-table-column>
              </el-table>
            </div>
          </div>
          <div class="panel-box">
            <div class="section-title">
              <i class="scutumfont scutum-baojingjilu2"></i>
              <span>{{ $t('UI.非计划停线列表') }}</span>
            </div>
            <div class="table-wrap">
              <el-table
                :data="downtimeList"
                border
                size="small"
                height="100%"
                :default-sort="{ prop: 'WorkCenterCode', order: 'ascending' }"
                header-cell-class-name="table-header"
              >
                <el-table-column prop="WorkCenterCode" :label="$t('UI.生产中心')" sortable min-width="100" show-overflow-tooltip>
                  <template #default="{ row }">{{ row.WorkCenterName || row.WorkCenterCode }}</template>
                </el-table-column>
                <el-table-column prop="DowntimeMinutes" :label="$t('UI.停机时长')" sortable width="120" align="right">
                  <template #default="{ row }">{{ formatDuration(row.DowntimeMinutes) }}</template>
                </el-table-column>
                <el-table-column prop="Reason" :label="$t('UI.停机原因')" min-width="100" show-overflow-tooltip />
              </el-table>
            </div>
          </div>
        </div>

        <div class="col-right">
          <div class="panel-box">
            <div class="section-title">
              <i class="scutumfont scutum-chanliangtongji"></i>
              <span>{{ $t('UI.产品完工统计') }}</span>
            </div>
            <div class="table-wrap">
              <el-table
                :data="productCpltList"
                border
                size="small"
                height="100%"
                :default-sort="{ prop: 'ProductCode', order: 'ascending' }"
                header-cell-class-name="table-header"
              >
                <el-table-column prop="ProductCode" :label="$t('UI.产品编码')" sortable min-width="110" show-overflow-tooltip />
                <el-table-column prop="ReportQty" :label="$t('UI.报工数量')" sortable width="110" align="right" />
                <el-table-column prop="DefectQty" :label="$t('UI.不良件数')" sortable width="110" align="right" />
                <el-table-column prop="YieldRate" :label="$t('UI.合格率')" sortable width="100" align="right">
                  <template #default="{ row }">{{ formatPercent(row.YieldRate) }}</template>
                </el-table-column>
              </el-table>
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
  name: 'ProductionDailyReport',
  data() {
    return {
      loading: false,
      AreaList: [],
      activeAreaId: '',
      searchData: {
        ReportDate: '',
      },
      summary: {
        Oee: null,
        OeeCompare: null,
        UnplannedDowntimeMinutes: null,
        UnplannedDowntimeCompare: null,
        YieldRate: null,
        YieldRateCompare: null,
        DefectQty: null,
        DefectQtyCompare: null,
        WipOrderCount: null,
        WipOrderCountCompare: null,
        AttendanceCount: null,
        AttendanceCountCompare: null,
      },
      trend: {
        dates: [],
        oee: [],
        yieldRate: [],
        downtime: [],
      },
      workCenterOverview: [],
      downtimeList: [],
      productCpltList: [],
      chartInstances: {
        oee: null,
        yield: null,
        downtime: null,
      },
    }
  },
  computed: {
    kpiList() {
      return [
        { key: 'oee', label: this.$t('UI.OEE'), value: this.formatPercent(this.summary.Oee), compare: this.summary.OeeCompare },
        { key: 'downtime', label: this.$t('UI.非计划停线时长'), value: this.formatDuration(this.summary.UnplannedDowntimeMinutes), compare: this.summary.UnplannedDowntimeCompare },
        { key: 'yield', label: this.$t('UI.合格率'), value: this.formatPercent(this.summary.YieldRate), compare: this.summary.YieldRateCompare },
        { key: 'defect', label: this.$t('UI.不良件数'), value: this.formatNumber(this.summary.DefectQty), compare: this.summary.DefectQtyCompare },
        { key: 'wip', label: this.$t('UI.在制工单数'), value: this.formatNumber(this.summary.WipOrderCount), compare: this.summary.WipOrderCountCompare },
        { key: 'attendance', label: this.$t('UI.出勤人数'), value: this.formatNumber(this.summary.AttendanceCount), compare: this.summary.AttendanceCountCompare },
      ]
    },
  },
  mounted() {
    this.searchData.ReportDate = this.$moment().format('YYYY-MM-DD')
    this.getAreaList()
    window.addEventListener('resize', this.resizeCharts)
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.resizeCharts)
    this.disposeCharts()
  },
  methods: {
    getAreaId(area) {
      return area.AreaId != null ? area.AreaId : area.areaId
    },
    getAreaList() {
      this.$http.post('/api/FactoryModel/GetAreaList', JSON.stringify({})).then(res => {
        if (res.status == 200) {
          this.AreaList = res.data.Collection || res.data || []
          if (this.AreaList.length > 0) {
            this.activeAreaId = String(this.getAreaId(this.AreaList[0]))
            this.getData()
          }
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
    onAreaTabChange() {
      this.$nextTick(() => {
        this.getData()
      })
    },
    refreshSearch() {
      this.getData()
    },
    getData() {
      if (!this.activeAreaId || !this.searchData.ReportDate) return
      this.loading = true
      // TODO: 对接生产日报接口后替换下方 mock
      setTimeout(() => {
        this.applyMockData()
        this.loading = false
        this.$nextTick(() => {
          this.renderCharts()
          // 等 flex 布局完成后再 resize，避免图表高度不准
          setTimeout(() => this.resizeCharts(), 50)
        })
      }, 200)
    },
    applyMockData() {
      const dates = []
      const oee = []
      const yieldRate = []
      const downtime = []
      for (let i = 6; i >= 0; i--) {
        dates.push(this.$moment(this.searchData.ReportDate).subtract(i, 'days').format('MM-DD'))
        oee.push(Number((75 + Math.random() * 20).toFixed(1)))
        yieldRate.push(Number((92 + Math.random() * 7).toFixed(1)))
        downtime.push(Math.floor(10 + Math.random() * 80))
      }
      this.trend = { dates, oee, yieldRate, downtime }
      this.summary = {
        Oee: 0.862,
        OeeCompare: 0.032,
        UnplannedDowntimeMinutes: 126,
        UnplannedDowntimeCompare: -0.15,
        YieldRate: 0.975,
        YieldRateCompare: 0.008,
        DefectQty: 18,
        DefectQtyCompare: -0.12,
        WipOrderCount: 24,
        WipOrderCountCompare: 0.05,
        AttendanceCount: 86,
        AttendanceCountCompare: 0.02,
      }
      this.workCenterOverview = [
        { WorkCenterCode: 'WC01', WorkCenterName: '产线A', Oee: 0.88, YieldRate: 0.98 },
        { WorkCenterCode: 'WC02', WorkCenterName: '产线B', Oee: 0.81, YieldRate: 0.96 },
        { WorkCenterCode: 'WC03', WorkCenterName: '产线C', Oee: 0.90, YieldRate: 0.99 },
      ]
      this.downtimeList = [
        { WorkCenterCode: 'WC01', WorkCenterName: '产线A', DowntimeMinutes: 45, Reason: '设备故障' },
        { WorkCenterCode: 'WC02', WorkCenterName: '产线B', DowntimeMinutes: 30, Reason: '缺料' },
        { WorkCenterCode: 'WC03', WorkCenterName: '产线C', DowntimeMinutes: 51, Reason: '换型' },
      ]
      this.productCpltList = [
        { ProductCode: 'P-1001', ReportQty: 1200, DefectQty: 8, YieldRate: 0.993 },
        { ProductCode: 'P-1002', ReportQty: 860, DefectQty: 5, YieldRate: 0.994 },
        { ProductCode: 'P-1003', ReportQty: 540, DefectQty: 3, YieldRate: 0.994 },
        { ProductCode: 'P-1004', ReportQty: 320, DefectQty: 2, YieldRate: 0.994 },
      ]
    },
    formatPercent(val) {
      if (val === '' || val == null) return '-'
      const num = Number(val)
      if (Number.isNaN(num)) return '-'
      const percent = num <= 1 && num >= 0 ? num * 100 : num
      return percent.toFixed(1) + '%'
    },
    formatNumber(val) {
      if (val === '' || val == null) return '-'
      return Number(val)
    },
    formatDuration(minutes) {
      if (minutes === '' || minutes == null) return '-'
      const m = Number(minutes)
      if (Number.isNaN(m)) return '-'
      if (m < 60) return m + 'min'
      const h = Math.floor(m / 60)
      const rest = m % 60
      return rest ? `${h}h${rest}m` : `${h}h`
    },
    formatCompare(val) {
      if (val === '' || val == null) return '-'
      const num = Number(val)
      if (Number.isNaN(num)) return '-'
      const percent = Math.abs(num) <= 1 ? num * 100 : num
      return Math.abs(percent).toFixed(1) + '%'
    },
    compareClass(val) {
      const num = Number(val)
      if (Number.isNaN(num) || num === 0) return ''
      return num > 0 ? 'up' : 'down'
    },
    hexToRgba(hex, alpha) {
      const h = String(hex || '').replace('#', '')
      if (h.length !== 6) return `rgba(64,158,255,${alpha})`
      const r = parseInt(h.slice(0, 2), 16)
      const g = parseInt(h.slice(2, 4), 16)
      const b = parseInt(h.slice(4, 6), 16)
      return `rgba(${r},${g},${b},${alpha})`
    },
    buildLineOption(xData, yData, unit, color = '#409eff', seriesName = '') {
      const unitText = unit === '%' ? '%' : unit === 'min' ? 'min' : ''
      return {
        tooltip: {
          show: true,
          trigger: 'axis',
          appendToBody: true,
          confine: false,
          extraCssText: 'z-index: 9999;',
          axisPointer: {
            type: 'line',
            snap: true,
          },
        },
        grid: { left: 40, right: 28, top: 12, bottom: 20 },
        xAxis: {
          type: 'category',
          data: xData,
          boundaryGap: false,
          axisLabel: { fontSize: 11 },
        },
        yAxis: {
          type: 'value',
          splitLine: { lineStyle: { type: 'dashed' } },
          axisLabel: {
            fontSize: 11,
            formatter: unit === '%' ? '{value}%' : '{value}',
          },
        },
        series: [
          {
            name: seriesName,
            type: 'line',
            data: yData,
            smooth: true,
            symbol: 'circle',
            symbolSize: 6,
            showSymbol: true,
            emphasis: {
              focus: 'series',
              itemStyle: {
                borderWidth: 2,
                borderColor: '#fff',
              },
            },
            tooltip: {
              valueFormatter: (value) => (value == null ? '-' : value + unitText),
            },
            lineStyle: { width: 2, color },
            itemStyle: { color },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: this.hexToRgba(color, 0.45) },
                { offset: 1, color: this.hexToRgba(color, 0.02) },
              ]),
            },
          },
        ],
      }
    },
    ensureChart(refName, key) {
      const el = this.$refs[refName]
      if (!el) return null
      if (this.chartInstances[key]) {
        this.chartInstances[key].dispose()
      }
      this.chartInstances[key] = echarts.init(el)
      return this.chartInstances[key]
    },
    renderCharts() {
      const oeeChart = this.ensureChart('chartOee', 'oee')
      const yieldChart = this.ensureChart('chartYield', 'yield')
      const downtimeChart = this.ensureChart('chartDowntime', 'downtime')
      if (oeeChart) oeeChart.setOption(this.buildLineOption(this.trend.dates, this.trend.oee, '%', '#409eff', this.$t('UI.OEE')))
      if (yieldChart) yieldChart.setOption(this.buildLineOption(this.trend.dates, this.trend.yieldRate, '%', '#85ce61', this.$t('UI.合格率')))
      if (downtimeChart) downtimeChart.setOption(this.buildLineOption(this.trend.dates, this.trend.downtime, 'min', '#f9a8c4', this.$t('UI.停机时长')))
      this.resizeCharts()
    },
    resizeCharts() {
      Object.keys(this.chartInstances).forEach(key => {
        if (this.chartInstances[key]) this.chartInstances[key].resize()
      })
    },
    disposeCharts() {
      Object.keys(this.chartInstances).forEach(key => {
        if (this.chartInstances[key]) {
          this.chartInstances[key].dispose()
          this.chartInstances[key] = null
        }
      })
    },
  },
}
</script>

<style scoped lang="scss">
.daily-report {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  box-sizing: border-box;
}

.daily-report > .t-search-box {
  flex: 0 0 auto;
}

.search-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.daily-report :deep(.el-tabs) {
  flex: 0 0 auto;
}

.daily-report-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  margin-top: 4px;
  box-sizing: border-box;
}

.kpi-row {
  flex: 0 0 auto;
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 12px;
  margin-bottom: 12px;
}

.kpi-card {
  position: relative;
  background: #fff;
  border: 1px solid #e5e8ed;
  border-radius: 4px;
  padding: 12px 12px 30px;
  min-height: 100px;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.kpi-title {
  font-size: 13px;
  font-weight: 600;
  color: #303133;
  flex: 0 0 auto;
  line-height: 1.4;
}

.kpi-value {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  font-weight: 600;
  color: #303133;
  line-height: 1.1;
  text-align: center;
  width: 100%;
}

.kpi-compare {
  position: absolute;
  right: 12px;
  bottom: 8px;
  font-size: 12px;
  line-height: 1.4;
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.kpi-compare-label {
  color: #909399;
}

.kpi-compare-value {
  color: #909399;
  display: inline-flex;
  align-items: center;
  gap: 2px;

  &.up {
    color: #67c23a;
  }

  &.down {
    color: #f56c6c;
  }

  .scutumfont {
    font-size: 12px;
    line-height: 1;
  }
}

.main-grid {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  overflow: hidden;
}

.col-left,
.col-mid,
.col-right {
  min-height: 0;
  min-width: 0;
  display: grid;
  gap: 12px;
  overflow: hidden;
}

.col-left {
  overflow: visible;
  z-index: 2;
}

.col-left,
.col-mid {
  grid-template-rows: 1fr 1fr 1fr;
}

.col-mid {
  grid-template-rows: 1fr 1fr;
}

.col-right {
  grid-template-rows: 1fr;
}

.panel-box {
  background: #fff;
  border: 1px solid #e5e8ed;
  border-radius: 4px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  box-sizing: border-box;
}

.col-left .panel-box {
  overflow: visible;
}

.section-title {
  font-size: 13px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 8px;
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 6px;
  line-height: 1.4;

  .scutumfont {
    font-size: 18px;
    color: #303133;
    font-weight: normal;
  }
}

.chart-box,
.table-wrap {
  flex: 1;
  min-height: 0;
  width: 100%;
  overflow: hidden;
}

.chart-box {
  overflow: visible;
  position: relative;
  z-index: 1;
}
</style>
