<template>
  <el-dialog
    class="eq-insp-monthly-print-dialog"
    :title="$t('UI.导出')"
    v-model="innerVisible"
    :close-on-click-modal="false"
    :append-to-body="true"
    width="1180px"
    top="4vh"
    @closed="onClosed"
  >
    <div class="toolbar">
      <div class="t-search-out1 toolbar-item" style="width:180px">
        <el-cascader
          v-model="queryForm.EqClassId"
          :options="eqClassTree"
          :props="eqClassTreeProps"
          filterable
          clearable
          :placeholder="$t('UI.设备分类')"
          style="width:100%"
          @change="onEqClassChange"
        />
      </div>
      <div class="t-search-out1 toolbar-item">
        <EqSelect
          v-model="queryForm.EqId"
          :name="eqDisplayName"
          :filters="eqSelectFilters"
          @change="onEqChange"
        />
      </div>
      <div class="t-search-out1 toolbar-item">
        <el-date-picker
          v-model="queryForm.yearMonth"
          type="month"
          value-format="YYYY-MM"
          :placeholder="$t('UI.年月')"
          style="width:140px"
        />
      </div>
      <el-button type="primary" class="toolbar-preview-btn" @click="onPreview">{{ $t('UI.预览') }}</el-button>
    </div>
    <div v-loading="loading" class="print-preview-wrap">
      <div v-if="printModel" class="print-preview-frame" v-html="previewHtml"></div>
      <div v-else class="print-empty">{{ $t('UI.暂无数据') }}</div>
    </div>
    <template #footer>
      <span class="dialog-footer">
        <el-button
          type="info"
          class="dialog-footer-sure"
          :loading="printing"
          :disabled="!printModel || DisabledBtn(suffix + 'Export')"
          @click="doPrint"
        >{{ $t('UI.打印') }}</el-button>
        <el-button class="dialog-footer-cancel" @click="innerVisible = false">{{ $t('UI.取消') }}</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script>
import { getEqClassList } from '@/api/equipment/eqClass'
import { getEqById } from '@/api/equipment/eq'
import { buildEqClassTree, EQ_CLASS_TREE_PROPS } from '@/utils/eqClassTree'

const MM = '/api/MaintMgmt'
const VALUE_BOOLEAN = 1000
const VALUE_NUMERIC = 2000
const VALUE_STRING = 3000
const REPAIR_IN_REPAIR = '200'
/** 公司名按模板简体；副标题「机器/仪器…」亦为简体（模板如此） */
const COMPANY_NAME = '进联电子科技(上海)有限公司'
const DOC_NO = 'QR-0602-02'
const DOC_VER = 'C版'
/** 纸质表约 15 行，不足时补空行（打印撑满用） */
const MIN_ITEM_ROWS = 15
/** 总列数：项目1 + 保养内容3 + 日次31 = 35 */
const TOTAL_COLS = 35
const NAME_COLSPAN = 3
const LABEL_COLSPAN = 1 + NAME_COLSPAN
const PRINT_MARGIN_X_MM = 7
const PRINT_MARGIN_Y_MM = 8
const A4_W_MM = 297
const A4_H_MM = 210
const SHEET_W_MM = A4_W_MM - PRINT_MARGIN_X_MM * 2
const SHEET_H_MM = A4_H_MM - PRINT_MARGIN_Y_MM * 2

