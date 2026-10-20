<template>
  <div v-dialogDrag>
    <div class="container chart-container spc-report-page">
      <SearchToolbar
        :title="$t('UI.统计过程分析')"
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
            v-model="searchData.AreaId"
            :placeholder="$t('UI.车间')"
            clearable
            filterable
            style="width: 160px"
          >
            <el-option
              v-for="item in AreaList"
              :key="item.AreaId"
              :value="item.AreaId"
              :label="item.AreaName"
            />
          </el-select>
          <div class="t-search-out1 spc-inventory-select">
            <inventory-select
              v-model="searchData.InventoryId"
              v-model:keyword="searchData.InventoryCode"
              :filters="InventoryFilters"
              placeholder="UI.产品"
              @change="onProductChange"
            />
          </div>
          <el-select
            v-model="searchData.InspType"
            :placeholder="$t('UI.类型')"
            style="width: 130px"
            @change="onInspTypeChange"
          >
            <el-option
              v-for="item in InspTypeList"
              :key="item.value"
              :value="item.value"
              :label="item.label"
            />
          </el-select>
          <el-select
            v-model="searchData.SipInspItemId"
            :placeholder="$t('UI.项目')"
            clearable
            filterable
            style="width: 180px"
            :disabled="!canLoadItems"
            :loading="itemLoading"
          >
            <el-option
              v-for="item in ItemList"
              :key="item.SipInspItemId"
              :value="item.SipInspItemId"
              :label="item.InspItemName"
            />
          </el-select>
          <el-button class="search-toolbar-query-btn" type="primary" plain @click="refreshSearch">
            {{ $t('UI.查询') }}
          </el-button>
          <el-button
            type="primary"
            plain
            :disabled="!hasReportData"
            :loading="exporting"
            @click="exportPng"
          >
            {{ $t('UI.导出图片') }}
          </el-button>
        </template>
      </SearchToolbar>

      <div v-loading="loading" class="page-body">
        <div v-if="!queried" class="state-panel">
          <el-empty :description="$t('UI.请选择筛选条件后查询')" />
        </div>
        <div v-else-if="loadError" class="state-panel">
          <el-empty :description="loadError">
            <el-button type="primary" @click="refreshSearch">{{ $t('UI.查询') }}</el-button>
          </el-empty>
        </div>
        <div v-else-if="!loading && !hasReportData" class="state-panel">
          <el-empty :description="$t('UI.暂无数据')" />
        </div>
        <div v-else ref="reportArea" class="report-area">
          <div class="metric-row">
            <div class="metric-card" v-for="card in metricCards" :key="card.key">
              <div class="metric-label">{{ card.label }}</div>
              <div class="metric-value" :class="card.cls">{{ card.value }}</div>
            </div>
          </div>

          <div class="charts-row">
            <div class="left-col">
              <div class="panel-title">{{ $t('UI.XbarR控制图') }}</div>
              <div id="spc-xbar-chart" class="chart-box chart-half"></div>
              <div id="spc-r-chart" class="chart-box chart-half"></div>
            </div>
            <div class="right-col">
              <div class="panel-title">{{ $t('UI.尺寸分布直方图') }}</div>
              <div id="spc-hist-chart" class="chart-box chart-hist"></div>
              <div class="cap-title">{{ $t('UI.过程能力指数') }}</div>
              <el-table
                :data="capabilityRows"
                border
                size="small"
                header-cell-class-name="table-header"
                class="cap-table"
              >
                <el-table-column prop="name" :label="$t('UI.指数')" align="center" />
                <el-table-column prop="value" :label="$t('UI.数值')" align="center" />
              </el-table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import SearchToolbar from '@/components/common/SearchToolbar.vue'
import html2canvas from 'html2canvas'

const echarts = require('echarts')

const INSP_FIRST = 1000
const INSP_PATROL = 1100

