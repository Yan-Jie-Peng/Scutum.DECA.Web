<template>
  <el-dialog
    class="ipqc-fa-print-dialog"
    :title="$t('UI.导出')"
    v-model="innerVisible"
    :close-on-click-modal="false"
    :append-to-body="true"
    width="960px"
    top="4vh"
    @closed="onClosed"
  >
    <div class="toolbar">
      <span class="toolbar-label">{{ $t('UI.模板') }}</span>
      <div class="t-search-out1 toolbar-template">
        <el-select v-model="templateId" filterable @change="onTemplateChange">
          <el-option
            v-for="t in templates"
            :key="t.id"
            :label="t.name"
            :value="t.id"
          />
        </el-select>
      </div>
    </div>

    <div v-loading="loading" class="print-preview-wrap">
      <div v-if="printModel" ref="printRoot" class="print-preview-frame">
        <div class="fa-sheet is-preview">
          <div class="sheet-company">{{ printModel.companyName }}</div>
          <div class="sheet-title">{{ printModel.reportTitle }}</div>
          <div class="sheet-meta-line">
            <span>机台号：{{ printModel.machineNo }}</span>
            <span>日　期：{{ printModel.dateLabel }}</span>
          </div>

          <!-- 整表 14 列：左2(类别/项次|项目双列) + A..K/试装 共12 -->
          <table class="sheet-table">
            <colgroup>
              <col class="col-l1" />
              <col class="col-l2" />
              <col
                v-for="col in printModel.dimColumns"
                :key="'cg-' + col"
                class="col-dim"
              />
            </colgroup>
            <tbody>
              <!-- 头栏两行：与整表同一套 14 列栅格（标签|值 + colspan） -->
              <tr class="meta-tr">
                <td class="meta-lbl" colspan="2">产品名称</td>
                <td class="meta-val" colspan="2">{{ printModel.productCode }}</td>
                <td class="meta-lbl">客户名称</td>
                <td class="meta-val" colspan="2">{{ printModel.customerName }}</td>
                <td class="meta-lbl">订单号码</td>
                <td class="meta-val" colspan="2">{{ printModel.orderNo }}</td>
                <td class="meta-lbl">订单数量</td>
                <td class="meta-val" colspan="3">{{ printModel.orderQty }}</td>
              </tr>
              <tr class="meta-tr">
                <td class="meta-lbl" colspan="2">派单号码</td>
                <td class="meta-val" colspan="2">{{ printModel.dispatchNo }}</td>
                <td class="meta-lbl">派单数量</td>
                <td class="meta-val" colspan="2">{{ printModel.dispatchQty }}</td>
                <td class="meta-lbl">检验数量</td>
                <td class="meta-val" colspan="2">{{ printModel.inspQty }}</td>
                <td class="meta-lbl">不良品数</td>
                <td class="meta-val">{{ printModel.defectQty }}</td>
                <td class="meta-lbl">不良率</td>
                <td class="meta-val">{{ printModel.defectRate }}</td>
              </tr>

              <!-- 上表：类别跨左两列（与尺寸「项目」同宽），项次起为右侧列 -->
              <tr class="check-head">
                <td colspan="2"></td>
                <td>项次</td>
                <td colspan="4">检验项目</td>
                <td colspan="1">检验数量</td>
                <td colspan="2">检验结果</td>
                <td colspan="4">备　注</td>
              </tr>
              <template v-for="(grp, gi) in printModel.boolGroups" :key="'g-' + gi">
                <tr
                  v-for="(item, ii) in grp.items"
                  :key="'gi-' + gi + '-' + ii"
                  class="check-row"
                >
                  <td
                    v-if="ii === 0"
                    class="station-v"
                    colspan="2"
                    :rowspan="grp.items.length"
                  >{{ grp.stationName }}</td>
                  <td>{{ item.sn }}</td>
                  <td class="ta-l" colspan="4">{{ item.itemName }}</td>
                  <td colspan="1">{{ item.inspQty }}</td>
                  <td colspan="2">{{ item.resultText }}</td>
                  <td class="ta-l" colspan="4">{{ item.memo }}</td>
                </tr>
              </template>
              <tr v-if="!(printModel.boolGroups && printModel.boolGroups.length)">
                <td colspan="14"></td>
              </tr>

              <!-- 尺寸检验标题 -->
              <tr class="dim-title-tr">
                <td colspan="14" class="dim-title-cell">尺　寸　检　验</td>
              </tr>
              <tr class="dim-head">
                <td colspan="2">项　目</td>
                <td
                  v-for="col in printModel.dimColumns"
                  :key="'dh-' + col"
                >{{ col }}</td>
              </tr>
              <tr class="dim-row">
                <td colspan="2">标准值</td>
                <td
                  v-for="col in printModel.dimColumns"
                  :key="'dn-' + col"
                >{{ (printModel.dimMeta[col] && printModel.dimMeta[col].nominal) || '' }}</td>
              </tr>
              <tr class="dim-row">
                <td colspan="2">公　差</td>
                <td
                  v-for="col in printModel.dimColumns"
                  :key="'dt-' + col"
                >{{ (printModel.dimMeta[col] && printModel.dimMeta[col].tolerance) || '' }}</td>
              </tr>
              <tr class="dim-row">
                <td colspan="2">量　具</td>
                <td
                  v-for="col in printModel.dimColumns"
                  :key="'dg-' + col"
                >{{ (printModel.dimMeta[col] && printModel.dimMeta[col].gauge) || '' }}</td>
              </tr>
              <tr
                v-for="(row, ri) in printModel.sampleRows"
                :key="'ds-' + ri"
                class="dim-row"
              >
                <td
                  v-if="ri === 0"
                  class="station-v"
                  :rowspan="printModel.sampleRows.length"
                >实测值</td>
                <td>{{ ri + 1 }}</td>
                <td
                  v-for="col in printModel.dimColumns"
                  :key="'dv-' + ri + '-' + col"
                >{{ row.cells[col] || '' }}</td>
              </tr>
              <tr class="dim-row">
                <td colspan="2">检验结果</td>
                <td
                  v-for="col in printModel.dimColumns"
                  :key="'dr-' + col"
                >{{ (printModel.dimResults && printModel.dimResults[col]) || '' }}</td>
              </tr>
              <tr class="judge-tr">
                <td colspan="14" class="judge-cell ta-l">
                  最终判定：
                  <span class="chk">{{ printModel.judgePass ? '☑' : '□' }} 可生产</span>
                  <span class="chk">{{ printModel.judgeStop ? '☑' : '□' }} 停止生产</span>
                  <span class="chk">{{ printModel.judgeSpecial ? '☑' : '□' }} 特采生产</span>
                </td>
              </tr>
            </tbody>
          </table>

          <div class="sheet-legend">
            <span v-for="(lg, li) in printModel.legend" :key="'lg-' + li">{{ lg }}　　</span>
          </div>
          <div class="sheet-sign-line">
            <span>主管：{{ printModel.supervisorName }}</span>
            <span>品管：{{ printModel.qaName }}</span>
            <span>产线：{{ printModel.prodLineName }}</span>
          </div>
          <div class="sheet-doc-line">单据编号:{{ printModel.docNo }}　版次:{{ printModel.version }}</div>
        </div>
      </div>
      <div v-else-if="!loading" class="print-preview-empty">{{ $t('UI.暂无数据') }}</div>
    </div>

    <template #footer>
      <el-button
        type="info"
        class="dialog-footer-sure"
        :loading="printing"
        :disabled="!canPrint"
        @click="doPrint"
      >{{ $t('UI.打印') }}</el-button>
      <el-button class="dialog-footer-cancel" @click="innerVisible = false">{{ $t('UI.取消') }}</el-button>
    </template>
  </el-dialog>
