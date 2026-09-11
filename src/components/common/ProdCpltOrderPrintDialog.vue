<template>
  <el-dialog
    class="prod-cplt-print-dialog"
    :title="$t('UI.打印')"
    v-model="innerVisible"
    :close-on-click-modal="false"
    :append-to-body="true"
    width="1000px"
    top="10vh"
    @closed="onClosed"
  >
    <div v-loading="loading" class="print-preview-wrap">
      <div v-if="printModel" class="print-memo-bar">
        <span class="print-memo-label">備註說明：</span>
        <el-input
          v-model="printMemo"
          maxlength="200"
          clearable
          :placeholder="$t('UI.输入文本')"
        />
      </div>
      <div v-if="printModel" ref="printRoot" class="print-preview-frame is-preview">
          <div class="prod-cplt-print-sheet is-preview">
            <div class="sheet-top">
              <img class="sheet-logo" :src="logoDeca" alt="DECA" />
              <div class="sheet-title-block">
                <div class="sheet-company">進聯電子科技(上海)有限公司</div>
                <div class="sheet-form-title">完工入庫單據列印</div>
              </div>
              <div class="sheet-top-right">
                <div class="rohs-box">RoHS</div>
                <div class="sheet-qr">
                  <img v-if="qrDataUrl" :src="qrDataUrl" alt="QR" />
                </div>
              </div>
            </div>

            <div class="sheet-meta">
              <div class="meta-line meta-rule">
                <span class="meta-item meta-grow">製表日期：{{ printModel.printDateTime }}</span>
                <span class="meta-item">製表者：{{ printModel.preparedBy }}</span>
                <span class="meta-item meta-page">頁次：&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{{ printModel.pageInfo }}</span>
              </div>
              <div class="meta-line">
                <span class="meta-item meta-grow">入庫單號：{{ printModel.stockInNo }}</span>
                <span class="meta-item meta-grow"></span>
              </div>
              <div class="meta-line">
                <span class="meta-item meta-grow">入庫日期：{{ printModel.stockInDate }}</span>
                <span class="meta-item meta-grow">項目編號：{{ printModel.projectNo }}</span>
              </div>
              <div class="meta-line meta-rule">
                <span class="meta-item meta-grow">部　　門：{{ printModel.dept }}</span>
                <span class="meta-item meta-grow">備　　註：</span>
              </div>
            </div>

            <table class="sheet-table">
              <colgroup>
                <col class="c-seq" />
                <col class="c-mo" />
                <col class="c-part" />
                <col class="c-qc" />
                <col class="c-qty" />
                <col class="c-unit" />
                <col class="c-wh" />
              </colgroup>
              <thead>
                <tr class="th-main">
                  <th>項次</th>
                  <th>工單單號</th>
                  <th>料件編號</th>
                  <th>QC單號</th>
                  <th>入庫量</th>
                  <th>單位</th>
                  <th>(倉/儲/批)</th>
                </tr>
                <tr class="th-sub">
                  <th></th>
                  <th></th>
                  <th colspan="2">品名/規格</th>
                  <th>理由碼</th>
                  <th></th>
                  <th></th>
                </tr>
                <tr class="th-rule">
                  <th><span class="seg"></span></th>
                  <th><span class="seg"></span></th>
                  <th><span class="seg"></span></th>
                  <th><span class="seg"></span></th>
                  <th><span class="seg"></span></th>
                  <th><span class="seg"></span></th>
                  <th><span class="seg"></span></th>
                </tr>
              </thead>
              <tbody>
                <template v-for="(line, idx) in printModel.lines" :key="'pv-' + idx">
                  <tr class="data-top">
                    <td class="ta-r"><span class="ta-r-inner">{{ line.lineNo }}</span></td>
                    <td>{{ line.mfgOrderNo }}</td>
                    <td class="part-code">{{ line.productCode }}</td>
                    <td>{{ line.qcNo }}</td>
                    <td class="ta-r"><span class="ta-r-inner">{{ line.qty }}</span></td>
                    <td>{{ line.unit }}</td>
                    <td>{{ line.warehouseCellLot }}</td>
                  </tr>
                  <tr class="data-spec">
                    <td></td>
                    <td></td>
                    <td colspan="2" class="part-spec">{{ line.productName }}</td>
                    <td class="reason">{{ line.reasonCode }}</td>
                    <td></td>
                    <td></td>
                  </tr>
                  <tr v-if="line.productModelNo" class="data-spec">
                    <td></td>
                    <td></td>
                    <td colspan="2" class="part-spec">{{ line.productModelNo }}</td>
                    <td></td>
                    <td></td>
                    <td></td>
                  </tr>
                </template>
                <tr v-if="displayMemo" class="data-memo">
                  <td></td>
                  <td colspan="6">備註說明：{{ displayMemo }}</td>
                </tr>
              </tbody>
            </table>

            <div class="sheet-body-area">
              <div class="sheet-body-space"></div>
            </div>

            <div class="sheet-footer">
              <div class="sheet-bottom-bar">
                <span></span>
                <span>(結束)</span>
              </div>
              <div class="sheet-signs">
                <span class="sign-item">生管：______________________</span>
                <span class="sign-item">倉管：______________________</span>
                <span class="sign-item">QC：______________________</span>
              </div>
              <div class="sheet-copies">【 白聯: 品管、綠聯: 產線、藍聯: 倉庫 】</div>
            </div>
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
import QRCode from 'qrcodejs2'
import logoDeca from '@/assets/img/logo-deca.png'

