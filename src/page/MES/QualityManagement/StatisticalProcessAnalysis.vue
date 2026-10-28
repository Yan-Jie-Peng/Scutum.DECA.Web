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
              :selectOnly="true"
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
            class="spc-export-btn"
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
            <div
              class="metric-card"
              v-for="card in metricCards"
              :key="card.key"
              :class="['tone-' + (card.tone || 'neutral')]"
            >
              <div class="metric-label">{{ card.label }}</div>
              <div class="metric-value" :class="card.cls">{{ card.value }}</div>
              <div v-if="card.hint" class="metric-hint">{{ card.hint }}</div>
            </div>
          </div>

          <div class="charts-row">
            <div class="left-col">
              <div class="panel-title">
                <span>{{ $t('UI.XbarR控制图') }}</span>
                <span class="panel-hint">{{ $t('UI.横轴') }}：{{ $t('UI.样本序号') }}</span>
                <span class="sigma-legend">
                  <i class="zone-swatch zone-c"></i>±1σ
                  <i class="zone-swatch zone-b"></i>±2σ
                  <i class="zone-swatch zone-a"></i>±3σ
                </span>
                <span class="ooc-legend">
                  <i class="ooc-dot"></i>{{ $t('UI.失控') }}
                </span>
              </div>
              <div class="chart-sub-title">{{ $t('UI.Xbar图') }}</div>
              <div id="spc-xbar-chart" class="chart-box chart-half"></div>
              <div class="chart-sub-title">{{ $t('UI.R图') }}</div>
              <div id="spc-r-chart" class="chart-box chart-half"></div>
            </div>
            <div class="right-col">
              <div class="panel-title">{{ $t('UI.尺寸分布直方图') }}</div>
              <div id="spc-hist-chart" class="chart-box chart-hist"></div>
              <div class="cap-title">{{ $t('UI.过程能力指数') }}</div>
              <div class="cap-grid">
                <div
                  v-for="row in capabilityRows"
                  :key="row.name"
                  class="cap-card"
                  :class="'level-' + row.level"
                >
                  <div class="cap-name">{{ row.name }}</div>
                  <div class="cap-value">{{ row.value }}</div>
                  <div class="cap-level">{{ row.levelText }}</div>
                </div>
              </div>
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
      const rateNum = s.DefectRate == null || s.DefectRate === undefined ? null : Number(s.DefectRate)
      const rate = rateNum == null ? '—' : (rateNum * 100).toFixed(2) + '%'
      const ng = s.UnqualifiedCount != null ? Number(s.UnqualifiedCount) : 0
      let rateTone = 'neutral'
      let rateCls = ''
      if (rateNum != null) {
        if (rateNum > 0) {
          rateTone = 'warn'
          rateCls = 'warn'
        } else {
          rateTone = 'ok'
          rateCls = 'ok'
        }
      }
      return [
        {
          key: 'total',
          label: this.$t('UI.样本总数'),
          value: s.TotalCount != null ? s.TotalCount : '—',
          cls: '',
          tone: 'neutral',
          hint: '',
        },
        {
          key: 'ok',
          label: this.$t('UI.合格数'),
          value: s.QualifiedCount != null ? s.QualifiedCount : '—',
          cls: 'ok',
          tone: 'ok',
          hint: '',
        },
        {
          key: 'ng',
          label: this.$t('UI.不合格数'),
          value: s.UnqualifiedCount != null ? s.UnqualifiedCount : '—',
          cls: ng > 0 ? 'ng' : '',
          tone: ng > 0 ? 'ng' : 'neutral',
          hint: '',
        },
        {
          key: 'rate',
          label: this.$t('UI.不良率'),
          value: rate,
          cls: rateCls,
          tone: rateTone,
          hint: '',
        },
        {
          key: 'spec',
          label: this.$t('UI.规格范围'),
          value: s.SpecificationRange || '—',
          cls: 'spec',
          tone: 'spec',
          hint: (this.report && this.report.Meta && this.report.Meta.UnitSymbol) || '',
        },
      ]
    },
    capabilityRows() {
      const c = (this.report && this.report.Capability) || {}
      const fmt = (v) => (v === null || v === undefined || v === '' ? '—' : Number(v).toFixed(2))
      const levelOf = (v) => {
        if (v === null || v === undefined || v === '') return { level: 'na', levelText: '—' }
        const n = Number(v)
        if (n >= 1.33) return { level: 'good', levelText: this.$t('UI.充足') }
        if (n >= 1.0) return { level: 'fair', levelText: this.$t('UI.临界') }
        return { level: 'poor', levelText: this.$t('UI.不足') }
      }
      return ['Cp', 'Cpk', 'Pp', 'Ppk'].map((name) => {
        const raw = c[name]
        const lv = levelOf(raw)
        return { name, value: fmt(raw), ...lv }
      })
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
      ; (this.chartInstances || []).forEach((c) => {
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
    // 控制图统一精度：展示、色带、失控判定、坐标轴共用
    spcDigits() {
      return 3
    },
    formatNum(v, digits = 3) {
      if (v === null || v === undefined || v === '') return null
      return Number(Number(v).toFixed(digits))
    },
    formatSpc(v) {
      return this.formatNum(v, this.spcDigits())
    },
    /** 与图上 UCL/LCL 同一精度再比较，避免标签显示 0.05、判定却按 0.047x */
    isOutOfControl(value, ucl, lcl) {
      const v = this.formatSpc(value)
      if (v == null) return false
      const u = ucl != null ? this.formatSpc(ucl) : null
      const l = lcl != null ? this.formatSpc(lcl) : null
      if (u != null && v > u) return true
      if (l != null && v < l) return true
      return false
    },
    /**
     * 控制限按 ±3σ 时，上下侧分别反推 σ，避免 UCL/LCL 不对称（如 R 图 LCL=0）时
     * 平均 σ 导致色带越过控制限或与红线留缝。
     */
    resolveSigmaSides(seriesDto) {
      if (!seriesDto) return null
      const cl = seriesDto.Cl != null ? Number(seriesDto.Cl) : null
      if (cl == null || Number.isNaN(cl)) return null
      const ucl = seriesDto.Ucl != null ? Number(seriesDto.Ucl) : null
      const lcl = seriesDto.Lcl != null ? Number(seriesDto.Lcl) : null
      let up = ucl != null && !Number.isNaN(ucl) ? (ucl - cl) / 3 : null
      let down = lcl != null && !Number.isNaN(lcl) ? (cl - lcl) / 3 : null
      if (up != null && !(up > 0)) up = null
      if (down != null && !(down > 0)) down = null
      if (up == null && down != null) up = down
      if (down == null && up != null) down = up
      if (up == null || down == null) return null
      return { cl, ucl, lcl, up, down }
    },
    collectCategoryIndexes(...seriesList) {
      const set = new Set()
        ; (seriesList || []).forEach((seriesDto) => {
          ; ((seriesDto && seriesDto.Points) || []).forEach((p) => {
            if (p && p.Index != null) set.add(p.Index)
          })
        })
      return Array.from(set).sort((a, b) => Number(a) - Number(b))
    },
    buildControlOption(title, seriesDto, lineColor, categoryIndexes, options = {}) {
      const showSigmaBands = options.showSigmaBands !== false
      const showControlLimits = options.showControlLimits !== false
      const digits = this.spcDigits()
      const pts = (seriesDto && seriesDto.Points) || []
      const byIndex = new Map()
      pts.forEach((p) => {
        if (p && p.Index != null) byIndex.set(p.Index, p)
      })
      // 与 X̄ / R 共用同一套样本序号，避免 R 图（移动极差常从第 2 点起）只剩一个刻度
      const xs =
        categoryIndexes && categoryIndexes.length ? categoryIndexes.slice() : pts.map((p) => p.Index)

      // 先算控制限（展示用），再按同一数值判失控 / 画色带
      const sides = this.resolveSigmaSides(seriesDto)
      const clY = sides ? this.formatSpc(sides.cl) : this.formatSpc(seriesDto && seriesDto.Cl)
      const uclY =
        sides && sides.ucl != null
          ? this.formatSpc(sides.ucl)
          : this.formatSpc(seriesDto && seriesDto.Ucl)
      const lclY =
        sides && sides.lcl != null
          ? this.formatSpc(sides.lcl)
          : this.formatSpc(seriesDto && seriesDto.Lcl)

      const pointData = xs.map((idx) => {
        const p = byIndex.get(idx)
        if (!p || p.Value === null || p.Value === undefined || p.Value === '') {
          return { value: null, ooc: false, symbolSize: 0, itemStyle: { opacity: 0 } }
        }
        const value = this.formatSpc(p.Value)
        // 只跟图上这条 UCL/LCL 比，不用原始未四舍五入的后端浮点；R 图不展示控制限时也不标失控
        const ooc = showControlLimits && this.isOutOfControl(value, uclY, lclY)
        return {
          value,
          ooc,
          symbolSize: ooc ? 11 : 6,
          itemStyle: ooc
            ? { color: '#f56c6c', borderColor: '#fff', borderWidth: 2, shadowBlur: 4, shadowColor: 'rgba(245,108,108,0.45)' }
            : { color: lineColor },
        }
      })

      const fmtLimitLabel = (name, y) => {
        if (y == null) return name
        return `${name} ${Number(y).toFixed(digits)}`
      }
      const markLabel = (name, y, pos) => ({
        formatter: () => fmtLimitLabel(name, y),
        position: pos || 'end',
        distance: 4,
        color: '#606266',
        fontSize: 11,
      })
      const markLineData = []
      if (showControlLimits && uclY != null) {
        markLineData.push({
          name: 'UCL',
          yAxis: uclY,
          lineStyle: { color: '#f56c6c', type: 'solid', width: 1 },
          label: markLabel('UCL', uclY, 'end'),
        })
      }
      if (showControlLimits && clY != null) {
        markLineData.push({
          name: 'CL',
          yAxis: clY,
          lineStyle: { color: '#67c23a', type: 'dashed', width: 1 },
          label: markLabel('CL', clY, 'end'),
        })
      }
      if (showControlLimits && lclY != null) {
        markLineData.push({
          name: 'LCL',
          yAxis: lclY,
          lineStyle: { color: '#f56c6c', type: 'solid', width: 1 },
          label: markLabel('LCL', lclY, 'end'),
        })
      }
      // 色带：用已取整的 cl/ucl/lcl 三等分，外沿与红线同值（R 图不画）
      const bandRows = []
      if (showSigmaBands && clY != null && (uclY != null || lclY != null)) {
        const spanUp = uclY != null ? uclY - clY : null
        const spanDn = lclY != null ? clY - lclY : null
        const u1 = spanUp != null ? this.formatSpc(clY + spanUp / 3) : null
        const u2 = spanUp != null ? this.formatSpc(clY + (2 * spanUp) / 3) : null
        const d1 = spanDn != null ? this.formatSpc(clY - spanDn / 3) : null
        const d2 = spanDn != null ? this.formatSpc(clY - (2 * spanDn) / 3) : null
        const pushBand = (yLow, yHigh, color) => {
          if (yLow == null || yHigh == null || !(yLow < yHigh)) return
          bandRows.push({ yLow, yHigh, color })
        }
        const cGreen = 'rgba(103, 194, 58, 0.28)'
        const cOrange = 'rgba(230, 162, 60, 0.26)'
        const cRed = 'rgba(245, 108, 108, 0.28)'
        pushBand(lclY, d2, cRed)
        pushBand(d2, d1, cOrange)
        pushBand(d1, u1, cGreen)
        pushBand(u1, u2, cOrange)
        pushBand(u2, uclY, cRed)
      }

      // Y 轴：有控制限时包住 UCL/LCL；R 图仅按数据点
      const yValues = pointData.map((d) => d.value).filter((v) => v != null)
      if (showControlLimits) {
        if (clY != null) yValues.push(clY)
        if (uclY != null) yValues.push(uclY)
        if (lclY != null) yValues.push(lclY)
      }
      let axisMin = yValues.length ? Math.min.apply(null, yValues) : 0
      let axisMax = yValues.length ? Math.max.apply(null, yValues) : 1
      const span = axisMax - axisMin
      // 无控制限时多留顶空，避免「顶部分割线 + 绘图区上沿」叠成两条线
      const padRatio = showControlLimits ? 0.08 : 0.18
      const pad = span > 0 ? span * padRatio : Math.max(Math.abs(axisMax) * 0.02, 0.001)
      axisMin -= pad
      axisMax += pad
      if ((showControlLimits && lclY != null && lclY >= 0 && axisMin < 0) || (!showControlLimits && axisMin < 0)) {
        axisMin = 0
      }

      const oocLabel = this.$t('UI.失控')
      const inLabel = this.$t('UI.受控')
      const seriesName = String(title || '')
        .replace(/X\u0304/g, 'X-bar')
        .replace(/X̄/g, 'X-bar')

      // 色带用 markArea + 明确 x/y；勿用 custom 双维数据（会污染 Y 轴，导致线标 0.046 却画到 0.05 上方）
      const xFirst = xs.length ? xs[0] : 0
      const xLast = xs.length ? xs[xs.length - 1] : 0
      const markAreaData = bandRows.map((b) => [
        {
          name: '',
          xAxis: xFirst,
          yAxis: b.yLow,
          itemStyle: { color: b.color },
          label: { show: false },
        },
        {
          xAxis: xLast,
          yAxis: b.yHigh,
        },
      ])

      return {
        tooltip: {
          trigger: 'axis',
          formatter: (params) => {
            const list = (Array.isArray(params) ? params : [params]).filter(
              (p) => p && p.seriesName !== '_spc_bands'
            )
            const p = list[0]
            if (!p) return ''
            const d = p.data || {}
            if (d.value == null) {
              return `${this.$t('UI.样本序号')} ${p.name}<br/>${title}: —`
            }
            const status = showControlLimits ? `<br/>${d.ooc ? oocLabel : inLabel}` : ''
            const limitHint =
              showControlLimits && (uclY != null || lclY != null)
                ? `<br/>UCL ${uclY != null ? Number(uclY).toFixed(digits) : '—'} / LCL ${
                    lclY != null ? Number(lclY).toFixed(digits) : '—'
                  }`
                : ''
            return `${this.$t('UI.样本序号')} ${p.name}<br/>${title}: <b>${Number(d.value).toFixed(
              digits
            )}</b>${limitHint}${status}`
          },
        },
        grid: {
          left: 8,
          right: showControlLimits ? 88 : 28,
          top: 12,
          bottom: 8,
          containLabel: true,
        },
        xAxis: {
          type: 'category',
          data: xs,
          boundaryGap: false,
          axisLabel: { hideOverlap: true, margin: 8 },
          axisTick: { alignWithLabel: true },
        },
        yAxis: {
          type: 'value',
          min: axisMin,
          max: axisMax,
          scale: false,
          splitLine: { show: true, lineStyle: { color: '#ebeef5', type: 'solid' } },
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: {
            formatter: (val) => Number(val).toFixed(digits),
          },
        },
        series: [
          ...(markAreaData.length
            ? [
                {
                  // 无空点的参考线，专门承载色带，避免首点 null 裁切 markArea
                  name: '_spc_bands',
                  type: 'line',
                  silent: true,
                  tooltip: { show: false },
                  showSymbol: false,
                  legendHoverLink: false,
                  data: xs.map(() => (clY != null ? clY : axisMin)),
                  lineStyle: { opacity: 0, width: 0 },
                  z: 0,
                  markArea: {
                    silent: true,
                    z: 0,
                    data: markAreaData,
                  },
                },
              ]
            : []),
          {
            name: seriesName,
            type: 'line',
            data: pointData,
            connectNulls: false,
            showSymbol: true,
            symbol: 'circle',
            z: 3,
            lineStyle: { color: lineColor, width: 2 },
            // 显式空 data，避免 setOption 合并时残留旧 UCL/CL/LCL
            markLine: {
              silent: true,
              symbol: 'none',
              z: 2,
              precision: digits,
              data: markLineData,
            },
            markArea: { data: [] },
          },
        ],
      }
    },
    renderCharts() {
      this.disposeCharts()
      if (!this.hasReportData) return
      const unit = (this.report.Meta && this.report.Meta.UnitSymbol) || 'mm'
      const categoryIndexes = this.collectCategoryIndexes(this.report.XBarChart, this.report.RChart)
      const xChart = this.initChart('spc-xbar-chart')
      const rChart = this.initChart('spc-r-chart')
      const hChart = this.initChart('spc-hist-chart')
      const setChartOption = (chart, option) => {
        if (!chart || !option) return
        chart.setOption(option, { notMerge: true })
      }
      if (xChart) {
        setChartOption(
          xChart,
          this.buildControlOption(this.$t('UI.Xbar图'), this.report.XBarChart, '#409eff', categoryIndexes)
        )
      }
      if (rChart) {
        setChartOption(
          rChart,
          this.buildControlOption(this.$t('UI.R图'), this.report.RChart, '#67c23a', categoryIndexes, {
            showSigmaBands: false,
            showControlLimits: false,
          })
        )
      }
      if (hChart) this.renderHistogram(hChart, unit)
      this.$nextTick(() => this.onResize())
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
          top: 4,
          right: 8,
        },
        grid: { left: 12, right: 48, top: 40, bottom: 12, containLabel: true },
        xAxis: {
          type: 'value',
          name: unit,
          nameLocation: 'end',
          nameGap: 8,
          scale: true,
          nameTextStyle: { padding: [0, 0, 0, 4] },
        },
        yAxis: {
          type: 'value',
          name: this.$t('UI.频数'),
          nameTextStyle: { padding: [0, 0, 0, 4] },
        },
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
              label: { formatter: '{b}', position: 'insideEndTop' },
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
      ; (this.chartInstances || []).forEach((c) => {
        try {
          c.resize()
        } catch (e) {
          /* ignore */
        }
      })
    },
    exportPng() {
      if (!this.hasReportData || !this.$refs.reportArea) {
        this.$message.warning(this.$t('UI.暂无数据'))
        return
      }
      this.exporting = true
      this.$nextTick(() => {
        this.onResize()
        window.setTimeout(() => {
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
        }, 80)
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
  background: #fff;
  box-sizing: border-box;
}
.spc-report-page :deep(.search-toolbar-actions) {
  gap: 8px;
  margin-left: 0;
  flex-wrap: wrap;
  align-items: center;
}
.spc-report-page :deep(.search-toolbar-actions .el-button),
.spc-report-page :deep(.search-toolbar-actions .search-toolbar-query-btn) {
  margin-left: 0 !important;
  height: 28px;
}
.spc-report-page :deep(.search-toolbar-actions .el-select),
.spc-report-page :deep(.search-toolbar-actions .el-date-editor) {
  height: 28px;
}
.spc-report-page :deep(.search-toolbar-actions .el-select .el-input__wrapper),
.spc-report-page :deep(.search-toolbar-actions .el-date-editor .el-input__wrapper) {
  min-height: 28px;
  height: 28px;
}
.spc-inventory-select {
  width: 220px;
  float: none;
  margin-right: 0;
}
.spc-inventory-select :deep(.search-out) {
  height: 28px;
}
.page-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 8px 0 12px;
}
.state-panel {
  flex: 1;
  min-height: 240px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.report-area {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background: #fff;
}
.spc-export-btn {
  margin-left: 4px !important;
}
.metric-row {
  flex: 0 0 auto;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
  margin-bottom: 12px;
}
.metric-card {
  position: relative;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  padding: 10px 14px 10px 16px;
  background: #fff;
  min-width: 0;
  overflow: hidden;
}
.metric-card::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: #dcdfe6;
}
.metric-card.tone-ok::before {
  background: #67c23a;
}
.metric-card.tone-ng::before,
.metric-card.tone-warn::before {
  background: #f56c6c;
}
.metric-card.tone-spec::before {
  background: #409eff;
}
.metric-card.tone-ok {
  background: #f0f9eb;
  border-color: #e1f3d8;
}
.metric-card.tone-ng,
.metric-card.tone-warn {
  background: #fef0f0;
  border-color: #fde2e2;
}
.metric-card.tone-spec {
  background: #ecf5ff;
  border-color: #d9ecff;
}
.metric-label {
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
  letter-spacing: 0.02em;
}
.metric-value {
  font-size: 22px;
  font-weight: 600;
  color: #303133;
  line-height: 1.25;
  word-break: break-all;
}
.metric-value.ok {
  color: #67c23a;
}
.metric-value.ng,
.metric-value.warn {
  color: #f56c6c;
}
.metric-value.spec {
  font-size: 18px;
  color: #409eff;
}
.metric-hint {
  margin-top: 2px;
  font-size: 12px;
  color: #909399;
}
.charts-row {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 12px;
}
.left-col,
.right-col {
  min-height: 0;
  display: flex;
  flex-direction: column;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  padding: 8px 10px 10px;
  background: #fff;
  box-sizing: border-box;
}
.panel-title,
.cap-title {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 12px;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin: 2px 0 6px;
}
.panel-hint {
  font-size: 12px;
  font-weight: 400;
  color: #909399;
}
.chart-sub-title {
  flex: 0 0 auto;
  font-size: 13px;
  font-weight: 600;
  color: #303133;
  line-height: 1.6;
  padding: 6px 0 4px 2px;
  overflow: visible;
}
.sigma-legend {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 400;
  color: #606266;
}
.zone-swatch {
  display: inline-block;
  width: 12px;
  height: 10px;
  border-radius: 2px;
  margin-right: -2px;
}
.zone-swatch.zone-c {
  background: rgba(103, 194, 58, 0.45);
}
.zone-swatch.zone-b {
  background: rgba(230, 162, 60, 0.5);
}
.zone-swatch.zone-a {
  background: rgba(245, 108, 108, 0.35);
}
.ooc-legend {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 400;
  color: #f56c6c;
}
.ooc-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #f56c6c;
  box-shadow: 0 0 0 2px rgba(245, 108, 108, 0.25);
}
.chart-box {
  width: 100%;
  min-height: 0;
}
.chart-half {
  flex: 1;
  min-height: 160px;
}
.chart-hist {
  flex: 1.2;
  min-height: 160px;
}
.cap-grid {
  flex: 0 0 auto;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin-top: 4px;
}
.cap-card {
  border: 1px solid #ebeef5;
  border-radius: 6px;
  padding: 8px 6px;
  text-align: center;
  background: #fafafa;
  min-width: 0;
}
.cap-card.level-good {
  background: #f0f9eb;
  border-color: #e1f3d8;
}
.cap-card.level-fair {
  background: #fdf6ec;
  border-color: #faecd8;
}
.cap-card.level-poor {
  background: #fef0f0;
  border-color: #fde2e2;
}
.cap-name {
  font-size: 12px;
  color: #909399;
}
.cap-value {
  margin: 4px 0 2px;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  line-height: 1.2;
}
.cap-card.level-good .cap-value {
  color: #67c23a;
}
.cap-card.level-fair .cap-value {
  color: #e6a23c;
}
.cap-card.level-poor .cap-value {
  color: #f56c6c;
}
.cap-level {
  font-size: 11px;
  color: #909399;
}
.cap-card.level-good .cap-level {
  color: #67c23a;
}
.cap-card.level-fair .cap-level {
  color: #e6a23c;
}
.cap-card.level-poor .cap-level {
  color: #f56c6c;
}
@media (max-width: 1200px) {
  .page-body {
    overflow: auto;
  }
  .report-area {
    flex: none;
    min-height: auto;
  }
  .metric-row {
    grid-template-columns: repeat(2, 1fr);
  }
  .charts-row {
    grid-template-columns: 1fr;
    flex: none;
    min-height: auto;
  }
  .chart-half {
    height: 240px;
    flex: none;
  }
  .chart-hist {
    height: 260px;
    flex: none;
  }
  .cap-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