</template>

<script>
import {
  IPQC_FIRST_ARTICLE_TEMPLATES,
  getIpqcFirstArticleTemplate,
} from '@/config/print/ipqcFirstArticleTemplates'

const VALUE_BOOLEAN = 1000

const SHEET_CSS = `
* { box-sizing: border-box; }
body { margin: 0; padding: 0; background: #fff; }
.fa-sheet {
  width: 210mm;
  padding: 6mm 7mm;
  color: #000;
  font-size: 12px;
  font-family: "SimSun", "Songti SC", "Microsoft YaHei", serif;
  line-height: 1.3;
  background: #fff;
}
.sheet-company { text-align: center; font-size: 16px; font-weight: bold; }
.sheet-title { text-align: center; font-size: 15px; font-weight: bold; margin: 2px 0 3px; }
.sheet-meta-line {
  display: flex; justify-content: space-between; margin-bottom: 2px; font-size: 12px;
}
.sheet-table {
  width: 100%; border-collapse: collapse; table-layout: fixed;
}
.sheet-table th, .sheet-table td {
  border: 1px solid #000; padding: 2px 3px; vertical-align: middle;
  text-align: center; font-weight: normal; word-break: break-all;
  min-height: 20px;
}
.judge-cell { padding: 4px 6px; min-height: 28px; }
/* 左两列合计 = 1 个 A–K 列宽：整表按 13 等分（左1 + 尺寸12） */
.col-l1 { width: calc(100% / 26); }
.col-l2 { width: calc(100% / 26); }
.col-dim { width: calc(100% / 13); }
.ta-l { text-align: left; }
.meta-lbl { white-space: nowrap; text-align: center; }
.meta-val { text-align: left; }
.station-v {
  writing-mode: vertical-rl; text-orientation: upright; letter-spacing: 2px;
  white-space: nowrap; text-align: center; word-break: keep-all;
}
.dim-head > td:first-child,
.dim-row > td:first-child {
  white-space: nowrap; word-break: keep-all;
}
.dim-title-cell { text-align: center; font-weight: bold; letter-spacing: 6px; }
.judge-cell .chk { margin-right: 18px; }
.sheet-legend { margin-top: 6px; font-size: 12px; }
.sheet-sign-line {
  display: flex; justify-content: space-between; margin-top: 8px; padding: 0 8px;
}
.sheet-doc-line { text-align: right; margin-top: 6px; }
@media print {
  body { padding: 0; }
  .fa-sheet { padding: 5mm 7mm; }
}
`