const ORDER_TYPE_PROD_CPLT = 1011
const QR_SIZE = 60

/** 临时：单条打印造多行测分页；测完改 false */
const DEMO_MULTI_PAGE_IN_SINGLE_PRINT = false
const DEMO_MULTI_PAGE_LINE_COUNT = 18

/** 单页版式 CSS（预览/打印/量高共用） */
const SHEET_CSS = `
* { box-sizing: border-box; }
.prod-cplt-print-sheet {
  width: 215mm;
  height: 140mm;
  max-height: 140mm;
  padding: 40px 30px 200px;
  color: #000;
  font-size: 12px;
  font-family: "MingLiU", "PMingLiU", "新細明體", "Noto Sans TC", "Microsoft JhengHei", "Microsoft YaHei", sans-serif;
  line-height: 1.3;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  overflow: hidden;
  position: relative;
  background: #fff;
}
.sheet-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex: 0 0 auto;
}
.sheet-logo {
  height: 24px;
  width: auto;
  object-fit: contain;
}
.sheet-title-block { flex: 1; text-align: center; }
.sheet-company { font-size: 16px; letter-spacing: 1px; }
.sheet-form-title { font-size: 14px; margin-top: 10px; }
.sheet-top-right {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  flex: 0 0 auto;
}
.rohs-box {
  border: 1px solid #1e4fd6;
  color: #1e4fd6;
  font-size: 24px;
  padding: 2px 6px;
  line-height: 1;
  flex: 0 0 auto;
  white-space: nowrap;
}
.sheet-qr {
  width: ${QR_SIZE}px;
  height: ${QR_SIZE}px;
  flex: 0 0 auto;
}
.sheet-qr img {
  width: ${QR_SIZE}px !important;
  height: ${QR_SIZE}px !important;
  display: block;
}
.sheet-meta { margin-top: 4px; font-size: 12px; flex: 0 0 auto; }
.meta-line { display: flex; gap: 16px; line-height: 1.4; }
.meta-rule { border-bottom: 1px solid #000; }
.meta-item { white-space: nowrap; }
.meta-grow {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}
.meta-page { margin-left: auto; padding-right: 10px; }
.sheet-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: 12px;
  flex: 0 0 auto;
}
.sheet-table col.c-seq { width: 4%; }
.sheet-table col.c-mo { width: 15%; }
.sheet-table col.c-part { width: 22%; }
.sheet-table col.c-qc { width: 14%; }
.sheet-table col.c-qty { width: 10%; }
.sheet-table col.c-unit { width: 4%; }
.sheet-table col.c-wh { width: 19%; }
.sheet-table th,
.sheet-table td {
  border: none;
  padding: 1px 0;
  vertical-align: top;
  font-weight: 400;
  word-break: break-all;
  text-align: left;
  font-size: 12px;
  color: #000;
}
.sheet-table td.ta-r { text-align: left; }
.ta-r-inner {
  display: block;
  width: calc(100% - 5px);
  text-align: right;
  box-sizing: border-box;
}
.sheet-table thead tr.th-main th { padding-bottom: 0; }
.sheet-table thead tr.th-sub th { padding-top: 0; }
.sheet-table thead tr.th-rule th {
  padding: 0;
  height: 0;
  line-height: 0;
  font-size: 0;
}
.seg {
  display: block;
  width: calc(100% - 5px);
  border-bottom: 1px solid #000;
  height: 0;
}
th:last-child .seg { width: 100%; }
.sheet-table tr.data-top td { padding-top: 4px; padding-bottom: 1px; }
.part-spec { line-height: 1.35; }
.reason { text-align: left; min-height: 1em; }
.data-memo td { padding-top: 8px; }
.sheet-body-area {
  flex: 1 1 auto;
  position: relative;
  min-height: 40px;
  margin-top: 2px;
  overflow: visible;
}
.sheet-body-space { height: 100%; }
.sheet-footer {
  position: absolute;
  left: 30px;
  right: 30px;
  bottom: 60px;
  border-top: 1px solid #000;
  background: #fff;
}
.sheet-bottom-bar {
  display: flex;
  justify-content: space-between;
  padding-top: 3px;
  font-size: 12px;
  padding-right: 10px;
}
.sheet-signs {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin: 18px 50px 6px;
  gap: 20px;
  font-size: 12px;
}
.sign-item { flex: 1; white-space: nowrap; }
.sheet-copies { text-align: center; font-size: 16px; }
`