export default {
  name: 'StatisticalProcessAnalysis',
  components: { SearchToolbar },
  data() {
    return {
      suffix: 'QCM.StatisticalProcessAnalysis.',
      loading: false,
      itemLoading: false,
      exporting: false,
      queried: false,
      loadError: '',
      report: null,
      AreaList: [],
      ItemList: [],
      searchData: {
        DataRangeList: [
          this.$moment().add(-30, 'days').format('YYYY-MM-DD'),
          this.$moment().format('YYYY-MM-DD'),
        ],
        AreaId: null,
        InventoryId: null,
        InventoryCode: '',
        InspType: INSP_FIRST,
        SipInspItemId: null,
      },
      InventoryFilters: [{ FieldName: 'IsSelf', FieldValues: [true], Operator: 'Equals' }],
      chartInstances: [],
      onResizeHandler: null,
    }
  },
  computed: {
    InspTypeList() {
      return [
        { value: INSP_FIRST, label: this.$t('UI.首件检') },
        { value: INSP_PATROL, label: this.$t('UI.巡检') },
      ]
    },
    canLoadItems() {
      return !!this.searchData.InventoryId && !!this.searchData.InspType
    },
    hasReportData() {
      const s = this.report && this.report.Summary
      return !!(s && s.TotalCount > 0)
    },
    metricCards() {
      const s = (this.report && this.report.Summary) || {}
      const rate =
        s.DefectRate == null || s.DefectRate === undefined
          ? '—'
          : (Number(s.DefectRate) * 100).toFixed(2) + '%'
      return [
        { key: 'total', label: this.$t('UI.样本总数'), value: s.TotalCount != null ? s.TotalCount : '—', cls: '' },
        { key: 'ok', label: this.$t('UI.合格数'), value: s.QualifiedCount != null ? s.QualifiedCount : '—', cls: 'ok' },
        { key: 'ng', label: this.$t('UI.不合格数'), value: s.UnqualifiedCount != null ? s.UnqualifiedCount : '—', cls: 'ng' },
        { key: 'rate', label: this.$t('UI.不良率'), value: rate, cls: '' },
        {
          key: 'spec',
          label: this.$t('UI.规格范围'),
          value: s.SpecificationRange || '—',
          cls: '',
        },
      ]
    },
    capabilityRows() {
      const c = (this.report && this.report.Capability) || {}
      const fmt = (v) => (v === null || v === undefined || v === '' ? '—' : Number(v).toFixed(2))
      return [
        { name: 'Cp', value: fmt(c.Cp) },
        { name: 'Cpk', value: fmt(c.Cpk) },
        { name: 'Pp', value: fmt(c.Pp) },
        { name: 'Ppk', value: fmt(c.Ppk) },
      ]
    },
  },
  mounted() {
    this.loadAreas()
    this.onResizeHandler = () => this.onResize()
    window.addEventListener('resize', this.onResizeHandler)
  },
  beforeUnmount() {
    if (this.onResizeHandler) window.removeEventListener('resize', this.onResizeHandler)
    this.disposeCharts()
  },
  methods: {
    resMessage(res) {
      if (!res) return ''
      return (res.data && (res.data.Message || res.data.message)) || res.statusText || ''
    },
    parseList(resData) {
      if (Array.isArray(resData)) return resData
      if (!resData) return []
      return resData.Collection || resData.Items || resData.List || resData.Data || []
    },
    unwrapData(res) {
      if (!res || !res.data) return null
      const d = res.data
      if (d.Data !== undefined) return d.Data
      if (d.data !== undefined) return d.data
      return d
    },
    buildQueryString(params) {
      return Object.keys(params)
        .filter((k) => params[k] !== undefined && params[k] !== null && params[k] !== '')
        .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`)
        .join('&')
    },
    loadAreas() {
      const sortFilter = {
        sortConditions: [{ FieldName: 'SortNo', Operator: 'ASC' }],
        filterConditions: [{ FieldName: 'HasWorkCenter', FieldValues: [true], Operator: 'Equals' }],
      }
      return this.$http
        .post('/api/FactoryModel/GetAreaList', JSON.stringify(sortFilter))
        .then((res) => {
          if (res.status === 200) {
            this.AreaList = (res.data && res.data.Collection) || []
          }
          return this.AreaList
        })
        .catch(() => {
          this.AreaList = []
        })
    },
    onProductChange() {
      this.searchData.SipInspItemId = null
      this.ItemList = []
      this.loadItems()
    },
    onInspTypeChange() {
      this.searchData.SipInspItemId = null
      this.ItemList = []
      this.loadItems()
    },
    loadItems() {
      if (!this.canLoadItems) {
        this.ItemList = []
        return Promise.resolve([])
      }
      this.itemLoading = true
      const qs = this.buildQueryString({
        inventoryId: this.searchData.InventoryId,
        inspType: this.searchData.InspType,
      })
      return this.$http
        .get(`/api/QualityMgmt/GetSpcSipInspItems?${qs}`)
        .then((res) => {
          if (res.status !== 200) {
            throw new Error(this.resMessage(res) || this.$t('UI.加载失败'))
          }
          const data = this.unwrapData(res)
          this.ItemList = this.parseList(data)
          if (!this.ItemList.length) {
            this.$message.warning(this.$t('UI.无可用数值型检验项目'))
          }
          return this.ItemList
        })
        .catch((err) => {
          this.ItemList = []
          this.$message.error((err && err.message) || this.$t('UI.加载失败'))
          return []
        })
        .finally(() => {
          this.itemLoading = false
        })
    },
    refreshSearch() {
      if (!this.searchData.InventoryId) {
        this.$message.warning(this.$t('UI.请选择产品'))
        return
      }
      if (!this.searchData.InspType) {
        this.$message.warning(this.$t('UI.请选择类型'))
        return
      }
      if (!this.searchData.SipInspItemId) {
        this.$message.warning(this.$t('UI.请选择项目'))
        return
      }
      const range = this.searchData.DataRangeList || []
      if (!range[0] || !range[1]) {
        this.$message.warning(this.$t('UI.请选择日期'))
        return
      }
      this.queried = true
      this.loadError = ''
      this.loading = true
      const params = {
        startDate: range[0],
        endDate: range[1],
        inventoryId: this.searchData.InventoryId,
        inspType: this.searchData.InspType,
        sipInspItemId: this.searchData.SipInspItemId,
      }
      if (this.searchData.AreaId) params.areaId = this.searchData.AreaId
      const qs = this.buildQueryString(params)
      this.$http
        .post(`/api/QualityMgmt/GetSpcAnalysisReport?${qs}`, '{}')
        .then((res) => {
          if (res.status !== 200) {
            throw new Error(this.resMessage(res) || this.$t('UI.加载失败'))
          }
          const body = res.data || {}
          if (body.Status !== undefined && body.Status !== 200 && body.Status !== 'Success') {
            throw new Error(body.ExMsg || body.Message || body.message || this.$t('UI.加载失败'))
          }
          this.report = this.unwrapData(res) || null
          this.$nextTick(() => this.renderCharts())
        })
        .catch((err) => {
          this.report = null
          this.loadError = (err && err.message) || this.$t('UI.加载失败')
          this.disposeCharts()
        })
        .finally(() => {
          this.loading = false
        })
    },
    disposeCharts() {
      ;(this.chartInstances || []).forEach((c) => {
        try {
          c.dispose()
        } catch (e) {
          /* ignore */
        }
      })
      this.chartInstances = []
    },
    initChart(domId) {
      const el = document.getElementById(domId)
      if (!el) return null
      const existed = echarts.getInstanceByDom(el)
      if (existed) existed.dispose()
      const chart = echarts.init(el)
      this.chartInstances.push(chart)
      return chart
    },
    formatNum(v, digits = 3) {
      if (v === null || v === undefined || v === '') return null
      return Number(Number(v).toFixed(digits))
    },
    buildControlOption(title, seriesDto, yName, lineColor) {
      const pts = (seriesDto && seriesDto.Points) || []
      const xs = pts.map((p) => p.Index)
      const ys = pts.map((p) => this.formatNum(p.Value, 4))
      const markLineData = []
      if (seriesDto && seriesDto.Ucl != null) {
        markLineData.push({
          name: 'UCL',
          yAxis: this.formatNum(seriesDto.Ucl, 4),
          lineStyle: { color: '#f56c6c', type: 'solid', width: 1 },
          label: { formatter: 'UCL {c}', position: 'insideEndTop' },
        })
      }
      if (seriesDto && seriesDto.Cl != null) {
        markLineData.push({
          name: 'CL',
          yAxis: this.formatNum(seriesDto.Cl, 4),
          lineStyle: { color: '#67c23a', type: 'dashed', width: 1 },
          label: { formatter: 'CL {c}', position: 'insideEndTop' },
        })
      }
      if (seriesDto && seriesDto.Lcl != null) {
        markLineData.push({
          name: 'LCL',
          yAxis: this.formatNum(seriesDto.Lcl, 4),
          lineStyle: { color: '#f56c6c', type: 'solid', width: 1 },
          label: { formatter: 'LCL {c}', position: 'insideEndBottom' },
        })
      }
      return {
        title: { text: title, left: 8, top: 4, textStyle: { fontSize: 13, fontWeight: 600 } },
        tooltip: { trigger: 'axis' },
        grid: { left: 50, right: 40, top: 36, bottom: 28 },
        xAxis: {
          type: 'category',
          data: xs,
          name: this.$t('UI.样本序号'),
          nameLocation: 'middle',
          nameGap: 22,
          boundaryGap: false,
        },
        yAxis: { type: 'value', name: yName, scale: true, splitLine: { show: true } },
        series: [
          {
            name: title,
            type: 'line',
            data: ys,
            showSymbol: true,
            symbolSize: 6,
            lineStyle: { color: lineColor, width: 2 },
            itemStyle: { color: lineColor },
            markLine: {
              silent: true,
              symbol: 'none',
              data: markLineData,
            },
          },
        ],
      }
    },
    renderCharts() {
      this.disposeCharts()
      if (!this.hasReportData) return
      const unit = (this.report.Meta && this.report.Meta.UnitSymbol) || 'mm'
      const xChart = this.initChart('spc-xbar-chart')
      const rChart = this.initChart('spc-r-chart')
      const hChart = this.initChart('spc-hist-chart')
      if (xChart) {
        xChart.setOption(
          this.buildControlOption(this.$t('UI.Xbar图'), this.report.XBarChart, unit, '#409eff')
        )
      }
      if (rChart) {
        rChart.setOption(
          this.buildControlOption(this.$t('UI.R图'), this.report.RChart, unit, '#67c23a')
        )
      }
      if (hChart) this.renderHistogram(hChart, unit)
    },
    renderHistogram(chart, unit) {
      const hist = this.report.Histogram || {}
      const bins = hist.Bins || []
      const curve = hist.NormalCurve || []
      const barData = bins.map((b) => [this.formatNum(b.Center, 4), b.Count])
      const curveData = curve.map((c) => [this.formatNum(c.X, 4), this.formatNum(c.Y, 4)])
      const markLine = []
      if (hist.Lsl != null) {
        markLine.push({ name: 'LSL', xAxis: this.formatNum(hist.Lsl, 4) })
      }
      if (hist.Usl != null) {
        markLine.push({ name: 'USL', xAxis: this.formatNum(hist.Usl, 4) })
      }
      chart.setOption({
        tooltip: { trigger: 'axis' },
        legend: {
          data: [this.$t('UI.频数'), this.$t('UI.正态分布')],
          top: 0,
        },
        grid: { left: 50, right: 30, top: 36, bottom: 36 },
        xAxis: { type: 'value', name: unit, scale: true },
        yAxis: { type: 'value', name: this.$t('UI.频数') },
        series: [
          {
            name: this.$t('UI.频数'),
            type: 'bar',
            barWidth: '80%',
            itemStyle: { color: 'rgba(64, 158, 255, 0.75)' },
            data: barData,
            markLine: {
              silent: true,
              symbol: 'none',
              lineStyle: { color: '#f56c6c', type: 'dashed' },
              label: { formatter: '{b}' },
              data: markLine,
            },
          },
          {
            name: this.$t('UI.正态分布'),
            type: 'line',
            smooth: true,
            showSymbol: false,
            lineStyle: { color: '#e6a23c', width: 2 },
            data: curveData,
          },
        ],
      })
    },
    onResize() {
      ;(this.chartInstances || []).forEach((c) => c.resize())
    },
    exportPng() {
      if (!this.hasReportData || !this.$refs.reportArea) {
        this.$message.warning(this.$t('UI.暂无数据'))
        return
      }
      this.exporting = true
      this.$nextTick(() => {
        html2canvas(this.$refs.reportArea, {
          backgroundColor: '#ffffff',
          scale: 2,
          useCORS: true,
        })
          .then((canvas) => {
            const link = document.createElement('a')
            const name = (this.report.Meta && this.report.Meta.InspItemName) || 'SPC'
            link.download = `SPC_${name}_${this.$moment().format('YYYYMMDD_HHmmss')}.png`
            link.href = canvas.toDataURL('image/png')
            link.click()
          })
          .catch(() => {
            this.$message.error(this.$t('UI.导出失败'))
          })
          .finally(() => {
            this.exporting = false
          })
      })
    },
  },
}
</script>

<style scoped>
.spc-report-page {
  display: flex;
  flex-direction: column;
  height: 100%;
}
.spc-inventory-select {
  width: 220px;
}
.page-body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 8px 12px 12px;
}
.state-panel {
  min-height: 320px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.report-area {
  background: #fff;
}
.metric-row {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
  margin-bottom: 12px;
}
.metric-card {
  border: 1px solid #ebeef5;
  border-radius: 6px;
  padding: 12px 14px;
  background: #fafafa;
}
.metric-label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 6px;
}
.metric-value {
  font-size: 22px;
  font-weight: 600;
  color: #303133;
}
.metric-value.ok {
  color: #67c23a;
}
.metric-value.ng {
  color: #f56c6c;
}
.charts-row {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 12px;
  min-height: 520px;
}
.left-col,
.right-col {
  border: 1px solid #ebeef5;
  border-radius: 6px;
  padding: 8px 10px 12px;
  background: #fff;
}
.panel-title,
.cap-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin: 4px 0 6px;
}
.chart-box {
  width: 100%;
}
.chart-half {
  height: 240px;
}
.chart-hist {
  height: 280px;
}
.cap-table {
  margin-top: 4px;
}
@media (max-width: 1200px) {
  .metric-row {
    grid-template-columns: repeat(2, 1fr);
  }
  .charts-row {
    grid-template-columns: 1fr;
  }
}
</style>
