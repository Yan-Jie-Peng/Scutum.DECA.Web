<template>
  <div class="container ms-page">
    <SearchToolbar :title="$t('UI.维保统计')" :show-quick="false" :show-query="false" :show-refresh="false">
      <template #actions>
        <div style="margin-right:8px;width:260px">
          <el-date-picker
            style="width:100%"
            v-model="searchData.DataRange"
            type="daterange"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            :range-separator="$t('UI.至')"
            :start-placeholder="$t('UI.开始日期')"
            :end-placeholder="$t('UI.结束日期')"
            :clearable="false"
          />
        </div>
        <div class="t-search-out1" style="width:160px;margin-right:8px">
          <el-cascader
            v-model="searchData.EqClassId"
            :options="eqClassTree"
            :props="eqClassTreeProps"
            filterable
            clearable
            :placeholder="$t('UI.设备分类')"
            style="width:100%"
            @change="onEqClassChange"
          />
        </div>
        <div class="t-search-out1" style="width:160px;margin-right:8px">
          <el-select
            v-model="searchData.EqId"
            :placeholder="$t('UI.设备')"
            filterable
            clearable
            style="width:100%"
          >
            <el-option
              v-for="item in filteredEquipmentList"
              :key="getEqId(item)"
              :value="getEqId(item)"
              :label="getEqName(item)"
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

    <div class="ms-content" v-loading="loading">
      <div class="ms-kpi-row">
        <div class="ms-kpi-card" v-for="card in kpiCards" :key="card.key">
          <div class="ms-kpi-icon" :style="{ color: card.color, background: card.bg }">
            <i :class="card.icon"></i>
          </div>
          <div class="ms-kpi-meta">
            <div class="ms-kpi-label">{{ card.label }}</div>
            <div class="ms-kpi-value">
              <span class="ms-kpi-num">{{ card.num }}</span>
              <span v-if="card.unit" class="ms-kpi-unit">{{ card.unit }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="ms-main-grid">
        <div class="ms-panel ms-chart-panel">
          <div class="ms-section-head">
            <div class="ms-section-title">{{ $t('UI.故障分析') }}</div>
          </div>
          <div class="ms-chart-body" ref="faultChartEl"></div>
        </div>
        <div class="ms-panel ms-chart-panel">
          <div class="ms-section-head">
            <div class="ms-section-title">{{ $t('UI.点检趋势分析') }}</div>
          </div>
          <div class="ms-chart-body" ref="trendChartEl"></div>
        </div>
        <div class="ms-panel ms-table-panel">
          <div class="ms-section-head">
            <div class="ms-section-title">{{ $t('UI.同类故障再报修率') }}</div>
          </div>
          <el-table
            :data="rerepairList"
            border
            :height="tableHeight"
            header-cell-class-name="table-header"
            :empty-text="$t('UI.没有数据')"
          >
            <el-table-column prop="FailureName" :label="$t('UI.故障类型')" min-width="120" show-overflow-tooltip />
            <el-table-column prop="FailureCount" :label="$t('UI.故障次数')" min-width="100" align="right" />
            <el-table-column prop="RerepairCount" :label="$t('UI.再报修次数')" min-width="110" align="right" />
            <el-table-column prop="RerepairRate" :label="$t('UI.再报率')" min-width="100" align="right">
              <template #default="{ row }">{{ formatRate(row.RerepairRate) }}</template>
            </el-table-column>
          </el-table>
        </div>
        <div class="ms-panel ms-table-panel">
          <div class="ms-section-head">
            <div class="ms-section-title">{{ $t('UI.机台故障排行') }}</div>
          </div>
          <el-table
            :data="rankList"
            border
            :height="tableHeight"
            header-cell-class-name="table-header"
            :empty-text="$t('UI.没有数据')"
          >
            <el-table-column prop="Rank" :label="$t('UI.排名')" min-width="70" align="center" />
            <el-table-column prop="EqName" :label="$t('UI.设备名称')" min-width="140" show-overflow-tooltip />
            <el-table-column prop="FailureCount" :label="$t('UI.故障次数')" min-width="100" align="right" />
            <el-table-column prop="DowntimeHours" :label="$t('UI.故障停机时长')" min-width="120" align="right">
              <template #default="{ row }">{{ formatHours(row.DowntimeHours) }}</template>
            </el-table-column>
            <el-table-column prop="FailureRate" :label="$t('UI.设备故障率')" min-width="110" align="right">
              <template #default="{ row }">{{ formatRate(row.FailureRate) }}</template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { getEqClassList } from '@/api/equipment/eqClass'
import { buildEqClassTree, EQ_CLASS_TREE_PROPS } from '@/utils/eqClassTree'

let echarts = require('echarts')

const FAULT_COLORS = ['#5b8ff9', '#61ddaa', '#65789b', '#f6bd16', '#7262fd', '#78d3f8', '#9661bc', '#f6903d', '#eb1e1e', '#0d9488']

export default {
  name: 'MaintStats',
  data() {
    const end = this.$moment().format('YYYY-MM-DD')
    const begin = this.$moment().subtract(29, 'days').format('YYYY-MM-DD')
    return {
      loading: false,
      AreaList: [],
      activeAreaId: '',
      EquipmentList: [],
      eqClassTree: [],
      eqClassTreeProps: EQ_CLASS_TREE_PROPS,
      searchData: {
        DataRange: [begin, end],
        EqClassId: '',
        EqId: '',
      },
      summary: {
        InspCompletionRate: 0,
        MaintCompletionRate: 0,
        RepairTimelyRate: 0,
        FailureCount: 0,
        Mtbf: 0,
        Mttr: 0,
      },
      trendList: [],
      failureShareList: [],
      rerepairList: [],
      rankList: [],
      trendChart: null,
      faultChart: null,
      tableHeight: 260,
    }
  },
  computed: {
    filteredEquipmentList() {
      let list = this.EquipmentList || []
      const areaId = this.activeAreaId
      if (areaId) {
        list = list.filter(eq => String(eq.AreaId != null ? eq.AreaId : eq.areaId) === String(areaId))
      }
      const classId = this.searchData.EqClassId
      if (classId !== null && classId !== undefined && classId !== '') {
        list = list.filter(eq => String(eq.EqClassId) === String(classId))
      }
      return list
    },
    kpiCards() {
      const s = this.summary || {}
      return [
        {
          key: 'insp',
          label: this.$t('UI.点检完成率'),
          num: this.formatRateNum(s.InspCompletionRate),
          unit: '%',
          color: '#2f6bff',
          bg: 'rgba(47,107,255,0.12)',
          icon: 'scutumfont scutum-kaishi',
        },
        {
          key: 'maint',
          label: this.$t('UI.保养完成率'),
          num: this.formatRateNum(s.MaintCompletionRate),
          unit: '%',
          color: '#00b450',
          bg: 'rgba(0,180,80,0.12)',
          icon: 'scutumfont scutum-dengdai',
        },
        {
          key: 'timely',
          label: this.$t('UI.维修及时率'),
          num: this.formatRateNum(s.RepairTimelyRate),
          unit: '%',
          color: '#e6a23c',
          bg: 'rgba(230,162,60,0.12)',
          icon: 'scutumfont scutum-guzhangzhuangtai',
        },
        {
          key: 'mtbf',
          label: this.$t('UI.Mtbf'),
          num: this.formatHoursNum(s.Mtbf),
          unit: 'h',
          color: '#7262fd',
          bg: 'rgba(114,98,253,0.12)',
          icon: 'scutumfont scutum-kaishi',
        },
        {
          key: 'mttr',
          label: this.$t('UI.Mttr'),
          num: this.formatHoursNum(s.Mttr),
          unit: 'h',
          color: '#0d9488',
          bg: 'rgba(13,148,136,0.12)',
          icon: 'scutumfont scutum-dengdai',
        },
        {
          key: 'fail',
          label: this.$t('UI.设备故障次数'),
          num: s.FailureCount != null ? s.FailureCount : 0,
          unit: this.$t('UI.次'),
          color: '#eb1e1e',
          bg: 'rgba(235,30,30,0.1)',
          icon: 'scutumfont scutum-guanbi',
        },
      ]
    },
  },
  async mounted() {
    window.addEventListener('resize', this.onResize)
    await Promise.all([this.loadEqClass(), this.loadEquipment()])
    this.loadAreaList()
    this.$nextTick(() => this.syncTableHeight())
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.onResize)
    this.disposeCharts()
  },
  methods: {
    getAreaId(area) {
      return area.AreaId != null ? area.AreaId : area.areaId
    },
    getEqId(item) {
      return item && (item.EqId != null ? item.EqId : item.eqId)
    },
    getEqName(item) {
      return (item && (item.EqName || item.eqName)) || ''
    },
    formatRateNum(val) {
      const n = Number(val)
      if (isNaN(n)) return '0.0'
      return (Math.round(n * 10) / 10).toFixed(1)
    },
    formatRate(val) {
      return this.formatRateNum(val) + '%'
    },
    formatHoursNum(val) {
      const n = Number(val)
      if (isNaN(n)) return '0.0'
      return (Math.round(n * 10) / 10).toFixed(1)
    },
    formatHours(val) {
      return this.formatHoursNum(val) + ' h'
    },
    loadEqClass() {
      return getEqClassList({}).then(res => {
        if (res.status == 200) {
          this.eqClassTree = buildEqClassTree(res.data.Collection || [])
        }
      }).catch(() => { })
    },
    loadEquipment() {
      return this.$http
        .post('/api/FactoryModel/GetEqList', JSON.stringify({}))
        .then(res => {
          if (res.status == 200) {
            this.EquipmentList = (res.data && (res.data.Collection || res.data.collection)) || []
          }
        })
        .catch(() => {
          this.EquipmentList = []
        })
    },
    loadAreaList() {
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
            this.$nextTick(() => this.getData())
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
        .catch(() => { })
    },
    onAreaTabChange() {
      this.searchData.EqId = ''
      this.$nextTick(() => this.getData())
    },
    onEqClassChange() {
      this.searchData.EqId = ''
    },
    refreshSearch() {
      this.getData()
    },
    buildFilters() {
      const range = this.searchData.DataRange || []
      const filters = []
      if (range[0] && range[1]) {
        filters.push({ FieldName: 'BeginDate', FieldValues: [range[0]], Operator: 'Equals' })
        filters.push({ FieldName: 'EndDate', FieldValues: [range[1]], Operator: 'Equals' })
      }
      if (this.activeAreaId) {
        filters.push({
          FieldName: 'AreaId',
          FieldValues: [String(this.activeAreaId)],
          Operator: 'Equals',
        })
      }
      if (this.searchData.EqClassId !== null && this.searchData.EqClassId !== undefined && this.searchData.EqClassId !== '') {
        filters.push({
          FieldName: 'EqClassId',
          FieldValues: [String(this.searchData.EqClassId)],
          Operator: 'Equals',
        })
      }
      if (this.searchData.EqId !== null && this.searchData.EqId !== undefined && this.searchData.EqId !== '') {
        filters.push({
          FieldName: 'EqId',
          FieldValues: [String(this.searchData.EqId)],
          Operator: 'Equals',
        })
      }
      return filters
    },
    getData() {
      const range = this.searchData.DataRange || []
      if (!range[0] || !range[1]) {
        this.$message.warning(this.$t('UI.请选择') + this.$t('UI.日期'))
        return
      }
      if (!this.activeAreaId) {
        this.resetViewData()
        return
      }

      const body = JSON.stringify({ filterConditions: this.buildFilters() })
      this.loading = true
      Promise.all([
        this.$http.post('/api/PerfAnalysis/GetMaintStatsSummary', body),
        this.$http.post('/api/PerfAnalysis/GetInspTrend', body),
        this.$http.post('/api/PerfAnalysis/GetFailureTypeShareList', body),
        this.$http.post('/api/PerfAnalysis/GetFailureRerepairList', body),
        this.$http.post('/api/PerfAnalysis/GetEqFailureRankList', body),
      ])
        .then(([sumRes, trendRes, shareRes, rrRes, rankRes]) => {
          if (sumRes.status == 200) {
            this.summary = this.normalizeSummary(sumRes.data || {})
          } else {
            this.summary = this.normalizeSummary({})
            this.$message.error(this.resMessage(sumRes))
          }
          this.trendList = trendRes.status == 200 ? trendRes.data || [] : []
          this.failureShareList = (shareRes.status == 200 ? shareRes.data || [] : []).map(this.normalizeShare)
          this.rerepairList = (rrRes.status == 200 ? rrRes.data || [] : []).map(this.normalizeRerepair)
          this.rankList = (rankRes.status == 200 ? rankRes.data || [] : []).map(this.normalizeRank)
          this.$nextTick(() => {
            this.syncTableHeight()
            this.renderFault()
            this.renderTrend()
          })
        })
        .catch(() => this.resetViewData())
        .finally(() => {
          this.loading = false
        })
    },
    normalizeSummary(data) {
      const d = data || {}
      return {
        InspCompletionRate: Number(d.InspCompletionRate != null ? d.InspCompletionRate : d.inspCompletionRate) || 0,
        MaintCompletionRate: Number(d.MaintCompletionRate != null ? d.MaintCompletionRate : d.maintCompletionRate) || 0,
        RepairTimelyRate: Number(d.RepairTimelyRate != null ? d.RepairTimelyRate : d.repairTimelyRate) || 0,
        FailureCount: Number(d.FailureCount != null ? d.FailureCount : d.failureCount) || 0,
        Mtbf: Number(d.Mtbf != null ? d.Mtbf : d.mtbf) || 0,
        Mttr: Number(d.Mttr != null ? d.Mttr : d.mttr) || 0,
      }
    },
    normalizeShare(row) {
      const r = row || {}
      return {
        EqFailureId: r.EqFailureId != null ? r.EqFailureId : r.eqFailureId,
        FailureName: r.FailureName || r.failureName || '-',
        Count: Number(r.Count != null ? r.Count : r.count) || 0,
        Percent: Number(r.Percent != null ? r.Percent : r.percent) || 0,
      }
    },
    normalizeRerepair(row) {
      const r = row || {}
      return {
        EqFailureId: r.EqFailureId != null ? r.EqFailureId : r.eqFailureId,
        FailureName: r.FailureName || r.failureName || '-',
        FailureCount: Number(r.FailureCount != null ? r.FailureCount : r.failureCount) || 0,
        RerepairCount: Number(r.RerepairCount != null ? r.RerepairCount : r.rerepairCount) || 0,
        RerepairRate: Number(r.RerepairRate != null ? r.RerepairRate : r.rerepairRate) || 0,
      }
    },
    normalizeRank(row) {
      const r = row || {}
      return {
        Rank: Number(r.Rank != null ? r.Rank : r.rank) || 0,
        EqId: r.EqId != null ? r.EqId : r.eqId,
        EqName: r.EqName || r.eqName || '-',
        FailureCount: Number(r.FailureCount != null ? r.FailureCount : r.failureCount) || 0,
        DowntimeHours: Number(r.DowntimeHours != null ? r.DowntimeHours : r.downtimeHours) || 0,
        FailureRate: Number(r.FailureRate != null ? r.FailureRate : r.failureRate) || 0,
      }
    },
    resetViewData() {
      this.summary = this.normalizeSummary({})
      this.trendList = []
      this.failureShareList = []
      this.rerepairList = []
      this.rankList = []
      this.$nextTick(() => {
        this.syncTableHeight()
        this.renderFault()
        this.renderTrend()
      })
    },
    disposeCharts() {
      if (this.trendChart) {
        this.trendChart.dispose()
        this.trendChart = null
      }
      if (this.faultChart) {
        this.faultChart.dispose()
        this.faultChart = null
      }
    },
    syncTableHeight() {
      const panels = this.$el && this.$el.querySelectorAll
        ? this.$el.querySelectorAll('.ms-table-panel')
        : []
      const panel = panels[0]
      if (!panel) return
      const head = panel.querySelector('.ms-section-head')
      const headH = head ? head.offsetHeight : 30
      const styles = window.getComputedStyle(panel)
      const pad = (parseFloat(styles.paddingTop) || 0) + (parseFloat(styles.paddingBottom) || 0)
      const next = Math.max(160, Math.floor(panel.clientHeight - headH - pad - 2))
      if (next !== this.tableHeight) this.tableHeight = next
    },
    onResize() {
      this.syncTableHeight()
      if (this.trendChart) this.trendChart.resize()
      if (this.faultChart) this.faultChart.resize()
    },
    renderFault() {
      const el = this.$refs.faultChartEl
      if (!el) return
      if (this.faultChart) this.faultChart.dispose()
      this.faultChart = echarts.init(el)

      const list = this.failureShareList || []
      const total = list.reduce((sum, a) => sum + (Number(a.Count) || 0), 0)
      const percentMap = {}
      const centerLabel = {
        show: true,
        position: 'center',
        formatter: () => `{total|${total}}\n{sub|${this.$t('UI.故障总数')}}`,
        rich: {
          total: {
            fontSize: 26,
            fontWeight: 700,
            color: '#1d2129',
            lineHeight: 34,
            align: 'center',
          },
          sub: {
            fontSize: 12,
            color: '#86909c',
            lineHeight: 20,
            align: 'center',
          },
        },
      }
      const data = list.map((a, i) => {
        const name = a.FailureName || '-'
        percentMap[name] = Number(a.Percent) || 0
        return {
          name,
          value: Number(a.Count) || 0,
          itemStyle: { color: FAULT_COLORS[i % FAULT_COLORS.length] },
          // 仅首项打环心标签，保证相对环几何中心居中
          label: i === 0 ? centerLabel : { show: false },
        }
      })
      const hasData = data.length > 0
      if (!hasData) {
        data.push({
          value: 1,
          name: '',
          itemStyle: { color: '#e5e6eb' },
          tooltip: { show: false },
          label: centerLabel,
        })
      }

      this.faultChart.setOption({
        color: FAULT_COLORS,
        tooltip: {
          trigger: 'item',
          formatter: p => {
            if (!p.name) return ''
            return `${p.name}<br/>${p.value}${this.$t('UI.次')} (${p.percent}%)`
          },
        },
        legend: {
          show: hasData,
          type: 'scroll',
          orient: 'vertical',
          left: '62%',
          top: 'middle',
          itemWidth: 12,
          itemHeight: 12,
          itemGap: 12,
          textStyle: {
            rich: {
              name: {
                width: 72,
                align: 'left',
                fontSize: 14,
                color: '#4e5969',
                padding: [0, 16, 0, 0],
              },
              pct: {
                width: 52,
                align: 'right',
                fontSize: 14,
                color: '#4e5969',
              },
            },
          },
          formatter: name => {
            if (!name) return ''
            const pct = percentMap[name]
            if (pct == null) return `{name|${name}}`
            return `{name|${name}}{pct|${Number(pct).toFixed(1)}%}`
          },
        },
        series: [
          {
            type: 'pie',
            radius: ['42%', '64%'],
            center: ['32%', '50%'],
            avoidLabelOverlap: true,
            label: { show: false },
            labelLine: { show: false },
            data,
          },
        ],
      })
    },
    renderTrend() {
      const el = this.$refs.trendChartEl
      if (!el) return
      if (this.trendChart) this.trendChart.dispose()
      this.trendChart = echarts.init(el)
      const labels = (this.trendList || []).map(a => a.Label || a.label || '')
      const counts = (this.trendList || []).map(a => Number(a.Count != null ? a.Count : a.count) || 0)
      // 无点检日不占点；对齐 YieldAnalysis：有值段实线，缺口两端另画虚线
      const rates = (this.trendList || []).map((a, i) => {
        if ((counts[i] || 0) <= 0) return null
        const rate = Number(a.PassRate != null ? a.PassRate : a.passRate)
        return isNaN(rate) ? null : rate
      })
      const gap = this.buildGapSeries(rates)
      const lineColor = '#00b450'
      this.trendChart.setOption({
        color: ['#5b8ff9', lineColor],
        tooltip: { trigger: 'axis' },
        legend: {
          right: 12,
          top: 4,
          itemGap: 16,
          data: [this.$t('UI.点检次数'), this.$t('UI.点检合格率')],
        },
        grid: { left: 40, right: 48, top: 48, bottom: 28 },
        xAxis: {
          type: 'category',
          data: labels,
          axisTick: { alignWithLabel: true },
        },
        yAxis: [
          {
            type: 'value',
            minInterval: 1,
            splitLine: { lineStyle: { color: '#ebeef5' } },
          },
          {
            type: 'value',
            min: 0,
            max: 100,
            axisLabel: { formatter: '{value}%' },
            splitLine: { show: false },
          },
        ],
        series: [
          {
            name: this.$t('UI.点检次数'),
            type: 'bar',
            barMaxWidth: 28,
            data: counts,
            label: {
              show: true,
              position: 'top',
              fontSize: 11,
              color: '#666',
              formatter: p => (Number(p.value) > 0 ? p.value : ''),
            },
            itemStyle: { color: '#5b8ff9', borderRadius: [3, 3, 0, 0] },
          },
          {
            name: this.$t('UI.点检合格率'),
            type: 'line',
            yAxisIndex: 1,
            smooth: false,
            connectNulls: false,
            data: gap.solid,
            symbol: 'circle',
            symbolSize: 8,
            showSymbol: true,
            label: {
              show: true,
              formatter: p => (p.value == null || p.value === '' ? '' : p.value + '%'),
              fontSize: 11,
              color: lineColor,
            },
            lineStyle: { width: 2, color: lineColor, type: 'solid' },
            itemStyle: { color: lineColor },
            z: 2,
          },
          ...this.buildDashedSeriesList(lineColor, gap.dashedSegments),
        ],
      })
    },
    /** 对齐 YieldAnalysis：实线只连有值段，缺口两端另画虚线 */
    buildGapSeries(arrY) {
      const list = arrY || []
      const hasVal = v => v != null && v !== ''
      const solid = list.map(v => (hasVal(v) ? v : null))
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
      return (dashedSegments || []).map(data => ({
        name: '',
        type: 'line',
        yAxisIndex: 1,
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
  },
}
</script>

<style scoped>
.ms-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  box-sizing: border-box;
  overflow: hidden;
}
.ms-page :deep(.search-toolbar),
.ms-page :deep(.t-search-box),
.area-tabs {
  flex-shrink: 0;
}
.ms-content {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  padding: 0;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.ms-kpi-row {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 10px;
  flex-shrink: 0;
}
.ms-kpi-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: #fff;
  border-radius: 8px;
  border: 1px solid rgba(15, 35, 70, 0.06);
  box-shadow: 0 2px 8px rgba(15, 35, 70, 0.06);
  box-sizing: border-box;
}
.ms-kpi-icon {
  width: 60px;
  height: 60px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
}
.ms-kpi-icon i {
  font-size: 30px;
}
.ms-kpi-meta {
  min-width: 0;
}
.ms-kpi-label {
  font-size: 14px;
  margin-bottom: 4px;
}
.ms-kpi-value {
  display: flex;
  align-items: baseline;
  gap: 2px;
  color: #1d2129;
  line-height: 1.2;
}
.ms-kpi-num {
  font-size: 32px;
  font-weight: 700;
}
.ms-kpi-unit {
  font-size: 16px;
  font-weight: 500;
  color: #4e5969;
}
.ms-main-grid {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(280px, 0.9fr) minmax(0, 1.4fr);
  grid-template-rows: minmax(240px, 1fr) minmax(240px, 1fr);
  gap: 12px;
}
.ms-panel {
  background: #fff;
  border-radius: 8px;
  border: 1px solid rgba(15, 35, 70, 0.06);
  box-shadow: 0 2px 8px rgba(15, 35, 70, 0.06);
  padding: 12px 14px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}
.ms-chart-panel .ms-chart-body {
  flex: 1;
  min-height: 0;
  width: 100%;
}
.ms-table-panel :deep(.el-table) {
  flex: 1;
}
.ms-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  flex-shrink: 0;
}
.ms-section-title {
  position: relative;
  padding-left: 10px;
  font-size: 14px;
  font-weight: 600;
  color: #1d2129;
}
.ms-section-title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 3px;
  width: 3px;
  height: 14px;
  border-radius: 2px;
  background: #2f6bff;
}
@media (max-width: 1400px) {
  .ms-kpi-row {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
@media (max-width: 1200px) {
  .ms-main-grid {
    grid-template-columns: 1fr;
    grid-template-rows: repeat(4, minmax(220px, 1fr));
    overflow: auto;
  }
}
@media (max-width: 800px) {
  .ms-kpi-row {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