const PRINT_CSS = `
@page {
  size: 215mm 140mm;
  margin: 0;
}
* { box-sizing: border-box; }
html, body {
  margin: 0 !important;
  padding: 0 !important;
  background: #fff;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.print-root { width: 215mm; }
.prod-cplt-print-sheet {
  page-break-after: always;
  break-after: page;
}
.prod-cplt-print-sheet:last-child {
  page-break-after: auto;
  break-after: auto;
}
${SHEET_CSS}
`

export default {
  name: 'ProdCpltOrderPrintDialog',
  props: {
    modelValue: { type: Boolean, default: false },
    prodCpltOrderId: { type: Number, default: 0 },
    orderRow: { type: Object, default: null },
    orderRows: { type: Array, default: null },
  },
  emits: ['update:modelValue'],
  data() {
    return {
      logoDeca,
      loading: false,
      printing: false,
      printModel: null,
      printMemo: '',
      qrDataUrl: '',
      historyTemplateId: null,
      resolvedOrderIds: [],
    }
  },
  computed: {
    innerVisible: {
      get() { return this.modelValue },
      set(val) { this.$emit('update:modelValue', val) },
    },
    canPrint() {
      return !!this.printModel && !this.loading && !this.printing
    },
    displayMemo() {
      return (this.printMemo || '').trim()
    },
    qrContent() {
      if (!this.printModel || !this.printModel.lines || !this.printModel.lines.length) return ''
      const line = this.printModel.lines[0]
      return `${line.productCode || ''},${line.mfgOrderNo || ''},${line.qtyRaw || ''}`
    },
  },
  watch: {
    modelValue(val) {
      if (val) this.openDialog()
    },
    printModel(val) {
      if (val) {
        this.$nextTick(() => {
          this.buildQrDataUrl()
        })
      }
    },
  },
  methods: {
    openDialog() {
      this.printModel = null
      this.printMemo = ''
      this.qrDataUrl = ''
      this.historyTemplateId = null
      this.resolvedOrderIds = []
      this.loadOrders()
      this.loadHistoryTemplateId()
    },
    onClosed() {
      this.printModel = null
      this.printMemo = ''
      this.qrDataUrl = ''
      this.historyTemplateId = null
      this.resolvedOrderIds = []
      this.loading = false
      this.printing = false
    },
    escapeHtml(val) {
      return String(val == null ? '' : val)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
    },
    buildLineBlockHtml(line) {
      const modelRow = line.productModelNo
        ? `<tr class="data-spec"><td></td><td></td><td colspan="2" class="part-spec">${this.escapeHtml(line.productModelNo)}</td><td></td><td></td><td></td></tr>`
        : ''
      return [
        '<tbody class="line-block">',
        '<tr class="data-top">',
        `<td class="ta-r"><span class="ta-r-inner">${this.escapeHtml(line.lineNo)}</span></td>`,
        `<td>${this.escapeHtml(line.mfgOrderNo)}</td>`,
        `<td class="part-code">${this.escapeHtml(line.productCode)}</td>`,
        `<td>${this.escapeHtml(line.qcNo)}</td>`,
        `<td class="ta-r"><span class="ta-r-inner">${this.escapeHtml(line.qty)}</span></td>`,
        `<td>${this.escapeHtml(line.unit)}</td>`,
        `<td>${this.escapeHtml(line.warehouseCellLot)}</td>`,
        '</tr>',
        '<tr class="data-spec">',
        '<td></td><td></td>',
        `<td colspan="2" class="part-spec">${this.escapeHtml(line.productName)}</td>`,
        `<td class="reason">${this.escapeHtml(line.reasonCode)}</td>`,
        '<td></td><td></td>',
        '</tr>',
        modelRow,
        '</tbody>',
      ].join('')
    },
    buildMemoBlockHtml(memo) {
      return `<tbody class="memo-block"><tr class="data-memo"><td></td><td colspan="6">備註說明：${this.escapeHtml(memo)}</td></tr></tbody>`
    },
    /** 用与打印相同的整页 DOM 试排：明细下沿不能越过签字区上沿 */
    pageContentFits(host) {
      const table = host.querySelector('.sheet-table')
      const footer = host.querySelector('.sheet-footer')
      if (!table || !footer) return true
      return table.offsetTop + table.offsetHeight <= footer.offsetTop - 1
    },
    renderTrialPage(host, lines, showMemo, showDocMeta) {
      const page = {
        lines: lines || [],
        showMemo: !!showMemo,
        showDocMeta: !!showDocMeta,
        pageInfo: '1/1',
      }
      host.innerHTML = `<style>${SHEET_CSS}</style>${this.buildPageSheetHtml(page, this.printModel, this.qrDataUrl || '')}`
    },
    computePages() {
      const lines = (this.printModel && this.printModel.lines) || []
      const memo = this.displayMemo
      const host = document.createElement('div')
      host.setAttribute('style', 'position:fixed;left:-12000px;top:0;width:215mm;visibility:hidden;pointer-events:none;')
      document.body.appendChild(host)

      const fits = (candidate, showMemo, showDocMeta) => {
        this.renderTrialPage(host, candidate, showMemo, showDocMeta)
        return this.pageContentFits(host)
      }

      const pagesRaw = []
      let bucket = []
      let isFirstPage = true

      lines.forEach((line) => {
        const next = bucket.concat([line])
        if (bucket.length && !fits(next, false, isFirstPage)) {
          pagesRaw.push({ lines: bucket, showMemo: false, showDocMeta: isFirstPage })
          bucket = [line]
          isFirstPage = false
          return
        }
        bucket = next
      })
      if (bucket.length) {
        pagesRaw.push({ lines: bucket, showMemo: false, showDocMeta: pagesRaw.length === 0 })
      }
      if (!pagesRaw.length) pagesRaw.push({ lines: [], showMemo: false, showDocMeta: true })

      if (memo) {
        const last = pagesRaw[pagesRaw.length - 1]
        if (fits(last.lines, true, last.showDocMeta)) last.showMemo = true
        else pagesRaw.push({ lines: [], showMemo: true, showDocMeta: false })
      }

      document.body.removeChild(host)

      const total = pagesRaw.length
      return pagesRaw.map((p, i) => ({
        ...p,
        pageInfo: `${i + 1}/${total}`,
      }))
    },
    buildPageSheetHtml(page, model, qrDataUrl) {
      const linesHtml = (page.lines || []).map((line) => {
        const modelRow = line.productModelNo
          ? `<tr class="data-spec"><td></td><td></td><td colspan="2" class="part-spec">${this.escapeHtml(line.productModelNo)}</td><td></td><td></td><td></td></tr>`
          : ''
        return [
          '<tr class="data-top">',
          `<td class="ta-r"><span class="ta-r-inner">${this.escapeHtml(line.lineNo)}</span></td>`,
          `<td>${this.escapeHtml(line.mfgOrderNo)}</td>`,
          `<td class="part-code">${this.escapeHtml(line.productCode)}</td>`,
          `<td>${this.escapeHtml(line.qcNo)}</td>`,
          `<td class="ta-r"><span class="ta-r-inner">${this.escapeHtml(line.qty)}</span></td>`,
          `<td>${this.escapeHtml(line.unit)}</td>`,
          `<td>${this.escapeHtml(line.warehouseCellLot)}</td>`,
          '</tr>',
          '<tr class="data-spec"><td></td><td></td>',
          `<td colspan="2" class="part-spec">${this.escapeHtml(line.productName)}</td>`,
          `<td class="reason">${this.escapeHtml(line.reasonCode)}</td>`,
          '<td></td><td></td></tr>',
          modelRow,
        ].join('')
      }).join('')
      const memoHtml = page.showMemo && this.displayMemo
        ? `<tr class="data-memo"><td></td><td colspan="6">備註說明：${this.escapeHtml(this.displayMemo)}</td></tr>`
        : ''
      const qrImg = qrDataUrl ? `<img src="${qrDataUrl}" alt="QR" />` : ''
      // 续页重复表头只到：Logo/公司标题/RoHS/二维码 + 製表日期/製表者/頁次
      // 入庫信息、栏目标题仅首页
      const docMetaHtml = page.showDocMeta
        ? [
          `<div class="meta-line"><span class="meta-item meta-grow">入庫單號：${this.escapeHtml(model.stockInNo)}</span><span class="meta-item meta-grow"></span></div>`,
          `<div class="meta-line"><span class="meta-item meta-grow">入庫日期：${this.escapeHtml(model.stockInDate)}</span>`,
          `<span class="meta-item meta-grow">項目編號：${this.escapeHtml(model.projectNo)}</span></div>`,
          `<div class="meta-line meta-rule"><span class="meta-item meta-grow">部　　門：${this.escapeHtml(model.dept)}</span>`,
          '<span class="meta-item meta-grow">備　　註：</span></div>',
        ].join('')
        : ''
      const colHeadHtml = page.showDocMeta
        ? [
          '<thead>',
          '<tr class="th-main"><th>項次</th><th>工單單號</th><th>料件編號</th><th>QC單號</th><th>入庫量</th><th>單位</th><th>(倉/儲/批)</th></tr>',
          '<tr class="th-sub"><th></th><th></th><th colspan="2">品名/規格</th><th>理由碼</th><th></th><th></th></tr>',
          '<tr class="th-rule"><th><span class="seg"></span></th><th><span class="seg"></span></th><th><span class="seg"></span></th>',
          '<th><span class="seg"></span></th><th><span class="seg"></span></th><th><span class="seg"></span></th><th><span class="seg"></span></th></tr>',
          '</thead>',
        ].join('')
        : ''
      return [
        '<div class="prod-cplt-print-sheet">',
        '<div class="sheet-top">',
        `<img class="sheet-logo" src="${logoDeca}" alt="DECA" />`,
        '<div class="sheet-title-block"><div class="sheet-company">進聯電子科技(上海)有限公司</div>',
        '<div class="sheet-form-title">完工入庫單據列印</div></div>',
        `<div class="sheet-top-right"><div class="rohs-box">RoHS</div><div class="sheet-qr">${qrImg}</div></div>`,
        '</div>',
        '<div class="sheet-meta">',
        `<div class="meta-line meta-rule"><span class="meta-item meta-grow">製表日期：${this.escapeHtml(model.printDateTime)}</span>`,
        `<span class="meta-item">製表者：${this.escapeHtml(model.preparedBy)}</span>`,
        `<span class="meta-item meta-page">頁次：&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;${this.escapeHtml(page.pageInfo)}</span></div>`,
        docMetaHtml,
        '</div>',
        '<table class="sheet-table"><colgroup>',
        '<col class="c-seq" /><col class="c-mo" /><col class="c-part" /><col class="c-qc" />',
        '<col class="c-qty" /><col class="c-unit" /><col class="c-wh" /></colgroup>',
        colHeadHtml,
        '<tbody>',
        linesHtml,
        memoHtml,
        '</tbody></table>',
        '<div class="sheet-body-area"><div class="sheet-body-space"></div></div>',
        '<div class="sheet-footer"><div class="sheet-bottom-bar"><span></span><span>(結束)</span></div>',
        '<div class="sheet-signs"><span class="sign-item">生管：______________________</span>',
        '<span class="sign-item">倉管：______________________</span>',
        '<span class="sign-item">QC：______________________</span></div>',
        '<div class="sheet-copies">【 白聯: 品管、綠聯: 產線、藍聯: 倉庫 】</div></div>',
        '</div>',
      ].join('')
    },
    buildQrDataUrl() {
      this.qrDataUrl = ''
      if (!this.qrContent) return
      const box = document.createElement('div')
      box.style.cssText = 'position:fixed;left:-9999px;top:0;'
      document.body.appendChild(box)
      try {
        // eslint-disable-next-line no-new
        new QRCode(box, {
          text: this.qrContent,
          width: QR_SIZE,
          height: QR_SIZE,
          colorDark: '#000000',
          colorLight: '#ffffff',
          correctLevel: QRCode.CorrectLevel.M,
        })
        const canvas = box.querySelector('canvas')
        const img = box.querySelector('img')
        if (canvas) this.qrDataUrl = canvas.toDataURL('image/png')
        else if (img && img.src) this.qrDataUrl = img.src
      } catch (e) {
        this.qrDataUrl = ''
      }
      document.body.removeChild(box)
    },
    pickField(dto, row, key) {
      const fromDto = dto && dto[key]
      if (fromDto !== undefined && fromDto !== null && fromDto !== '') return fromDto
      const fromRow = row && row[key]
      if (fromRow !== undefined && fromRow !== null && fromRow !== '') return fromRow
      return fromDto != null ? fromDto : (fromRow != null ? fromRow : '')
    },
    pad2(n) {
      return String(n).padStart(2, '0')
    },
    formatPrintDateTime(val) {
      const d = val ? new Date(val) : new Date()
      if (Number.isNaN(d.getTime())) return ''
      const yy = String(d.getFullYear()).slice(-2)
      return `${yy}/${this.pad2(d.getMonth() + 1)}/${this.pad2(d.getDate())} ${this.pad2(d.getHours())}:${this.pad2(d.getMinutes())}:${this.pad2(d.getSeconds())}`
    },
    formatDate(val) {
      if (!val) return ''
      const d = new Date(val)
      if (Number.isNaN(d.getTime())) {
        return String(val).slice(0, 10).replace(/-/g, '/')
      }
      return `${d.getFullYear()}/${this.pad2(d.getMonth() + 1)}/${this.pad2(d.getDate())}`
    },
    formatQty(val) {
      if (val === '' || val == null) return ''
      const n = Number(val)
      if (Number.isNaN(n)) return String(val)
      const fixed = n.toFixed(3)
      const parts = fixed.split('.')
      parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',')
      return parts.join('.')
    },
    mapLine(dto, row, lineNo) {
      const zone = this.pickField(dto, row, 'StorageZoneCode') || ''
      const batchNo = this.pickField(dto, row, 'BatchNo') || ''
      const qtyVal = this.pickField(dto, row, 'Qty')
      const qtyNum = Number(qtyVal)
      return {
        lineNo: String(lineNo),
        mfgOrderNo: this.pickField(dto, row, 'MfgOrderNo') || '',
        productCode: this.pickField(dto, row, 'ProductCode') || '',
        productName: this.pickField(dto, row, 'ProductName') || '',
        productModelNo: this.pickField(dto, row, 'ProductModelNo') || '',
        qcNo: this.pickField(dto, row, 'ErpInspOrderNo') || '',
        qty: this.formatQty(qtyVal),
        qtyRaw: Number.isNaN(qtyNum) ? String(qtyVal || '') : qtyNum.toFixed(3),
        reasonCode: '',
        unit: 'PCS',
        warehouseCellLot: `(${zone}//${batchNo})`,
      }
    },
    mapPrintModel(dtos, rows) {
      const firstDto = (dtos && dtos[0]) || {}
      const firstRow = (rows && rows[0]) || {}
      const deptCode = this.pickField(firstDto, firstRow, 'DeptCode')
      const deptName = this.pickField(firstDto, firstRow, 'DeptName')
      const dept = [deptCode, deptName].filter(Boolean).join(' ')
      const stockInDateSrc = this.pickField(firstDto, firstRow, 'OrderDate')
      let lines = (dtos || []).map((dto, i) => this.mapLine(dto || {}, (rows && rows[i]) || {}, i + 1))

      if (
        DEMO_MULTI_PAGE_IN_SINGLE_PRINT
        && (!this.orderRows || this.orderRows.length <= 1)
        && lines.length === 1
      ) {
        const base = lines[0]
        const namePatterns = [
          (n) => `短品名-${n}`,
          (n) => `${base.productName || '品名'}（演示${n}）`,
          (n) => `TA7-M8A 端子腳已攻未鍍 無屑攻牙M4*0.7（演示${n}）`,
          (n) => `加長說明：MTV端子腳末端舌頭加寬雙溝凸點0.2mm 適用組裝測試樣品（演示${n}）`,
        ]
        const modelPatterns = [
          () => '',
          (n) => `規格 DEMO-${n}`,
          () => '',
          (n) => `規格 LONG-${n} / REV-A`,
        ]
        lines = Array.from({ length: DEMO_MULTI_PAGE_LINE_COUNT }, (_, i) => {
          const n = i + 1
          const kind = i % namePatterns.length
          return {
            ...base,
            lineNo: String(n),
            mfgOrderNo: `${(base.mfgOrderNo || 'MO').split('-').slice(0, 2).join('-') || 'MO'}-${String(n).padStart(2, '0')}`,
            productCode: `PN-${String(n).padStart(2, '0')}`,
            productName: namePatterns[kind](n),
            productModelNo: modelPatterns[kind](n),
            qcNo: `QC-${String(n).padStart(2, '0')}`,
          }
        })
      }

      return {
        printDateTime: this.formatPrintDateTime(new Date()),
        stockInNo: this.pickField(firstDto, firstRow, 'ErpStockInOrderNo') || '',
        stockInDate: this.formatDate(stockInDateSrc),
        dept,
        projectNo: '',
        memo: this.pickField(firstDto, firstRow, 'Memo') || '',
        preparedBy: this.$store.state.UserName || '',
        pageInfo: '1/1',
        lines,
      }
    },
    resolveTargets() {
      if (this.orderRows && this.orderRows.length) {
        return this.orderRows.map((row) => ({
          id: row.ProdCpltOrderId,
          row,
        })).filter((x) => x.id)
      }
      if (this.prodCpltOrderId) {
        return [{ id: this.prodCpltOrderId, row: this.orderRow || null }]
      }
      return []
    },
    loadOrders() {
      const targets = this.resolveTargets()
      if (!targets.length) {
        this.$message.error(this.$t('UI.打印失败'))
        return
      }
      this.resolvedOrderIds = targets.map((t) => t.id)
      this.loading = true
      Promise.all(targets.map((t) => this.$http.get('/api/OrderMgmt/GetProdCpltOrderById', { id: t.id }))).then((results) => {
        this.loading = false
        const dtos = []
        const rows = []
        let hasAny = false
        results.forEach((res, i) => {
          const row = targets[i].row
          rows.push(row)
          if (res.status == 200 && res.data) {
            dtos.push(res.data)
            hasAny = true
          } else if (row) {
            dtos.push({})
            hasAny = true
          } else {
            dtos.push(null)
          }
        })
        if (!hasAny || dtos.some((d) => d === null)) {
          this.$message.error(this.$t('UI.打印失败'))
          return
        }
        this.printModel = this.mapPrintModel(dtos, rows)
      }).catch(() => {
        this.loading = false
        if (targets.every((t) => t.row)) {
          this.printModel = this.mapPrintModel(targets.map(() => ({})), targets.map((t) => t.row))
          return
        }
        this.$message.error(this.$t('UI.打印失败'))
      })
    },
    loadHistoryTemplateId() {
      const query = {
        sortConditions: [{ FieldName: 'PrintTemplateName', Operator: 'ASC' }],
        pageCondition: { PageIndex: 1, PageSize: 1 },
        filterConditions: [
          { FieldName: 'DataSourceName', FieldValues: ['ProdCpltOrder'], Operator: 'Equals' },
        ],
      }
      this.$http.post('/api/Reporting/GetPrintTemplateList', JSON.stringify(query)).then((res) => {
        if (res.status == 200 && res.data && res.data.Collection && res.data.Collection.length) {
          this.historyTemplateId = res.data.Collection[0].PrintTemplateId
        }
      }).catch(() => { })
    },
    doPrint() {
      if (!this.canPrint) return
      this.buildQrDataUrl()
      let pages = []
      try {
        pages = this.computePages()
      } catch (e) {
        pages = [{
          lines: this.printModel.lines || [],
          showMemo: !!this.displayMemo,
          pageInfo: '1/1',
        }]
      }
      const html = [
        '<!DOCTYPE html><html><head><meta charset="utf-8">',
        `<style>${PRINT_CSS}</style></head><body>`,
        `<div class="print-root">${pages.map((p) => this.buildPageSheetHtml(p, this.printModel, this.qrDataUrl)).join('')}</div>`,
        '</body></html>',
      ].join('')

      const iframe = document.createElement('iframe')
      iframe.setAttribute(
        'style',
        'position:fixed;left:-10000px;top:0;width:215mm;height:140mm;border:0;visibility:hidden;'
      )
      document.body.appendChild(iframe)
      const doc = iframe.contentDocument || iframe.contentWindow.document
      doc.open()
      doc.write(html)
      doc.close()
      const win = iframe.contentWindow
      const cleanup = () => {
        setTimeout(() => {
          if (iframe.parentNode) iframe.parentNode.removeChild(iframe)
        }, 1000)
      }
      try {
        win.focus()
        win.onafterprint = () => {
          cleanup()
          this.innerVisible = false
        }
        setTimeout(() => {
          try {
            win.print()
          } catch (e) {
            cleanup()
            this.$message.error(this.$t('UI.打印失败'))
          }
        }, 150)
      } catch (e) {
        cleanup()
        this.$message.error(this.$t('UI.打印失败'))
        return
      }
      this._lastPrintPageCount = pages.length || 1
      this.createPrintHistory()
    },
    createPrintHistory() {
      if (!this.historyTemplateId || !this.resolvedOrderIds.length) return
      this.printing = true
      const pageCount = this._lastPrintPageCount || 1
      const payloads = this.resolvedOrderIds.map((orderId) => ({
        PrintTemplateId: this.historyTemplateId,
        OrderType: ORDER_TYPE_PROD_CPLT,
        OrderId: orderId,
        PageCount: pageCount,
        DynamicFields: '完工入庫單據',
      }))
      Promise.all(payloads.map((payload) => this.$http.post('/api/Reporting/CreatePrintHistory', JSON.stringify(payload)))).then((results) => {
        this.printing = false
        if (results.some((res) => res.status != 200)) {
          this.$message.warning(this.$t('UI.打印历史记录失败'))
        }
      }).catch(() => {
        this.printing = false
        this.$message.warning(this.$t('UI.打印历史记录失败'))
      })
    },
  },
}
</script>