/** 样式全部挂在 .eq-insp-month-sheet 下，避免预览 v-html 注入污染整站字体 */
const SHEET_CSS = `
.eq-insp-month-sheet,
.eq-insp-month-sheet * {
  box-sizing: border-box;
}
.eq-insp-month-sheet {
  width: ${SHEET_W_MM}mm;
  margin: 0 auto;
  padding: 0;
  color: #000;
  font-size: 13px;
  font-family: "SimSun", "Songti SC", "Microsoft YaHei", serif;
  line-height: 1.3;
  background: #fff;
  page-break-inside: avoid;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.eq-insp-month-sheet .sheet-company {
  text-align: center;
  font-size: 20px;
  color: #000;
  line-height: 1.35;
  font-family: inherit;
}
.eq-insp-month-sheet .sheet-title {
  text-align: center;
  font-size: 16px;
  color: #000;
  margin: 2px 0 4px;
  line-height: 1.35;
  font-family: inherit;
}
.eq-insp-month-sheet .sheet-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  color: #000;
  border: 1px solid #000;
  font-family: inherit;
}
/* 35 列：项目1 + 保养内容3（末列收窄）+ 日31 */
.eq-insp-month-sheet .sheet-table col.c-item { width: 3.5%; }
.eq-insp-month-sheet .sheet-table col.c-name { width: 6.5%; }
.eq-insp-month-sheet .sheet-table col.c-name-end { width: 2.5%; }
.eq-insp-month-sheet .sheet-table col.c-day { width: 2.5806%; }
.eq-insp-month-sheet .sheet-table td {
  border: 1px solid #000;
  color: #000;
  padding: 2px 3px;
  vertical-align: middle;
  overflow: hidden;
  font-family: inherit;
}
.eq-insp-month-sheet .meta-row td {
  height: 26px;
  font-size: 13px;
}
.eq-insp-month-sheet .meta-lbl { text-align: center; white-space: nowrap; }
.eq-insp-month-sheet .meta-val {
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.eq-insp-month-sheet .day-head td {
  text-align: center;
  height: 24px;
  font-size: 12px;
  padding: 1px;
}
.eq-insp-month-sheet .day-head .h-item,
.eq-insp-month-sheet .day-head .h-name { font-size: 13px; }
.eq-insp-month-sheet .item-row td {
  text-align: center;
  font-size: 13px;
  height: 22px;
  padding: 1px 2px;
}
.eq-insp-month-sheet .item-row .cell-sn { text-align: center; }
.eq-insp-month-sheet .item-row .cell-name {
  text-align: left;
  padding-left: 4px;
  white-space: normal;
  word-break: break-all;
  overflow: hidden;
}
.eq-insp-month-sheet .item-row .cell-day { text-align: center; font-size: 12px; }
.eq-insp-month-sheet .sign-row td {
  height: 28px;
  text-align: center;
  font-size: 12px;
  padding: 1px;
}
.eq-insp-month-sheet .sign-row .sign-lbl {
  text-align: center;
  font-size: 12px;
  line-height: 1.25;
  white-space: normal;
  padding: 2px 3px;
}
.eq-insp-month-sheet .full-row td {
  height: 28px;
  text-align: left;
  vertical-align: middle;
  padding: 2px 6px;
  font-size: 12px;
}
.eq-insp-month-sheet .full-row .full-lbl { margin-right: 8px; }
.eq-insp-month-sheet .sheet-foot {
  width: 100%;
  margin-top: 4px;
  border: none;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: 12px;
  color: #000;
  font-family: inherit;
}
.eq-insp-month-sheet .sheet-foot td { border: none; padding: 0; vertical-align: top; color: #000; }
.eq-insp-month-sheet .foot-left { text-align: left; }
.eq-insp-month-sheet .foot-right { text-align: right; }
`
/** 仅用于打印 iframe 文档（独立页面，可写 body） */
const PRINT_DOC_CSS = `
@page { size: A4 landscape; margin: ${PRINT_MARGIN_Y_MM}mm ${PRINT_MARGIN_X_MM}mm; }
html, body { margin: 0; padding: 0; background: #fff; height: 100%; }
body { color: #000; background: #fff; }
${SHEET_CSS}
@media print {
  .eq-insp-month-sheet {
    width: 100% !important;
    height: ${SHEET_H_MM}mm !important;
    display: flex !important;
    flex-direction: column !important;
    overflow: hidden !important;
    padding: 0 !important;
  }
  .eq-insp-month-sheet .sheet-company,
  .eq-insp-month-sheet .sheet-title,
  .eq-insp-month-sheet .sheet-foot { flex: 0 0 auto !important; }
  .eq-insp-month-sheet .sheet-table {
    flex: 1 1 auto !important;
    height: 100% !important;
  }
  /* 检验项行均分剩余高度：不足 15 有空行，超过 15 也挤在一页内撑满 */
  .eq-insp-month-sheet .item-row { height: 1%; }
  .eq-insp-month-sheet .item-row td { height: auto !important; }
}
`

