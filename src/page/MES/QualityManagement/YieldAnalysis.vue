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

/** 左图点数超过此值时，标签倾斜并隔点显示 */
const RATE_LABEL_DENSE = 14
/** 左图一屏最多展示天数，超出出现滚动条 */
const RATE_WINDOW_DAYS = 30
/** 仅已审核 */
const ORDER_STATUS_REVIEW = 200
/** FQC 未选车间时剔除；单选这些车间时 FQC 显示暂无数据 */
const FQC_EXCLUDE_AREA_CODES = ['35110100', '35110300']
/** 不良数柱图单色（对齐 ProductIssueStatistics 主色） */
const DEFECT_BAR_COLOR = '#409eff'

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
        AreaId: null,
      },
      AreaList: [],
      chartMap: {},
      onResizeHandler: null,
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
        if (!row) return true
        const hasRate = (row.rates || []).some((v) => v != null)
        const hasDefect = (row.defects || []).some((v) => Number(v) > 0)
        return !hasRate && !hasDefect
      })
    },
    selectedArea() {
      const id = this.searchData.AreaId
      if (id == null || id === '') return null
      return (this.AreaList || []).find((a) => a.AreaId === id) || null
    },
    /** 选中冲压/五金时 FQC 不统计，左右图均暂无数据 */
    isFqcUnavailableArea() {
      const area = this.selectedArea
      return !!(area && FQC_EXCLUDE_AREA_CODES.indexOf(area.AreaCode) >= 0)
    },
  },
  mounted() {
    this.loadAreas().then(() => this.getData())
    this.onResizeHandler = () => {
      Object.keys(this.chartMap).forEach((k) => {
        const c = this.chartMap[k]
        if (c) c.resize()
      })
    }
    window.addEventListener('resize', this.onResizeHandler)
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.onResizeHandler)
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
          return this.AreaList
        })
    },
    buildDateKeys(start, end) {
      const keys = []
      if (!start || !end || !start.isValid() || !end.isValid()) return keys
      const cur = start.clone()
      while (cur.isSameOrBefore(end, 'day')) {
        keys.push(cur.format('YYYY-MM-DD'))
        cur.add(1, 'day')
      }
      return keys
    },
    formatAxisDate(dayKey) {
      return this.$moment(dayKey).format('M/D')
    },
    parseList(resData) {
      if (Array.isArray(resData)) return resData
      if (!resData) return []
      return resData.Collection || resData.Items || resData.List || []
    },
    buildQueryString(params) {
      return Object.keys(params)
        .filter((k) => params[k] !== undefined && params[k] !== null && params[k] !== '')
        .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`)
        .join('&')
    },
    fetchInspList(apiPath, params) {
      const qs = this.buildQueryString(params)
      return this.$http.post(`${apiPath}?${qs}`, '{}').then((res) => {
        if (res.status !== 200) {
          throw new Error(this.resMessage(res) || this.$t('UI.加载失败'))
        }
        return this.parseList(res.data)
      })
    },
    fetchSectionOrders(apiPath) {
      const range = this.searchData.DataRangeList || []
      const params = {
        startDate: range[0],
        endDate: range[1],
        orderStatus: ORDER_STATUS_REVIEW,
      }
      if (this.searchData.AreaId) params.areaId = this.searchData.AreaId
      return this.fetchInspList(apiPath, params)
    },
    isFqcExcludedOrder(item) {
      if (this.searchData.AreaId) return false
      const excludeIds = (this.AreaList || [])
        .filter((a) => FQC_EXCLUDE_AREA_CODES.indexOf(a.AreaCode) >= 0)
        .map((a) => a.AreaId)
      const areaId = item.AreaId
      const areaCode = item.AreaCode
      return (
        (areaId != null && excludeIds.indexOf(areaId) >= 0) ||
        (areaCode && FQC_EXCLUDE_AREA_CODES.indexOf(areaCode) >= 0)
      )
    },
    /** 首检/巡检：检验明细里不合格条数（InspResult === -1） */
    getIpqcNgDetailCount(order) {
      const details = (order && (order.InspOrderDetail || order.inspOrderDetail)) || []
      return details.filter((d) => Number(d.InspResult) === -1).length
    },
    /** FQC：Qty − QualifiedQty */
    getFqcDefectQty(order) {
      const qty = Number(order && order.Qty) || 0
      const good = Number(order && order.QualifiedQty) || 0
      return Math.max(0, qty - good)
    },
    /** 首件/巡检：按单 InspResult===1 */
    aggregateIpqcRates(list, dateKeys) {
      const dayMap = {}
      dateKeys.forEach((d) => {
        dayMap[d] = { total: 0, pass: 0 }
      })
      ;(list || []).forEach((item) => {
        if (!item || !item.InspOrderDate) return
        const day = this.$moment(item.InspOrderDate).format('YYYY-MM-DD')
        if (!dayMap[day]) return
        dayMap[day].total += 1
        if (Number(item.InspResult) === 1) dayMap[day].pass += 1
      })
      const dates = []
      const rates = []
      let hasAny = false
      dateKeys.forEach((d) => {
        dates.push(this.formatAxisDate(d))
        const row = dayMap[d]
        if (!row || row.total <= 0) {
          rates.push(null)
        } else {
          hasAny = true
          rates.push(parseFloat(((row.pass / row.total) * 100).toFixed(2)))
        }
      })
      return { dates: hasAny ? dates : [], rates: hasAny ? rates : [] }
    },
    /** FQC：按量 QualifiedQty/Qty；未选车间撇冲压/五金；选中这两车间不展示 */
    aggregateFqcRates(list, dateKeys) {
      if (this.isFqcUnavailableArea) {
        return { dates: [], rates: [] }
      }
      const dayMap = {}
      dateKeys.forEach((d) => {
        dayMap[d] = { qty: 0, qualified: 0 }
      })
      ;(list || []).forEach((item) => {
        if (!item || !item.InspOrderDate) return
        if (this.isFqcExcludedOrder(item)) return
        const day = this.$moment(item.InspOrderDate).format('YYYY-MM-DD')
        if (!dayMap[day]) return
        dayMap[day].qty += Number(item.Qty) || 0
        dayMap[day].qualified += Number(item.QualifiedQty) || 0
      })
      const dates = []
      const rates = []
      let hasAny = false
      dateKeys.forEach((d) => {
        dates.push(this.formatAxisDate(d))
        const row = dayMap[d]
        if (!row || row.qty <= 0) {
          rates.push(null)
        } else {
          hasAny = true
          rates.push(parseFloat(((row.qualified / row.qty) * 100).toFixed(2)))
        }
      })
      return { dates: hasAny ? dates : [], rates: hasAny ? rates : [] }
    },
    /** 不良产品数：按日汇总（ipqc=明细不合格条数，fqc=Qty−QualifiedQty） */
    aggregateDefects(list, dateKeys, options) {
      const mode = (options && options.mode) || 'ipqc'
      const applyFqcExclude = mode === 'fqc'
      if (applyFqcExclude && this.isFqcUnavailableArea) {
        return { defectDates: [], defects: [] }
      }
      const dayMap = {}
      dateKeys.forEach((d) => {
        dayMap[d] = 0
      })
      let hasAny = false
      ;(list || []).forEach((item) => {
        if (!item || !item.InspOrderDate) return
        if (applyFqcExclude && this.isFqcExcludedOrder(item)) return
        const day = this.$moment(item.InspOrderDate).format('YYYY-MM-DD')
        if (dayMap[day] == null) return
        const qty = mode === 'fqc' ? this.getFqcDefectQty(item) : this.getIpqcNgDetailCount(item)
        if (qty > 0) hasAny = true
        dayMap[day] += qty
      })
      if (!hasAny) return { defectDates: [], defects: [] }
      return {
        defectDates: dateKeys.map((d) => this.formatAxisDate(d)),
        defects: dateKeys.map((d) => dayMap[d] || 0),
      }
    },
    async fetchYieldData() {
      const range = this.searchData.DataRangeList || []
      const start = this.$moment(range[0])
      const end = this.$moment(range[1])
      if (!range[0] || !range[1] || !start.isValid() || !end.isValid()) {
        return { first: emptyRow(), patrol: emptyRow(), fqc: emptyRow() }
      }
      const dateKeys = this.buildDateKeys(start, end)

      const [firstList, patrolList, fqcList] = await Promise.all([
        this.fetchSectionOrders('/api/QualityMgmt/GetFirstArticleInspOrderList'),
        this.fetchSectionOrders('/api/QualityMgmt/GetPatrolInspOrderList'),
        this.isFqcUnavailableArea
          ? Promise.resolve([])
          : this.fetchSectionOrders('/api/QualityMgmt/GetFinalInspOrderList'),
      ])

      const firstRate = this.aggregateIpqcRates(firstList, dateKeys)
      const patrolRate = this.aggregateIpqcRates(patrolList, dateKeys)
      const fqcRate = this.aggregateFqcRates(fqcList, dateKeys)

      const firstDefect = this.aggregateDefects(firstList, dateKeys, { mode: 'ipqc' })
      const patrolDefect = this.aggregateDefects(patrolList, dateKeys, { mode: 'ipqc' })
      const fqcDefect = this.aggregateDefects(fqcList, dateKeys, { mode: 'fqc' })

      return {
        first: { ...firstRate, ...firstDefect },
        patrol: { ...patrolRate, ...patrolDefect },
        fqc: { ...fqcRate, ...fqcDefect },
      }
    },
    async getData() {
      this.loading = true
      this.loadError = ''
      try {
        const data = await this.fetchYieldData()
        this.chartData = data
        await this.$nextTick()
        if (this.isEmpty) {
          this.disposeCharts()
          return
        }
        this.sections.forEach((sec) => {
          const row = data[sec.key] || emptyRow()
          this.renderRateChart('yield-rate-' + sec.key, row.dates, row.rates)
          this.renderDefectChart('defect-qty-' + sec.key, row.defectDates, row.defects)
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
    /** 点上数值：尽量全显，重叠时由 labelLayout 自动隐藏 */
    buildRateLabelOption() {
      return {
        show: true,
        position: 'top',
        distance: 8,
        align: 'center',
        color: '#e6a23c',
        fontSize: 11,
        fontWeight: 600,
        formatter: (params) => {
          if (params.value == null || params.value === '') return ''
          return params.value
        },
      }
    },
    /** 对齐 Dashboard：实线只连有值段，缺口两端另画虚线 */
    buildGapSeries(arrY) {
      const list = arrY || []
      const hasVal = (v) => v != null && v !== ''
      const solid = list.map((v) => (hasVal(v) ? v : null))
      const dashedSegments = []
      let prevIdx = -1
      for (let i = 0; i < list.length; i++) {
        if (!hasVal(list[i])) continue
        if (prevIdx >= 0 && i - prevIdx > 1) {
          const seg = list.map(() => null)
          seg[prevIdx] = list[prevIdx]
          seg[i] = list[i]
          dashedSegments.push(seg)
        }
        prevIdx = i
      }
      return { solid, dashedSegments }
    },
    buildDashedSeriesList(lineColor, dashedSegments) {
      return (dashedSegments || []).map((data) => ({
        name: '',
        type: 'line',
        connectNulls: true,
        smooth: false,
        symbol: 'none',
        itemStyle: { color: lineColor },
        lineStyle: { color: lineColor, width: 2, type: 'dashed' },
        data,
        silent: true,
        tooltip: { show: false },
        z: 1,
      }))
    },
    buildRateDataZoom(count) {
      if (count <= RATE_WINDOW_DAYS) return []
      const startPct = ((count - RATE_WINDOW_DAYS) / count) * 100
      const span = RATE_WINDOW_DAYS - 1
      return [
        {
          type: 'slider',
          xAxisIndex: 0,
          height: 18,
          bottom: 2,
          start: startPct,
          end: 100,
          maxValueSpan: span,
          minValueSpan: span,
          brushSelect: false,
          showDetail: false,
          filterMode: 'filter',
          zoomLock: true,
        },
        {
          type: 'inside',
          xAxisIndex: 0,
          start: startPct,
          end: 100,
          maxValueSpan: span,
          minValueSpan: span,
          zoomOnMouseWheel: false,
          moveOnMouseWheel: true,
          moveOnMouseMove: true,
          filterMode: 'filter',
          zoomLock: true,
        },
      ]
    },
    renderRateChart(domId, categories, values) {
      const chart = this.ensureChart(domId)
      if (!chart) return
      const count = (categories && categories.length) || 0
      const hasPoint = (values || []).some((v) => v != null)
      if (!count || !hasPoint) {
        chart.clear()
        chart.setOption(
          {
            title: {
              text: this.$t('UI.暂无数据'),
              left: 'center',
              top: 'middle',
              textStyle: { color: '#909399', fontSize: 13, fontWeight: 'normal' },
            },
          },
          { notMerge: true }
        )
        return
      }
      const needZoom = count > RATE_WINDOW_DAYS
      const visibleCount = needZoom ? RATE_WINDOW_DAYS : count
      const dense = visibleCount > RATE_LABEL_DENSE
      const lineColor = '#f5a623'
      const gap = this.buildGapSeries(values)
      chart.setOption(
        {
          animation: false,
          legend: { show: false },
          tooltip: {
            trigger: 'axis',
            valueFormatter: (v) => (v == null ? '-' : v + '%'),
          },
          grid: {
            left: 40,
            right: 20,
            top: 40,
            bottom: needZoom ? 44 : dense ? 38 : 28,
          },
          dataZoom: this.buildRateDataZoom(count),
          xAxis: {
            type: 'category',
            boundaryGap: true,
            data: categories,
            axisLine: { show: true, lineStyle: { color: '#c0c4cc' } },
            axisTick: { alignWithLabel: true },
            axisLabel: {
              color: '#606266',
              hideOverlap: true,
              interval: dense ? 'auto' : 0,
              rotate: dense ? 40 : 0,
              fontStyle: dense ? 'italic' : 'normal',
              fontSize: dense ? 10 : 12,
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
              smooth: false,
              connectNulls: false,
              symbol: 'circle',
              symbolSize: dense ? 6 : 8,
              data: gap.solid,
              label: this.buildRateLabelOption(),
              labelLayout: { hideOverlap: true },
              lineStyle: { color: lineColor, width: 2, type: 'solid' },
              itemStyle: { color: lineColor, borderColor: '#fff', borderWidth: 1 },
              areaStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  { offset: 0, color: 'rgba(245, 166, 35, 0.28)' },
                  { offset: 1, color: 'rgba(245, 166, 35, 0)' },
                ]),
              },
              z: 2,
            },
            ...this.buildDashedSeriesList(lineColor, gap.dashedSegments),
          ],
        },
        { notMerge: true }
      )
    },
    renderDefectChart(domId, categories, values) {
      const chart = this.ensureChart(domId)
      if (!chart) return
      const count = (categories && categories.length) || 0
      const hasPoint = (values || []).some((v) => Number(v) > 0)
      if (!count || !hasPoint) {
        chart.clear()
        chart.setOption(
          {
            title: {
              text: this.$t('UI.暂无数据'),
              left: 'center',
              top: 'middle',
              textStyle: { color: '#909399', fontSize: 13, fontWeight: 'normal' },
            },
          },
          { notMerge: true }
        )
        return
      }
      const needZoom = count > RATE_WINDOW_DAYS
      const dense = (needZoom ? RATE_WINDOW_DAYS : count) > RATE_LABEL_DENSE
      const barCount = Math.max(needZoom ? RATE_WINDOW_DAYS : count, 1)
      const barMaxWidth = Math.round(Math.max(28, Math.min(96, 680 / barCount)))
      const barWidth = barCount <= 4 ? '72%' : barCount <= 8 ? '58%' : '46%'
      const barMax = Math.max(...(values || []).map((v) => Number(v) || 0), 1)
      chart.setOption(
        {
          animation: false,
          legend: { show: false },
          tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'shadow' },
            backgroundColor: 'rgba(255,255,255,0.96)',
            borderColor: '#e4e7ed',
            borderWidth: 1,
            textStyle: { color: '#303133', fontSize: 12 },
          },
          grid: {
            left: 42,
            right: 16,
            top: 36,
            bottom: needZoom ? 44 : dense ? 38 : 28,
          },
          dataZoom: this.buildRateDataZoom(count),
          xAxis: {
            type: 'category',
            boundaryGap: true,
            data: categories,
            axisTick: { show: false },
            axisLine: { lineStyle: { color: '#dcdfe6' } },
            axisLabel: {
              color: '#606266',
              fontSize: dense ? 10 : 11,
              hideOverlap: true,
              interval: dense ? 'auto' : 0,
              rotate: dense ? 40 : 0,
              fontStyle: dense ? 'italic' : 'normal',
            },
          },
          yAxis: {
            type: 'value',
            min: 0,
            max: Math.ceil(barMax * 1.28) || 1,
            splitNumber: 4,
            axisLine: { show: false },
            axisTick: { show: false },
            axisLabel: { color: '#909399', fontSize: 11 },
            splitLine: { lineStyle: { color: '#eef1f6', type: 'dashed' } },
          },
          series: [
            {
              name: this.$t('UI.不良产品数统计'),
              type: 'bar',
              barMaxWidth,
              barWidth,
              data: values,
              itemStyle: {
                color: DEFECT_BAR_COLOR,
                borderRadius: [4, 4, 0, 0],
              },
              label: {
                show: true,
                position: 'top',
                distance: 4,
                color: '#303133',
                fontSize: 11,
                fontWeight: 600,
                formatter: (params) => {
                  if (params.value == null || Number(params.value) <= 0) return ''
                  return params.value
                },
              },
              labelLayout: { hideOverlap: true },
            },
          ],
        },
        { notMerge: true }
      )
    },
  },
}

function emptyRow() {
  return { dates: [], rates: [], defectDates: [], defects: [] }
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