<style scoped>
.print-preview-wrap {
  max-height: 86vh;
  overflow: auto;
}
.print-memo-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}
.print-memo-label {
  flex: 0 0 auto;
  white-space: nowrap;
  color: #606266;
}
.print-preview-frame {
  width: min(100%, calc(80vh * 21.5 / 14));
  aspect-ratio: 21.5 / 14;
  min-height: 560px;
  max-height: 70vh;
  margin: 0 auto;
  background: #fff;
  overflow: auto;
  box-shadow: 0 0 0 1px #ebeef5;
}
.print-preview-frame.is-preview {
  aspect-ratio: auto;
  height: auto;
  max-height: 65vh;
  min-height: 560px;
}
.print-preview-empty {
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #909399;
}
.prod-cplt-print-sheet {
  width: 100%;
  height: 100%;
  padding: 40px 30px 200px;
  color: #000;
  font-size: 12px;
  font-family: "MingLiU", "PMingLiU", "新細明體", "Noto Sans TC", "Microsoft JhengHei", "Microsoft YaHei", sans-serif;
  line-height: 1.3;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  position: relative;
  overflow: hidden;
}
.prod-cplt-print-sheet.is-preview {
  height: auto;
  min-height: 560px;
  max-height: none;
  overflow: visible;
  padding-bottom: 140px;
}
.sheet-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex: 0 0 auto;
}
.sheet-logo {
  height: 24px;
  width: auto;
  object-fit: contain;
}
.sheet-title-block { flex: 1; text-align: center; }
.sheet-company { font-size: 16px; letter-spacing: 1px; }
.sheet-form-title { font-size: 14px; margin-top: 10px; }
.sheet-top-right {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  flex: 0 0 auto;
}
.sheet-qr {
  flex: 0 0 auto;
  width: 60px;
  height: 60px;
  margin-right: 4px;
}
.sheet-qr img {
  width: 60px !important;
  height: 60px !important;
  display: block;
}
.rohs-box {
  border: 1px solid #1e4fd6;
  color: #1e4fd6;
  font-size: 24px;
  padding: 2px 6px;
  line-height: 1;
  flex: 0 0 auto;
  white-space: nowrap;
}
.sheet-meta {
  margin-top: 4px;
  font-size: 12px;
  flex: 0 0 auto;
}
.meta-line {
  display: flex;
  gap: 16px;
  line-height: 1.4;
}
.meta-rule { border-bottom: 1px solid #000; }
.meta-item { white-space: nowrap; }
.meta-grow {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}
.meta-page { margin-left: auto; padding-right: 10px; }
.sheet-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: 12px;
  flex: 0 0 auto;
}
.sheet-table col.c-seq { width: 4%; }
.sheet-table col.c-mo { width: 15%; }
.sheet-table col.c-part { width: 22%; }
.sheet-table col.c-qc { width: 14%; }
.sheet-table col.c-qty { width: 10%; }
.sheet-table col.c-unit { width: 4%; }
.sheet-table col.c-wh { width: 19%; }
.sheet-table th,
.sheet-table td {
  border: none;
  padding: 1px 0;
  vertical-align: top;
  font-weight: 400;
  word-break: break-all;
  text-align: left;
  font-size: 12px;
}
.sheet-table td.ta-r { text-align: left; }
.ta-r-inner {
  display: block;
  width: calc(100% - 5px);
  text-align: right;
  box-sizing: border-box;
}
.sheet-table thead tr.th-main th { padding-bottom: 0; }
.sheet-table thead tr.th-sub th { padding-top: 0; }
.sheet-table thead tr.th-rule th {
  padding: 0;
  height: 0;
  line-height: 0;
  font-size: 0;
}
.seg {
  display: block;
  width: calc(100% - 5px);
  border-bottom: 1px solid #000;
  height: 0;
}
th:last-child .seg { width: 100%; }
.sheet-table tr.data-top td { padding-top: 4px; padding-bottom: 1px; }
.part-spec { line-height: 1.35; }
.reason { text-align: left; min-height: 1em; }
.data-memo td { padding-top: 8px; }
.sheet-body-area {
  flex: 1 1 auto;
  position: relative;
  min-height: 40px;
  margin-top: 2px;
  overflow: visible;
}
.sheet-body-space { height: 100%; }
.sheet-footer {
  position: absolute;
  left: 30px;
  right: 30px;
  bottom: 60px;
  border-top: 1px solid #000;
  background: #fff;
}
.sheet-bottom-bar {
  display: flex;
  justify-content: space-between;
  padding-top: 3px;
  font-size: 12px;
  padding-right: 10px;
}
.sheet-signs {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin: 18px 50px 6px;
  gap: 20px;
  font-size: 12px;
}
.sign-item {
  flex: 1;
  white-space: nowrap;
}
.sheet-copies {
  text-align: center;
  font-size: 16px;
}
</style>

<style>
.prod-cplt-print-dialog.el-dialog {
  width: 1000px !important;
  max-width: 96vw;
  margin-top: 10vh !important;
}
.prod-cplt-print-dialog .el-dialog__body {
  max-height: 88vh;
  overflow: auto;
  padding-top: 8px;
  padding-bottom: 8px;
}
</style>