export default {
  name: 'EqInspMonthlyPrintDialog',
  data() {
    return {
      innerVisible: false,
      loading: false,
      printing: false,
      suffix: 'EQP.EqInspOrder.',
      eqClassList: [],
      eqClassTree: [],
      eqClassTreeProps: EQ_CLASS_TREE_PROPS,
      eqDisplayName: '',
      queryForm: {
        EqClassId: null,
        EqId: '',
        yearMonth: '',
      },
      selectedEq: null,
      printModel: null,
      previewHtml: '',
    }
  },
  computed: {
    eqSelectFilters() {
      if (!this.queryForm.EqClassId) return []
      return [{ FieldName: 'EqClassId', FieldValues: [this.queryForm.EqClassId], Operator: 'Equals' }]
    },
  },
  methods: {
    open(opts) {
      this.innerVisible = true
      this.printModel = null
      this.previewHtml = ''
      this.selectedEq = null
      this.eqDisplayName = ''
      this.queryForm = {
        EqClassId: (opts && opts.EqClassId) || null,
        EqId: (opts && opts.EqId) || '',
        yearMonth: (opts && opts.yearMonth) || this.$moment().format('YYYY-MM'),
      }
      if (opts && opts.EqName) this.eqDisplayName = opts.EqName
      this.loadEqClassTree()
      if (this.queryForm.EqId) this.ensureEqInfo(this.queryForm.EqId)
    },
    onClosed() {
      this.printModel = null
      this.previewHtml = ''
      this.printing = false
      this.loading = false
    },
    loadEqClassTree() {
      getEqClassList({}).then(res => {
        if (res.status == 200) {
          const list = res.data.Collection || []
          this.eqClassList = list
          this.eqClassTree = buildEqClassTree(list)
        }
      })
    },
    onEqClassChange() {
      this.queryForm.EqId = ''
      this.eqDisplayName = ''
      this.selectedEq = null
      this.printModel = null
      this.previewHtml = ''
    },
    onEqChange(row) {
      this.selectedEq = row && row.EqId ? row : null
      this.eqDisplayName = row && row.EqName ? row.EqName : ''
      if (row && row.EqClassId && !this.queryForm.EqClassId) {
        this.queryForm.EqClassId = row.EqClassId
      }
    },
    ensureEqInfo(eqId) {
      if (!eqId) return Promise.resolve(null)
      if (this.selectedEq && this.selectedEq.EqId == eqId) return Promise.resolve(this.selectedEq)
      return getEqById(eqId).then(res => {
        if (res.status == 200 && res.data) {
          this.selectedEq = res.data
          this.eqDisplayName = res.data.EqName || ''
          if (!this.queryForm.EqClassId && res.data.EqClassId) {
            this.queryForm.EqClassId = res.data.EqClassId
          }
          return res.data
        }
        return null
      }).catch(() => null)
    },
    resolveClassName(eqClassId, fallback) {
      const id = eqClassId
      const hit = (this.eqClassList || []).find(c => c.EqClassId == id)
      if (hit && hit.EqClassName) return hit.EqClassName
      if (this.selectedEq && this.selectedEq.EqClassName) return this.selectedEq.EqClassName
      return fallback || ''
    },
    onPreview() {
      if (!this.queryForm.EqClassId || !this.queryForm.EqId || !this.queryForm.yearMonth) {
        this.$message.warning(this.$t('UI.请完善导出条件'))
        return
      }
      this.loadAndBuild()
    },
    isBooleanType(vt) {
      return vt == VALUE_BOOLEAN || vt == String(VALUE_BOOLEAN)
    },
    isNumericType(vt) {
      return vt == VALUE_NUMERIC || vt == String(VALUE_NUMERIC)
    },
    isStringType(vt) {
      return vt == VALUE_STRING || vt == String(VALUE_STRING)
    },
    escapeHtml(str) {
      return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
    },
    formatDay(val) {
      if (!val) return ''
      return this.$moment(val).format('YYYY-MM-DD')
    },
    daysInMonth(yearMonth) {
      return this.$moment(`${yearMonth}-01`).daysInMonth()
    },
    /** 拉取规格项目（已发布，按作业周期升序，参数名去重） */
    fetchSpecItems(eqClassId) {
      const sortFilter = {
        sortConditions: [{ FieldName: 'InspCycleType', Operator: 'ASC' }],
        filterConditions: [
          { FieldName: 'EqInspSpecStatus', FieldValues: ['300'], Operator: 'Equals' },
          { FieldName: 'EqClassId', FieldValues: [eqClassId], Operator: 'Equals' },
        ],
      }
      return this.$http.post(`${MM}/GetEqInspSpecList`, JSON.stringify(sortFilter)).then(async res => {
        if (res.status != 200) throw new Error(this.resMessage(res) || '规格查询失败')
        const specs = (res.data && res.data.Collection) || []
        specs.sort((a, b) => {
          const c = (Number(a.InspCycleType) || 0) - (Number(b.InspCycleType) || 0)
          if (c !== 0) return c
          return (Number(a.EqInspSpecId) || 0) - (Number(b.EqInspSpecId) || 0)
        })
        const items = []
        const seen = {}
        for (let i = 0; i < specs.length; i++) {
          const specRes = await this.$http.get(`${MM}/GetEqInspSpecById`, { id: specs[i].EqInspSpecId })
          if (specRes.status != 200) continue
          const raw = [...((specRes.data && specRes.data.EqInspItem) || [])]
            .sort((a, b) => (Number(a.EqInspItemSn) || 0) - (Number(b.EqInspItemSn) || 0))
          raw.forEach(it => {
            const name = it.EqInspItemName != null ? String(it.EqInspItemName).trim() : ''
            if (!name || seen[name]) return
            seen[name] = true
            items.push({
              name,
              valueType: it.ValueType,
              inspItemSn: it.EqInspItemSn,
              cycleType: specs[i].InspCycleType,
            })
          })
        }
        return items
      })
    },
    /** 当月已完成点检单 + 明细 */
    fetchCompletedOrders(eqId, yearMonth) {
      const start = this.$moment(`${yearMonth}-01`).format('YYYY-MM-DD')
      const end = this.$moment(`${yearMonth}-01`).add(1, 'month').format('YYYY-MM-DD')
      const sortFilter = {
        sortConditions: [{ FieldName: 'CreatedAt', Operator: 'ASC' }],
        filterConditions: [
          { FieldName: 'EqId', FieldValues: [eqId], Operator: 'Equals' },
          { FieldName: 'EqInspOrderStatus', FieldValues: ['400'], Operator: 'Equals' },
          { FieldName: 'PlanDate', FieldValues: [start], Operator: 'IsGreaterThanOrEqaulTo' },
          { FieldName: 'PlanDate', FieldValues: [end], Operator: 'IsLessThan' },
        ],
      }
      return this.$http.post(`${MM}/GetEqInspOrderList`, JSON.stringify(sortFilter)).then(async res => {
        if (res.status != 200) throw new Error(this.resMessage(res) || '点检单查询失败')
        const list = (res.data && res.data.Collection) || []
        const full = []
        for (let i = 0; i < list.length; i++) {
          const row = list[i]
          const detailRes = await this.$http.get(`${MM}/GetEqInspOrderById`, { id: row.EqInspOrderId })
          if (detailRes.status == 200 && detailRes.data) {
            full.push({
              ...row,
              ...detailRes.data,
              StartedByName: detailRes.data.StartedByName || row.StartedByName || '',
              ReviewedByName: detailRes.data.ReviewedByName || row.ReviewedByName || '',
              ReviewedAt: detailRes.data.ReviewedAt || row.ReviewedAt,
              CreatedAt: detailRes.data.CreatedAt || row.CreatedAt,
              PlanDate: detailRes.data.PlanDate || row.PlanDate,
            })
          } else {
            full.push(row)
          }
        }
        return full
      })
    },
    /** 按设备所属部门拉取工作日历；无部门时不标休息日 */
    fetchWorkingCalendar(yearMonth, deptId) {
      const id = deptId != null && deptId !== '' ? Number(deptId) : 0
      if (!id || Number.isNaN(id)) return Promise.resolve({})
      const startDate = this.$moment(`${yearMonth}-01`).startOf('month').format('YYYY-MM-DD')
      const endDate = this.$moment(`${yearMonth}-01`).endOf('month').add(1, 'day').format('YYYY-MM-DD')
      const sortFilter = {
        filterConditions: [
          { FieldName: 'DeptId', FieldValues: [id], Operator: 'Equals' },
          { FieldName: 'TargetDate', FieldValues: [startDate], Operator: 'IsGreaterThanOrEqaulTo' },
          { FieldName: 'TargetDate', FieldValues: [endDate], Operator: 'IsLessThan' },
        ],
      }
      return this.$http.post('/api/Aps/GetWorkingCalendar', JSON.stringify(sortFilter)).then(res => {
        const map = {}
        if (res.status == 200) {
          const list = (res.data && (res.data.Collection || res.data)) || []
            ; (Array.isArray(list) ? list : []).forEach(item => {
              const day = this.formatDay(item.TargetDate != null ? item.TargetDate : item.targetDate)
              if (day) map[day] = item
            })
        }
        return map
      }).catch(() => ({}))
    },
    fetchRepairOrders(eqId) {
      const sortFilter = {
        filterConditions: [
          { FieldName: 'EqId', FieldValues: [eqId], Operator: 'Equals' },
          { FieldName: 'EqRepairOrderStatus', FieldValues: [REPAIR_IN_REPAIR], Operator: 'Equals' },
        ],
      }
      return this.$http.post(`${MM}/GetEqRepairOrderList`, JSON.stringify(sortFilter)).then(res => {
        if (res.status != 200) return []
        return (res.data && res.data.Collection) || []
      }).catch(() => [])
    },
    isRestDay(dayStr, calendarMap) {
      const rec = calendarMap && calendarMap[dayStr]
      if (!rec) return false
      const raw = rec.IsWorkDay != null ? rec.IsWorkDay : rec.isWorkDay
      return raw === false || raw === 0 || raw === '0'
    },
    isRepairDay(dayStr, repairOrders) {
      const list = repairOrders || []
      for (let i = 0; i < list.length; i++) {
        const o = list[i]
        if (String(o.EqRepairOrderStatus) !== REPAIR_IN_REPAIR) continue
        if (!o.StartedAt) continue
        const start = this.formatDay(o.StartedAt)
        const end = o.CompletedAt
          ? this.formatDay(o.CompletedAt)
          : this.$moment().format('YYYY-MM-DD')
        if (dayStr >= start && dayStr <= end) return true
      }
      return false
    },
    /** 按 PlanDate 取当天 CreatedAt 最大的完成单 */
    pickLatestOrderByDay(orders) {
      const map = {}
        ; (orders || []).forEach(o => {
          const day = this.formatDay(o.PlanDate)
          if (!day) return
          const prev = map[day]
          if (!prev) {
            map[day] = o
            return
          }
          const a = this.$moment(o.CreatedAt || 0).valueOf()
          const b = this.$moment(prev.CreatedAt || 0).valueOf()
          if (a >= b) map[day] = o
        })
      return map
    },
    findDetailByItemName(order, itemName) {
      const details = (order && order.EqInspDetail) || []
      const name = String(itemName || '').trim()
      return details.find(d => String(d.EqInspItemName || '').trim() === name) || null
    },
    formatCellValue(detail, item) {
      if (!detail) return null
      const vt = item.valueType != null ? item.valueType : detail.ValueType
      if (this.isBooleanType(vt)) {
        const r = Number(detail.EqInspResult)
        if (r === 1) return '✓'
        if (r === -1) return 'X'
        const v = String(detail.EqInspValue || '').trim().toUpperCase()
        if (v === 'OK' || v === '1') return '✓'
        if (v === 'NG' || v === '0') return 'X'
        return null
      }
      if (this.isNumericType(vt)) {
        if (detail.EqInspValue === '' || detail.EqInspValue == null) return null
        return String(detail.EqInspValue)
      }
      // 字符型：有结果/有值只打勾，不填具体文字
      if (this.isStringType(vt)) {
        const r = Number(detail.EqInspResult)
        if (r === 1) return '✓'
        if (r === -1) return 'X'
        const text = detail.EqInspValue != null ? String(detail.EqInspValue).trim() : ''
        if (text !== '') return '✓'
        return null
      }
      if (detail.EqInspValue === '' || detail.EqInspValue == null) return null
      return '✓'
    },
    /**
     * 优先级：点检结果 > 休息 / > 维修 △ > 空
     * 休息 /：仅今天及以前；未来日即使日历为休也不打 /
     */
    resolveCell(day, dayStr, daysCount, item, orderByDay, calendarMap, repairOrders) {
      if (day > daysCount) return ''
      const order = orderByDay[dayStr]
      if (order) {
        const detail = this.findDetailByItemName(order, item.name)
        const val = this.formatCellValue(detail, item)
        if (val != null && val !== '') return val
      }
      const today = this.$moment().format('YYYY-MM-DD')
      if (dayStr <= today && this.isRestDay(dayStr, calendarMap)) return '/'
      if (this.isRepairDay(dayStr, repairOrders)) return '△'
      return ''
    },
    buildModel({ eq, className, yearMonth, items, orders, calendarMap, repairOrders }) {
      const daysCount = this.daysInMonth(yearMonth)
      const orderByDay = this.pickLatestOrderByDay(orders)
      const year = this.$moment(`${yearMonth}-01`).format('YYYY')
      const month = this.$moment(`${yearMonth}-01`).format('M')
      const dayCells = []
      for (let d = 1; d <= 31; d++) dayCells.push(d)

      const rows = (items || []).map((item, idx) => {
        const cells = []
        for (let d = 1; d <= 31; d++) {
          const dayStr = this.$moment(`${yearMonth}-01`).date(d).format('YYYY-MM-DD')
          cells.push(this.resolveCell(d, dayStr, daysCount, item, orderByDay, calendarMap, repairOrders))
        }
        return {
          sn: idx + 1,
          name: item.name,
          cells,
        }
      })
      // 不足纸质表行数时补空行，便于撑满一页
      while (rows.length < MIN_ITEM_ROWS) {
        rows.push({
          sn: rows.length + 1,
          name: '',
          cells: Array.from({ length: 31 }, () => ''),
        })
      }

      const operatorRow = []
      const auditorRow = []
      for (let d = 1; d <= 31; d++) {
        if (d > daysCount) {
          operatorRow.push('')
          auditorRow.push('')
          continue
        }
        const dayStr = this.$moment(`${yearMonth}-01`).date(d).format('YYYY-MM-DD')
        const order = orderByDay[dayStr]
        operatorRow.push(order && order.StartedByName ? order.StartedByName : '')
        auditorRow.push(order && order.ReviewedByName ? order.ReviewedByName : '')
      }

      return {
        companyName: COMPANY_NAME,
        // 副标题按纸质模板为简体「机器/仪器/治具设备保养点检表」
        subtitle: `(${eq.EqName || ''}) 机器/仪器/治具设备保养点检表`,
        eqCode: eq.EqCode || '',
        eqClassName: className || '',
        maintainer: '',
        year,
        month,
        dayCells,
        rows,
        operatorRow,
        auditorRow,
        docNo: DOC_NO,
        version: DOC_VER,
      }
    },
    buildColgroup() {
      // 35 列：项目1 + 保养内容3（前两列宽、末列短）+ 日次31
      const names = '<col class="c-name" /><col class="c-name" /><col class="c-name-end" />'
      const days = Array.from({ length: 31 }, () => '<col class="c-day" />').join('')
      return `<colgroup><col class="c-item" />${names}${days}</colgroup>`
    },
    buildSheetHtml(model) {
      if (!model) return ''
      // 第一行（按标注）：财产编号2 + 填值1 + 设备名称5 + 填值7 + 保养人4 + 填值6 + 日期3 + 填值7 = 35
      const metaRow = [
        '<tr class="meta-row">',
        '<td class="meta-lbl" colspan="2">财产编号</td>',
        `<td class="meta-val">${this.escapeHtml(model.eqCode)}</td>`,
        '<td class="meta-lbl" colspan="5">设备名称</td>',
        `<td class="meta-val" colspan="7">${this.escapeHtml(model.eqClassName)}</td>`,
        '<td class="meta-lbl" colspan="4">保养人</td>',
        `<td class="meta-val" colspan="6">${this.escapeHtml(model.maintainer)}</td>`,
        '<td class="meta-lbl" colspan="3">日期</td>',
        `<td class="meta-val" colspan="7">${this.escapeHtml(model.year)}年${this.escapeHtml(model.month)}月</td>`,
        '</tr>',
      ].join('')
      const dayHeads = model.dayCells.map(d => `<td>${d}</td>`).join('')
      const headRow = [
        '<tr class="day-head">',
        '<td class="h-item">项目</td>',
        `<td class="h-name" colspan="${NAME_COLSPAN}">保养内容月份/日次</td>`,
        dayHeads,
        '</tr>',
      ].join('')
      const itemRows = (model.rows || []).map(row => {
        const cells = row.cells.map(c => `<td class="cell-day">${this.escapeHtml(c || '')}</td>`).join('')
        return [
          '<tr class="item-row">',
          `<td class="cell-sn">${row.sn || ''}</td>`,
          `<td class="cell-name" colspan="${NAME_COLSPAN}">${this.escapeHtml(row.name || '')}</td>`,
          cells,
          '</tr>',
        ].join('')
      }).join('')
      const opCells = (model.operatorRow || []).map(c => `<td>${this.escapeHtml(c || '')}</td>`).join('')
      const auditCells = (model.auditorRow || []).map(c => `<td>${this.escapeHtml(c || '')}</td>`).join('')
      // 倒数第三行「主管审核」与签名行同字号（不再缩小附注）
      const signRows = [
        `<tr class="sign-row"><td class="sign-lbl" colspan="${LABEL_COLSPAN}">保养人请于保养后签名</td>${opCells}</tr>`,
        `<tr class="sign-row"><td class="sign-lbl" colspan="${LABEL_COLSPAN}">主管审核<br/>保养点检表由干部负责每日稽核一次</td>${auditCells}</tr>`,
      ].join('')
      const noteRows = [
        `<tr class="full-row"><td colspan="${TOTAL_COLS}"><span class="full-lbl">异常记录</span></td></tr>`,
        `<tr class="full-row"><td colspan="${TOTAL_COLS}">備註：保养项目未达标到要求写“X”遇节假日打 填写“/”</td></tr>`,
      ].join('')
      return [
        '<div class="eq-insp-month-sheet">',
        `<div class="sheet-company">${this.escapeHtml(model.companyName)}</div>`,
        `<div class="sheet-title">${this.escapeHtml(model.subtitle)}</div>`,
        '<table class="sheet-table">',
        this.buildColgroup(),
        metaRow,
        headRow,
        itemRows,
        signRows,
        noteRows,
        '</table>',
        '<table class="sheet-foot"><tr>',
        '<td class="foot-left">保存期限：1年</td>',
        `<td class="foot-right">单据编号：${this.escapeHtml(model.docNo)}　　版次：${this.escapeHtml(model.version)}</td>`,
        '</tr></table>',
        '</div>',
      ].join('')
    },
    async loadAndBuild() {
      this.loading = true
      this.printModel = null
      this.previewHtml = ''
      try {
        const eq = await this.ensureEqInfo(this.queryForm.EqId)
        if (!eq || !eq.EqId) {
          this.$message.warning(this.$t('UI.请选择设备'))
          return
        }
        const eqClassId = this.queryForm.EqClassId || eq.EqClassId
        const className = this.resolveClassName(eqClassId, eq.EqClassName)
        const yearMonth = this.queryForm.yearMonth
        const [items, orders, calendarMap, repairOrders] = await Promise.all([
          this.fetchSpecItems(eqClassId),
          this.fetchCompletedOrders(eq.EqId, yearMonth),
          this.fetchWorkingCalendar(yearMonth, eq.DeptId),
          this.fetchRepairOrders(eq.EqId),
        ])
        if (!items.length) {
          this.$message.warning(this.$t('UI.暂无数据'))
        }
        const model = this.buildModel({
          eq,
          className,
          yearMonth,
          items,
          orders,
          calendarMap,
          repairOrders,
        })
        this.printModel = model
        this.previewHtml = `<style>${SHEET_CSS}</style>${this.buildSheetHtml(model)}`
      } catch (e) {
        this.$message.error((e && e.message) || this.$t('UI.导出失败'))
      } finally {
        this.loading = false
      }
    },
    doPrint() {
      if (!this.printModel) return
      this.printing = true
      const html = [
        '<!DOCTYPE html><html><head><meta charset="utf-8">',
        `<style>${PRINT_DOC_CSS}</style></head><body>`,
        this.buildSheetHtml(this.printModel),
        '</body></html>',
      ].join('')
      const iframe = document.createElement('iframe')
      iframe.setAttribute(
        'style',
        `position:fixed;left:-10000px;top:0;width:${SHEET_W_MM}mm;height:${A4_H_MM * 2}mm;border:0;visibility:hidden;`
      )
      document.body.appendChild(iframe)
      const doc = iframe.contentDocument || iframe.contentWindow.document
      doc.open()
      doc.write(html)
      doc.close()
      const win = iframe.contentWindow
      let cleaned = false
      const cleanup = () => {
        if (cleaned) return
        cleaned = true
        this.printing = false
        setTimeout(() => {
          if (iframe.parentNode) iframe.parentNode.removeChild(iframe)
        }, 500)
      }
      try {
        win.focus()
        win.onafterprint = () => cleanup()
        setTimeout(() => {
          try {
            win.print()
          } catch (e) {
            cleanup()
          }
        }, 280)
        setTimeout(cleanup, 60 * 1000)
      } catch (e) {
        cleanup()
      }
    },
  },
}
</script>

<style scoped>
.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}
.toolbar-item {
  margin-right: 0;
}
.toolbar-preview-btn {
  margin-left: 4px;
}
.print-preview-wrap {
  min-height: 420px;
  max-height: 72vh;
  overflow: auto;
  background: #e8e8e8;
  padding: 16px 20px;
}
.print-preview-frame {
  width: 283mm;
  max-width: 100%;
  margin: 0 auto;
  padding: 10mm 8mm;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.15);
  overflow: auto;
  color: #000;
  box-sizing: border-box;
}
.print-preview-frame :deep(.eq-insp-month-sheet) {
  width: 100%;
  height: auto;
}
.print-empty {
  text-align: center;
  color: #999;
  padding: 80px 0;
}
</style>
