<template>
  <div v-dialogDrag  class="container or-page">
    <SearchToolbar :title="$t('UI.开动率统计')" :show-quick="false" :show-query="false" :show-refresh="false">
      <template #actions>
        <div style="margin-right:8px;width:160px">
          <el-date-picker
            style="width:100%"
            v-model="searchData.QueryDate"
            type="date"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            :placeholder="$t('UI.请选择日期')"
            :clearable="false"
          />
        </div>
        <div class="t-search-out1" style="width:160px;margin-right:8px">
          <el-select
            v-model="searchData.WorkCenterId"
            :placeholder="$t('UI.生产中心')"
            filterable
            clearable
            style="width:100%"
          >
            <el-option
              v-for="item in areaWorkCenterList"
              :key="item.WorkCenterId"
              :value="item.WorkCenterId"
              :label="item.WorkCenterName"
            />
          </el-select>
        </div>
        <el-button class="search-toolbar-query-btn" type="primary" plain @click="refreshSearch">
          {{ $t('UI.查询') }}
        </el-button>
      </template>
    </SearchToolbar>

    <el-tabs
      v-if="AreaList.length > 0"
      v-model="activeAreaId"
      class="area-tabs"
      @tab-change="onAreaTabChange"
    >
      <el-tab-pane
        v-for="area in AreaList"
        :key="getAreaId(area)"
        :label="area.AreaName"
        :name="String(getAreaId(area))"
      />
    </el-tabs>

    <div class="or-content" v-loading="loading">
      <div class="or-top">
        <div class="or-top-left">
          <div class="or-hero">
            <div class="or-ring" id="or_chart_ring"></div>
            <div class="or-hero-right">
              <div class="or-hero-label">{{ $t('UI.生产机台数') }}</div>
              <div class="or-hero-value">
                {{ summary.machineCount }}<span class="or-hero-unit">{{ $t('UI.台') }}</span>
              </div>
              <div class="or-hero-sub">
                {{ $t('UI.生产时长') }}：{{ formatHour(summary.prodSec) }} / {{ formatHour(summary.activeSec) }}
              </div>
            </div>
          </div>
          <div class="or-status-grid">
            <div class="or-status-card">
              <div class="or-status-icon" style="color:#32ce7b;background:rgba(50,206,123,0.12)">
                <i class="scutumfont scutum-kaishi"></i>
              </div>
              <div class="or-status-meta">
                <div class="or-status-label">{{ $t('UI.生产时长') }}</div>
                <div class="or-status-value">{{ formatHour(summary.prodSec) }}</div>
              </div>
            </div>
            <div class="or-status-card">
              <div class="or-status-icon" style="color:#f5a623;background:rgba(245,166,35,0.12)">
                <i class="scutumfont scutum-dengdai"></i>
              </div>
              <div class="or-status-meta">
                <div class="or-status-label">{{ $t('UI.待机时长') }}</div>
                <div class="or-status-value">{{ formatHour(summary.standbySec) }}</div>
              </div>
            </div>
            <div class="or-status-card">
              <div class="or-status-icon" style="color:#ff5a5f;background:rgba(255,90,95,0.12)">
                <i class="scutumfont scutum-guzhangzhuangtai"></i>
              </div>
              <div class="or-status-meta">
                <div class="or-status-label">{{ $t('UI.故障时长') }}</div>
                <div class="or-status-value">{{ formatHour(summary.faultSec) }}</div>
              </div>
            </div>
            <div class="or-status-card">
              <div class="or-status-icon" style="color:#8b7cf6;background:rgba(139,124,246,0.12)">
                <i class="scutumfont scutum-guanbi"></i>
              </div>
              <div class="or-status-meta">
                <div class="or-status-label">{{ $t('UI.停机时长') }}</div>
                <div class="or-status-value">{{ formatHour(summary.downSec) }}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="or-top-right">
          <div class="or-section-head">
            <div class="or-section-title">{{ $t('UI.开动率趋势') }}</div>
            <el-radio-group v-model="trendType" size="small" @change="onTrendTypeChange">
              <el-radio-button label="day">{{ $t('UI.日趋势') }}</el-radio-button>
              <el-radio-button label="week">{{ $t('UI.周趋势') }}</el-radio-button>
              <el-radio-button label="month">{{ $t('UI.月趋势') }}</el-radio-button>
            </el-radio-group>
          </div>
          <div class="or-trend" id="or_chart_trend"></div>
        </div>
      </div>

      <div class="or-detail-panel" ref="detailPanel">
        <div class="or-section-head" ref="detailHead">
          <div class="or-section-title">{{ $t('UI.开动率详情') }}</div>
        </div>
        <el-table
          ref="detailTable"
          :data="detailList"
          border
          v-loading="detailLoading"
          header-cell-class-name="table-header"
          :empty-text="$t('UI.没有数据')"
          :height="detailTableHeight"
          show-summary
          :summary-method="getSummaries"
          sum-text=""
        >
          <el-table-column prop="WorkCenterName" :label="$t('UI.生产中心')" min-width="160">
            <template #default="{ row }">
              <span class="or-machine or-machine-link" @click="openStatusTimeline(row)">{{ row.WorkCenterName }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="prodText" :label="$t('UI.生产时长')" min-width="110" align="right" />
          <el-table-column prop="standbyText" :label="$t('UI.待机时长')" min-width="110" align="right" />
          <el-table-column prop="faultText" :label="$t('UI.故障时长')" min-width="110" align="right" />
          <el-table-column prop="downText" :label="$t('UI.停机时长')" min-width="110" align="right" />
          <el-table-column prop="rate" :label="$t('UI.开动率')" min-width="200">
            <template #default="{ row }">
              <div class="or-rate-cell">
                <div class="or-rate-bar">
                  <div class="or-rate-bar-inner" :style="{ width: row.rate + '%' }"></div>
                </div>
                <span class="or-rate-text">{{ row.rateText }}</span>
              </div>
            </template>
          </el-table-column>
        </el-table>
        <div class="or-pagination" ref="detailPager">
          <el-pagination
            small
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="searchData.PageIndex"
            :page-sizes="[20, 30, 40, 50]"
            :page-size="searchData.PageSize"
            layout="total, sizes, prev, pager, next"
            :total="TotalCount"
          />
        </div>
      </div>
    </div>

    <el-dialog
      v-dialogDrag
      class="dialog-large or-timeline-dialog"
      :title="timelineDialogTitle"
      v-model="timelineVisible"
      :close-on-click-modal="false"
      width="90%"
      top="3vh"
    >
      <div v-loading="timelineLoading" class="or-timeline-body">
        <div class="or-timeline-summary">
          <span class="or-timeline-summary-item">
            <i class="or-timeline-dot" style="background:#32ce7b"></i>
            {{ $t('UI.生产时长') }}：{{ timelineSummary.prodText }}
          </span>
          <span class="or-timeline-summary-item">
            <i class="or-timeline-dot" style="background:#f5a623"></i>
            {{ $t('UI.待机时长') }}：{{ timelineSummary.standbyText }}
          </span>
          <span class="or-timeline-summary-item">
            <i class="or-timeline-dot" style="background:#ff5a5f"></i>
            {{ $t('UI.故障时长') }}：{{ timelineSummary.faultText }}
          </span>
          <span class="or-timeline-summary-item">
            <i class="or-timeline-dot" style="background:#8b7cf6"></i>
            {{ $t('UI.停机时长') }}：{{ timelineSummary.downText }}
          </span>
        </div>
        <div class="or-timeline-axis">
          <span v-for="h in 25" :key="'tick-' + (h - 1)" class="or-timeline-tick" :style="{ left: ((h - 1) / 24) * 100 + '%' }">
            {{ h - 1 }}
          </span>
        </div>
        <div class="or-timeline-track">
          <el-tooltip
            v-for="(seg, idx) in timelineSegments"
            :key="'seg-' + idx"
            effect="dark"
            placement="top"
            :content="seg.tip"
          >
            <div
              class="or-timeline-seg"
              :style="{ left: seg.leftPct + '%', width: seg.widthPct + '%', background: seg.color }"
            />
          </el-tooltip>
          <div v-if="!timelineLoading && !timelineSegments.length" class="or-timeline-empty">
            {{ $t('UI.暂无数据') }}
          </div>
        </div>
        <div class="or-timeline-table-wrap">
          <el-table
            class="or-timeline-table"
            :data="timelineRows"
            border
            height="100%"
            header-cell-class-name="table-header"
            :empty-text="timelineLoading ? ' ' : $t('UI.暂无数据')"
          >
            <el-table-column prop="beginText" :label="$t('UI.开始时间')" min-width="160" align="center" />
            <el-table-column prop="endText" :label="$t('UI.结束时间')" min-width="160" align="center" />
            <el-table-column :label="$t('UI.运行状态')" min-width="120" align="center">
              <template #default="{ row }">
                <div class="tag-status" :class="row.tagClass">{{ row.statusText }}</div>
              </template>
            </el-table-column>
            <el-table-column prop="durationText" :label="$t('UI.时长')" min-width="120" align="center" />
          </el-table>
        </div>
      </div>
      <template #footer>
        <el-button class="dialog-footer-cancel" @click="timelineVisible = false">{{ $t('UI.取消') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
let echarts = require('echarts')

const OR_STATUS_META = {
  3010: { key: 'standby', color: '#f5a623', labelKey: 'UI.待机', tag: 'tag-status-orange' },
  3020: { key: 'prod', color: '#32ce7b', labelKey: 'UI.生产', tag: 'tag-status-green' },
  3030: { key: 'fault', color: '#ff5a5f', labelKey: 'UI.故障', tag: 'tag-status-red' },
  3040: { key: 'down', color: '#8b7cf6', labelKey: 'UI.停机', tag: 'tag-status-purple' },
}

export default {
  name: 'OperatingRate',
  data() {
    const today = this.$moment().format('YYYY-MM-DD')
    return {
      loading: false,
      detailLoading: false,
      AreaList: [],
      activeAreaId: '',
      WorkCenterList: [],
      searchData: {
        QueryDate: today,
        WorkCenterId: '',
        PageIndex: 1,
        PageSize: 20,
      },
      trendType: 'day',
      TotalCount: 0,
      summary: {
        machineCount: 0,
        rate: 0,
        rateText: '0%',
        prodSec: 0,
        standbySec: 0,
        faultSec: 0,
        downSec: 0,
        activeSec: 0,
      },
      detailList: [],
      detailTableHeight: 200,
      trendLabels: [],
      trendRates: [],
      ringChart: null,
      trendChart: null,
      timelineVisible: false,
      timelineLoading: false,
      timelineRow: null,
      timelineSegments: [],
      timelineRows: [],
      timelineSummary: {
        prodText: '-',
        standbyText: '-',
        faultText: '-',
        downText: '-',
      },
    }
  },
  computed: {
    areaWorkCenterList() {
      const areaId = this.activeAreaId
      if (!areaId) return this.WorkCenterList || []
      return (this.WorkCenterList || []).filter(item => {
        const id = item.AreaId != null ? item.AreaId : item.areaId
        return String(id) === String(areaId)
      })
    },
    timelineLegend() {
      return [
        { key: 'prod', color: '#32ce7b', label: this.$t('UI.生产') },
        { key: 'standby', color: '#f5a623', label: this.$t('UI.待机') },
        { key: 'fault', color: '#ff5a5f', label: this.$t('UI.故障') },
        { key: 'down', color: '#8b7cf6', label: this.$t('UI.停机') },
      ]
    },
    timelineDialogTitle() {
      const row = this.timelineRow
      if (!row) return this.$t('UI.开动率详情')
      const parts = [row.WorkCenterName, this.searchData.QueryDate].filter(Boolean)
      return parts.join(' · ')
    },
  },
  async mounted() {
    await this.getWorkCenterList()
    this.getAreaList()
    window.addEventListener('resize', this.onWindowResize)
    this.$nextTick(() => this.updateDetailTableHeight())
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.onWindowResize)
    this.disposeCharts()
  },
  methods: {
    getAreaId(area) {
      return area.AreaId != null ? area.AreaId : area.areaId
    },
    formatHour(sec) {
      const s = Number(sec) || 0
      const hours = s / 3600
      if (hours >= 0.1) return hours.toFixed(1) + ' h'
      if (s >= 60) return (s / 60).toFixed(1) + ' min'
      return Math.round(s) + ' s'
    },
    rateText(rate) {
      return (Number(rate) || 0).toFixed(1) + '%'
    },
    openStatusTimeline(row) {
      if (!row || !row.WorkCenterId) {
        this.$message.warning(this.$t('UI.暂无数据'))
        return
      }
      if (!this.searchData.QueryDate) {
        this.$message.warning(this.$t('UI.请选择日期'))
        return
      }
      const queryDate = this.searchData.QueryDate
      const dayBegin = this.$moment(queryDate).startOf('day')
      const dayEnd = dayBegin.clone().add(1, 'day')
      this.timelineRow = row
      this.timelineVisible = true
      this.timelineLoading = true
      this.timelineSegments = []
      this.timelineRows = []
      this.timelineSummary = {
        prodText: row.prodText || '-',
        standbyText: row.standbyText || '-',
        faultText: row.faultText || '-',
        downText: row.downText || '-',
      }
      this.$http
        .get('/api/PerfAnalysis/GetOperatingRateDayStatus', {
          workCenterId: row.WorkCenterId,
          queryDate: queryDate,
        })
        .then(res => {
          this.timelineLoading = false
          if (res.status == 200) {
            const data = res.data || {}
            this.timelineSummary = {
              prodText: this.formatHour(data.ProductionDuration),
              standbyText: this.formatHour(data.StandbyDuration),
              faultText: this.formatHour(data.FaultDuration),
              downText: this.formatHour(data.DowntimeDuration),
            }
            const list = Array.isArray(data.Segments) ? data.Segments : []
            const built = this.buildTimelineData(list, dayBegin, dayEnd)
            this.timelineSegments = built.segments
            this.timelineRows = built.rows
          } else {
            this.timelineSegments = []
            this.timelineRows = []
            this.$message.error(this.resMessage(res))
          }
        })
        .catch(() => {
          this.timelineLoading = false
          this.timelineSegments = []
          this.timelineRows = []
        })
    },
    buildTimelineData(list, dayBegin, dayEnd) {
      const dayMs = dayEnd.valueOf() - dayBegin.valueOf()
      if (dayMs <= 0) return { segments: [], rows: [] }
      const segments = []
      const rows = []
        ; (list || []).forEach(item => {
          const meta = OR_STATUS_META[Number(item.EqStatus)]
          if (!meta) return
          const begin = this.$moment(item.PeriodBeginDt)
          const end = this.$moment(item.PeriodEndDt)
          if (!begin.isValid() || !end.isValid() || !end.isAfter(begin)) return
          const durationSec = end.diff(begin, 'seconds', true)
          if (durationSec <= 0) return
          const leftMs = Math.max(0, begin.valueOf() - dayBegin.valueOf())
          const rightMs = Math.min(dayMs, end.valueOf() - dayBegin.valueOf())
          const widthMs = Math.max(0, rightMs - leftMs)
          const leftPct = (leftMs / dayMs) * 100
          const widthPct = Math.max((widthMs / dayMs) * 100, 0.15)
          const durationText = this.formatHour(durationSec)
          const statusText = this.$t(meta.labelKey)
          const tip = [
            statusText,
            begin.format('HH:mm:ss') + ' - ' + end.format('HH:mm:ss'),
            durationText,
          ].join(' · ')
          segments.push({
            leftPct,
            widthPct,
            color: meta.color,
            tip,
          })
          rows.push({
            beginText: begin.format('YYYY-MM-DD HH:mm:ss'),
            endText: end.format('YYYY-MM-DD HH:mm:ss'),
            statusText,
            durationText,
            tagClass: meta.tag,
          })
        })
      return { segments, rows }
    },
    getAreaList() {
      this.$http
        .post(
          '/api/FactoryModel/GetAreaList',
          JSON.stringify({
            filterConditions: [
              { FieldName: 'HasWorkCenter', FieldValues: [true], Operator: 'Equals' },
            ],
            sortConditions: [{ FieldName: 'SortNo', Operator: 'ASC' }],
          })
        )
        .then(res => {
          if (res.status == 200) {
            this.AreaList = res.data.Collection || res.data || []
            if (this.AreaList.length > 0) {
              this.activeAreaId = String(this.getAreaId(this.AreaList[0]))
            }
            this.$nextTick(() => {
              this.updateDetailTableHeight()
              this.getData()
            })
          } else {
            this.$message.error(this.resMessage(res))
            this.$nextTick(() => {
              this.updateDetailTableHeight()
              this.getData()
            })
          }
        })
        .catch(() => {
          this.$nextTick(() => {
            this.updateDetailTableHeight()
            this.getData()
          })
        })
    },
    getWorkCenterList() {
      return new Promise(resolve => {
        this.$http
          .post(
            '/api/FactoryModel/GetWorkCenterList',
            JSON.stringify({
              sortConditions: [
                { FieldName: 'WorkCenterCode', Operator: 'ASC' },
              ],
            })
          )
          .then(res => {
            if (res.status == 200) {
              this.WorkCenterList = res.data.Collection || []
            } else {
              this.$message.error(this.resMessage(res))
            }
            resolve()
          })
          .catch(() => resolve())
      })
    },
    onAreaTabChange() {
      this.searchData.WorkCenterId = ''
      this.searchData.PageIndex = 1
      this.$nextTick(() => this.getData())
    },
    refreshSearch() {
      this.searchData.PageIndex = 1
      this.getData()
    },
    onTrendTypeChange() {
      this.fetchAnalysis()
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val
      this.searchData.PageIndex = 1
      this.fetchDetailList()
    },
    handleCurrentChange(val) {
      this.searchData.PageIndex = val
      this.fetchDetailList()
    },
    buildFilterConditions(includeTrendType) {
      const filters = [
        { FieldName: 'QueryDate', FieldValues: [this.searchData.QueryDate] },
      ]
      if (this.activeAreaId) {
        filters.push({ FieldName: 'AreaId', FieldValues: [String(this.activeAreaId)] })
      }
      if (this.searchData.WorkCenterId) {
        filters.push({
          FieldName: 'WorkCenterId',
          FieldValues: [String(this.searchData.WorkCenterId)],
        })
      }
      if (includeTrendType) {
        filters.push({ FieldName: 'TrendType', FieldValues: [this.trendType || 'day'] })
      }
      return filters
    },
    getData() {
      if (!this.searchData.QueryDate) {
        this.$message.warning(this.$t('UI.请选择日期'))
        return
      }
      this.loading = true
      Promise.all([this.fetchAnalysis(), this.fetchDetailList()])
        .then(() => {
          this.loading = false
          this.$nextTick(() => {
            this.updateDetailTableHeight()
            this.renderRing()
            this.renderTrend()
          })
        })
        .catch(() => {
          this.loading = false
        })
    },
    onWindowResize() {
      this.updateDetailTableHeight()
      this.resizeCharts()
    },
    updateDetailTableHeight() {
      const panel = this.$refs.detailPanel
      if (!panel) return
      const head = this.$refs.detailHead
      const pager = this.$refs.detailPager
      const style = window.getComputedStyle(panel)
      const padY = (parseFloat(style.paddingTop) || 0) + (parseFloat(style.paddingBottom) || 0)
      const headH = head ? head.offsetHeight : 36
      let pagerH = 40
      if (pager) {
        const ps = window.getComputedStyle(pager)
        pagerH =
          pager.offsetHeight +
          (parseFloat(ps.marginTop) || 0) +
          (parseFloat(ps.marginBottom) || 0)
      }
      // 略减高度，避免合计行被面板 overflow 裁成半截
      const h = panel.clientHeight - padY - headH - pagerH - 8
      this.detailTableHeight = h > 160 ? h : 160
      this.$nextTick(() => {
        const table = this.$refs.detailTable
        if (table && typeof table.doLayout === 'function') table.doLayout()
      })
    },
    fetchAnalysis() {
      return this.$http
        .post(
          '/api/PerfAnalysis/GetOperatingRateAnalysis',
          JSON.stringify({
            filterConditions: this.buildFilterConditions(true),
          })
        )
        .then(res => {
          if (res.status == 200) {
            this.applyAnalysis(res.data || {})
          } else {
            this.applyAnalysis({})
            this.$message.error(this.resMessage(res))
          }
        })
        .catch(() => this.applyAnalysis({}))
    },
    fetchDetailList() {
      this.detailLoading = true
      return this.$http
        .post(
          '/api/PerfAnalysis/GetOperatingRateDetailList',
          JSON.stringify({
            filterConditions: this.buildFilterConditions(false),
            pageCondition: {
              PageIndex: this.searchData.PageIndex,
              PageSize: this.searchData.PageSize,
            },
          })
        )
        .then(res => {
          this.detailLoading = false
          if (res.status == 200) {
            const result = res.data || {}
            this.TotalCount = result.TotalCount || 0
            const rows = result.Collection || []
            this.detailList = rows.map(item => {
              const rate = item.Rate != null ? Number(item.Rate) : 0
              return {
                WorkCenterId: item.WorkCenterId,
                WorkCenterName: item.WorkCenterName || item.WorkCenterCode || '-',
                prod: Number(item.ProductionDuration) || 0,
                standby: Number(item.StandbyDuration) || 0,
                fault: Number(item.FaultDuration) || 0,
                down: Number(item.DowntimeDuration) || 0,
                prodText: this.formatHour(item.ProductionDuration),
                standbyText: this.formatHour(item.StandbyDuration),
                faultText: this.formatHour(item.FaultDuration),
                downText: this.formatHour(item.DowntimeDuration),
                rate,
                rateText: this.rateText(rate),
              }
            })
          } else {
            this.TotalCount = 0
            this.detailList = []
            this.$message.error(this.resMessage(res))
          }
        })
        .catch(() => {
          this.detailLoading = false
          this.TotalCount = 0
          this.detailList = []
        })
    },
    applyAnalysis(data) {
      const s = data.Summary || data.summary || {}
      const rate = s.Rate != null ? Number(s.Rate) : 0
      this.summary = {
        machineCount: s.MachineCount != null ? s.MachineCount : 0,
        rate,
        rateText: this.rateText(rate),
        prodSec: Number(s.ProductionDuration) || 0,
        standbySec: Number(s.StandbyDuration) || 0,
        faultSec: Number(s.FaultDuration) || 0,
        downSec: Number(s.DowntimeDuration) || 0,
        activeSec: Number(s.ActiveDuration) || 0,
      }
      const trend = data.Trend || data.trend || []
      this.trendLabels = trend.map(t => t.Label || t.label || '')
      this.trendRates = trend.map(t => {
        const v = t.Rate != null ? Number(t.Rate) : Number(t.rate || 0)
        return parseFloat(v.toFixed(1))
      })
      this.$nextTick(() => {
        this.renderRing()
        this.renderTrend()
      })
    },
    getSummaries({ columns }) {
      const sums = []
      columns.forEach((column, index) => {
        if (index === 0) {
          sums[index] = this.$t('UI.合计')
          return
        }
        if (column.property === 'prodText') {
          sums[index] = this.formatHour(this.summary.prodSec)
          return
        }
        if (column.property === 'standbyText') {
          sums[index] = this.formatHour(this.summary.standbySec)
          return
        }
        if (column.property === 'faultText') {
          sums[index] = this.formatHour(this.summary.faultSec)
          return
        }
        if (column.property === 'downText') {
          sums[index] = this.formatHour(this.summary.downSec)
          return
        }
        if (column.property === 'rate') {
          sums[index] = this.summary.rateText
          return
        }
        sums[index] = ''
      })
      return sums
    },
    disposeCharts() {
      if (this.ringChart) {
        this.ringChart.dispose()
        this.ringChart = null
      }
      const trendEl = document.getElementById('or_chart_trend')
      if (trendEl) {
        const chart = echarts.getInstanceByDom(trendEl)
        if (chart) chart.dispose()
      }
      this.trendChart = null
    },
    resizeCharts() {
      if (this.ringChart) this.ringChart.resize()
      if (this.trendChart) {
        try {
          this.trendChart.resize()
        } catch (_e) { }
      }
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
      const formatVal = val => {
        if (val == null || val === '') return '-'
        if (unit === '%') return val + '%'
        return String(val)
      }
      return {
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'cross',
            label: { backgroundColor: '#6a7985' },
          },
          formatter(params) {
            const list = Array.isArray(params) ? params : [params]
            const item = list[0]
            if (!item) return ''
            return (
              (item.axisValueLabel || item.axisValue || '') +
              '<br/>' +
              item.marker +
              (item.seriesName || seriesName) +
              '：' +
              formatVal(item.value)
            )
          },
        },
        grid: { left: 40, right: 28, top: 32, bottom: 24 },
        xAxis: {
          type: 'category',
          data: xData || [],
          boundaryGap: false,
          axisLabel: { fontSize: 11 },
          axisPointer: { label: { show: true } },
        },
        yAxis: {
          type: 'value',
          splitLine: { lineStyle: { type: 'dashed' } },
          axisLabel: {
            fontSize: 11,
            formatter: unit === '%' ? '{value}%' : '{value}',
          },
          axisPointer: { label: { show: false } },
        },
        series: [
          {
            name: seriesName,
            type: 'line',
            data: yData || [],
            smooth: true,
            symbol: 'circle',
            symbolSize: 8,
            showSymbol: true,
            triggerLineEvent: true,
            lineStyle: { width: 2, color },
            itemStyle: { color },
            label: {
              show: true,
              position: 'top',
              fontSize: 11,
              color: '#666',
              formatter: params => formatVal(params.value),
            },
            emphasis: {
              scale: true,
              focus: 'series',
              itemStyle: {
                color,
                borderColor: '#fff',
                borderWidth: 2,
                shadowBlur: 6,
              },
            },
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
    initTrendChart() {
      const el = document.getElementById('or_chart_trend')
      if (!el) return null
      const old = echarts.getInstanceByDom(el)
      if (old) old.dispose()
      return echarts.init(el)
    },
    renderRing() {
      const el = document.getElementById('or_chart_ring')
      if (!el) return
      if (this.ringChart) this.ringChart.dispose()
      this.ringChart = echarts.init(el)
      const rate = parseFloat((this.summary.rate || 0).toFixed(1))
      this.ringChart.setOption({
        animation: false,
        title: {
          text: rate + '%',
          subtext: this.$t('UI.开动率'),
          left: 'center',
          top: '30%',
          itemGap: 2,
          textStyle: {
            color: '#333',
            fontSize: 20,
            fontWeight: 'bold',
            lineHeight: 24,
          },
          subtextStyle: {
            color: '#8892a6',
            fontSize: 12,
            lineHeight: 16,
          },
        },
        polar: {
          radius: ['72%', '88%'],
          center: ['50%', '50%'],
        },
        angleAxis: {
          max: 100,
          show: false,
          startAngle: 90,
        },
        radiusAxis: {
          type: 'category',
          show: false,
        },
        series: [
          {
            type: 'bar',
            data: [rate],
            coordinateSystem: 'polar',
            roundCap: true,
            barWidth: 14,
            showBackground: true,
            backgroundStyle: { color: '#e8eefc' },
            itemStyle: { color: '#2f6bff' },
          },
        ],
      })
    },
    renderTrend() {
      const el = document.getElementById('or_chart_trend')
      if (!el || !el.clientHeight) return
      const chart = this.initTrendChart()
      if (!chart) return
      this.trendChart = chart
      const option = this.buildLineOption(
        this.trendLabels,
        this.trendRates,
        '%',
        '#2f6bff',
        this.$t('UI.开动率')
      )
      option.yAxis.min = 0
      option.yAxis.max = 100
      chart.setOption(option)
      this.resizeCharts()
    },
  },
}
</script>

<style scoped>
.or-page {
  display: flex;
  flex-direction: column;
  min-height: 0;
  height: 100%;
  box-sizing: border-box;
  overflow: hidden;
}
.or-page :deep(.search-toolbar),
.or-page :deep(.t-search-box) {
  flex-shrink: 0;
}
.area-tabs {
  flex-shrink: 0;
}
.area-tabs :deep(.el-tabs__header) {
  margin-bottom: 10px;
}
.area-tabs :deep(.el-tabs__nav-wrap::after) {
  height: 1px;
}
.area-tabs :deep(.el-tabs__content) {
  display: none;
}

.or-content {
  flex: 1;
  margin-top: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  min-height: 0;
  box-sizing: border-box;
}

.or-top {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
  height: 280px;
  min-height: 280px;
  max-height: 280px;
  flex-shrink: 0;
  box-sizing: border-box;
}

.or-top-left {
  flex: 1;
  width: auto;
  min-width: 340px;
  max-width: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
  height: 100%;
}

.or-top-right {
  flex: 2;
  min-width: 0;
  height: 100%;
  background: #fff;
  border-radius: 4px;
  padding: 12px;
  box-sizing: border-box;
  border: 1px solid #f0f0f0;
  display: flex;
  flex-direction: column;
}

.or-hero {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border-radius: 4px;
  padding: 12px;
  box-sizing: border-box;
  border: 1px solid #f0f0f0;
  flex: 1;
  min-height: 0;
}

.or-ring {
  width: 120px;
  height: 120px;
  flex-shrink: 0;
}

.or-hero-right {
  flex: none;
  min-width: 0;
  margin-left: 35px;
}

.or-hero-label {
  font-size: 13px;
  color: #888;
}

.or-hero-value {
  margin-top: 4px;
  font-size: 30px;
  font-weight: 700;
  color: #2f6bff;
  line-height: 36px;
}

.or-hero-unit {
  font-size: 14px;
  font-weight: 400;
  margin-left: 2px;
}

.or-hero-sub {
  margin-top: 8px;
  font-size: 12px;
  color: #888;
}

.or-status-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  flex-shrink: 0;
}

.or-status-card {
  width: calc(50% - 5px);
  background: #fff;
  border-radius: 4px;
  padding: 12px 10px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  border: 1px solid #f0f0f0;
}

.or-status-icon {
  width: 36px;
  height: 36px;
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
}

.or-status-meta {
  margin-left: 10px;
  min-width: 0;
}

.or-status-label {
  font-size: 12px;
  color: #888;
}

.or-status-value {
  margin-top: 2px;
  font-size: 16px;
  font-weight: 700;
  color: #333;
}

.or-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  flex-shrink: 0;
}

.or-section-title {
  position: relative;
  padding-left: 10px;
  font-size: 14px;
  font-weight: 700;
  color: #333;
}

.or-section-title:before {
  content: '';
  position: absolute;
  left: 0;
  top: 3px;
  bottom: 3px;
  width: 3px;
  border-radius: 2px;
  background: #2f6bff;
}

.or-trend {
  flex: 1;
  min-height: 0;
  width: 100%;
}

.or-detail-panel {
  background: #fff;
  border-radius: 4px;
  padding: 12px;
  box-sizing: border-box;
  border: 1px solid #f0f0f0;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.or-pagination {
  margin-top: 8px;
  display: flex;
  justify-content: flex-end;
  flex-shrink: 0;
}

.or-machine {
  font-weight: 600;
  color: #333;
}

.or-machine-link {
  color: #2f6bff;
  cursor: pointer;
}

.or-machine-link:hover {
  text-decoration: underline;
}

.or-timeline-body {
  flex: 1;
  min-height: 0;
  height: 100%;
  padding: 4px 4px 8px;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.or-timeline-summary {
  display: flex;
  flex-wrap: wrap;
  gap: 16px 24px;
  margin-bottom: 10px;
  padding: 8px 10px;
  background: #f7f9fc;
  border-radius: 4px;
  flex-shrink: 0;
}

.or-timeline-summary-item {
  display: inline-flex;
  align-items: center;
  font-size: 13px;
  color: #333;
  font-weight: 600;
}

.or-timeline-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 12px;
  flex-shrink: 0;
}

.or-timeline-legend-item {
  display: inline-flex;
  align-items: center;
  font-size: 13px;
  color: #555;
}

.or-timeline-dot {
  width: 10px;
  height: 10px;
  border-radius: 2px;
  margin-right: 6px;
  display: inline-block;
}

.or-timeline-axis {
  position: relative;
  height: 18px;
  margin: 0 2px 6px;
  flex-shrink: 0;
}

.or-timeline-tick {
  position: absolute;
  transform: translateX(-50%);
  font-size: 11px;
  color: #999;
  white-space: nowrap;
}

.or-timeline-track {
  position: relative;
  height: 36px;
  margin: 0 2px;
  background: #f3f5f9;
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid #e8ecf3;
  flex-shrink: 0;
}

.or-timeline-seg {
  position: absolute;
  top: 0;
  bottom: 0;
  min-width: 2px;
  cursor: default;
}

.or-timeline-empty {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  color: #999;
}

.or-timeline-table-wrap {
  flex: 1;
  min-height: 0;
  margin-top: 14px;
}

.or-timeline-table {
  height: 100%;
}

.or-rate-cell {
  display: flex;
  align-items: center;
}

.or-rate-bar {
  flex: 1;
  height: 8px;
  background: #eef2fb;
  border-radius: 4px;
  overflow: hidden;
  margin-right: 10px;
}

.or-rate-bar-inner {
  height: 100%;
  border-radius: 4px;
  background: linear-gradient(90deg, #5b8cff, #2f6bff);
}

.or-rate-text {
  width: 52px;
  text-align: right;
  font-size: 13px;
  font-weight: 600;
  color: #333;
  flex-shrink: 0;
}
</style>

<style>
.or-page .el-table__footer-wrapper tbody td.el-table__cell {
  background-color: #f4f7fe !important;
  font-weight: 700;
}

.or-timeline-dialog.el-dialog {
  height: 92vh;
  max-height: 92vh;
  margin-top: 3vh !important;
  margin-bottom: 0 !important;
  display: flex;
  flex-direction: column;
}

.or-timeline-dialog .el-dialog__header {
  flex-shrink: 0;
  padding-bottom: 10px;
}

.or-timeline-dialog .el-dialog__body {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  padding-top: 8px;
  padding-bottom: 8px;
  display: flex;
  flex-direction: column;
}

.or-timeline-dialog .el-dialog__footer {
  flex-shrink: 0;
  padding-top: 8px;
  padding-bottom: 12px;
}
</style>