export default {
  name: 'IpqcFirstArticlePrintDialog',
  data() {
    return {
      innerVisible: false,
      loading: false,
      printing: false,
      seedRow: null,
      templateId: '',
      templates: IPQC_FIRST_ARTICLE_TEMPLATES,
      printModel: null,
      typeNameMap: {},
    }
  },
  computed: {
    canPrint() {
      return !!(this.printModel && !this.loading && !this.printing)
    },
  },
  methods: {
    open(row) {
      this.seedRow = row || null
      this.innerVisible = true
      this.printModel = null
      if (!this.templateId && this.templates.length) {
        this.templateId = this.templates[0].id
      }
      this.$nextTick(() => {
        this.loadTypeMap().then(() => this.loadAndBuild())
      })
    },
    onClosed() {
      this.seedRow = null
      this.printModel = null
      this.printing = false
      this.loading = false
    },
    onTemplateChange() {
      if (this.seedRow) this.loadAndBuild()
    },
    isBooleanType(val) {
      return val == VALUE_BOOLEAN || val == String(VALUE_BOOLEAN)
    },
    escapeHtml(str) {
      return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
    },
    resMessage(res) {
      if (!res) return this.$t('UI.暂无数据')
      if (typeof res.data === 'string' && res.data) return res.data
      if (res.data && res.data.Message) return res.data.Message
      return this.$t('UI.暂无数据')
    },
    formatDateLabel(val) {
      if (!val) return '　　年　　月　　日'
      const m = this.$moment(val)
      if (!m.isValid()) return String(val)
      return `${m.format('YY')}年${m.format('M')}月${m.format('D')}日`
    },
    isFailDetail(detail) {
      if (!detail) return false
      if (Number(detail.InspResult) === -1) return true
      const v = detail.InspItemValue
      return v === '0' || v === 0 || v === 'NG' || v === 'ng'
    },
    formatTolerance(item) {
      const lsl = item.LslValue
      const usl = item.UslValue
      const hasL = lsl !== '' && lsl != null
      const hasU = usl !== '' && usl != null
      if (!hasL && !hasU) return ''
      if (hasL && hasU) return `${lsl}~${usl}`
      if (hasL) return `≥${lsl}`
      return `≤${usl}`
    },
    formatDefectRate(qty, defect) {
      const q = Number(qty) || 0
      if (q <= 0) return ''
      const d = Number(defect) || 0
      const rate = (d / q) * 100
      return `${rate.toFixed(2).replace(/\.?0+$/, '')}%`
    },
    colResultText(list) {
      const samples = list || []
      if (!samples.length) return ''
      let fail = 0
      samples.forEach((d) => {
        if (this.isFailDetail(d)) fail += 1
      })
      return fail === 0 ? 'OK' : String(fail)
    },
    loadTypeMap() {
      return this.$http.post('/api/QualityMgmt/GetInspItemTypeList', JSON.stringify({
        sortConditions: [{ FieldName: 'InspItemTypeName', Operator: 'ASC' }],
      })).then((res) => {
        const list = res.status === 200
          ? (Array.isArray(res.data) ? res.data : ((res.data && res.data.Collection) || []))
          : []
        const map = {}
        list.forEach((t) => {
          map[t.InspItemTypeId] = t.InspItemTypeName
        })
        this.typeNameMap = map
      }).catch(() => {
        this.typeNameMap = {}
      })
    },
    loadAndBuild() {
      const row = this.seedRow
      const id = row && (row.InspOrderId || row.Id)
      if (!id) {
        this.printModel = null
        this.$message.warning(this.$t('UI.暂无数据'))
        return
      }
      const tpl = getIpqcFirstArticleTemplate(this.templateId)
      if (!tpl) {
        this.$message.warning(this.$t('UI.请选择'))
        return
      }
      this.loading = true
      this.$http.get('/api/QualityMgmt/GetFirstArticleInspOrderById', { id }).then((res) => {
        if (res.status !== 200 || !res.data) {
          this.loading = false
          this.printModel = null
          this.$message.error(this.resMessage(res))
          return
        }
        const data = res.data
        const details = data.InspOrderDetail || []
        const finish = (mergedDetails) => {
          this.resolveWorkOrderQty(data).then((order) => {
            this.printModel = this.mapPrintModel(order, mergedDetails, tpl)
            this.loading = false
          })
        }
        if (!data.SipId) {
          finish(details)
          return
        }
        this.$http.get('/api/QualityMgmt/GetSipById', { id: data.SipId }).then((sipRes) => {
          const sip = sipRes.status === 200 ? sipRes.data : null
          const map = {}
            ; ((sip && sip.SipInspItem) || []).forEach((item) => {
              map[item.SipInspItemId] = item
            })
          const merged = details.map((d) => {
            const item = map[d.SipInspItemId] || {}
            return {
              ...d,
              InspItemName: d.InspItemName || item.InspItemName || '',
              InspItemType: d.InspItemType != null ? d.InspItemType : item.InspItemType,
              InspItemSn: d.InspItemSn != null ? d.InspItemSn : (item.InspItemSn || 0),
              ValueType: d.ValueType != null ? d.ValueType : item.ValueType,
              NominalValue: d.NominalValue != null ? d.NominalValue : item.NominalValue,
              LslValue: d.LslValue != null ? d.LslValue : item.LslValue,
              UslValue: d.UslValue != null ? d.UslValue : item.UslValue,
              ValueDefault: d.ValueDefault != null ? d.ValueDefault : item.ValueDefault,
              Gauge: d.Gauge || item.Gauge || item.ToolCode || item.MeasureTool || '',
              Memo: d.Memo || '',
            }
          })
          finish(merged)
        }).catch(() => finish(details))
      }).catch(() => {
        this.loading = false
        this.printModel = null
        this.$message.error(this.$t('UI.暂无数据'))
      })
    },
    hasRealWorkOrderQty(val) {
      if (val == null || val === '') return false
      if (Number(val) === 0) return false
      return true
    },
    resolveWorkOrderQty(order) {
      if (this.hasRealWorkOrderQty(order.WorkOrderQty)) return Promise.resolve(order)
      if (!order.SourceId) return Promise.resolve(order)
      return this.$http.get('/api/OrderMgmt/GetWorkOrderById', { id: order.SourceId }).then((woRes) => {
        if (woRes.status === 200 && woRes.data) {
          return {
            ...order,
            MfgOrderId: order.MfgOrderId || woRes.data.MfgOrderId,
            MfgOrderNo: order.MfgOrderNo || woRes.data.MfgOrderNo || '',
            WorkOrderQty: woRes.data.Qty != null ? woRes.data.Qty : order.WorkOrderQty,
            WorkOrderNo: order.WorkOrderNo || woRes.data.WorkOrderNo || '',
            MachineNo: order.MachineNo || woRes.data.WorkCenterCode || '',
            AreaName: order.AreaName || woRes.data.AreaName || '',
          }
        }
        return order
      }).catch(() => order)
    },
    mapPrintModel(order, details, tpl) {
      const qty = Number(order.Qty) || 0
      const qualified = Number(order.QualifiedQty) || 0
      const defect = Math.max(qty - qualified, 0)
      const inspResult = Number(order.InspResult)
      const woQty = this.hasRealWorkOrderQty(order.WorkOrderQty) ? order.WorkOrderQty : ''
      const inspQtyText = qty || ''

      const boolMap = {}
      details.forEach((d) => {
        if (!this.isBooleanType(d.ValueType)) return
        const typeId = d.InspItemType
        const itemKey = d.SipInspItemId || `${typeId}||${d.InspItemName}`
        if (!boolMap[itemKey]) {
          boolMap[itemKey] = {
            typeId,
            stationName: this.typeNameMap[typeId] || (typeId != null ? String(typeId) : ''),
            itemName: d.InspItemName || '',
            inspItemSn: d.InspItemSn != null ? d.InspItemSn : 0,
            results: [],
            memo: d.Memo || '',
          }
        }
        boolMap[itemKey].results.push(d)
      })
      const boolItems = Object.values(boolMap).sort((a, b) => {
        const sa = String(a.stationName).localeCompare(String(b.stationName), 'zh')
        if (sa !== 0) return sa
        return (a.inspItemSn || 0) - (b.inspItemSn || 0)
      })
      const groupMap = {}
      const groupOrder = []
      boolItems.forEach((it) => {
        const gkey = it.stationName || ''
        if (!groupMap[gkey]) {
          groupMap[gkey] = { stationName: gkey, items: [] }
          groupOrder.push(gkey)
        }
        groupMap[gkey].items.push({
          sn: groupMap[gkey].items.length + 1,
          itemName: it.itemName,
          inspQty: inspQtyText,
          resultText: this.colResultText(it.results),
          memo: it.memo,
        })
      })
      const boolGroups = groupOrder.map((k) => groupMap[k])

      const dimColumns = (tpl.dimColumns || []).slice()
      const byName = {}
      details.forEach((d) => {
        const name = d.InspItemName != null ? String(d.InspItemName) : ''
        if (!name || !dimColumns.includes(name)) return
        if (!byName[name]) byName[name] = []
        byName[name].push(d)
      })
      Object.keys(byName).forEach((name) => {
        byName[name].sort((a, b) => (a.InspSn || 0) - (b.InspSn || 0))
      })
      const dimMeta = {}
      const dimResults = {}
      dimColumns.forEach((col) => {
        const list = byName[col] || []
        const first = list[0] || {}
        dimMeta[col] = {
          gauge: first.Gauge != null && first.Gauge !== '' ? String(first.Gauge) : '',
          nominal: first.NominalValue != null && first.NominalValue !== '' ? String(first.NominalValue) : '',
          tolerance: this.formatTolerance(first),
        }
        dimResults[col] = this.colResultText(list)
      })
      const sampleRowCount = Number(tpl.sampleRowCount) || 10
      const sampleRows = []
      for (let i = 0; i < sampleRowCount; i++) {
        const cells = {}
        dimColumns.forEach((col) => {
          const d = (byName[col] || [])[i]
          cells[col] = d && d.InspItemValue != null && d.InspItemValue !== ''
            ? String(d.InspItemValue)
            : ''
        })
        sampleRows.push({ cells })
      }

      return {
        companyName: tpl.companyName,
        reportTitle: tpl.reportTitle,
        docNo: tpl.docNo,
        version: tpl.version,
        legend: (tpl.legend || []).slice(),
        machineNo: order.MachineNo || '',
        dateLabel: this.formatDateLabel(order.InspOrderDate || order.GeneratedAt),
        productCode: order.InventoryCode || '',
        customerName: order.CustomerName || order.CustName || '',
        orderNo: order.MfgOrderNo || order.ErpMfgOrderNo || '',
        orderQty: woQty,
        dispatchNo: order.WorkOrderNo || order.SourceOrderNo || order.SourceNo || '',
        dispatchQty: woQty,
        inspQty: inspQtyText,
        defectQty: defect || (defect === 0 ? 0 : ''),
        defectRate: this.formatDefectRate(qty, defect),
        boolGroups,
        dimColumns,
        dimMeta,
        dimResults,
        sampleRows,
        judgePass: inspResult === 1,
        judgeStop: inspResult === -1,
        judgeSpecial: false,
        supervisorName: '',
        qaName: order.ReviewedByName || order.CreatedByName || '',
        prodLineName: '',
      }
    },
    buildPrintHtml(model) {
      const dimCols = model.dimColumns || []
      const sampleCount = (model.sampleRows || []).length
      const boolRows = (model.boolGroups || []).map((grp) => {
        return grp.items.map((item, ii) => {
          const groupTd = ii === 0
            ? `<td class="station-v" colspan="2" rowspan="${grp.items.length}">${this.escapeHtml(grp.stationName)}</td>`
            : ''
          return `<tr class="check-row">${groupTd}<td>${item.sn}</td>`
            + `<td class="ta-l" colspan="4">${this.escapeHtml(item.itemName)}</td>`
            + `<td colspan="1">${this.escapeHtml(item.inspQty)}</td>`
            + `<td colspan="2">${this.escapeHtml(item.resultText)}</td>`
            + `<td class="ta-l" colspan="4">${this.escapeHtml(item.memo)}</td></tr>`
        }).join('')
      }).join('') || '<tr><td colspan="14"></td></tr>'

      const dimHeads = dimCols.map((c) => `<td>${this.escapeHtml(c)}</td>`).join('')
      const dimGauge = dimCols.map((c) => {
        const v = (model.dimMeta[c] && model.dimMeta[c].gauge) || ''
        return `<td>${this.escapeHtml(v)}</td>`
      }).join('')
      const dimNominal = dimCols.map((c) => {
        const v = (model.dimMeta[c] && model.dimMeta[c].nominal) || ''
        return `<td>${this.escapeHtml(v)}</td>`
      }).join('')
      const dimTol = dimCols.map((c) => {
        const v = (model.dimMeta[c] && model.dimMeta[c].tolerance) || ''
        return `<td>${this.escapeHtml(v)}</td>`
      }).join('')
      const dimSamples = (model.sampleRows || []).map((row, ri) => {
        const cells = dimCols.map((c) =>
          `<td>${this.escapeHtml(row.cells[c] || '')}</td>`
        ).join('')
        const measuredTd = ri === 0
          ? `<td class="station-v" rowspan="${sampleCount}">实测值</td>`
          : ''
        return `<tr class="dim-row">${measuredTd}<td>${ri + 1}</td>${cells}</tr>`
      }).join('')
      const dimResults = dimCols.map((c) => {
        const v = (model.dimResults && model.dimResults[c]) || ''
        return `<td>${this.escapeHtml(v)}</td>`
      }).join('')
      const legend = (model.legend || []).map((x) => this.escapeHtml(x)).join('　　')
      const colgroup = '<colgroup><col class="col-l1" /><col class="col-l2" />'
        + dimCols.map(() => '<col class="col-dim" />').join('')
        + '</colgroup>'

      return [
        '<!DOCTYPE html><html><head><meta charset="utf-8">',
        `<style>${SHEET_CSS}</style></head><body>`,
        '<div class="fa-sheet">',
        `<div class="sheet-company">${this.escapeHtml(model.companyName)}</div>`,
        `<div class="sheet-title">${this.escapeHtml(model.reportTitle)}</div>`,
        '<div class="sheet-meta-line">',
        `<span>机台号：${this.escapeHtml(model.machineNo)}</span>`,
        `<span>日　期：${this.escapeHtml(model.dateLabel)}</span>`,
        '</div>',
        `<table class="sheet-table">${colgroup}<tbody>`,
        '<tr class="meta-tr">',
        `<td class="meta-lbl" colspan="2">产品名称</td><td class="meta-val" colspan="2">${this.escapeHtml(model.productCode)}</td>`,
        `<td class="meta-lbl">客户名称</td><td class="meta-val" colspan="2">${this.escapeHtml(model.customerName)}</td>`,
        `<td class="meta-lbl">订单号码</td><td class="meta-val" colspan="2">${this.escapeHtml(model.orderNo)}</td>`,
        `<td class="meta-lbl">订单数量</td><td class="meta-val" colspan="3">${this.escapeHtml(model.orderQty)}</td>`,
        '</tr>',
        '<tr class="meta-tr">',
        `<td class="meta-lbl" colspan="2">派单号码</td><td class="meta-val" colspan="2">${this.escapeHtml(model.dispatchNo)}</td>`,
        `<td class="meta-lbl">派单数量</td><td class="meta-val" colspan="2">${this.escapeHtml(model.dispatchQty)}</td>`,
        `<td class="meta-lbl">检验数量</td><td class="meta-val" colspan="2">${this.escapeHtml(model.inspQty)}</td>`,
        `<td class="meta-lbl">不良品数</td><td class="meta-val">${this.escapeHtml(model.defectQty)}</td>`,
        `<td class="meta-lbl">不良率</td><td class="meta-val">${this.escapeHtml(model.defectRate)}</td>`,
        '</tr>',
        '<tr class="check-head">',
        '<td colspan="2"></td><td>项次</td><td colspan="4">检验项目</td>',
        '<td colspan="1">检验数量</td><td colspan="2">检验结果</td><td colspan="4">备　注</td>',
        '</tr>',
        boolRows,
        '<tr class="dim-title-tr"><td colspan="14" class="dim-title-cell">尺　寸　检　验</td></tr>',
        `<tr class="dim-head"><td colspan="2">项　目</td>${dimHeads}</tr>`,
        `<tr class="dim-row"><td colspan="2">标准值</td>${dimNominal}</tr>`,
        `<tr class="dim-row"><td colspan="2">公　差</td>${dimTol}</tr>`,
        `<tr class="dim-row"><td colspan="2">量　具</td>${dimGauge}</tr>`,
        dimSamples,
        `<tr class="dim-row"><td colspan="2">检验结果</td>${dimResults}</tr>`,
        '<tr class="judge-tr"><td colspan="14" class="judge-cell ta-l">最终判定：',
        `<span class="chk">${model.judgePass ? '☑' : '□'} 可生产</span>`,
        `<span class="chk">${model.judgeStop ? '☑' : '□'} 停止生产</span>`,
        `<span class="chk">${model.judgeSpecial ? '☑' : '□'} 特采生产</span>`,
        '</td></tr>',
        '</tbody></table>',
        `<div class="sheet-legend">${legend}</div>`,
        '<div class="sheet-sign-line">',
        `<span>主管：${this.escapeHtml(model.supervisorName)}</span>`,
        `<span>品管：${this.escapeHtml(model.qaName)}</span>`,
        `<span>产线：${this.escapeHtml(model.prodLineName)}</span>`,
        '</div>',
        `<div class="sheet-doc-line">单据编号:${this.escapeHtml(model.docNo)}　版次:${this.escapeHtml(model.version)}</div>`,
        '</div></body></html>',
      ].join('')
    },
    doPrint() {
      if (!this.canPrint) return
      this.printing = true
      const html = this.buildPrintHtml(this.printModel)
      const iframe = document.createElement('iframe')
      iframe.style.position = 'fixed'
      iframe.style.right = '0'
      iframe.style.bottom = '0'
      iframe.style.width = '0'
      iframe.style.height = '0'
      iframe.style.border = '0'
      document.body.appendChild(iframe)
      const doc = iframe.contentWindow.document
      doc.open()
      doc.write(html)
      doc.close()
      const win = iframe.contentWindow
      const cleanup = () => {
        this.printing = false
        setTimeout(() => {
          if (iframe.parentNode) iframe.parentNode.removeChild(iframe)
        }, 500)
      }
      setTimeout(() => {
        try {
          win.focus()
          win.print()
        } catch (e) {
          this.$message.warning(this.$t('UI.打印失败'))
        }
        cleanup()
      }, 300)
    },
  },
}
</script>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  min-height: 28px;
}
.toolbar-label {
  white-space: nowrap;
  line-height: 28px;
}
.toolbar .t-search-out1 {
  float: none;
  margin-right: 0;
  height: 28px;
}
.toolbar-template {
  width: 220px;
}
.toolbar-template :deep(.el-select) { width: 100%; }
.toolbar :deep(.el-select__wrapper) {
  min-height: 28px !important;
  height: 28px !important;
}
.print-preview-wrap {
  max-height: 72vh;
  overflow: auto;
  background: #e8e8e8;
  padding: 12px;
}
.print-preview-frame {
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.12);
  padding: 0;
}
.print-preview-empty {
  text-align: center;
  padding: 40px;
  color: #999;
}
.fa-sheet.is-preview {
  width: 210mm;
  max-width: 100%;
  padding: 6mm 7mm;
  color: #000;
  font-size: 12px;
  font-family: "SimSun", "Songti SC", "Microsoft YaHei", serif;
  line-height: 1.3;
  box-sizing: border-box;
}
.sheet-company { text-align: center; font-size: 16px; font-weight: bold; }
.sheet-title { text-align: center; font-size: 15px; font-weight: bold; margin: 2px 0 3px; }
.sheet-meta-line {
  display: flex;
  justify-content: space-between;
  margin-bottom: 2px;
  font-size: 12px;
}
.sheet-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}
.sheet-table th,
.sheet-table td {
  border: 1px solid #000;
  padding: 2px 3px;
  vertical-align: middle;
  text-align: center;
  font-weight: normal;
  word-break: break-all;
  min-height: 20px;
}
/* 左两列合计 = 1 个 A–K 列宽：整表按 13 等分（左1 + 尺寸12） */
.col-l1 { width: calc(100% / 26); }
.col-l2 { width: calc(100% / 26); }
.col-dim { width: calc(100% / 13); }
.ta-l { text-align: left; }
.meta-lbl { white-space: nowrap; text-align: center; }
.meta-val { text-align: left; }
.station-v {
  writing-mode: vertical-rl;
  text-orientation: upright;
  letter-spacing: 2px;
  white-space: nowrap;
  word-break: keep-all;
}
.dim-head > td:first-child,
.dim-row > td:first-child {
  white-space: nowrap;
  word-break: keep-all;
}
.dim-title-cell {
  text-align: center;
  font-weight: bold;
  letter-spacing: 6px;
}
.judge-cell { padding: 4px 6px; min-height: 28px; }
.judge-cell .chk { margin-right: 18px; }
.sheet-legend { margin-top: 6px; font-size: 12px; }
.sheet-sign-line {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
  padding: 0 8px;
}
.sheet-doc-line { text-align: right; margin-top: 6px; }
</style>

<style>
.ipqc-fa-print-dialog.el-dialog {
  max-width: 96vw;
  margin-top: 4vh !important;
  display: flex;
  flex-direction: column;
  max-height: 92vh;
}
.ipqc-fa-print-dialog .el-dialog__body {
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  padding-top: 8px;
  padding-bottom: 8px;
  display: flex;
  flex-direction: column;
}
.ipqc-fa-print-dialog .el-dialog__footer {
  flex: 0 0 auto;
}
</style>
