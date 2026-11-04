<template>
  <div v-dialogDrag>
    <div class="container quality-trace-page">
      <SearchToolbar
        :title="$t('UI.质量追溯')"
        :showQuick="false"
        :showQuery="false"
        @refresh="onRefresh"
      />

      <el-tabs
        v-if="AreaList.length > 0"
        v-model="activeAreaId"
        @tab-change="onAreaTabChange"
      >
        <el-tab-pane
          v-for="area in AreaList"
          :key="area.AreaId"
          :label="area.AreaName"
          :name="String(area.AreaId)"
        />
      </el-tabs>

      <div class="trace-body" :style="{ height: $store.state.maxTableHeight - 58 + 54 + 10 + 'px' }">
        <!-- 左：订单列表 -->
        <aside class="trace-left">
          <div class="left-filter">
            <el-input
              v-model="mfgOrderNoKeyword"
              clearable
              :placeholder="$t('UI.ERP工单号')"
              @keyup.enter="onSearchOrders"
            />
            <el-button type="primary" plain :loading="listLoading" @click="onSearchOrders">
              {{ $t('UI.查询') }}
            </el-button>
          </div>
          <div v-loading="listLoading" class="left-list">
            <div
              v-for="row in orderList"
              :key="row.MfgOrderId"
              class="order-item"
              :class="{ active: selectedId === row.MfgOrderId }"
              @click="selectOrder(row)"
            >
              <div class="oi-no">{{ row.MfgOrderNo || '-' }}</div>
              <div class="oi-sub" :title="productText(row)">{{ productText(row) }}</div>
              <div class="oi-meta">
                <span v-if="row.Qty != null">{{ $t('UI.数量') }} {{ row.Qty }}</span>
                <span v-if="row.MfgOrderDate">{{ formatDay(row.MfgOrderDate) }}</span>
              </div>
            </div>
            <el-empty
              v-if="!listLoading && !orderList.length"
              :description="activeAreaId ? $t('UI.暂无数据') : $t('UI.请选择') + $t('UI.车间')"
              :image-size="64"
            />
          </div>
          <div class="left-pager">
            <el-pagination
              small
              layout="total, prev, pager, next"
              :pager-count="5"
              :current-page="pageIndex"
              :page-size="pageSize"
              :total="totalCount"
              @current-change="onPageChange"
            />
          </div>
        </aside>

        <!-- 右：竖轴时间线 -->
        <main v-loading="traceLoading" class="trace-right">
          <div v-if="selectedOrder && hasTraceVisual" class="v-legend">
            <button
              v-for="item in legendItems"
              :key="item.key"
              type="button"
              class="lg-item"
              :class="{ off: !isLegendOn(item.key), on: legendFocus === item.key }"
              :title="legendFocus === item.key ? $t('UI.点击显示全部') : $t('UI.点击仅显示此项')"
              @click="toggleLegend(item.key)"
            >
              <i class="lg" :class="item.iconClass"></i>{{ item.label }}
            </button>
          </div>
          <div v-if="!selectedOrder" class="right-empty">
            <el-empty :description="$t('UI.请选择生产订单')" />
          </div>
          <div v-else-if="!traceLoading && !hasTraceVisual" class="right-empty">
            <el-empty :description="$t('UI.暂无追溯数据')" />
          </div>
          <div v-else-if="compressedAxis" class="v-timeline-scroll">
            <div class="v-timeline" :style="{ height: axisHeight + 'px' }">
              <div class="v-rail">
                <div
                  v-for="g in (compressedAxis.grids || [])"
                  :key="g.key"
                  class="v-grid"
                  :class="{ compressed: g.compressed, busy: g.busy }"
                  :style="{ top: g.top + 'px', height: g.height + 'px' }"
                ></div>
                <div
                  v-for="tick in compressedAxis.ticks"
                  :key="tick.key"
                  class="v-tick"
                  :class="{ major: tick.isMajor }"
                  :style="{ top: tick.top + 'px' }"
                >
                  <span class="v-hour-label">{{ tick.label }}</span>
                </div>
                <div
                  v-for="gap in compressedAxis.gaps"
                  :key="gap.key"
                  class="v-gap"
                  :style="{ top: gap.top + 'px' }"
                  :title="gap.fromText + ' → ' + gap.toText"
                >
                  <span class="v-gap-label">{{ gap.label }}</span>
                </div>
              </div>
              <div class="v-track">
                <div
                  v-for="g in (compressedAxis.grids || [])"
                  :key="'tg-' + g.key"
                  class="v-grid-line"
                  :class="{ compressed: g.compressed }"
                  :style="{ top: g.top + 'px', height: g.height + 'px' }"
                ></div>
                <div class="v-track-line"></div>
                <!-- 工单色块：文字靠右；重叠时点文字卡片置顶 -->
                <div
                  v-for="seg in positionedSpans"
                  :key="seg.id"
                  class="v-span"
                  :class="{ active: activeSpanId === seg.id }"
                  :style="seg.style"
                  :title="seg.title"
                >
                  <div class="v-span-hit" @click.stop="onSpanClick(seg)">
                    <div class="v-span-line strong">{{ seg.line1 }}</div>
                    <div v-if="seg.line2" class="v-span-line">{{ seg.line2 }}</div>
                  </div>
                </div>
                <!-- 单条：直接展示，不弹浮动框 -->
                <div
                  v-for="ev in singleEvents"
                  :key="ev.id"
                  class="v-node"
                  :class="[
                    'type-' + ev.type,
                    'tone-' + ev.resultTone,
                    { clickable: isNodeClickable(ev) }
                  ]"
                  :style="{ top: ev.topPx + 'px' }"
                  @click="onNodeClick(ev)"
                >
                  <span class="v-dot"></span>
                  <div class="v-row">
                    <span class="v-time">{{ shortTime(ev.time) }}</span>
                    <span class="v-type">{{ ev.title }}</span>
                    <span v-if="ev.bizNo" class="v-biz">{{ ev.bizNo }}</span>
                    <span v-if="ev.resultText" class="v-result">{{ ev.resultText }}</span>
                  </div>
                </div>
                <!-- 近距离多条：×N；浮动框挂在圆点上，向右展开 -->
                <div
                  v-for="ev in clusterEvents"
                  :key="ev.id"
                  class="v-node is-cluster"
                  :class="[
                    'type-' + ev.type,
                    'tone-' + ev.resultTone,
                    { clickable: isNodeClickable(ev) }
                  ]"
                  :style="{ top: ev.topPx + 'px' }"
                >
                  <el-popover
                    placement="right"
                    :fallback-placements="['right-start', 'right-end']"
                    :width="380"
                    trigger="hover"
                    :show-arrow="true"
                    :offset="10"
                    popper-class="trace-pin-popper"
                  >
                    <template #reference>
                      <span class="v-dot v-dot-hit">
                        <em class="v-count">{{ ev.clusterCount }}</em>
                      </span>
                    </template>
                    <div class="pin-pop">
                      <div class="pin-pop-title">{{ ev.title }} · {{ clusterTimeLabel(ev) }}</div>
                      <div
                        v-for="(item, idx) in (ev.cluster || [])"
                        :key="item.id || idx"
                        class="pin-pop-row"
                        :class="{ clickable: isInspClickable(item) }"
                        @click="onMarkerClick(item)"
                      >
                        <div class="pin-pop-main">{{ clusterItemText(item) }}</div>
                      </div>
                    </div>
                  </el-popover>
                  <div class="v-row">
                    <span class="v-time">{{ clusterTimeLabel(ev) }}</span>
                    <span class="v-type">{{ ev.title }} ×{{ ev.clusterCount }}</span>
                    <span class="v-result">{{ $t('UI.共') }} {{ ev.clusterCount }} {{ $t('UI.条') }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>

    <Order
      v-if="detailOrderReady"
      ref="detailOrder"
      embed-mode
      :control-plan-stage="detailOrderConfig.stage"
      :insp-type="detailOrderConfig.inspType"
      :title="detailOrderConfig.title"
      :suffix="detailOrderConfig.suffix"
      :ui-table-code="detailOrderConfig.uiTableCode"
      :default-columns="detailOrderConfig.defaultColumns"
    />
  </div>
</template>

<script>
import Order from './Order.vue'
import {
  UI_TABLE_CODE as IPQC_UI_TABLE_CODE,
  FIRST_ARTICLE_COLUMNS,
  PATROL_UI_TABLE_CODE,
  PATROL_COLUMNS
} from '@/config/uiTable/ipqcOrder'
import { UI_TABLE_CODE as FQC_UI_TABLE_CODE, DEFAULT_COLUMNS as FQC_COLUMNS } from '@/config/uiTable/fqcOrder'
import {
  INSP_KINDS,
  sortTraceEvents,
  resolveOrderTimeWindow,
  resolveWorkOrderSpan,
  buildCompressedAxis,
  assignSpanLanes,
  clusterEventsByProximity,
  mapProdCpltEvent,
  mapWorkCpltEvent,
  mapInspOrderEvent,
  mapMaterialEvent,
  isInspRefKind,
  filterInspByWorkOrders,
  filterFqcByOrder
} from '@/utils/qualityTrace'

const PX_PER_HOUR = 44
const PAGE_SIZE = 20
const SPAN_LANE_WIDTH = 12

export default {
  name: 'QualityTrace',
  components: { Order },
  data() {
    return {
      AreaList: [],
      activeAreaId: '',
      mfgOrderNoKeyword: '',
      orderList: [],
      listLoading: false,
      pageIndex: 1,
      pageSize: PAGE_SIZE,
      totalCount: 0,
      selectedId: null,
      selectedOrder: null,
      timelineEvents: [],
      workOrderSpans: [],
      activeSpanId: null,
      /** 图例单选：null 显示全部，有值则只显示该类型 */
      legendFocus: null,
      compressedAxis: null,
      pxPerHour: PX_PER_HOUR,
      traceLoading: false,
      InspOrderResultList: [],
      InspOrderStatusList: [],
      detailOrderReady: false,
      detailOrderKey: '',
      detailOrderConfig: {
        stage: 2000,
        inspType: 1000,
        title: '',
        suffix: 'QCM.IPQCOrder.',
        uiTableCode: IPQC_UI_TABLE_CODE,
        defaultColumns: FIRST_ARTICLE_COLUMNS
      }
    }
  },
  computed: {
    boardHeight() {
      const h = this.$store.state.maxTableHeight
      const tabOffset = this.AreaList.length > 0 ? 54 : 0
      // 与其它带车间 Tab 的列表页一致，避免整体偏高把底部分页裁掉
      const base = h && h > 280 ? h : 520
      return Math.max(360, base - tabOffset)
    },
    eventLabels() {
      return {
        workOrder: this.$t('UI.工单'),
        prodCplt: this.$t('UI.订单完工'),
        workCplt: this.$t('UI.报工'),
        firstArticle: this.$t('UI.首件检'),
        patrol: this.$t('UI.巡检'),
        fqc: this.$t('UI.FQC'),
        materialReq: this.$t('UI.备料'),
        materialRecive: this.$t('UI.收料'),
        materialConsume: this.$t('UI.耗料'),
        materialReturn: this.$t('UI.退料'),
        qty: this.$t('UI.数量'),
        badQty: this.$t('UI.不良数量')
      }
    },
    axisHeight() {
      return (this.compressedAxis && this.compressedAxis.heightPx) || 0
    },
    hasTraceVisual() {
      return (this.timelineEvents && this.timelineEvents.length > 0) ||
        (this.workOrderSpans && this.workOrderSpans.length > 0)
    },
    legendItems() {
      return [
        { key: 'workOrder', label: this.$t('UI.工单'), iconClass: 'lg-span' },
        { key: 'workCplt', label: this.$t('UI.报工'), iconClass: 'type-workCplt' },
        { key: 'prodCplt', label: this.$t('UI.订单完工'), iconClass: 'type-prodCplt' },
        { key: 'firstArticle', label: this.$t('UI.首件检'), iconClass: 'type-firstArticle' },
        { key: 'patrol', label: this.$t('UI.巡检'), iconClass: 'type-patrol' },
        { key: 'fqc', label: this.$t('UI.FQC'), iconClass: 'type-fqc' },
        { key: 'materialReq', label: this.$t('UI.备料'), iconClass: 'type-materialReq' },
        { key: 'materialRecive', label: this.$t('UI.收料'), iconClass: 'type-materialRecive' },
        { key: 'materialConsume', label: this.$t('UI.耗料'), iconClass: 'type-materialConsume' },
        { key: 'materialReturn', label: this.$t('UI.退料'), iconClass: 'type-materialReturn' }
      ]
    },
    filteredTimelineEvents() {
      return (this.timelineEvents || []).filter((ev) => this.isLegendOn(ev.type))
    },
    positionedSpans() {
      const axis = this.compressedAxis
      if (!axis || !axis.toTopPx) return []
      if (!this.isLegendOn('workOrder')) return []
      const laned = assignSpanLanes(this.workOrderSpans || [])
      return laned.map((seg) => {
        const top = axis.toTopPx(seg.span.start)
        const bottom = axis.toTopPx(seg.span.end)
        const lane = seg.lane || 0
        const left = 10 + lane * SPAN_LANE_WIDTH
        const isActive = this.activeSpanId === seg.id
        return {
          ...seg,
          style: {
            top: top + 'px',
            height: Math.max(18, bottom - top) + 'px',
            left: left + 'px',
            right: (48 + Math.max(0, (seg.laneCount || 1) - 1 - lane) * SPAN_LANE_WIDTH) + 'px',
            zIndex: isActive ? 6 : 1 + lane
          }
        }
      })
    },
    positionedEvents() {
      const axis = this.compressedAxis
      if (!axis || !axis.toTopPx) return []
      // 先按图例过滤再聚簇，避免隐藏类型仍占簇
      return clusterEventsByProximity(this.filteredTimelineEvents || [], this.$moment, 60)
        .map((ev) => ({
          ...ev,
          topPx: axis.toTopPx(ev.time)
        }))
        .sort((a, b) => a.topPx - b.topPx)
    },
    singleEvents() {
      return (this.positionedEvents || []).filter((ev) => !(ev.clusterCount > 1))
    },
    clusterEvents() {
      return (this.positionedEvents || []).filter((ev) => ev.clusterCount > 1)
    }
  },
  mounted() {
    this.loadInspOrderResultList()
    this.loadAreas().then(() => {
      if (this.AreaList.length > 0) {
        this.activeAreaId = String(this.AreaList[0].AreaId)
        this.loadOrderList()
      }
    })
  },
  methods: {
    productText(order) {
      if (!order) return ''
      return [order.ProductCode || order.InventoryCode, order.ProductName || order.InventoryName]
        .filter(Boolean).join(' ') || '-'
    },
    formatDay(val) {
      const m = this.$moment(val)
      return m.isValid() ? m.format('YYYY-MM-DD') : ''
    },
    shortTime(val) {
      const m = this.$moment(val)
      if (!m.isValid()) return ''
      return m.format('MM-DD HH:mm')
    },
    formatSpanRange(span) {
      if (!span || !span.start || !span.end) return ''
      const a = this.$moment(span.start)
      const b = this.$moment(span.end)
      if (!a.isValid() || !b.isValid()) return ''
      if (a.format('YYYY-MM-DD') === b.format('YYYY-MM-DD')) {
        return a.format('MM-DD HH:mm') + '–' + b.format('HH:mm')
      }
      return a.format('MM-DD HH:mm') + '–' + b.format('MM-DD HH:mm')
    },
    settled(p) {
      return Promise.resolve(p).then((v) => ({ ok: true, v })).catch((e) => ({ ok: false, e }))
    },
    parseCollection(res) {
      if (!res || res.status !== 200) throw new Error((this.resMessage && this.resMessage(res)) || 'error')
      const data = res.data
      if (Array.isArray(data)) return data
      return (data && data.Collection) || []
    },
    fetchList(url, filterConditions) {
      return this.$http.post(url, JSON.stringify({
        sortConditions: [],
        filterConditions: filterConditions || []
      })).then((res) => this.parseCollection(res))
    },
    loadInspOrderResultList() {
      this.$http.post('/api/QualityMgmt/GetInspOrderResultList', JSON.stringify({})).then((res) => {
        if (res.status === 200) this.InspOrderResultList = res.data || []
      }).catch(() => { })
    },
    getInspResultText(result) {
      const item = (this.InspOrderResultList || []).find((a) => a.EnumValue == result)
      return item ? item.DisplayName : ''
    },
    loadAreas() {
      const sortFilter = {
        sortConditions: [{ FieldName: 'SortNo', Operator: 'ASC' }],
        filterConditions: [{ FieldName: 'HasWorkCenter', FieldValues: [true], Operator: 'Equals' }]
      }
      return this.$http.post('/api/FactoryModel/GetAreaList', JSON.stringify(sortFilter)).then((res) => {
        if (res.status === 200) {
          this.AreaList = (res.data && res.data.Collection) || []
        }
        return this.AreaList
      }).catch(() => {
        this.AreaList = []
        return []
      })
    },
    onRefresh() {
      if (!this.activeAreaId) {
        this.$message.warning(this.$t('UI.请选择') + this.$t('UI.车间'))
        return
      }
      this.loadOrderList({ preferKeep: true })
    },
    onAreaTabChange() {
      this.pageIndex = 1
      this.clearSelection()
      this.loadOrderList()
    },
    onSearchOrders() {
      this.pageIndex = 1
      this.clearSelection()
      this.loadOrderList()
    },
    onPageChange(page) {
      this.pageIndex = page
      this.clearSelection()
      this.loadOrderList()
    },
    onSpanClick(seg) {
      if (!seg || !seg.id) return
      this.activeSpanId = this.activeSpanId === seg.id ? null : seg.id
    },
    isLegendOn(key) {
      return !this.legendFocus || this.legendFocus === key
    },
    toggleLegend(key) {
      this.legendFocus = this.legendFocus === key ? null : key
    },
    clearSelection() {
      this.selectedId = null
      this.selectedOrder = null
      this.activeSpanId = null
      this.legendFocus = null
      this.timelineEvents = []
      this.workOrderSpans = []
      this.compressedAxis = null
    },
    clusterItemText(item) {
      if (!item) return ''
      return [item.title, item.bizNo, item.resultText, this.shortTime(item.time)].filter(Boolean).join(' · ')
    },
    clusterTimeLabel(ev) {
      if (!ev) return ''
      const start = ev.timeStart || ev.time
      const a = this.shortTime(start)
      if (!(ev.clusterCount > 1) || !ev.timeEnd) return a
      const b = this.shortTime(ev.timeEnd)
      if (!b || b === a) return a
      const ma = this.$moment(start)
      const mb = this.$moment(ev.timeEnd)
      if (ma.isValid() && mb.isValid() && ma.isSame(mb, 'day')) {
        return a + ' ~ ' + mb.format('HH:mm')
      }
      return a + ' ~ ' + b
    },
    isNodeClickable(ev) {
      if (!ev) return false
      if (ev.clusterCount > 1) return (ev.cluster || []).some((x) => this.isInspClickable(x))
      const one = (ev.cluster && ev.cluster[0]) || ev
      return this.isInspClickable(one)
    },
    onNodeClick(ev) {
      if (!ev) return
      if (ev.clusterCount > 1) return
      const one = (ev.cluster && ev.cluster[0]) || ev
      this.onMarkerClick(one)
    },
    loadOrderList(opts) {
      const preferKeep = !!(opts && opts.preferKeep)
      if (!this.activeAreaId) {
        this.orderList = []
        this.totalCount = 0
        this.clearSelection()
        return Promise.resolve()
      }
      this.listLoading = true
      const filters = [
        { FieldName: 'AreaId', FieldValues: [this.activeAreaId], Operator: 'Equals' }
      ]
      const kw = String(this.mfgOrderNoKeyword || '').trim()
      if (kw) {
        filters.push({ FieldName: 'MfgOrderNo', FieldValues: [kw], Operator: 'Contains' })
      }
      const body = {
        sortConditions: [{ FieldName: 'MfgOrderDate', Operator: 'DESC' }],
        filterConditions: filters,
        pageCondition: {
          PageIndex: this.pageIndex,
          PageSize: this.pageSize
        }
      }
      return this.$http.post('/api/OrderMgmt/GetMfgOrderList', JSON.stringify(body)).then((res) => {
        if (res.status !== 200) throw new Error('list')
        const data = res.data || {}
        this.orderList = data.Collection || []
        this.totalCount = data.TotalCount || 0
        this.$nextTick(() => this.ensureDefaultSelection(preferKeep))
      }).catch(() => {
        this.orderList = []
        this.totalCount = 0
        this.clearSelection()
        this.$message.error(this.$t('UI.加载失败'))
      }).finally(() => {
        this.listLoading = false
      })
    },
    /** 默认选中当前页第一条；刷新时可优先保留原选中 */
    ensureDefaultSelection(preferKeep) {
      if (!this.orderList.length) {
        this.clearSelection()
        return
      }
      if (preferKeep && this.selectedId) {
        const keep = this.orderList.find((o) => o.MfgOrderId === this.selectedId)
        if (keep) {
          this.selectOrder(keep)
          return
        }
      }
      this.selectOrder(this.orderList[0])
    },
    selectOrder(row) {
      if (!row || !row.MfgOrderId) return
      this.selectedId = row.MfgOrderId
      this.selectedOrder = row
      this.loadTraceForOrder(row)
    },
    fetchInspList(path, startDate, endDate, orderStatus) {
      const params = {
        startDate,
        endDate,
        orderStatus: Number(orderStatus)
      }
      if (this.activeAreaId) params.areaId = this.activeAreaId
      const qs = Object.keys(params)
        .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`)
        .join('&')
      return this.$http.post(`${path}?${qs}`, '{}').then((res) => this.parseCollection(res))
    },
    async fetchInspListAllStatuses(path, startDate, endDate) {
      let statuses = (this.InspOrderStatusList || []).map((item) => Number(item.EnumValue))
      if (!statuses.length) {
        try {
          const res = await this.$http.post('/api/QualityMgmt/GetInspOrderStatusList', JSON.stringify({}))
          if (res.status === 200) {
            this.InspOrderStatusList = res.data || []
            statuses = this.InspOrderStatusList.map((item) => Number(item.EnumValue))
          }
        } catch (e) { /* ignore */ }
      }
      if (!statuses.length) statuses = [0, 100, 110, 200]
      const groups = await Promise.all(
        statuses.map((st) => this.settled(this.fetchInspList(path, startDate, endDate, st)))
      )
      const merged = []
      const seen = new Set()
      let anyOk = false
      groups.forEach((g) => {
        if (!g.ok) return
        anyOk = true
          ; (g.v || []).forEach((row) => {
            const id = row && row.InspOrderId
            if (id == null || seen.has(id)) return
            seen.add(id)
            merged.push(row)
          })
      })
      if (!anyOk) throw new Error('insp list failed')
      return merged
    },
    async loadTraceForOrder(order) {
      this.traceLoading = true
      this.timelineEvents = []
      this.workOrderSpans = []
      this.activeSpanId = null
      this.legendFocus = null
      this.compressedAxis = null
      const labels = this.eventLabels
      const mfgOrderId = order.MfgOrderId
      const mfgOrderNo = order.MfgOrderNo
      const resultTextFn = (r) => this.getInspResultText(r)

      try {
        const workCpltFilters = mfgOrderNo
          ? [{ FieldName: 'MfgOrderNo', FieldValues: [mfgOrderNo], Operator: 'Equals' }]
          : []
        const [woRes, prodRes, workCpltRes, matReq, matRecv, matCons, matRet] = await Promise.all([
          this.settled(this.fetchList('/api/OrderMgmt/GetWorkOrderList', [
            { FieldName: 'MfgOrderId', FieldValues: [mfgOrderId], Operator: 'Equals' }
          ])),
          this.settled(this.fetchList('/api/OrderMgmt/GetProdCpltOrderList', [
            { FieldName: 'MfgOrderId', FieldValues: [mfgOrderId], Operator: 'Equals' }
          ])),
          workCpltFilters.length
            ? this.settled(this.fetchList('/api/OrderMgmt/GetWorkCpltOrderList', workCpltFilters))
            : Promise.resolve({ ok: true, v: [] }),
          this.settled(this.fetchList('/api/RawMaterialMgmt/GetMaterialRequirementList', [
            { FieldName: 'MfgOrderId', FieldValues: [mfgOrderId], Operator: 'Equals' }
          ])),
          this.settled(this.fetchList('/api/RawMaterialMgmt/GetMaterialReciveList', [
            { FieldName: 'MfgOrderId', FieldValues: [mfgOrderId], Operator: 'Equals' }
          ])),
          this.settled(this.fetchList('/api/RawMaterialMgmt/GetMaterialConsumptionList', [
            { FieldName: 'MfgOrderId', FieldValues: [mfgOrderId], Operator: 'Equals' }
          ])),
          this.settled(this.fetchList('/api/RawMaterialMgmt/GetMaterialReturnList', [
            { FieldName: 'MfgOrderId', FieldValues: [mfgOrderId], Operator: 'Equals' }
          ]))
        ])

        const workOrders = woRes.ok ? (woRes.v || []) : []
        const prodCplt = prodRes.ok ? (prodRes.v || []) : []
        const workCplt = workCpltRes.ok ? (workCpltRes.v || []) : []

        const window = resolveOrderTimeWindow(order, workOrders, this.$moment)
        const [firstRes, patrolRes, fqcRes] = await Promise.all([
          this.settled(this.fetchInspListAllStatuses('/api/QualityMgmt/GetFirstArticleInspOrderList', window.startDate, window.endDate)),
          this.settled(this.fetchInspListAllStatuses('/api/QualityMgmt/GetPatrolInspOrderList', window.startDate, window.endDate)),
          this.settled(this.fetchInspListAllStatuses('/api/QualityMgmt/GetFinalInspOrderList', window.startDate, window.endDate))
        ])

        const woIds = workOrders.map((w) => w.WorkOrderId)
        const cpltIds = prodCplt.map((c) => c.ProdCpltOrderId)
        const first = filterInspByWorkOrders(firstRes.ok ? firstRes.v : [], woIds)
        const patrol = filterInspByWorkOrders(patrolRes.ok ? patrolRes.v : [], woIds)
        const fqc = filterFqcByOrder(fqcRes.ok ? fqcRes.v : [], order, cpltIds)

        const mats = []
          ;[
            [matReq, 'materialReq'],
            [matRecv, 'materialRecive'],
            [matCons, 'materialConsume'],
            [matRet, 'materialReturn']
          ].forEach(([res, type]) => {
            if (!res.ok) return
              ; (res.v || []).forEach((row) => {
                const ev = mapMaterialEvent(row, type, labels, this.$moment)
                if (ev) mats.push(ev)
              })
          })

        // 工单：画时间段色块（计划起止），不再用单点
        const spans = []
        workOrders.forEach((wo) => {
          const span = resolveWorkOrderSpan(wo, this.$moment)
          if (!span) return
          const center = wo.WorkCenterName || wo.WorkCenterCode || ''
          spans.push({
            id: 'wo-span-' + wo.WorkOrderId,
            span,
            line1: wo.WorkOrderNo || this.$t('UI.工单'),
            line2: [center, this.formatSpanRange(span)].filter(Boolean).join(' '),
            title: [wo.WorkOrderNo, center, this.formatSpanRange(span)].filter(Boolean).join(' · ')
          })
        })
        this.workOrderSpans = spans

        let events = [
          ...prodCplt.map((c) => mapProdCpltEvent(c, labels, this.$moment)).filter(Boolean),
          ...workCplt.map((c) => mapWorkCpltEvent(c, labels, this.$moment)).filter(Boolean),
          ...first.map((r) => mapInspOrderEvent(r, INSP_KINDS.FIRST, labels, resultTextFn, this.$moment)).filter(Boolean),
          ...patrol.map((r) => mapInspOrderEvent(r, INSP_KINDS.PATROL, labels, resultTextFn, this.$moment)).filter(Boolean),
          ...fqc.map((r) => mapInspOrderEvent(r, INSP_KINDS.FQC, labels, resultTextFn, this.$moment)).filter(Boolean),
          ...mats
        ].filter((ev) => ev && ev.time && this.$moment(ev.time).isValid())

        events = sortTraceEvents(events)
        this.timelineEvents = events

        const axisTimes = events.map((ev) => ev.time)
        spans.forEach((s) => {
          axisTimes.push(s.span.start)
          axisTimes.push(s.span.end)
        })
        this.compressedAxis = buildCompressedAxis(axisTimes, this.$moment, {
          pxPerHour: this.pxPerHour,
          emptyCompressAfter: 3,
          padPx: 16
        })

        const anyFail = !woRes.ok || !prodRes.ok || !workCpltRes.ok ||
          !matReq.ok || !matRecv.ok || !matCons.ok || !matRet.ok ||
          !firstRes.ok || !patrolRes.ok || !fqcRes.ok
        if (anyFail) this.$message.warning(this.$t('UI.部分数据加载失败'))
      } catch (e) {
        this.$message.error(this.$t('UI.加载失败'))
      } finally {
        this.traceLoading = false
      }
    },
    isInspClickable(ev) {
      return ev && ev.ref && isInspRefKind(ev.ref.kind) && ev.ref.id
    },
    onMarkerClick(ev) {
      if (!this.isInspClickable(ev)) return
      this.openInspDetail(ev)
    },
    resolveDetailConfig(kind) {
      if (kind === INSP_KINDS.PATROL) {
        return {
          stage: 2000,
          inspType: 1100,
          title: this.$t('UI.巡检'),
          suffix: 'QCM.IPQCPatrolOrder.',
          uiTableCode: PATROL_UI_TABLE_CODE,
          defaultColumns: PATROL_COLUMNS
        }
      }
      if (kind === INSP_KINDS.FQC) {
        return {
          stage: 3000,
          inspType: null,
          title: this.$t('UI.FQC最终检验'),
          suffix: 'QCM.FQCOrder.',
          uiTableCode: FQC_UI_TABLE_CODE,
          defaultColumns: FQC_COLUMNS
        }
      }
      return {
        stage: 2000,
        inspType: 1000,
        title: this.$t('UI.首件检'),
        suffix: 'QCM.IPQCOrder.',
        uiTableCode: IPQC_UI_TABLE_CODE,
        defaultColumns: FIRST_ARTICLE_COLUMNS
      }
    },
    openInspDetail(ev) {
      if (!this.isInspClickable(ev)) return
      const kind = ev.ref.kind
      const cfg = this.resolveDetailConfig(kind)
      const id = ev.ref.id
      const needRemount = !this.detailOrderReady || this.detailOrderKey !== kind
      this.detailOrderKey = kind
      this.detailOrderConfig = cfg
      this.detailOrderReady = true
      this.$nextTick(() => {
        const open = () => {
          if (this.$refs.detailOrder && this.$refs.detailOrder.openEdit) {
            this.$refs.detailOrder.openEdit(id, false)
          }
        }
        if (needRemount) this.$nextTick(open)
        else open()
      })
    }
  }
}
</script>

<style scoped lang="less">
.quality-trace-page {
  .trace-body {
    display: flex;
    gap: 12px;
    min-height: 0;
    overflow: hidden;
  }

  .trace-left {
    width: 300px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    background: #fff;
    min-height: 0;
    overflow: hidden;
  }

  .left-filter {
    flex-shrink: 0;
    display: flex;
    gap: 8px;
    padding: 8px 8px 10px;
  }

  .left-list {
    flex: 1;
    overflow: auto;
    min-height: 0;
  }

  .order-item {
    padding: 10px 12px;
    border-bottom: 1px solid #f0f2f5;
    cursor: pointer;
    transition: background 0.15s;

    &:hover {
      background: #faf5ff;
    }
    &.active {
      background: #f3e8ff;
      border-left: 3px solid #7c3aed;
      padding-left: 9px;
      .oi-no {
        color: #6d28d9;
      }
    }
  }

  .oi-no {
    font-weight: 600;
    color: #1f2937;
    font-size: 13px;
  }
  .oi-sub {
    margin-top: 2px;
    font-size: 12px;
    color: #6b7280;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .oi-meta {
    margin-top: 4px;
    font-size: 11px;
    color: #9ca3af;
    display: flex;
    gap: 10px;
  }

  .left-pager {
    flex-shrink: 0;
    padding: 8px 4px 4px;
    display: flex;
    justify-content: center;
    background: #fff;
  }

  .trace-right {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    background: #fff;
    overflow: hidden;
  }

  .right-empty {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .v-timeline-scroll {
    flex: 1;
    overflow: auto;
    min-height: 0;
    padding: 4px 10px 16px;
    background: #fff;
  }

  .v-timeline {
    display: flex;
    position: relative;
    min-height: 80px;
  }

  .v-rail {
    width: 86px;
    flex-shrink: 0;
    position: relative;
  }

  .v-grid {
    position: absolute;
    left: 0;
    right: 0;
    box-sizing: border-box;
    border-top: 1px solid #f1f5f9;
    &.compressed {
      background: repeating-linear-gradient(
        -45deg,
        #fafafa,
        #fafafa 4px,
        #f3f4f6 4px,
        #f3f4f6 8px
      );
      border-top-color: #e5e7eb;
    }
  }

  .v-tick {
    position: absolute;
    left: 0;
    right: 0;
    transform: translateY(-50%);
    z-index: 1;
  }
  .v-hour-label {
    font-size: 11px;
    color: #94a3b8;
    font-variant-numeric: tabular-nums;
    background: #fff;
    padding-right: 4px;
  }
  .v-tick.major .v-hour-label {
    color: #64748b;
    font-weight: 600;
  }
  .v-gap {
    position: absolute;
    left: 0;
    right: 0;
    transform: translateY(-50%);
    z-index: 2;
    text-align: left;
    pointer-events: none;
  }
  .v-gap-label {
    font-size: 10px;
    color: #94a3b8;
    background: #fff;
    padding: 0 2px;
  }

  .v-track {
    flex: 1;
    position: relative;
    margin-left: 2px;
    min-width: 0;
  }
  .v-grid-line {
    position: absolute;
    left: 0;
    right: 0;
    box-sizing: border-box;
    border-top: 1px solid #f1f5f9;
    pointer-events: none;
    &.compressed {
      background: repeating-linear-gradient(
        -45deg,
        transparent,
        transparent 4px,
        rgba(148, 163, 184, 0.08) 4px,
        rgba(148, 163, 184, 0.08) 8px
      );
    }
  }
  .v-track-line {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: 2px;
    background: #e2e8f0;
    z-index: 1;
  }

  .v-span {
    position: absolute;
    box-sizing: border-box;
    padding: 4px 8px;
    border-radius: 4px;
    background: rgba(124, 58, 237, 0.08);
    border-left: 3px solid rgba(124, 58, 237, 0.55);
    overflow: hidden;
    pointer-events: none;
    display: flex;
    justify-content: flex-end;
    align-items: flex-start;
    &.active {
      background: rgba(124, 58, 237, 0.14);
      border-left-color: #7c3aed;
    }
  }
  .v-span-hit {
    position: relative;
    display: inline-block;
    max-width: 46%;
    padding: 2px 8px;
    border-radius: 4px;
    pointer-events: auto;
    cursor: pointer;
    z-index: 4;
    text-align: right;
  }
  .v-span-hit:hover {
    background: #faf5ff;
  }
  .v-span.active .v-span-hit {
    z-index: 7;
    background: #f5f3ff;
    box-shadow: 0 1px 4px rgba(124, 58, 237, 0.18);
  }
  .v-span-line {
    font-size: 11px;
    color: #6d28d9;
    line-height: 1.3;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    text-align: right;
    &.strong {
      font-weight: 600;
      color: #5b21b6;
    }
  }

  .v-node {
    position: absolute;
    left: 0;
    right: 8px;
    transform: translateY(-50%);
    display: flex;
    align-items: center;
    gap: 8px;
    z-index: 3;

    &.clickable {
      cursor: pointer;
    }
  }

  .v-dot {
    position: relative;
    flex-shrink: 0;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #94a3b8;
    border: 2px solid #fff;
    box-shadow: 0 0 0 1.5px #94a3b8;
    margin-left: -5px;
    z-index: 2;
  }
  .v-dot-hit {
    display: inline-block;
    cursor: pointer;
    /* 扩大热区，方便悬停出浮动框 */
    box-sizing: content-box;
    padding: 6px;
    margin: -6px -6px -6px -11px;
  }
  .v-count {
    position: absolute;
    top: -8px;
    right: -10px;
    min-width: 14px;
    height: 14px;
    padding: 0 3px;
    border-radius: 7px;
    background: #7c3aed;
    color: #fff;
    font-size: 10px;
    font-style: normal;
    line-height: 14px;
    text-align: center;
  }

  .type-workCplt .v-dot { background: #2563eb; box-shadow: 0 0 0 1.5px #2563eb; }
  .type-prodCplt .v-dot { background: #0ea5e9; box-shadow: 0 0 0 1.5px #0ea5e9; }
  .type-firstArticle .v-dot { background: #8b5cf6; box-shadow: 0 0 0 1.5px #8b5cf6; }
  .type-patrol .v-dot { background: #a855f7; box-shadow: 0 0 0 1.5px #a855f7; }
  .type-fqc .v-dot { background: #7c3aed; box-shadow: 0 0 0 1.5px #7c3aed; }
  .type-materialReq .v-dot { background: #10b981; box-shadow: 0 0 0 1.5px #10b981; }
  .type-materialRecive .v-dot { background: #14b8a6; box-shadow: 0 0 0 1.5px #14b8a6; }
  .type-materialConsume .v-dot { background: #059669; box-shadow: 0 0 0 1.5px #059669; }
  .type-materialReturn .v-dot { background: #84cc16; box-shadow: 0 0 0 1.5px #84cc16; }
  .type-mixed .v-dot { background: #6366f1; box-shadow: 0 0 0 1.5px #6366f1; }
  .tone-ng .v-dot { background: #ef4444 !important; box-shadow: 0 0 0 1.5px #ef4444 !important; }
  .v-row {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 6px 10px;
    padding: 4px 8px;
    border-radius: 4px;
    background: transparent;
  }
  .v-row:hover {
    background: #faf5ff;
  }
  .v-time {
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    color: #64748b;
    font-weight: 600;
    min-width: 78px;
    white-space: nowrap;
  }
  .v-type {
    font-weight: 600;
    font-size: 13px;
    color: #334155;
  }
  .v-biz {
    font-size: 12px;
    color: #64748b;
  }
  .v-result {
    font-size: 12px;
    color: #94a3b8;
  }

  .v-legend {
    flex: 0 0 auto;
    display: flex;
    flex-wrap: wrap;
    gap: 8px 10px;
    padding: 8px 14px;
    border-bottom: 1px solid #f0ebff;
    font-size: 12px;
    color: #64748b;
    background: #faf8ff;
  }
  .lg-item {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    margin: 0;
    padding: 3px 8px;
    border: 1px solid transparent;
    border-radius: 4px;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
    transition: opacity 0.15s ease, background 0.15s ease;
    &:hover {
      background: #f3e8ff;
      color: #5b21b6;
    }
    &.off {
      opacity: 0.35;
      text-decoration: line-through;
    }
    &.on {
      background: #f3e8ff;
      border-color: #ddd6fe;
      color: #5b21b6;
      font-weight: 600;
    }
  }
  .lg {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    display: inline-block;
    &.lg-span {
      border-radius: 2px;
      background: rgba(124, 58, 237, 0.55);
    }
    &.type-workCplt { background: #2563eb; }
    &.type-prodCplt { background: #0ea5e9; }
    &.type-firstArticle { background: #8b5cf6; }
    &.type-patrol { background: #a855f7; }
    &.type-fqc { background: #7c3aed; }
    &.type-materialReq { background: #10b981; }
    &.type-materialRecive { background: #14b8a6; }
    &.type-materialConsume { background: #059669; }
    &.type-materialReturn { background: #84cc16; }
  }
}
</style>

<style lang="less">
.trace-pin-popper {
  .pin-pop-title {
    font-weight: 600;
    margin-bottom: 6px;
    color: #4c1d95;
  }
  .pin-pop-row {
    padding: 6px 4px;
    border-top: 1px solid #f3e8ff;
    font-size: 12px;
    color: #374151;
    &.clickable {
      cursor: pointer;
      color: #6d28d9;
      &:hover { background: #faf5ff; }
    }
  }
}
</style>
