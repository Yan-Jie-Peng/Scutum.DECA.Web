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
            <span class="kpi-compare-label">{{ $t('UI.比昨日') }}</span>
            <span class="kpi-compare-value" :class="compareClass(item.compare, item.invertCompare)">
              {{ formatCompare(item.compare) }}
              <i
                v-if="compareDirection(item.compare)"
                class="scutumfont"
                :class="compareDirection(item.compare) === 'up' ? 'scutum-xiangshang4' : 'scutum-xiangxia4'"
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
            <div id="daily_chart_oee" class="chart-box"></div>
          </div>
          <div class="panel-box">
            <div class="section-title">
              <i class="scutumfont scutum-qushi"></i>
              <span>{{ $t('UI.近7日合格率趋势') }}</span>
            </div>
            <div id="daily_chart_yield" class="chart-box"></div>
          </div>
          <div class="panel-box">
            <div class="section-title">
              <i class="scutumfont scutum-qushi"></i>
              <span>{{ $t('UI.近7日停线时长趋势') }}</span>
            </div>
            <div id="daily_chart_downtime" class="chart-box"></div>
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
                <el-table-column prop="DowntimeMinutes" :label="$t('UI.停机时长')" sortable width="120" align="right">
                  <template #default="{ row }">{{ formatDuration(row.DowntimeMinutes) }}</template>
                </el-table-column>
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
      WorkShiftList: [],
      WorkCenterList: [],
      searchData: {
        ReportDate: '',
      },
      queryRange: {
        StartTime: '',
        EndTime: '',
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
        { key: 'downtime', label: this.$t('UI.计划外停线时长'), value: this.formatDuration(this.summary.UnplannedDowntimeMinutes), compare: this.summary.UnplannedDowntimeCompare, invertCompare: true },
        { key: 'yield', label: this.$t('UI.合格率'), value: this.formatPercent(this.summary.YieldRate), compare: this.summary.YieldRateCompare },
        { key: 'defect', label: this.$t('UI.不良件数'), value: this.formatNumber(this.summary.DefectQty), compare: this.summary.DefectQtyCompare, invertCompare: true },
        { key: 'wip', label: this.$t('UI.在制工单数'), value: this.formatNumber(this.summary.WipOrderCount), compare: this.summary.WipOrderCountCompare },
        { key: 'attendance', label: this.$t('UI.出勤人数'), value: this.formatNumber(this.summary.AttendanceCount), compare: this.summary.AttendanceCountCompare },
      ]
    },
  },
  mounted() {
    this.searchData.ReportDate = this.$moment().format('YYYY-MM-DD')
    Promise.all([this.getWorkShiftList(), this.getWorkCenterList()]).then(() => {
      this.getAreaList()
    })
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
    getWorkShiftList() {
      return this.$http.post('/api/MasterData/GetWorkShiftList', JSON.stringify({})).then(res => {
        if (res.status == 200) {
          this.WorkShiftList = res.data.Collection || res.data || []
        } else {
          this.$message.error(this.resMessage(res))
          this.WorkShiftList = []
        }
        return this.WorkShiftList
      }).catch(() => {
        this.WorkShiftList = []
        return this.WorkShiftList
      })
    },
    getWorkCenterList() {
      return this.$http.post('/api/FactoryModel/GetWorkCenterList', JSON.stringify({})).then(res => {
        if (res.status == 200) {
          this.WorkCenterList = res.data.Collection || res.data || []
        } else {
          this.WorkCenterList = []
        }
        return this.WorkCenterList
      }).catch(() => {
        this.WorkCenterList = []
        return this.WorkCenterList
      })
    },
    getAreaWorkCenters() {
      return (this.WorkCenterList || []).filter(
        wc => String(wc.AreaId) === String(this.activeAreaId)
      )
    },
    /** 指标立方查询 TimeGranularity.Day=40 */
    queryIndicatorCube(query) {
      return this.$http
        .post('/api/PerfAnalysis/QueryIndicatorCube', JSON.stringify(query || {}))
        .then(res => {
          if (res.status != 200) {
            this.$message.error(this.resMessage(res))
            return null
          }
          return res.data || []
        })
        .catch(() => null)
    },
    /** OEE Cube：日历日维度；spaceGranularity 20=Area / 30=WorkCenter */
    getOeeCubes(beginDate, endDate, spaceGranularity) {
      const areaId = Number(this.activeAreaId)
      return this.queryIndicatorCube({
        IndicatorCode: 'Oee',
        TimeGranularity: 40,
        SpaceGranularity: spaceGranularity,
        DimArea: Number.isNaN(areaId) ? this.activeAreaId : areaId,
        BeginDate: beginDate,
        EndDate: endDate,
      })
    },
    formatCubeDay(dimDay) {
      if (!dimDay) return ''
      return this.$moment(dimDay).format('YYYY-MM-DD')
    },
    /** 同维多条时取 CalcAt 最新 */
    pickLatestCubesByKey(list, keyFn) {
      const map = new Map()
      ;(list || []).forEach(row => {
        const key = keyFn(row)
        if (key == null || key === '') return
        const prev = map.get(key)
        if (!prev) {
          map.set(key, row)
          return
        }
        const prevAt = prev.CalcAt ? this.$moment(prev.CalcAt).valueOf() : 0
        const curAt = row.CalcAt ? this.$moment(row.CalcAt).valueOf() : 0
        if (curAt >= prevAt) map.set(key, row)
      })
      return map
    },
    readIndicatorValue(cube) {
      if (!cube) return null
      const v = Number(cube.IndicatorValue)
      return Number.isNaN(v) ? null : v
    },
    /** 区域日 OEE：优先 Area 粒度，否则对 WorkCenter 均值 */
    resolveAreaDayOee(areaCubes, wcCubes, day) {
      const areaMap = this.pickLatestCubesByKey(
        (areaCubes || []).filter(c => this.formatCubeDay(c.DimDay) === day),
        () => day
      )
      const areaVal = this.readIndicatorValue(areaMap.get(day))
      if (areaVal != null) return areaVal

      const wcMap = this.pickLatestCubesByKey(
        (wcCubes || []).filter(c => this.formatCubeDay(c.DimDay) === day && c.DimWorkCenter != null),
        c => c.DimWorkCenter
      )
      const vals = Array.from(wcMap.values())
        .map(c => this.readIndicatorValue(c))
        .filter(v => v != null)
      if (!vals.length) return null
      return vals.reduce((s, v) => s + v, 0) / vals.length
    },
    /** 生产中心概况：OEE 来自 Cube，合格率来自当日报工，停机时长来自计划外停线重叠分钟 */
    buildWorkCenterOverview(oeeWcCubes, cpltList, reportDate, downtimeMap) {
      const dayCubes = (oeeWcCubes || []).filter(c => this.formatCubeDay(c.DimDay) === reportDate)
      const oeeMap = this.pickLatestCubesByKey(
        dayCubes.filter(c => c.DimWorkCenter != null),
        c => c.DimWorkCenter
      )
      const dtMap = downtimeMap instanceof Map ? downtimeMap : new Map()

      const yieldMap = new Map()
      ;(cpltList || []).forEach(row => {
        const wcId = row.WorkCenterId
        const wcKey = wcId != null ? wcId : row.WorkCenterCode
        if (wcKey == null || wcKey === '') return
        const qty = Number(row.Qty)
        const bad = Number(row.BadQty)
        const goodQty = Number.isNaN(qty) ? 0 : qty
        const badQty = Number.isNaN(bad) ? 0 : bad
        if (!yieldMap.has(wcKey)) {
          yieldMap.set(wcKey, {
            WorkCenterId: wcId,
            WorkCenterCode: row.WorkCenterCode || '',
            WorkCenterName: row.WorkCenterName || '',
            ReportQty: 0,
            DefectQty: 0,
          })
        }
        const item = yieldMap.get(wcKey)
        item.ReportQty += goodQty
        item.DefectQty += badQty
        if (!item.WorkCenterCode && row.WorkCenterCode) item.WorkCenterCode = row.WorkCenterCode
        if (!item.WorkCenterName && row.WorkCenterName) item.WorkCenterName = row.WorkCenterName
      })

      const resolveDowntime = (id, code) => {
        if (id != null && dtMap.has(id)) return dtMap.get(id)
        if (code != null && dtMap.has(code)) return dtMap.get(code)
        return 0
      }

      const centers = this.getAreaWorkCenters()
      const rows = centers.map(wc => {
        const id = wc.WorkCenterId
        const y = yieldMap.get(id) || yieldMap.get(wc.WorkCenterCode)
        const total = y ? y.ReportQty + y.DefectQty : 0
        return {
          WorkCenterId: id,
          WorkCenterCode: wc.WorkCenterCode,
          WorkCenterName: wc.WorkCenterName,
          Oee: this.readIndicatorValue(oeeMap.get(id)),
          YieldRate: total > 0 ? y.ReportQty / total : null,
          DowntimeMinutes: resolveDowntime(id, wc.WorkCenterCode),
        }
      })

      // Cube/报工/停线里有、主数据未列出的产线也补上
      const extraIds = new Set([
        ...Array.from(oeeMap.keys()),
        ...Array.from(yieldMap.keys()),
        ...Array.from(dtMap.keys()),
      ])
      extraIds.forEach(wcId => {
        if (rows.some(r => String(r.WorkCenterId) === String(wcId) || String(r.WorkCenterCode) === String(wcId))) {
          return
        }
        const y = yieldMap.get(wcId)
        const total = y ? y.ReportQty + y.DefectQty : 0
        const code = (y && y.WorkCenterCode) || String(wcId)
        rows.push({
          WorkCenterId: typeof wcId === 'number' ? wcId : y && y.WorkCenterId,
          WorkCenterCode: code,
          WorkCenterName: (y && y.WorkCenterName) || '',
          Oee: this.readIndicatorValue(oeeMap.get(wcId)),
          YieldRate: total > 0 ? y.ReportQty / total : null,
          DowntimeMinutes: resolveDowntime(wcId, code),
        })
      })

      return rows.sort((a, b) => String(a.WorkCenterCode).localeCompare(String(b.WorkCenterCode)))
    },
    normalizeTime(t) {
      const s = String(t || '').trim()
      if (!s) return '00:00:00'
      const parts = s.split(':')
      while (parts.length < 3) parts.push('00')
      return parts.slice(0, 3).map(p => String(p).padStart(2, '0')).join(':')
    },
    /**
     * 根据报告日 + 班次列表，计算一个工作日的查询起止时间
     * 例：2026-08-10 + 白班08:00~20:30 / 夜班20:30~次日08:00
     *   => StartTime: 2026-08-10 08:00:00
     *   => EndTime:   2026-08-11 08:00:00
     */
    buildWorkDayRange(reportDate, shiftList) {
      const empty = { StartTime: '', EndTime: '' }
      const list = Array.isArray(shiftList) ? shiftList : []
      if (!reportDate || list.length === 0) return empty

      let minStart = null
      let maxEnd = null

      list.forEach(shift => {
        const startTime = this.normalizeTime(shift.StartTime)
        const endTime = this.normalizeTime(shift.EndTime)
        const isCrossDay = Number(shift.IsCrossDay) === 1

        const start = this.$moment(`${reportDate} ${startTime}`, 'YYYY-MM-DD HH:mm:ss')
        let end = this.$moment(`${reportDate} ${endTime}`, 'YYYY-MM-DD HH:mm:ss')
        if (isCrossDay || !end.isAfter(start)) {
          end = end.clone().add(1, 'day')
        }

        if (!minStart || start.isBefore(minStart)) minStart = start
        if (!maxEnd || end.isAfter(maxEnd)) maxEnd = end
      })

      if (!minStart || !maxEnd) return empty
      return {
        StartTime: minStart.format('YYYY-MM-DD HH:mm:ss'),
        EndTime: maxEnd.format('YYYY-MM-DD HH:mm:ss'),
      }
    },
    buildLastNWorkDayRanges(reportDate, n = 7) {
      const ranges = []
      for (let i = n - 1; i >= 0; i--) {
        const day = this.$moment(reportDate).subtract(i, 'days').format('YYYY-MM-DD')
        const range = this.buildWorkDayRange(day, this.WorkShiftList)
        ranges.push({ ReportDate: day, ...range })
      }
      return ranges
    },
    getAreaList() {
      this.$http.post('/api/FactoryModel/GetAreaList', JSON.stringify({
        filterConditions: [{ FieldName: 'HasWorkCenter', FieldValues: [true], Operator: 'Equals' }],
        sortConditions: [{ FieldName: 'SortNo', Operator: 'ASC' }],
      })).then(res => {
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
    /** 出勤人数：当前区域 + 报告日排班（白班/夜班）LaborCount 之和 */
    getAttendanceCount(reportDate) {
      const date = reportDate || this.searchData.ReportDate
      const sortFilter = {
        sortConditions: [{ FieldName: 'Id', Operator: 'DESC' }],
        pageCondition: { PageIndex: 1, PageSize: 9999 },
        filterConditions: [
          { FieldName: 'AreaId', FieldValues: [this.activeAreaId], Operator: 'Equals' },
          {
            FieldName: 'ScheduleDate',
            FieldValues: [this.$moment(date).format('YYYY-MM-DD')],
            Operator: 'IsGreaterThanOrEqaulTo',
          },
          {
            FieldName: 'ScheduleDate',
            FieldValues: [this.$moment(date).add(1, 'day').format('YYYY-MM-DD')],
            Operator: 'IsLessThan',
          },
        ],
      }

      return this.$http
        .post('/api/LaborMgmt/GetLineShiftScheduleList', JSON.stringify(sortFilter))
        .then(res => {
          if (res.status != 200) {
            this.$message.error(this.resMessage(res))
            return null
          }
          const list = res.data.Collection || res.data || []
          return list.reduce((sum, row) => {
            const n = Number(row.LaborCount)
            return sum + (Number.isNaN(n) ? 0 : n)
          }, 0)
        })
        .catch(() => null)
    },
    /** 拉取报工列表（区域 + 时间范围） */
    getWorkCpltOrderList(startTime, endTime) {
      if (!startTime || !endTime) return Promise.resolve(null)
      const sortFilter = {
        sortConditions: [{ FieldName: 'OpDateTime', Operator: 'DESC' }],
        pageCondition: { PageIndex: 1, PageSize: 9999 },
        filterConditions: [
          { FieldName: 'AreaId', FieldValues: [this.activeAreaId], Operator: 'Equals' },
          {
            FieldName: 'OpDateTime',
            FieldValues: [startTime],
            Operator: 'IsGreaterThanOrEqaulTo',
          },
          {
            FieldName: 'OpDateTime',
            FieldValues: [endTime],
            Operator: 'IsLessThan',
          },
        ],
      }

      return this.$http
        .post('/api/OrderMgmt/GetWorkCpltOrderList', JSON.stringify(sortFilter))
        .then(res => {
          if (res.status != 200) {
            this.$message.error(this.resMessage(res))
            return null
          }
          return res.data.Collection || res.data || []
        })
        .catch(() => null)
    },
    filterWorkCpltByRange(list, startTime, endTime) {
      if (!Array.isArray(list) || !startTime || !endTime) return []
      const start = this.$moment(startTime)
      const end = this.$moment(endTime)
      return list.filter(row => {
        if (!row.OpDateTime) return false
        const t = this.$moment(row.OpDateTime)
        return t.isSameOrAfter(start) && t.isBefore(end)
      })
    },
    /**
     * 报工统计：在制工单数 / 不良件数 / 合格率
     * 合格率 = ΣQty / (ΣQty + ΣBadQty)
     */
    calcWorkCpltOrderStats(list) {
      const rows = Array.isArray(list) ? list : []
      const idSet = new Set()
      let defectQty = 0
      let totalGoodQty = 0
      let totalQty = 0
      rows.forEach(row => {
        const qty = Number(row.Qty)
        const bad = Number(row.BadQty)
        const goodQty = Number.isNaN(qty) ? 0 : qty
        const badQty = Number.isNaN(bad) ? 0 : bad
        if (goodQty > 0 && row.WorkOrderId != null) {
          idSet.add(row.WorkOrderId)
        }
        defectQty += badQty
        totalGoodQty += goodQty
        totalQty += goodQty + badQty
      })
      return {
        wipCount: idSet.size,
        defectQty,
        yieldRate: totalQty > 0 ? totalGoodQty / totalQty : null,
      }
    },
    /** 产品完工统计：按产品合并报工 */
    buildProductCpltList(list) {
      const rows = Array.isArray(list) ? list : []
      const map = new Map()

      rows.forEach(row => {
        const productKey = row.ProductId != null ? row.ProductId : row.ProductCode
        if (productKey == null || productKey === '') return

        const qty = Number(row.Qty)
        const bad = Number(row.BadQty)
        const goodQty = Number.isNaN(qty) ? 0 : qty
        const badQty = Number.isNaN(bad) ? 0 : bad

        if (!map.has(productKey)) {
          map.set(productKey, {
            ProductId: row.ProductId,
            ProductCode: row.ProductCode || '',
            ProductName: row.ProductName || '',
            ReportQty: 0,
            DefectQty: 0,
          })
        }
        const item = map.get(productKey)
        item.ReportQty += goodQty
        item.DefectQty += badQty
      })

      return Array.from(map.values())
        .map(item => {
          const total = item.ReportQty + item.DefectQty
          return {
            ...item,
            YieldRate: total > 0 ? item.ReportQty / total : null,
          }
        })
        .filter(item => item.ReportQty > 0 || item.DefectQty > 0)
        .sort((a, b) => String(a.ProductCode).localeCompare(String(b.ProductCode)))
    },
    getWorkCpltOrderStats(startTime, endTime) {
      return this.getWorkCpltOrderList(startTime, endTime).then(list => {
        if (list == null) return null
        return this.calcWorkCpltOrderStats(list)
      })
    },
    /** 计划外停线列表：IsScheduled=false，BeginAt 可能早于区间但仍有重叠 */
    getDowntimeRcdList(rangeStart, rangeEnd) {
      if (!rangeStart || !rangeEnd) return Promise.resolve(null)
      const sortFilter = {
        sortConditions: [{ FieldName: 'BeginAt', Operator: 'DESC' }],
        pageCondition: { PageIndex: 1, PageSize: 9999 },
        filterConditions: [
          { FieldName: 'AreaId', FieldValues: [this.activeAreaId], Operator: 'Equals' },
          { FieldName: 'IsScheduled', FieldValues: ['false'], Operator: 'Equals' },
          // 开始时间早于区间结束才可能重叠；不设下限，避免漏掉超长未结束停线
          {
            FieldName: 'BeginAt',
            FieldValues: [rangeEnd],
            Operator: 'IsLessThan',
          },
        ],
      }

      return this.$http
        .post('/api/OrderMgmt/GetDowntimeRcdList', JSON.stringify(sortFilter))
        .then(res => {
          if (res.status != 200) {
            this.$message.error(this.resMessage(res))
            return null
          }
          return res.data.Collection || res.data || []
        })
        .catch(() => null)
    },
    /** 未结束停线：有效结束 = min(当前时间, 所选工作日结束时间) */
    resolveDowntimeEndAt(endAt, rangeEnd) {
      const invalid =
        endAt == null ||
        endAt === '' ||
        String(endAt).startsWith('0001-01-01')
      if (!invalid) return this.$moment(endAt)

      const now = this.$moment()
      const selectedEnd = this.$moment(rangeEnd)
      return now.isBefore(selectedEnd) ? now : selectedEnd
    },
    /** 停线记录与查询区间的重叠分钟数 */
    calcOverlapMinutes(beginAt, endAt, rangeStart, rangeEnd) {
      if (!beginAt || !rangeStart || !rangeEnd) return 0
      const recordStart = this.$moment(beginAt)
      const recordEnd = this.resolveDowntimeEndAt(endAt, rangeEnd)
      const rangeS = this.$moment(rangeStart)
      const rangeE = this.$moment(rangeEnd)

      const overlapStart = recordStart.isAfter(rangeS) ? recordStart : rangeS
      const overlapEnd = recordEnd.isBefore(rangeE) ? recordEnd : rangeE
      if (!overlapEnd.isAfter(overlapStart)) return 0
      return overlapEnd.diff(overlapStart, 'minutes', true)
    },
    sumDowntimeOverlapMinutes(list, rangeStart, rangeEnd) {
      const rows = Array.isArray(list) ? list : []
      const total = rows.reduce((sum, row) => {
        return sum + this.calcOverlapMinutes(row.BeginAt, row.EndAt, rangeStart, rangeEnd)
      }, 0)
      return Math.round(total)
    },
    /** 按生产中心汇总计划外停线重叠分钟 */
    buildDowntimeMinutesByWorkCenter(list, rangeStart, rangeEnd) {
      const map = new Map()
      ;(list || []).forEach(row => {
        const minutes = Math.round(
          this.calcOverlapMinutes(row.BeginAt, row.EndAt, rangeStart, rangeEnd)
        )
        if (minutes <= 0) return
        const key = row.WorkCenterId != null ? row.WorkCenterId : row.WorkCenterCode
        if (key == null || key === '') return
        map.set(key, (map.get(key) || 0) + minutes)
      })
      return map
    },
    /** 同期对比：(当日 - 前日) / 前日；前日为 0 或无效时返回 null */
    calcCompareRate(current, previous) {
      if (current == null || previous == null) return null
      const cur = Number(current)
      const prev = Number(previous)
      if (Number.isNaN(cur) || Number.isNaN(prev) || prev === 0) return null
      return (cur - prev) / prev
    },
    getData() {
      if (!this.activeAreaId || !this.searchData.ReportDate) return
      this.queryRange = this.buildWorkDayRange(this.searchData.ReportDate, this.WorkShiftList)
      if (!this.queryRange.StartTime || !this.queryRange.EndTime) {
        this.$message.warning(this.$t('UI.请先配置班次'))
        return
      }
      this.loading = true
      const reportDate = this.searchData.ReportDate
      const prevDate = this.$moment(reportDate).subtract(1, 'day').format('YYYY-MM-DD')
      const prevRange = this.buildWorkDayRange(prevDate, this.WorkShiftList)
      const last7Ranges = this.buildLastNWorkDayRanges(reportDate, 7)
      const trendStart = last7Ranges[0] && last7Ranges[0].StartTime
      const trendEnd = last7Ranges[last7Ranges.length - 1] && last7Ranges[last7Ranges.length - 1].EndTime
      const oeeTrendBegin = last7Ranges[0] && last7Ranges[0].ReportDate
      // OEE 使用日历日 Cube；其余指标仍按工作日 queryRange
      Promise.all([
        this.getAttendanceCount(reportDate),
        this.getAttendanceCount(prevDate),
        this.getWorkCpltOrderList(trendStart, trendEnd),
        this.getDowntimeRcdList(trendStart, trendEnd),
        this.getOeeCubes(oeeTrendBegin, reportDate, 20), // Area：近7日趋势 + KPI
        this.getOeeCubes(reportDate, reportDate, 30), // WorkCenter：仅概况当天
      ]).then(([
        attendanceCount,
        prevAttendanceCount,
        cpltList,
        downtimeList,
        oeeAreaCubes,
        oeeWcCubes,
      ]) => {
        this.applyMockData()
        if (attendanceCount != null) {
          this.summary.AttendanceCount = attendanceCount
          this.summary.AttendanceCountCompare = this.calcCompareRate(attendanceCount, prevAttendanceCount)
        }

        let todayCpltList = []
        if (cpltList != null) {
          todayCpltList = this.filterWorkCpltByRange(
            cpltList,
            this.queryRange.StartTime,
            this.queryRange.EndTime
          )
          const cpltStats = this.calcWorkCpltOrderStats(todayCpltList)
          const prevCpltStats = this.calcWorkCpltOrderStats(
            this.filterWorkCpltByRange(cpltList, prevRange.StartTime, prevRange.EndTime)
          )
          this.summary.WipOrderCount = cpltStats.wipCount
          this.summary.WipOrderCountCompare = this.calcCompareRate(cpltStats.wipCount, prevCpltStats.wipCount)
          this.summary.DefectQty = cpltStats.defectQty
          this.summary.DefectQtyCompare = this.calcCompareRate(cpltStats.defectQty, prevCpltStats.defectQty)
          this.summary.YieldRate = cpltStats.yieldRate
          this.summary.YieldRateCompare = this.calcCompareRate(cpltStats.yieldRate, prevCpltStats.yieldRate)
          this.productCpltList = this.buildProductCpltList(todayCpltList)

          this.trend.dates = last7Ranges.map(r => this.$moment(r.ReportDate).format('MM-DD'))
          this.trend.yieldRate = last7Ranges.map(r => {
            const dayStats = this.calcWorkCpltOrderStats(
              this.filterWorkCpltByRange(cpltList, r.StartTime, r.EndTime)
            )
            if (dayStats.yieldRate == null) return null
            return Number((dayStats.yieldRate * 100).toFixed(1))
          })
        }

        if (oeeAreaCubes != null || oeeWcCubes != null) {
          const todayOee = this.resolveAreaDayOee(oeeAreaCubes, oeeWcCubes, reportDate)
          const prevOee = this.resolveAreaDayOee(oeeAreaCubes, oeeWcCubes, prevDate)
          this.summary.Oee = todayOee
          this.summary.OeeCompare = this.calcCompareRate(todayOee, prevOee)

          if (!this.trend.dates || this.trend.dates.length === 0) {
            this.trend.dates = last7Ranges.map(r => this.$moment(r.ReportDate).format('MM-DD'))
          }
          this.trend.oee = last7Ranges.map(r => {
            const v = this.resolveAreaDayOee(oeeAreaCubes, oeeWcCubes, r.ReportDate)
            if (v == null) return null
            const percent = v <= 1 && v >= 0 ? v * 100 : v
            return Number(percent.toFixed(1))
          })
        }

        const downtimeMap = this.buildDowntimeMinutesByWorkCenter(
          downtimeList || [],
          this.queryRange.StartTime,
          this.queryRange.EndTime
        )

        if (oeeWcCubes != null || cpltList != null || downtimeList != null) {
          this.workCenterOverview = this.buildWorkCenterOverview(
            oeeWcCubes || [],
            todayCpltList,
            reportDate,
            downtimeMap
          )
        }

        if (downtimeList != null) {
          const todayMinutes = this.sumDowntimeOverlapMinutes(
            downtimeList,
            this.queryRange.StartTime,
            this.queryRange.EndTime
          )
          const prevMinutes = this.sumDowntimeOverlapMinutes(
            downtimeList,
            prevRange.StartTime,
            prevRange.EndTime
          )
          this.summary.UnplannedDowntimeMinutes = todayMinutes
          this.summary.UnplannedDowntimeCompare = this.calcCompareRate(todayMinutes, prevMinutes)
          if (!this.trend.dates || this.trend.dates.length === 0) {
            this.trend.dates = last7Ranges.map(r => this.$moment(r.ReportDate).format('MM-DD'))
          }
          this.trend.downtime = last7Ranges.map(r =>
            this.sumDowntimeOverlapMinutes(downtimeList, r.StartTime, r.EndTime)
          )
        }
        this.loading = false
        this.$nextTick(() => {
          setTimeout(() => this.renderCharts(), 50)
        })
      }).catch(() => {
        this.loading = false
      })
    },
    applyMockData() {
      const dates = []
      const oee = []
      const yieldRate = []
      const downtime = []
      for (let i = 6; i >= 0; i--) {
        dates.push(this.$moment(this.searchData.ReportDate).subtract(i, 'days').format('MM-DD'))
        oee.push(null)
        yieldRate.push(null)
        downtime.push(null)
      }
      this.trend = { dates, oee, yieldRate, downtime }
      this.summary = {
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
      }
      this.workCenterOverview = []
      this.productCpltList = []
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
    /** 同期对比展示用的百分点数值（与 formatCompare 同一套换算） */
    getComparePercent(val) {
      if (val === '' || val == null) return null
      const num = Number(val)
      if (Number.isNaN(num)) return null
      return Math.abs(num) <= 1 ? num * 100 : num
    },
    /** 展示精度下视为 0（如 0.0%） */
    isCompareFlat(val) {
      const percent = this.getComparePercent(val)
      if (percent == null) return false
      return Number(Math.abs(percent).toFixed(1)) === 0
    },
    formatCompare(val) {
      const percent = this.getComparePercent(val)
      if (percent == null) return '-'
      return Math.abs(percent).toFixed(1) + '%'
    },
    compareDirection(val) {
      if (val === '' || val == null) return ''
      const num = Number(val)
      if (Number.isNaN(num)) return ''
      // 展示为 0.0% 时按上升箭头
      if (this.isCompareFlat(val)) return 'up'
      return num > 0 ? 'up' : 'down'
    },
    /** invertCompare：越低越好（如不良件数）时升红降绿；为 0 时固定绿色上升 */
    compareClass(val, invertCompare = false) {
      if (val === '' || val == null) return ''
      const num = Number(val)
      if (Number.isNaN(num)) return ''
      if (this.isCompareFlat(val)) return 'up'
      const dir = this.compareDirection(val)
      if (!dir) return ''
      return invertCompare ? `${dir} invert` : dir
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
      const formatVal = (val) => {
        if (val == null || val === '') return '-'
        if (unit === 'min') return this.formatDuration(val)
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
            const val = formatVal(item.value)
            return (item.axisValueLabel || item.axisValue || '') + '<br/>' + item.marker + (item.seriesName || seriesName) + '：' + val
          },
        },
        grid: { left: 40, right: 28, top: unit === 'min' ? 28 : 16, bottom: 24 },
        xAxis: {
          type: 'category',
          data: xData || [],
          boundaryGap: false,
          axisLabel: { fontSize: 11 },
          axisPointer: {
            label: { show: true },
          },
        },
        yAxis: {
          type: 'value',
          name: unit === 'min' ? 'min' : '',
          nameLocation: 'end',
          nameGap: 8,
          nameTextStyle: {
            fontSize: 11,
            color: '#606266',
            align: 'right',
            padding: [0, 8, 0, 0],
          },
          splitLine: { lineStyle: { type: 'dashed' } },
          axisLabel: {
            fontSize: 11,
            formatter: unit === '%' ? '{value}%' : '{value}',
          },
          axisPointer: {
            label: { show: false },
          },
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
            emphasis: {
              scale: true,
              focus: 'series',
              itemStyle: {
                color,
                borderColor: '#fff',
                borderWidth: 2,
                shadowBlur: 6,
              },
              label: {
                show: false,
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
    initChart(domId) {
      const el = document.getElementById(domId)
      if (!el) return null
      const old = echarts.getInstanceByDom(el)
      if (old) old.dispose()
      return echarts.init(el)
    },
    renderCharts() {
      this.$nextTick(() => {
        const draw = () => {
          const oeeEl = document.getElementById('daily_chart_oee')
          const yieldEl = document.getElementById('daily_chart_yield')
          const downtimeEl = document.getElementById('daily_chart_downtime')
          if (!oeeEl || !yieldEl || !downtimeEl) return false
          if (!oeeEl.clientHeight || !yieldEl.clientHeight || !downtimeEl.clientHeight) return false

          const oeeChart = this.initChart('daily_chart_oee')
          const yieldChart = this.initChart('daily_chart_yield')
          const downtimeChart = this.initChart('daily_chart_downtime')
          if (!oeeChart || !yieldChart || !downtimeChart) return false

          oeeChart.setOption(this.buildLineOption(this.trend.dates, this.trend.oee, '%', '#409eff', this.$t('UI.OEE')))
          yieldChart.setOption(this.buildLineOption(this.trend.dates, this.trend.yieldRate, '%', '#85ce61', this.$t('UI.合格率')))
          downtimeChart.setOption(this.buildLineOption(this.trend.dates, this.trend.downtime, 'min', '#f9a8c4', this.$t('UI.停机时长')))

          this.chartInstances = {
            oee: oeeChart,
            yield: yieldChart,
            downtime: downtimeChart,
          }
          this.resizeCharts()
          return true
        }

        if (draw()) return
        setTimeout(() => draw(), 100)
      })
    },
    resizeCharts() {
      Object.keys(this.chartInstances || {}).forEach(key => {
        const chart = this.chartInstances[key]
        if (!chart) return
        try {
          chart.resize()
        } catch (_e) {
          // ignore
        }
      })
    },
    disposeCharts() {
      ;['daily_chart_oee', 'daily_chart_yield', 'daily_chart_downtime'].forEach(id => {
        const el = document.getElementById(id)
        if (!el) return
        const chart = echarts.getInstanceByDom(el)
        if (chart) chart.dispose()
      })
      this.chartInstances = {
        oee: null,
        yield: null,
        downtime: null,
      }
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

  &.up.invert {
    color: #f56c6c;
  }

  &.down.invert {
    color: #67c23a;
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
  grid-template-rows: 1fr 1fr 1fr;
}

.col-mid,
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
</style>
