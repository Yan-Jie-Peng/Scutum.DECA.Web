<template>
  <el-dialog
    class="ipqc-patrol-daily-print-dialog"
    :title="$t('UI.导出')"
    v-model="innerVisible"
    :close-on-click-modal="false"
    :append-to-body="true"
    width="1180px"
    top="4vh"
    @closed="onClosed"
  >
    <div class="toolbar">
      <span class="toolbar-label">{{ $t('UI.模板') }}</span>
      <div class="t-search-out1 toolbar-item toolbar-template">
        <el-select v-model="templateId" filterable @change="onTemplateChange">
          <el-option
            v-for="t in templates"
            :key="t.id"
            :label="t.name"
            :value="t.id"
          />
        </el-select>
      </div>
      <div class="t-search-out1 toolbar-item toolbar-inventory">
        <inventory-select
          v-model="queryForm.inventoryId"
          v-model:keyword="queryForm.inventoryCode"
          :filters="inventoryFilters"
          :placeholder="$t('UI.产品')"
          :select-only="true"
        />
      </div>
      <div class="t-search-out1 toolbar-item toolbar-machine">
        <el-input
          v-model="queryForm.machineNo"
          :placeholder="$t('UI.机台号')"
          clearable
        />
      </div>
      <div class="t-search-out1 toolbar-item toolbar-shift">
        <el-select
          v-model="queryForm.workShiftId"
          :placeholder="$t('UI.班次')"
          clearable
        >
          <el-option
            v-for="s in shiftOptions"
            :key="s.WorkShiftId || s.Id"
            :label="s.WorkShiftName || s.ShiftName || s.Name"
            :value="s.WorkShiftId || s.Id"
          />
        </el-select>
      </div>
      <div class="t-search-out1 toolbar-item toolbar-date">
        <el-date-picker
          v-model="queryForm.reportDate"
          type="date"
          value-format="YYYY-MM-DD"
          :placeholder="$t('UI.日期')"
          style="width: 140px"
        />
      </div>
      <el-button type="primary" class="toolbar-preview-btn" @click="onPreview">{{ $t('UI.预览') }}</el-button>
      <template v-if="isDemo">
        <span class="toolbar-label">演示页数</span>
        <el-select v-model="demoPageMode" style="width: 120px" @change="onDemoPageModeChange">
          <el-option label="1页数据" value="one" />
          <el-option label="2页数据" value="two" />
        </el-select>
        <el-tag type="warning" size="small" effect="plain">演示数据</el-tag>
      </template>
    </div>
    <div v-loading="loading" class="print-preview-wrap">
      <div v-if="pages.length && isStampPage(pages[0])" class="print-preview-frame">
        <div
          v-for="(page, pIdx) in pages"
          :key="'stamp-' + pIdx"
          class="ipqc-patrol-sheet is-preview is-stamp-patrol"
        >
          <div class="sheet-company">{{ page.companyName }}</div>
          <div class="stamp-title-line">
            <span class="stamp-title-text">□{{ page.reportTitle }}</span>
            <span class="stamp-shift">班别：□白班□夜班</span>
          </div>
          <table class="sheet-table stamp-table">
            <colgroup>
              <col class="col-station" />
              <col class="col-point stamp-dim-col" />
              <col v-for="leaf in page.leafCols" :key="'cg-' + leaf.key" class="col-sn" />
            </colgroup>
            <tbody>
              <tr class="stamp-head-lbl">
                <td class="meta-lbl" :colspan="stampHeadSpan(page, 'date')">检验日期</td>
                <td class="meta-lbl" :colspan="stampHeadSpan(page, 'dispatch')">派单号</td>
                <td class="meta-lbl" :colspan="stampHeadSpan(page, 'name')">品名</td>
                <td class="meta-lbl" :colspan="stampHeadSpan(page, 'code')">料号</td>
                <td class="meta-lbl" :colspan="stampHeadSpan(page, 'machine')">机台</td>
                <td class="meta-lbl" :colspan="stampHeadSpan(page, 'mat')">材质</td>
                <td class="meta-lbl" :colspan="stampHeadSpan(page, 'cavity')">模穴号</td>
                <td class="stamp-patrol-cell" :colspan="stampHeadSpan(page, 'patrol')" rowspan="2">巡检□</td>
              </tr>
              <tr class="stamp-head-val">
                <td class="meta-val" :colspan="stampHeadSpan(page, 'date')">{{ page.inspDateLabel }}</td>
                <td class="meta-val" :colspan="stampHeadSpan(page, 'dispatch')">{{ page.dispatchNo }}</td>
                <td class="meta-val" :colspan="stampHeadSpan(page, 'name')">{{ page.productName }}</td>
                <td class="meta-val" :colspan="stampHeadSpan(page, 'code')">{{ page.inventoryCode }}</td>
                <td class="meta-val" :colspan="stampHeadSpan(page, 'machine')">{{ page.machineNo }}</td>
                <td class="meta-val" :colspan="stampHeadSpan(page, 'mat')">{{ page.material }}</td>
                <td class="meta-val" :colspan="stampHeadSpan(page, 'cavity')">{{ page.cavityNo }}</td>
              </tr>
              <tr class="th-tr">
                <td class="stamp-corner" colspan="2" rowspan="2">项目</td>
                <td
                  v-for="slot in page.timeSlots"
                  :key="'sh-' + slot.key"
                  class="col-slot"
                  :colspan="page.sampleSnCount"
                >{{ slot.label }}</td>
              </tr>
              <tr class="th-tr">
                <td
                  v-for="leaf in page.leafCols"
                  :key="'sn-' + leaf.key"
                  class="col-sn"
                >{{ leaf.sn }}</td>
              </tr>
              <tr
                v-for="(row, ri) in page.dimRows"
                :key="'dim-' + ri"
                class="data-tr"
              >
                <td
                  v-if="ri === 0"
                  class="station-v left-lbl"
                  :rowspan="page.dimRows.length"
                >尺寸检验</td>
                <td class="col-point dim-label">
                  <div class="dim-label-inner">
                    <span class="dim-label-main">{{ row.labelMain }}</span>
                    <span
                      v-if="row.tolLines && row.tolLines.length"
                      class="dim-tol-stack"
                    >
                      <span
                        v-for="(tl, ti) in row.tolLines"
                        :key="'tol-' + ri + '-' + ti"
                        class="dim-tol-line"
                      >{{ tl }}</span>
                    </span>
                    <span
                      v-else-if="row.tolText"
                      class="dim-tol-single"
                    >{{ row.tolText }}</span>
                  </div>
                </td>
                <td
                  v-for="leaf in page.leafCols"
                  :key="'dv-' + ri + '-' + leaf.key"
                  class="col-sn cell-wrap"
                >{{ row.cells[leaf.key] || '' }}</td>
              </tr>
              <tr
                v-for="(row, ri) in page.dynRows"
                :key="'dyn-' + ri"
                class="data-tr"
              >
                <td class="col-point dyn-label" colspan="2">{{ row.itemName }}</td>
                <td
                  v-for="leaf in page.leafCols"
                  :key="'dy-' + ri + '-' + leaf.key"
                  class="col-sn cell-wrap"
                >{{ row.cells[leaf.key] || '' }}</td>
              </tr>
              <tr class="foot-tr">
                <td colspan="2" class="cell-center">判定</td>
                <td
                  v-for="leaf in page.leafCols"
                  :key="'jg-' + leaf.key"
                  class="col-sn cell-wrap"
                >{{ (page.judgeCells && page.judgeCells[leaf.key]) || '' }}</td>
              </tr>
              <tr class="foot-tr">
                <td colspan="2" class="cell-center">最终判定</td>
                <td :colspan="page.leafCols.length" class="ta-c judge-cell">
                  <span class="chk">{{ page.judgePass ? '☑' : '□' }} 合格</span>
                  <span class="chk">{{ page.judgeFail ? '☑' : '□' }} 不合格</span>
                  <span class="chk">□ 挑选</span>
                  <span class="chk">□ 重工</span>
                </td>
              </tr>
              <tr class="foot-tr">
                <td colspan="2" class="cell-center">批示</td>
                <td class="ta-l" :colspan="page.footSpanLeft">{{ page.instruction }}</td>
                <td
                  v-if="page.footSpanLbl > 0"
                  class="meta-lbl foot-lbl-wide"
                  :colspan="page.footSpanLbl"
                >备注</td>
                <td
                  v-if="page.footSpanRight > 0"
                  class="ta-l"
                  :colspan="page.footSpanRight"
                >{{ page.remark }}</td>
              </tr>
              <tr class="foot-tr">
                <td colspan="2" class="meta-lbl">主管：</td>
                <td class="ta-l" :colspan="page.footSpanLeft">{{ page.supervisorName }}</td>
                <td
                  v-if="page.footSpanLbl > 0"
                  class="meta-lbl foot-lbl-wide"
                  :colspan="page.footSpanLbl"
                >检验员</td>
                <td
                  v-if="page.footSpanRight > 0"
                  class="ta-l"
                  :colspan="page.footSpanRight"
                >{{ page.inspectorName }}</td>
              </tr>
            </tbody>
          </table>
          <div class="sheet-legend">
            <span v-for="(lg, li) in page.legend" :key="'lg-' + li">{{ lg }}　　</span>
          </div>
          <div class="sheet-doc-line">
            <span>单据编号：{{ page.docNo }}　版次：{{ page.version }}</span>
          </div>
        </div>
      </div>
      <div v-else-if="pages.length" class="print-preview-frame">
        <div
          v-for="(page, pIdx) in pages"
          :key="'page-' + pIdx"
          class="ipqc-patrol-sheet is-preview"
        >
          <div class="sheet-company">{{ page.companyName }}</div>
          <div class="sheet-title">{{ page.reportTitle }}</div>

          <!-- 无边框头栏 -->
          <div class="sheet-meta-line">
            <span>机台号：{{ page.machineNo }}</span>
            <span>生产日期：{{ page.prodDateLabel }}</span>
          </div>

          <table class="sheet-table">
            <colgroup>
              <col class="col-station" />
              <col class="col-point" />
              <col
                v-for="slot in page.timeSlots"
                :key="'cg-' + slot.key"
                class="col-slot"
              />
            </colgroup>
            <tbody>
              <!-- 派单行：派单占工站同宽列；右侧内嵌表分格；高度只随工单行数，不被表格撑高 -->
              <tr class="meta-order-tr" :style="{ height: dispatchRowHeight(page) + 'px' }">
                <td class="meta-lbl left-lbl col-station">派单</td>
                <td :colspan="page.colTotal - 1" class="meta-order-wrap">
                  <table class="meta-inner">
                    <colgroup>
                      <col class="mi-dispatch" />
                      <col class="mi-prod-lbl" />
                      <col class="mi-code" />
                      <col class="mi-prod-lbl" />
                      <col class="mi-prod-lbl" />
                      <col class="mi-lbl-qty" />
                      <col class="mi-qty" />
                      <col class="mi-lbl-qty" />
                      <col class="mi-qty" />
                    </colgroup>
                    <tbody>
                      <tr>
                        <td class="meta-val"><span class="dispatch-text" v-html="page.dispatchHtml"></span></td>
                        <td class="meta-lbl meta-prod-lbl">产品名称</td>
                        <td class="meta-val meta-code">{{ page.productName }}</td>
                        <td class="meta-lbl">生产数量</td>
                        <td class="meta-val">{{ page.qtyText }}</td>
                        <td class="meta-lbl">不良数</td>
                        <td class="meta-val">{{ page.defectQty }}</td>
                        <td class="meta-lbl">不良率</td>
                        <td class="meta-val">{{ page.defectRate }}</td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>

              <!-- 表头：工站二字横排；数据工站名仍竖排 -->
              <tr class="th-tr">
                <th :rowspan="page.headerRowspan" class="col-station th-station-h left-lbl">工站</th>
                <th :rowspan="page.headerRowspan" class="col-point">检验重点</th>
                <th :colspan="page.qualityColspan">品质不良记录</th>
              </tr>
              <tr class="th-tr">
                <th
                  v-for="slot in page.timeSlots"
                  :key="'h-' + slot.key"
                  class="col-slot"
                >{{ slot.label }}</th>
              </tr>

              <tr
                v-for="(row, rIdx) in page.rows"
                :key="'r-' + pIdx + '-' + rIdx"
                class="data-tr"
                :class="{ 'is-empty': row.isEmpty, 'is-pad': row.isPad, 'is-stretch': row.isStretch }"
              >
                <td
                  v-if="row.showStation"
                  class="col-station station-v left-lbl"
                  :rowspan="row.stationRowspan"
                >{{ row.stationName }}</td>
                <td class="col-point">{{ row.itemName }}</td>
                <td
                  v-for="slot in page.timeSlots"
                  :key="'c-' + rIdx + '-' + slot.key"
                  class="col-slot"
                >{{ row.cells[slot.key] || '' }}</td>
              </tr>

              <!-- 异常/改善 -->
              <tr class="foot-tr foot-abnormal">
                <td colspan="2" class="cell-center">作业异常人员</td>
                <td
                  v-for="slot in page.timeSlots"
                  :key="'ab-' + slot.key"
                  class="col-slot"
                ></td>
              </tr>
              <tr class="foot-tr foot-improve">
                <td colspan="2" class="cell-center">改善措施及处置方式</td>
                <td
                  v-for="slot in page.timeSlots"
                  :key="'im-' + slot.key"
                  class="col-slot"
                ></td>
              </tr>

              <!-- 材料：确认与说明同宽左列，标签可换行；右侧异常记录+空格 -->
              <tr class="foot-tr foot-material">
                <td class="cell-center mat-side left-lbl">材料确认</td>
                <td :colspan="page.matContentSpan" class="mat-content ta-l">
                  <div
                    v-for="(m, mi) in page.materials"
                    :key="'m-' + mi"
                    class="mat-line"
                  >{{ m.InventoryCode }} {{ m.InventoryName }}</div>
                </td>
                <td class="cell-center mat-side">材料异常记录</td>
                <td :colspan="page.matEmptySpan" class="mat-empty"></td>
              </tr>

              <!-- 说明：标签横排 -->
              <tr
                v-for="(line, i) in page.instructions"
                :key="'ins-' + i"
                class="foot-tr foot-notes"
              >
                <td
                  v-if="i === 0"
                  class="cell-center notes-side left-lbl"
                  :rowspan="page.instructions.length"
                >说明</td>
                <td :colspan="page.colTotal - 1" class="ta-l notes-body">{{ i + 1 }}.{{ line }}</td>
              </tr>
            </tbody>
          </table>

          <div class="sheet-sign-line">
            <span class="sign-left">主管：</span>
            <span class="sign-right">检验员：{{ page.inspectorName }}</span>
          </div>
          <div class="sheet-doc-line">
            <span>单据编号：{{ page.docNo }}　版次：{{ page.version }}</span>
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
import {
  IPQC_PATROL_DAILY_TEMPLATES,
  getIpqcPatrolDailyTemplate,
  USE_DEMO_DATA,
} from '@/config/print/ipqcPatrolDailyTemplates'

/**
 * 单页内容区高度（与首检一致：@page 上下各 8mm → A4 297 − 16 = 281mm）
 * 空行按剩余高度动态计算；派单多工单换行会抬高派单行，必须计入预算。
 */
const PX_PER_MM = 96 / 25.4
const SHEET_CONTENT_HEIGHT_PX = 281 * PX_PER_MM
const ROW_HEIGHT_PX = 22
/** 派单号每行约占高度（工单号不折行，仅 <br> 换行） */
const DISPATCH_LINE_PX = 12
/** 表外：公司名 + 标题 + 机台日期 + 签名 + 单据号 */
const OUTSIDE_TABLE_PX = 110
/** 表内固定（不含派单行）：表头两行44 + 异常22 + 改善60 + 材料48 */
const TABLE_FIXED_EXCEPT_DISPATCH_PX = 44 + 22 + 60 + 48
/** 防裁切安全余量（含末行 stretch 零头） */
const FILL_SAFETY_PX = 24
const VALUE_BOOLEAN = 1000
const VALUE_NUMERIC = 2000

function dispatchBlockPx(dispatchLineCount) {
  const n = Math.max(Number(dispatchLineCount) || 1, 1)
  return Math.max(ROW_HEIGHT_PX, n * DISPATCH_LINE_PX + 4)
}

/** 本页最多可放多少检验行（含工站补空，不含空行） */
function maxDataRowsPerPage(instructionCount, dispatchLineCount = 1) {
  const notesPx = ROW_HEIGHT_PX * Math.max(Number(instructionCount) || 0, 0)
  const tableFixed = dispatchBlockPx(dispatchLineCount) + TABLE_FIXED_EXCEPT_DISPATCH_PX
  const budget = SHEET_CONTENT_HEIGHT_PX - OUTSIDE_TABLE_PX - tableFixed - notesPx - FILL_SAFETY_PX
  return Math.max(1, Math.floor(budget / ROW_HEIGHT_PX))
}

/** 按剩余高度计算应补空行数（可多条） */
function calcEmptyRowCount(dataRowCount, instructionCount, dispatchLineCount = 1) {
  const maxRows = maxDataRowsPerPage(instructionCount, dispatchLineCount)
  return Math.max(0, maxRows - Math.max(Number(dataRowCount) || 0, 0))
}

/** 同时段明细：全合格 OK；有不合格则条数；无判定或全未出结果为空 */
function cellFromResults(results) {
  if (!results || !results.length) return ''
  const failCount = results.filter((r) => Number(r) === -1).length
  if (failCount > 0) return String(failCount)
  const allPass = results.every((r) => Number(r) === 1)
  return allPass ? 'OK' : ''
}

const SHEET_CSS = `
* { box-sizing: border-box; }
body { margin: 0; padding: 0; background: #fff; }
.ipqc-patrol-sheet {
  /* 边距与首检对齐：预览/屏显用 padding 6mm 7mm；打印改用 @page 8mm 7mm */
  width: 210mm;
  min-height: 297mm;
  margin: 0;
  padding: 6mm 7mm;
  color: #000;
  font-size: 12px;
  font-family: "SimSun", "Songti SC", "Microsoft YaHei", serif;
  line-height: 1.3;
  background: #fff;
  page-break-after: always;
  page-break-inside: avoid;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  overflow: hidden;
}
.ipqc-patrol-sheet:last-child { page-break-after: auto; }
.sheet-company { text-align: center; font-size: 18px; flex: 0 0 auto; }
.sheet-title { text-align: center; font-size: 15px; margin: 2px 0 3px; flex: 0 0 auto; }
.sheet-meta-line {
  display: flex;
  justify-content: space-between;
  margin-bottom: 2px;
  flex: 0 0 auto;
  font-size: 12px;
}
.sheet-table {
  /*
   * 禁止 flex/height 把表格撑满：否则 Chrome 打印会把剩余高度摊到派单行，
   * 造成「两个工单号」那一行被拉成异常高。撑满一页只靠 fillEmpty 补空行。
   */
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  flex: 0 0 auto;
  height: auto;
}
.sheet-table th, .sheet-table td {
  border: 1px solid #000;
  padding: 1px 3px;
  vertical-align: middle;
  box-sizing: border-box;
}
.sheet-table th { text-align: center; font-weight: normal; background: transparent; }
.col-station, .left-lbl { width: 34px; text-align: center; }
.col-point { width: 155px; word-break: break-all; }
.col-slot { text-align: center; font-size: 12px; }
.meta-order-tr > td.col-station {
  padding: 1px 2px !important;
  vertical-align: middle;
  height: auto;
}
.meta-order-tr td.meta-order-wrap {
  padding: 0 !important;
  vertical-align: middle;
  height: auto;
}
.meta-inner {
  width: 100%;
  height: auto;
  border-collapse: collapse;
  table-layout: fixed;
}
.meta-inner td {
  border: 1px solid #000;
  border-top: none;
  border-bottom: none;
  height: 22px;
  padding: 1px 2px !important;
  vertical-align: middle;
  font-size: 12px;
  line-height: 1.2;
  box-sizing: border-box;
}
.meta-inner td:first-child { border-left: none; }
.meta-inner td:last-child { border-right: none; }
.meta-inner .mi-dispatch { width: 22%; }
.meta-inner .mi-prod-lbl { width: 9%; }
.meta-inner .mi-code { width: 26%; }
.meta-inner .mi-lbl-qty { width: 7%; }
.meta-inner .mi-qty { width: 8%; }
.meta-lbl {
  text-align: center;
  white-space: nowrap;
  padding: 1px 2px;
  font-size: 12px;
}
.meta-prod-lbl {
  white-space: nowrap;
  letter-spacing: 0;
  overflow: visible;
}
.meta-val {
  text-align: left;
  vertical-align: middle;
  font-size: 12px;
}
.meta-code {
  word-break: break-all;
}
/* 表头「工站」二字横排 */
.th-station-h {
  writing-mode: horizontal-tb;
  text-orientation: mixed;
  letter-spacing: 0;
  white-space: nowrap;
  text-align: center;
  vertical-align: middle;
  padding: 2px 1px;
}
/* 数据行工站名竖排 */
.station-v {
  writing-mode: vertical-rl;
  text-orientation: upright;
  letter-spacing: 2px;
  text-align: center;
  white-space: nowrap;
  word-break: keep-all;
  overflow: hidden;
}
.dispatch-text {
  white-space: pre;
  word-break: keep-all;
  overflow-wrap: normal;
  line-height: 1.25;
  font-size: 11px;
  display: block;
  overflow: hidden;
}
.ta-l { text-align: left; }
.ta-c { text-align: center; }
.cell-center { text-align: center; vertical-align: middle; }
.th-tr th { height: 22px !important; font-size: 12px; box-sizing: border-box;}
.data-tr td { height: 22px !important; box-sizing: border-box; }
.data-tr.is-pad td { height: 22px !important; }
.data-tr.is-empty td { height: 22px !important; }
.data-tr.is-stretch td { height: 22px !important; }
.foot-abnormal td { height: 22px !important; font-size: 12px; }
.foot-improve td { height: 60px !important; font-size: 12px; }
.foot-material td { height: 48px !important; vertical-align: top; }
.mat-side {
  vertical-align: middle !important;
  white-space: normal;
  word-break: break-all;
  line-height: 1.2;
  font-size: 12px;
}
.mat-content {
  vertical-align: top;
  font-size: 12px;
  white-space: normal;
  word-break: break-all;
}
.mat-empty { min-width: 36px; }
.mat-line { line-height: 1.3; }
.notes-side {
  width: 34px;
  vertical-align: middle !important;
  white-space: normal;
  word-break: break-all;
  line-height: 1.2;
  font-size: 12px;
}
.notes-body {
  vertical-align: middle;
  font-size: 12px;
  padding: 1px 4px !important;
  height: 22px !important;
  max-height: 22px;
  white-space: normal;
  word-break: break-all;
}
.foot-notes td { height: 22px !important; max-height: 22px; }
.sheet-sign-line {
  display: flex;
  justify-content: space-between;
  margin-top: 4px;
  padding: 0 40px 0 20px;
  flex: 0 0 auto;
  font-size: 12px;
}
.sheet-doc-line {
  display: flex;
  justify-content: flex-end;
  margin-top: 3px;
  flex: 0 0 auto;
  font-size: 12px;
}
.sheet-legend { margin-top: 6px; font-size: 11px; flex: 0 0 auto; }
.is-stamp-patrol {
  width: 297mm;
  min-height: 210mm;
}
.is-stamp-patrol .stamp-title-line {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  margin: 2px 0 4px;
  min-height: 22px;
  flex: 0 0 auto;
}
.is-stamp-patrol .stamp-title-text {
  font-size: 15px;
  text-align: center;
}
.is-stamp-patrol .stamp-shift {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  font-size: 12px;
  white-space: nowrap;
}
.is-stamp-patrol .stamp-table { font-size: 12px; }
.is-stamp-patrol .stamp-head-lbl td,
.is-stamp-patrol .stamp-head-val td {
  text-align: center;
  vertical-align: middle;
  font-size: 12px;
  height: 22px !important;
  min-height: 22px;
  box-sizing: border-box;
}
.is-stamp-patrol .stamp-patrol-cell {
  text-align: center;
  vertical-align: middle;
  white-space: nowrap;
  font-size: 12px;
}
.is-stamp-patrol .col-station { width: 28px; }
.is-stamp-patrol .stamp-dim-col,
.is-stamp-patrol .col-point {
  width: 118px;
}
.is-stamp-patrol .col-sn {
  text-align: center;
  font-size: 12px;
  padding: 1px 2px;
}
.is-stamp-patrol .data-tr .col-sn,
.is-stamp-patrol .foot-tr .col-sn,
.is-stamp-patrol .cell-wrap {
  font-size: 10px;
}
.is-stamp-patrol .cell-wrap {
  white-space: normal !important;
  word-break: break-all;
  overflow-wrap: anywhere;
  line-height: 1.15;
}
.is-stamp-patrol .dim-label {
  text-align: left;
  padding: 1px 3px !important;
  vertical-align: middle;
}
.is-stamp-patrol .dim-label-inner {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 3px;
  line-height: 1.15;
}
.is-stamp-patrol .dim-label-main {
  white-space: nowrap;
  font-size: 12px;
}
.is-stamp-patrol .dim-tol-single {
  white-space: nowrap;
  font-size: 12px;
}
.is-stamp-patrol .dim-tol-stack {
  display: inline-flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  line-height: 1.1;
  font-size: 12px;
}
.is-stamp-patrol .dim-tol-line {
  display: block;
  white-space: nowrap;
}
.is-stamp-patrol .dyn-label {
  text-align: center;
  vertical-align: middle;
  font-size: 12px;
}
.is-stamp-patrol .th-tr td,
.is-stamp-patrol .data-tr td,
.is-stamp-patrol .foot-tr td {
  height: 22px !important;
  min-height: 22px;
  vertical-align: middle;
  box-sizing: border-box;
  font-size: 12px;
}
.is-stamp-patrol .stamp-corner { text-align: center; }
.is-stamp-patrol .judge-cell { text-align: center; }
.is-stamp-patrol .judge-cell .chk { margin-right: 12px; }
.is-stamp-patrol .foot-lbl-wide { text-align: center; white-space: nowrap; }
.is-stamp-patrol .sheet-legend { margin-top: 6px; font-size: 12px; }
.is-stamp-patrol .station-v {
  writing-mode: vertical-rl; text-orientation: upright; letter-spacing: 2px;
  white-space: nowrap; text-align: center;
}
@media print {
  /* 与首检一致：纸边距走 @page，sheet 自身不再叠 padding */
  @page { size: A4 portrait; margin: 8mm 7mm; }
  body { margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .ipqc-patrol-sheet {
    width: auto;
    max-width: 100%;
    height: auto;
    min-height: 0;
    margin: 0;
    padding: 0;
  }
}
`

export default {
  name: 'IpqcPatrolDailyPrintDialog',
  data() {
    return {
      innerVisible: false,
      loading: false,
      printing: false,
      templates: IPQC_PATROL_DAILY_TEMPLATES,
      templateId: IPQC_PATROL_DAILY_TEMPLATES[0] ? IPQC_PATROL_DAILY_TEMPLATES[0].id : '',
      printModel: null,
      pages: [],
      isDemo: false,
      /** 演示：one=一页数据，two=两页数据 */
      demoPageMode: 'one',
      queryForm: {
        inventoryId: '',
        inventoryCode: '',
        machineNo: '',
        workShiftId: null,
        reportDate: '',
      },
      shiftOptions: [],
      inventoryFilters: [{ FieldName: 'IsSelf', FieldValues: [true], Operator: 'Equals' }],
    }
  },
  computed: {
    canPrint() {
      return !!this.printModel && this.pages.length > 0 && !this.loading && !this.printing
    },
  },
  methods: {
    open() {
      this.innerVisible = true
      this.printModel = null
      this.pages = []
      this.isDemo = false
      if (!this.templateId && this.templates.length) {
        this.templateId = this.templates[0].id
      }
      this.$nextTick(() => {
        this.loadShiftOptions()
      })
    },
    loadShiftOptions() {
      return this.$http.post('/api/MasterData/GetWorkShiftList', JSON.stringify({})).then((res) => {
        this.shiftOptions = res.status === 200
          ? (res.data.Collection || res.data || [])
          : []
        if (!this.shiftOptions.length) {
          this.$message.warning(this.$t('UI.请先配置班次'))
        }
      }).catch(() => {
        this.shiftOptions = []
        this.$message.warning(this.$t('UI.请先配置班次'))
      })
    },
    onPreview() {
      const f = this.queryForm
      if (!this.templateId || !(f.inventoryId || f.inventoryCode) || !String(f.machineNo || '').trim()
        || f.workShiftId == null || f.workShiftId === '' || !f.reportDate) {
        this.$message.warning(this.$t('UI.请完善导出条件'))
        return
      }
      if (USE_DEMO_DATA) this.loadDemo()
      else this.loadAndBuild()
    },
    /** 演示：业务数据本地造，班次走真实接口 */
    loadDemo() {
      this.isDemo = true
      this.loading = true
      const reportDate = this.queryForm.reportDate || this.$moment().format('YYYY-MM-DD')
      this.$http.post('/api/MasterData/GetWorkShiftList', JSON.stringify({})).then((shiftRes) => {
        const shifts = shiftRes.status === 200
          ? (shiftRes.data.Collection || shiftRes.data || [])
          : []
        const shift = this.resolveSelectedShift(shifts)
        if (!shift) {
          this.loading = false
          this.$message.warning(this.$t('UI.请先配置班次'))
          return
        }
        const timeSlots = this.buildTimeSlots(reportDate, shift)
        if (!timeSlots.length) {
          this.loading = false
          this.$message.warning(this.$t('UI.请先配置班次'))
          return
        }
        this.printModel = this.buildDemoPrintModel(reportDate, timeSlots, [shift], this.demoPageMode)
        this.applyTemplateToModel()
        this.pages = this.buildPages(this.printModel)
        this.loading = false
        this.$message.info('当前为演示数据（班次已用真实配置），看完请将 USE_DEMO_DATA 改回 false')
      }).catch(() => {
        this.loading = false
        this.$message.warning(this.$t('UI.请先配置班次'))
      })
    },
    onDemoPageModeChange() {
      if (!this.isDemo || !this.printModel) return
      const slots = this.printModel.timeSlots || []
      const shifts = this.printModel.rawShifts || []
      if (!slots.length) return
      this.printModel = this.buildDemoPrintModel(
        this.printModel.reportDate,
        slots,
        shifts,
        this.demoPageMode
      )
      this.applyTemplateToModel()
      this.pages = this.buildPages(this.printModel)
    },
    buildDemoPrintModel(reportDate, timeSlots, rawShifts, pageMode) {
      const fillSlots = (valsByIndex) => {
        const cells = {}
        timeSlots.forEach((s, i) => {
          if (valsByIndex[i] != null && valsByIndex[i] !== '') cells[s.key] = valsByIndex[i]
        })
        return cells
      }
      // 只填前 2 个时段，其余留空，便于看出空格子
      const partial = (v) => timeSlots.map((_, i) => (i < 2 ? v : ''))
      const row = (stationName, itemName, v) => ({
        stationName,
        itemName,
        cells: fillSlots(partial(v)),
      })
      // 一页演示（约 12 项，打印时由 fillEmpty 补空行）
      let itemRows = [
        row('清线确认', '机台有无上一批遗留材料', '无'),
        row('清线确认', '机台送料盘及角落', '无'),
        row('清线确认', '不良盒内是否有物料', '无'),
        row('气压转速', '标准0.5-0.6MPa=5KG-6KG', 'ok'),
        row('气压转速', '机器转速是否调至高档', 'ok'),
        row('气压转速', '扭力是否符合SOP', 'ok'),
        row('点检表确认', '作业员是否有自检设备', '有'),
        row('点检表确认', '结果是否填入点检表', '有'),
        row('点检表确认', '作业员是否点检批头', '有'),
        row('扭力检查', '3Kgf.cm锁紧不可转动', 'ok'),
        row('扭力检查', '10Kgf.cm锁紧可转动', 'ok'),
        row('装脚', '端子脚有无歪斜/断脚', '无'),
      ]
      // 两页演示：追加项目，但仍留空时段 + 末页由 fillEmpty 补空行
      if (pageMode === 'two') {
        itemRows = itemRows.concat([
          row('装脚', '端子脚高度是否一致', 'ok'),
          row('装脚', '端子脚有无歪斜或过压', '无'),
          row('锁螺丝', '目视螺丝变色/毛刺', '无'),
          row('锁螺丝', '锁付时不可伤本体', 'ok'),
          row('装针', '针脚有无弯曲', '无'),
          row('装针', '针长是否一致', 'ok'),
          row('外观检验', '壳体有无划伤', '无'),
          row('外观检验', '壳体有无毛刺', '无'),
          row('外观检验', '色差是否合格', 'ok'),
          row('尺寸检查', '总长是否在公差内', 'ok'),
          row('尺寸检查', '宽度是否在公差内', 'ok'),
          row('功能测试', '通断测试是否合格', 'ok'),
          row('功能测试', '绝缘测试是否合格', 'ok'),
          row('清洁确认', '工作台面是否清洁', '有'),
          row('清洁确认', '治具是否清洁', '有'),
          row('包装确认', '包装数量是否正确', 'ok'),
          row('包装确认', '外箱标签是否正确', 'ok'),
        ])
      }
      const m = this.$moment(reportDate)
      return {
        companyName: '',
        reportTitle: '',
        docNo: '',
        version: '',
        instructions: [],
        machineNo: pageMode === 'two' ? '36#' : '35#',
        prodDateLabel: `${m.format('YY')}年${m.format('M')}月${m.format('D')}日`,
        dispatchLines: ['HMA-20072300063', 'HMA700828071'],
        dispatchHtml: 'HMA-20072300063<br/>HMA700828071',
        productName: pageMode === 'two' ? 'AT21 EV38-36' : 'AT21 EV38-35',
        qtyText: '60/40',
        defectQty: pageMode === 'two' ? 3 : 2,
        defectRate: pageMode === 'two' ? '3%' : '2%',
        timeSlots,
        itemRows,
        materials: [
          { InventoryCode: 'BT01-21ANS', InventoryName: '壳体' },
          { InventoryCode: 'CT03-21M', InventoryName: '螺钉 脚' },
          { InventoryCode: 'PN-8801', InventoryName: '端子' },
        ],
        reportDate,
        rawShifts: rawShifts || [],
      }
    },
    onClosed() {
      this.printModel = null
      this.pages = []
      this.isDemo = false
      this.loading = false
      this.printing = false
      this.queryForm = {
        inventoryId: '',
        inventoryCode: '',
        machineNo: '',
        workShiftId: null,
        reportDate: '',
      }
      this.shiftOptions = []
    },
    onTemplateChange() {
      if (!this.printModel) return
      const source = this.printModel._source
      const shift = (this.printModel.rawShifts || [])[0] || this.resolveSelectedShift()
      const reportDate = this.printModel.reportDate || (source && source.reportDate)
      const rawShifts = this.printModel.rawShifts || (shift ? [shift] : [])
      if (reportDate && shift) {
        const slots = this.buildTimeSlots(reportDate, shift)
        if (slots.length) {
          if (this.isDemo) {
            this.printModel = this.buildDemoPrintModel(
              reportDate,
              slots,
              rawShifts,
              this.demoPageMode
            )
          } else if (source) {
            // 必须整模映射；否则切模板后 _source 丢失会导致 stamp/daily 结构错乱
            this.printModel = this.mapPrintModel({
              ...source,
              timeSlots: slots,
              rawShifts,
            })
            this.printModel._source = source
          } else {
            this.printModel.timeSlots = slots
          }
        }
      }
      this.applyTemplateToModel()
      this.pages = this.buildPages(this.printModel)
    },
    applyTemplateToModel() {
      const tpl = getIpqcPatrolDailyTemplate(this.templateId)
      if (!tpl || !this.printModel) return
      this.printModel.layout = tpl.layout || 'daily-auto'
      this.printModel.companyName = tpl.companyName
      this.printModel.reportTitle = tpl.reportTitle
      this.printModel.docNo = tpl.docNo
      this.printModel.version = tpl.version
      this.printModel.instructions = (tpl.instructions || []).slice()
      this.printModel.legend = (tpl.legend || []).slice()
      this.printModel.dimRowNames = (tpl.dimRows || []).slice()
      this.printModel.sampleSnCount = Number(tpl.sampleSnCount) || 5
    },
    escapeHtml(str) {
      return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
    },
    /** 派单行高度：只随工单换行数，避免被表格剩余高度撑开 */
    dispatchRowHeight(page) {
      const n = page && page.dispatchLineCount
        ? page.dispatchLineCount
        : String((page && page.dispatchHtml) || '').split(/<br\s*\/?>/i).filter(Boolean).length
      return dispatchBlockPx(n)
    },
    normalizeTime(val) {
      if (val == null || val === '') return '00:00:00'
      const s = String(val).trim()
      const parts = s.split(':')
      if (parts.length === 1) return `${parts[0].padStart(2, '0')}:00:00`
      if (parts.length === 2) return `${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}:00`
      return parts.slice(0, 3).map((p) => String(p).padStart(2, '0')).join(':')
    },
    resolveSelectedShift(shiftList) {
      const list = Array.isArray(shiftList) && shiftList.length
        ? shiftList
        : (this.shiftOptions || [])
      const id = this.queryForm && this.queryForm.workShiftId
      if (id == null || id === '') return null
      return list.find((s) => String(s.WorkShiftId != null ? s.WorkShiftId : s.Id) === String(id)) || null
    },
    buildShiftWindow(reportDate, shift) {
      if (!reportDate || !shift) return null
      const startTime = this.normalizeTime(shift.StartTime)
      const endTime = this.normalizeTime(shift.EndTime)
      const isCrossDay = Number(shift.IsCrossDay) === 1
      const start = this.$moment(`${reportDate} ${startTime}`, 'YYYY-MM-DD HH:mm:ss')
      let end = this.$moment(`${reportDate} ${endTime}`, 'YYYY-MM-DD HH:mm:ss')
      if (isCrossDay || !end.isAfter(start)) end = end.clone().add(1, 'day')
      if (!start.isValid() || !end.isValid()) return null
      return {
        startMs: start.valueOf(),
        endMs: end.valueOf(),
        startText: start.format('YYYY-MM-DD HH:mm:ss'),
        endText: end.format('YYYY-MM-DD HH:mm:ss'),
      }
    },
    buildTimeSlots(reportDate, shift) {
      const window = this.buildShiftWindow(reportDate, shift)
      if (!window) return []
      const start = this.$moment(window.startMs)
      const end = this.$moment(window.endMs)
      const slots = []
      let cursor = start.clone()
      let i = 0
      while (cursor.isBefore(end)) {
        let slotEnd = cursor.clone().add(2, 'hours')
        if (slotEnd.isAfter(end)) slotEnd = end.clone()
        const startMs = cursor.valueOf()
        const endMs = slotEnd.valueOf()
        slots.push({
          key: `s_${i}_${startMs}`,
          label: `${cursor.format('HH:mm')}-${slotEnd.format('HH:mm')}`,
          startMs,
          endMs,
          ranges: [{ startMs, endMs }],
        })
        if (!slotEnd.isAfter(cursor)) break
        cursor = slotEnd
        i += 1
      }
      return slots
    },
    findSlotKey(slots, generatedAt) {
      if (!generatedAt || !slots.length) return null
      const t = this.$moment(generatedAt).valueOf()
      if (Number.isNaN(t)) return null
      for (let i = 0; i < slots.length; i++) {
        const slot = slots[i]
        const ranges = slot.ranges && slot.ranges.length
          ? slot.ranges
          : [{ startMs: slot.startMs, endMs: slot.endMs }]
        const isLastSlot = i === slots.length - 1
        for (let r = 0; r < ranges.length; r++) {
          const rg = ranges[r]
          const isLast = isLastSlot && r === ranges.length - 1
          if (t >= rg.startMs && (t < rg.endMs || (isLast && t <= rg.endMs))) {
            return slot.key
          }
        }
      }
      return null
    },
    clearPrintPreview() {
      this.printModel = null
      this.pages = []
    },
    failPrintPreview(message, asError) {
      this.clearPrintPreview()
      this.loading = false
      if (asError) this.$message.error(message)
      else this.$message.warning(message)
    },
    loadAndBuild() {
      const machineNo = String(this.queryForm.machineNo || '').trim()
      const inventoryCode = String(this.queryForm.inventoryCode || '').trim()
      const reportDate = this.queryForm.reportDate
      const shift = this.resolveSelectedShift()
      const shiftWindow = this.buildShiftWindow(reportDate, shift)
      if (!machineNo || !inventoryCode || !reportDate) {
        this.failPrintPreview(this.$t('UI.暂无数据'))
        return
      }
      if (!shift || !shiftWindow) {
        this.failPrintPreview(this.$t('UI.请先配置班次'))
        return
      }

      const timeSlots = this.buildTimeSlots(reportDate, shift)
      if (!timeSlots.length) {
        this.failPrintPreview(this.$t('UI.请先配置班次'))
        return
      }

      this.loading = true
      // 列表接口无机台参数：按产品+日期拉回后前端再筛 MachineNo
      // 日期口径用 InspOrderDate；跨天班次仍把 endDate 扩到窗结束日，避免后端若按创建时间裁切时漏单
      const endDate = this.$moment(shiftWindow.endMs).format('YYYY-MM-DD')
      const listParams = {
        startDate: reportDate,
        endDate,
        orderStatus: 200,
        inventoryCode,
      }
      const qs = Object.keys(listParams)
        .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(listParams[k])}`)
        .join('&')

      Promise.all([
        this.$http.post(`/api/QualityMgmt/GetPatrolInspOrderList?${qs}`, '{}'),
        this.$http.post('/api/QualityMgmt/GetInspItemTypeList', JSON.stringify({
          sortConditions: [{ FieldName: 'InspItemTypeName', Operator: 'ASC' }],
        })),
      ]).then(([listRes, typeRes]) => {
        if (listRes.status !== 200) {
          this.failPrintPreview(this.resMessage(listRes), true)
          return
        }
        const rawList = Array.isArray(listRes.data) ? listRes.data : ((listRes.data && listRes.data.Collection) || [])
        const orders = rawList.filter((o) => {
          if (String(o.MachineNo || '').trim() !== machineNo) return false
          if (String(o.InventoryCode || '') !== inventoryCode) return false
          if (!o.InspOrderDate) return false
          return this.$moment(o.InspOrderDate).format('YYYY-MM-DD') === reportDate
        })
        if (!orders.length) {
          this.failPrintPreview(this.$t('UI.暂无数据'))
          return
        }

        const typeList = typeRes.status === 200
          ? (Array.isArray(typeRes.data) ? typeRes.data : ((typeRes.data && typeRes.data.Collection) || []))
          : []
        const typeNameMap = {}
        typeList.forEach((t) => {
          typeNameMap[t.InspItemTypeId] = t.InspItemTypeName
        })

        const sipCache = {}
        const detailPromises = orders.map((o) => this.loadOrderWithSip(o.InspOrderId, sipCache))
        Promise.all(detailPromises).then((details) => {
          const enrichedOrders = orders.map((o, idx) => ({
            ...o,
            ...(details[idx] || {}),
          }))
          this.resolveMfgOrderIds(enrichedOrders).then((withMfg) => {
            this.loadMaterials(withMfg).then((materials) => {
              this.printModel = this.mapPrintModel({
                machineNo,
                inventoryCode,
                reportDate,
                orders: withMfg,
                timeSlots,
                typeNameMap,
                materials,
                rawShifts: [shift],
              })
              this.printModel._source = {
                machineNo,
                inventoryCode,
                reportDate,
                orders: withMfg,
                typeNameMap,
                materials,
              }
              this.applyTemplateToModel()
              this.pages = this.buildPages(this.printModel)
              this.loading = false
            }).catch(() => {
              this.failPrintPreview(this.$t('UI.打印失败'), true)
            })
          }).catch(() => {
            this.failPrintPreview(this.$t('UI.打印失败'), true)
          })
        }).catch(() => {
          this.failPrintPreview(this.$t('UI.打印失败'), true)
        })
      }).catch(() => {
        this.failPrintPreview(this.$t('UI.暂无数据'), true)
      })
    },
    loadOrderWithSip(inspOrderId, sipCache) {
      const cache = sipCache || {}
      return this.$http.get('/api/QualityMgmt/GetPatrolInspOrderById', { id: inspOrderId }).then((res) => {
        if (res.status !== 200 || !res.data) return { InspOrderDetail: [] }
        const data = res.data
        const details = data.InspOrderDetail || []
        if (!data.SipId) {
          return { ...data, InspOrderDetail: details }
        }
        const sipId = data.SipId
        if (!cache[sipId]) {
          cache[sipId] = this.$http.get('/api/QualityMgmt/GetSipById', { id: sipId }).then((sipRes) => {
            return sipRes.status === 200 ? sipRes.data : null
          }).catch(() => null)
        }
        return cache[sipId].then((sip) => {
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
              ValuePrecision: d.ValuePrecision != null ? d.ValuePrecision : (item.ValuePrecision || 0),
              NominalValue: d.NominalValue != null ? d.NominalValue : item.NominalValue,
              LslValue: d.LslValue != null ? d.LslValue : item.LslValue,
              UslValue: d.UslValue != null ? d.UslValue : item.UslValue,
              MeasurementDevice: d.MeasurementDevice != null && d.MeasurementDevice !== ''
                ? d.MeasurementDevice
                : (item.MeasurementDevice || ''),
            }
          })
          return {
            ...data,
            InspOrderDetail: merged,
            MfgOrderId: data.MfgOrderId,
            SourceId: data.SourceId,
            MfgOrderNo: data.MfgOrderNo || '',
          }
        })
      }).catch(() => ({ InspOrderDetail: [] }))
    },
    // 后端 decimal 默认 0，不能当作已有工单数量（与 Order.vue loadIpqcWorkOrderEditById 一致）
    hasRealWorkOrderQty(qty) {
      return qty != null && qty !== '' && Number(qty) !== 0
    },
    resolveMfgOrderIds(orders) {
      const woCache = {}
      const tasks = orders.map((o) => {
        const hasQty = this.hasRealWorkOrderQty(o.WorkOrderQty)
        if (o.MfgOrderId && hasQty) return Promise.resolve(o)
        if (!o.SourceId) return Promise.resolve(o)
        const sourceId = o.SourceId
        if (!woCache[sourceId]) {
          woCache[sourceId] = this.$http.get('/api/OrderMgmt/GetWorkOrderById', { id: sourceId }).then((woRes) => {
            return (woRes.status === 200 && woRes.data) ? woRes.data : null
          }).catch(() => null)
        }
        return woCache[sourceId].then((wo) => {
          if (!wo) return o
          return {
            ...o,
            MfgOrderId: wo.MfgOrderId || o.MfgOrderId,
            MfgOrderNo: o.MfgOrderNo || wo.MfgOrderNo || '',
            WorkOrderQty: hasQty
              ? o.WorkOrderQty
              : (wo.Qty != null ? wo.Qty : null),
          }
        })
      })
      return Promise.all(tasks)
    },
    loadMaterials(orders) {
      const ids = []
      const seen = {}
      orders.forEach((o) => {
        const id = o.MfgOrderId
        if (!id || seen[id]) return
        seen[id] = true
        ids.push(id)
      })
      if (!ids.length) {
        this.$message.warning(this.$t('UI.未解析到生产订单材料确认为空'))
        return Promise.resolve([])
      }
      let anyFailed = false
      const reqs = ids.map((mfgOrderId) => {
        const sortFilter = {
          sortConditions: [{ FieldName: 'Id', Operator: 'ASC' }],
          filterConditions: [
            { FieldName: 'MfgOrderId', FieldValues: [mfgOrderId], Operator: 'Equals' },
          ],
        }
        return this.$http.post('/api/RawMaterialMgmt/GetMaterialRequirementList', JSON.stringify(sortFilter))
          .then((res) => {
            if (res.status !== 200) {
              anyFailed = true
              return []
            }
            const data = res.data
            return Array.isArray(data) ? data : ((data && data.Collection) || [])
          })
          .catch(() => {
            anyFailed = true
            return []
          })
      })
      return Promise.all(reqs).then((lists) => {
        const map = {}
        const result = []
        lists.flat().forEach((m) => {
          const code = m.InventoryCode || ''
          const name = m.InventoryName || ''
          const key = `${code}||${name}`
          if (!code && !name) return
          if (map[key]) return
          map[key] = true
          result.push({ InventoryCode: code, InventoryName: name })
        })
        if (anyFailed) {
          this.$message.warning(this.$t('UI.材料数据可能不完整或为空'))
        }
        return result
      })
    },
    mapPrintModel(args) {
      const tpl = getIpqcPatrolDailyTemplate(this.templateId)
      if (tpl && tpl.layout === 'stamp-patrol') {
        return this.mapStampPatrolModel(args, tpl)
      }
      return this.mapDailyAutoModel(args)
    },
    formatByPrecision(val, precision) {
      if (val === '' || val == null) return ''
      const n = typeof val === 'number' ? val : Number(val)
      if (Number.isNaN(n)) return String(val)
      const p = Number(precision)
      const digits = Number.isFinite(p) && p >= 0 ? Math.floor(p) : 0
      return n.toFixed(digits)
    },
    formatTolAbs(v) {
      if (!Number.isFinite(v)) return ''
      const rounded = Math.round(Math.abs(v) * 1e6) / 1e6
      let s = String(rounded)
      if (s.indexOf('e') >= 0 || s.indexOf('E') >= 0) {
        s = Math.abs(v).toFixed(6).replace(/\.?0+$/, '')
      }
      return s
    },
    formatSignedTol(v) {
      if (!Number.isFinite(v)) return ''
      if (Math.abs(v) < 1e-9) return ''
      const s = this.formatTolAbs(v)
      return v > 0 ? `+${s}` : `-${s}`
    },
    /** 由 标准值/USL/LSL 算偏差：0 视为无；同幅 ±XX；单侧只写一侧；两侧不同则两行 */
    formatTolerance(item) {
      if (!item) return ''
      const nom = item.NominalValue
      const lsl = item.LslValue
      const usl = item.UslValue
      const hasN = nom !== '' && nom != null && !Number.isNaN(Number(nom))
      const hasL = lsl !== '' && lsl != null && !Number.isNaN(Number(lsl))
      const hasU = usl !== '' && usl != null && !Number.isNaN(Number(usl))
      if (!hasN || (!hasL && !hasU)) return ''
      const n = Number(nom)
      let plus = hasU ? Number(usl) - n : null
      let minus = hasL ? Number(lsl) - n : null
      if (plus != null && Math.abs(plus) < 1e-9) plus = null
      if (minus != null && Math.abs(minus) < 1e-9) minus = null
      if (plus == null && minus == null) return ''
      if (plus != null && minus != null) {
        if (Math.abs(Math.abs(plus) - Math.abs(minus)) < 1e-9) {
          return `±${this.formatTolAbs(plus)}`
        }
        return `${this.formatSignedTol(plus)}\n${this.formatSignedTol(minus)}`
      }
      if (plus != null) return this.formatSignedTol(plus)
      return this.formatSignedTol(minus)
    },
    /** A–N 格：主文案 + 公差（不等公差右侧叠两行，与主文案垂直居中） */
    formatStampDimLabel(name, meta) {
      const n = name != null ? String(name) : ''
      if (!meta) {
        return { labelMain: n, tolText: '', tolLines: [] }
      }
      const nom = meta.NominalValue != null && meta.NominalValue !== '' ? String(meta.NominalValue) : ''
      const tol = this.formatTolerance(meta)
      const labelMain = [n + ':', nom].filter((x) => x !== '').join(' ') || n
      if (!tol) {
        return { labelMain, tolText: '', tolLines: [] }
      }
      if (tol.indexOf('\n') >= 0) {
        return {
          labelMain,
          tolText: '',
          tolLines: tol.split('\n').filter(Boolean),
        }
      }
      return { labelMain, tolText: tol, tolLines: [] }
    },
    formatStampDetailCell(detail) {
      if (!detail) return ''
      const vt = detail.ValueType
      const isBool = vt == VALUE_BOOLEAN || vt == String(VALUE_BOOLEAN)
      if (isBool) {
        if (Number(detail.InspResult) === -1) return 'NG'
        if (Number(detail.InspResult) === 1) return 'OK'
        return ''
      }
      if (detail.InspItemValue == null || detail.InspItemValue === '') return ''
      return this.formatByPrecision(detail.InspItemValue, detail.ValuePrecision)
    },
    mapStampPatrolModel({ machineNo, inventoryCode, reportDate, orders, timeSlots, typeNameMap, materials, rawShifts }, tpl) {
      const sorted = orders.slice().sort((a, b) => {
        const ta = a.GeneratedAt ? this.$moment(a.GeneratedAt).valueOf() : 0
        const tb = b.GeneratedAt ? this.$moment(b.GeneratedAt).valueOf() : 0
        return ta - tb
      })
      const snCount = Number(tpl.sampleSnCount) || 5
      const dimNames = (tpl.dimRows && tpl.dimRows.length)
        ? tpl.dimRows.slice()
        : ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N']
      const dimSet = {}
      dimNames.forEach((n) => { dimSet[n] = true })

      const leafCols = []
      ;(timeSlots || []).forEach((slot) => {
        for (let sn = 1; sn <= snCount; sn++) {
          leafCols.push({
            key: `${slot.key}__${sn}`,
            slotKey: slot.key,
            sn,
          })
        }
      })

      // itemKey -> { name, typeId, stationName, inspItemSn, valueType, precision, limits, byLeaf }
      const itemMap = {}
      sorted.forEach((o) => {
        const slotKey = this.findSlotKey(timeSlots, o.GeneratedAt)
        if (!slotKey) return
        ;(o.InspOrderDetail || []).forEach((d) => {
          const vt = d.ValueType
          const isBool = vt == VALUE_BOOLEAN || vt == String(VALUE_BOOLEAN)
          const isNum = vt == VALUE_NUMERIC || vt == String(VALUE_NUMERIC)
          if (!isBool && !isNum) return
          const name = d.InspItemName != null ? String(d.InspItemName) : ''
          if (!name) return
          const typeId = d.InspItemType
          const key = `${typeId}||${name}`
          if (!itemMap[key]) {
            itemMap[key] = {
              key,
              typeId,
              stationName: typeNameMap[typeId] || (typeId != null ? String(typeId) : ''),
              itemName: name,
              inspItemSn: d.InspItemSn != null ? d.InspItemSn : 0,
              valueType: vt,
              valuePrecision: d.ValuePrecision || 0,
              NominalValue: d.NominalValue,
              LslValue: d.LslValue,
              UslValue: d.UslValue,
              byLeaf: {},
            }
          }
          const sn = Number(d.InspSn)
          if (!Number.isFinite(sn) || sn < 1 || sn > snCount) return
          const leafKey = `${slotKey}__${sn}`
          if (itemMap[key].byLeaf[leafKey] != null) return
          itemMap[key].byLeaf[leafKey] = d
        })
      })

      const makeCells = (entry) => {
        const cells = {}
        leafCols.forEach((leaf) => {
          const d = entry && entry.byLeaf ? entry.byLeaf[leaf.key] : null
          cells[leaf.key] = this.formatStampDetailCell(d)
        })
        return cells
      }

      const byName = {}
      Object.values(itemMap).forEach((it) => {
        if (!byName[it.itemName]) byName[it.itemName] = it
      })

      const dimRows = dimNames.map((name) => {
        const entry = byName[name] || null
        const label = this.formatStampDimLabel(name, entry)
        return {
          itemName: name,
          labelMain: label.labelMain,
          tolText: label.tolText,
          tolLines: label.tolLines,
          cells: makeCells(entry),
        }
      })

      const dynRows = Object.values(itemMap)
        .filter((it) => !dimSet[it.itemName])
        .sort((a, b) => {
          const sa = String(a.stationName).localeCompare(String(b.stationName), 'zh')
          if (sa !== 0) return sa
          return (a.inspItemSn || 0) - (b.inspItemSn || 0)
        })
        .map((it) => ({
          itemName: it.itemName,
          cells: makeCells(it),
        }))

      const judgeCells = {}
      leafCols.forEach((leaf) => {
        const results = []
        Object.values(itemMap).forEach((it) => {
          const d = it.byLeaf[leaf.key]
          if (!d || d.InspResult == null || d.InspResult === '') return
          results.push(Number(d.InspResult))
        })
        judgeCells[leaf.key] = cellFromResults(results)
      })

      const mfgNos = []
      const seenNo = {}
      sorted.forEach((o) => {
        const no = o.MfgOrderNo || ''
        if (!no || seenNo[no]) return
        seenNo[no] = true
        mfgNos.push(no)
      })

      let judgePass = false
      let judgeFail = false
      sorted.forEach((o) => {
        const r = Number(o.InspResult)
        if (r === 1) judgePass = true
        if (r === -1) judgeFail = true
      })
      if (judgeFail) judgePass = false

      const first = sorted[0] || {}
      const last = sorted[sorted.length - 1] || {}
      const m = this.$moment(reportDate)
      const inspDateLabel = m.isValid()
        ? `${m.format('YY')}年${m.format('M')}月${m.format('D')}日`
        : reportDate

      return {
        layout: 'stamp-patrol',
        companyName: '',
        reportTitle: '',
        docNo: '',
        version: '',
        legend: [],
        instructions: [],
        machineNo,
        inventoryCode: first.InventoryCode || inventoryCode || '',
        productName: first.InventoryName || first.ProductName || first.InventoryCode || inventoryCode || '',
        inspDateLabel,
        dispatchNo: mfgNos.join('/'),
        material: '',
        cavityNo: last.Qty != null && last.Qty !== '' ? last.Qty : (first.Qty != null && first.Qty !== '' ? first.Qty : ''),
        timeSlots: timeSlots || [],
        leafCols,
        sampleSnCount: snCount,
        dimRows,
        dynRows,
        judgeCells,
        judgePass,
        judgeFail,
        finalJudge: '',
        instruction: '',
        supervisorName: '',
        inspectorName: last.CreatedByName || '',
        remark: last.Memo || '',
        materials: materials || [],
        reportDate,
        rawShifts: rawShifts || [],
      }
    },
    mapDailyAutoModel({ machineNo, inventoryCode, reportDate, orders, timeSlots, typeNameMap, materials, rawShifts }) {
      const sorted = orders.slice().sort((a, b) => {
        const ta = a.GeneratedAt ? this.$moment(a.GeneratedAt).valueOf() : 0
        const tb = b.GeneratedAt ? this.$moment(b.GeneratedAt).valueOf() : 0
        return ta - tb
      })

      // 派单 / 生产数量：按 MfgOrderNo 首次出现；数量取已解析工单 Qty，同号不累加（不用检验样本 Qty）
      const mfgEntries = []
      const mfgIndex = {}
      sorted.forEach((o) => {
        const no = o.MfgOrderNo || ''
        if (!no) return
        if (mfgIndex[no] != null) return
        mfgIndex[no] = mfgEntries.length
        const rawQty = this.hasRealWorkOrderQty(o.WorkOrderQty) ? o.WorkOrderQty : o.OrderQty
        mfgEntries.push({
          mfgOrderNo: no,
          qty: this.hasRealWorkOrderQty(rawQty) ? Number(rawQty) : '',
        })
      })
      const dispatchLines = mfgEntries.map((e) => e.mfgOrderNo)
      const qtyText = mfgEntries.map((e) => e.qty).join('/')

      let sumQty = 0
      let sumDefect = 0
      sorted.forEach((o) => {
        const q = Number(o.Qty) || 0
        const qualified = Number(o.QualifiedQty) || 0
        sumQty += q
        sumDefect += Math.max(q - qualified, 0)
      })
      const defectRate = sumQty > 0
        ? `${((sumDefect / sumQty) * 100).toFixed(2).replace(/\.?0+$/, '')}%`
        : '0%'

      const m = this.$moment(reportDate)
      const prodDateLabel = m.isValid()
        ? `${m.format('YY')}年${m.format('M')}月${m.format('D')}日`
        : reportDate

      const itemMap = {}
      sorted.forEach((o) => {
        const slotKey = this.findSlotKey(timeSlots, o.GeneratedAt)
          ; (o.InspOrderDetail || []).forEach((d) => {
            const vt = d.ValueType
            const isBool = vt == VALUE_BOOLEAN || vt == String(VALUE_BOOLEAN)
            const isNum = vt == VALUE_NUMERIC || vt == String(VALUE_NUMERIC)
            if (!isBool && !isNum) return
            const typeId = d.InspItemType
            const name = d.InspItemName || ''
            const key = `${typeId}||${name}`
            if (!itemMap[key]) {
              itemMap[key] = {
                key,
                typeId,
                stationName: typeNameMap[typeId] || (typeId != null ? String(typeId) : ''),
                itemName: name,
                inspItemSn: d.InspItemSn != null ? d.InspItemSn : 0,
                slotResults: {},
              }
            }
            if (!slotKey) return
            if (!itemMap[key].slotResults[slotKey]) itemMap[key].slotResults[slotKey] = []
            itemMap[key].slotResults[slotKey].push(d.InspResult)
          })
      })

      const itemRows = Object.values(itemMap)
        .sort((a, b) => {
          const sa = a.stationName.localeCompare(b.stationName, 'zh')
          if (sa !== 0) return sa
          return (a.inspItemSn || 0) - (b.inspItemSn || 0)
        })
        .map((row) => {
          const cells = {}
          timeSlots.forEach((s) => {
            const results = (row.slotResults && row.slotResults[s.key]) || []
            cells[s.key] = cellFromResults(results)
          })
          return {
            stationName: row.stationName,
            itemName: row.itemName,
            cells,
          }
        })

      const first = sorted[0] || {}
      const last = sorted[sorted.length - 1] || {}
      return {
        layout: 'daily-auto',
        companyName: '',
        reportTitle: '',
        docNo: '',
        version: '',
        instructions: [],
        machineNo,
        prodDateLabel,
        dispatchLines,
        dispatchHtml: dispatchLines.map((x) => this.escapeHtml(x)).join('<br/>'),
        productName: first.InventoryCode || inventoryCode || '',
        qtyText,
        inspectorName: last.CreatedByName || '',
        defectQty: sumDefect,
        defectRate,
        timeSlots,
        itemRows,
        materials: materials || [],
        reportDate,
        rawShifts: rawShifts || [],
      }
    },
    isStampPage(page) {
      return !!(page && page.layout === 'stamp-patrol' && page.headSpans)
    },
    stampHeadSpan(page, key) {
      const spans = (page && page.headSpans) || this.computeStampHeadSpans(8)
      const n = Number(spans[key])
      return Number.isFinite(n) && n > 0 ? n : 1
    },
    calcTableSpans(slotCount) {
      const n = Math.max(Number(slotCount) || 0, 1)
      const qualityColspan = n
      const colTotal = 2 + qualityColspan
      // 材料确认 1 列（与说明同宽）；异常记录 1 列；右侧空格
      let matEmptySpan = Math.max(1, Math.min(2, Math.floor(n / 3) || 1))
      if (colTotal - 2 - matEmptySpan < 1) matEmptySpan = Math.max(1, colTotal - 3)
      const matContentSpan = Math.max(1, colTotal - 2 - matEmptySpan)
      return {
        colTotal,
        qualityColspan,
        matContentSpan,
        matEmptySpan,
      }
    },
    /** 工站竖排不换行：按字数抬高 rowspan，右边不够则补空行 */
    padRowsByStationHeight(itemRows) {
      const groups = []
      let cur = null
        ; (itemRows || []).forEach((row) => {
          if (!cur || cur.stationName !== row.stationName) {
            cur = { stationName: row.stationName, rows: [] }
            groups.push(cur)
          }
          cur.rows.push(row)
        })
      const out = []
      groups.forEach((g) => {
        const nameLen = Array.from(String(g.stationName || '')).length
        const need = Math.max(g.rows.length, nameLen || 1)
        g.rows.forEach((r) => out.push(r))
        for (let i = g.rows.length; i < need; i++) {
          out.push({
            stationName: g.stationName,
            itemName: '',
            cells: {},
            isPad: true,
          })
        }
      })
      return out
    },
    buildPages(model, options = {}) {
      if (!model) return []
      if (model.layout === 'stamp-patrol') {
        return this.buildStampPages(model)
      }
      // 预览默认不分页（整份连续）；打印传 paginate:true
      const paginate = options.paginate === true
      const timeSlots = model.timeSlots || []
      const spans = this.calcTableSpans(timeSlots.length)
      const paddedAll = this.padRowsByStationHeight(model.itemRows || [])
      const instructionCount = (model.instructions || []).length
      const dispatchLineCount = Math.max(
        (model.dispatchLines && model.dispatchLines.length) || 0,
        String(model.dispatchHtml || '').split(/<br\s*\/?>/i).filter(Boolean).length,
        1
      )
      const rowsPerPage = maxDataRowsPerPage(instructionCount, dispatchLineCount)
      const headerRowspan = 2
      const pages = []
      const makePage = (slice) => {
        const rows = this.withStationRowspan(slice)
        return {
          layout: model.layout || 'daily-auto',
          companyName: model.companyName,
          reportTitle: model.reportTitle,
          docNo: model.docNo,
          version: model.version,
          instructions: model.instructions || [],
          machineNo: model.machineNo,
          prodDateLabel: model.prodDateLabel,
          dispatchHtml: model.dispatchHtml,
          dispatchLineCount,
          productName: model.productName,
          qtyText: model.qtyText,
          inspectorName: model.inspectorName || '',
          defectQty: model.defectQty,
          defectRate: model.defectRate,
          timeSlots,
          materials: model.materials,
          rows,
          headerRowspan,
          ...spans,
        }
      }
      const fillEmpty = (slice) => {
        const dataCount = slice.filter((r) => !r.isEmpty).length
        const needEmpty = calcEmptyRowCount(dataCount, instructionCount, dispatchLineCount)
        let emptyCount = slice.filter((r) => r.isEmpty).length
        while (emptyCount < needEmpty) {
          slice.push({ stationName: '', itemName: '', cells: {}, isEmpty: true })
          emptyCount += 1
        }
        slice.forEach((r) => { if (r.isEmpty) r.isStretch = false })
        for (let k = slice.length - 1; k >= 0; k--) {
          if (slice[k].isEmpty) {
            slice[k].isStretch = true
            break
          }
        }
        return slice
      }
      // 预览：整份连续一页；打印才按行数分页
      if (!paginate || paddedAll.length <= rowsPerPage) {
        pages.push(makePage(fillEmpty(paddedAll.slice())))
        return pages
      }
      let i = 0
      while (i < paddedAll.length) {
        let end = Math.min(i + rowsPerPage, paddedAll.length)
        if (end < paddedAll.length) {
          const nameAt = paddedAll[end].stationName
          let groupStart = end
          while (
            groupStart > i
            && !paddedAll[groupStart - 1].isEmpty
            && paddedAll[groupStart - 1].stationName === nameAt
          ) {
            groupStart -= 1
          }
          if (groupStart > i) {
            end = groupStart
          } else {
            let groupEnd = end
            while (
              groupEnd < paddedAll.length
              && !paddedAll[groupEnd].isEmpty
              && paddedAll[groupEnd].stationName === nameAt
            ) {
              groupEnd += 1
            }
            end = groupEnd
          }
        }
        // 剩余很少则并入本页，避免出现「只剩一行扭力」的末页
        if (paddedAll.length - end > 0 && paddedAll.length - end <= 4) {
          end = paddedAll.length
        }
        if (end <= i) end = Math.min(i + 1, paddedAll.length)
        const slice = fillEmpty(paddedAll.slice(i, end))
        pages.push(makePage(slice))
        i = end
      }
      if (!pages.length) {
        pages.push(makePage(fillEmpty([])))
      }
      return pages
    },
    buildStampPages(model) {
      const leafCols = model.leafCols || []
      const leafN = leafCols.length
      const totalCols = 2 + leafN
      const headSpans = this.computeStampHeadSpans(totalCols)
      // 底栏：批示/主管：占左2列；中间值 | 备注/检验员(标签加宽) | 右侧值
      const foot = this.computeStampFootSpans(leafN)
      return [{
        layout: 'stamp-patrol',
        companyName: model.companyName,
        reportTitle: model.reportTitle,
        docNo: model.docNo,
        version: model.version,
        legend: model.legend || [],
        inspDateLabel: model.inspDateLabel,
        dispatchNo: model.dispatchNo,
        productName: model.productName,
        inventoryCode: model.inventoryCode,
        machineNo: model.machineNo,
        material: model.material || '',
        cavityNo: model.cavityNo || '',
        timeSlots: model.timeSlots || [],
        leafCols,
        sampleSnCount: model.sampleSnCount || 5,
        dimRows: model.dimRows || [],
        dynRows: model.dynRows || [],
        judgeCells: model.judgeCells || {},
        judgePass: !!model.judgePass,
        judgeFail: !!model.judgeFail,
        finalJudge: model.finalJudge || '',
        instruction: model.instruction || '',
        supervisorName: model.supervisorName || '',
        inspectorName: model.inspectorName || '',
        remark: model.remark || '',
        headSpans,
        footSpanLeft: foot.left,
        footSpanLbl: foot.lbl,
        footSpanRight: foot.right,
      }]
    },
    /** 头两行 8 格 colspan，合计 = 整表列数（2 + 时段子列） */
    computeStampHeadSpans(totalCols) {
      const total = Math.max(Number(totalCols) || 8, 8)
      // 品名偏宽，其余偏短（含巡检）
      const weights = [10, 13, 26, 13, 8, 8, 10, 12]
      const sumW = weights.reduce((a, b) => a + b, 0)
      const spans = weights.map((w) => Math.max(1, Math.round((total * w) / sumW)))
      let diff = total - spans.reduce((a, b) => a + b, 0)
      spans[2] = Math.max(1, spans[2] + diff)
      return {
        date: spans[0],
        dispatch: spans[1],
        name: spans[2],
        code: spans[3],
        machine: spans[4],
        mat: spans[5],
        cavity: spans[6],
        patrol: spans[7],
      }
    },
    /** 底栏数据列：左值 + 宽标签 + 右值 = leafN */
    computeStampFootSpans(leafN) {
      const n = Math.max(Number(leafN) || 0, 0)
      if (n <= 0) return { left: 1, lbl: 1, right: 1 }
      if (n === 1) return { left: 1, lbl: 0, right: 0 }
      if (n === 2) return { left: 1, lbl: 1, right: 0 }
      // 备注/检验员标签加宽；右侧值也留足；中间值略窄
      let lbl = Math.max(2, Math.round(n * 0.18))
      let right = Math.max(2, Math.round(n * 0.42))
      let left = n - lbl - right
      if (left < 1) {
        left = 1
        const rest = n - 1
        lbl = Math.max(2, Math.floor(rest * 0.35))
        right = rest - lbl
      }
      return { left, lbl, right }
    },
    withStationRowspan(rows) {
      const result = rows.map((r) => ({
        ...r,
        showStation: true,
        stationRowspan: 1,
      }))
      let i = 0
      while (i < result.length) {
        const name = result[i].stationName
        if (result[i].isEmpty || !name) {
          result[i].showStation = true
          result[i].stationRowspan = 1
          i += 1
          continue
        }
        let j = i + 1
        while (j < result.length && !result[j].isEmpty && result[j].stationName === name) j += 1
        result[i].showStation = true
        result[i].stationRowspan = j - i
        for (let k = i + 1; k < j; k++) {
          result[k].showStation = false
          result[k].stationRowspan = 1
        }
        i = j
      }
      return result
    },
    buildPageHtml(page) {
      if (page.layout === 'stamp-patrol') {
        return this.buildStampPageHtml(page)
      }
      const slots = page.timeSlots || []
      const singleHeaders = slots.map((x) =>
        `<th class="col-slot">${this.escapeHtml(x.label)}</th>`
      ).join('')
      const slotCells = (row) => slots.map((x) => {
        const text = row ? this.escapeHtml(row.cells[x.key] || '') : ''
        return `<td class="col-slot">${text}</td>`
      }).join('')
      const bodyRows = page.rows.map((row) => {
        const stationTd = row.showStation
          ? `<td class="col-station station-v left-lbl" rowspan="${row.stationRowspan}">${this.escapeHtml(row.stationName)}</td>`
          : ''
        const emptyCls = `${row.isEmpty ? ' is-empty' : ''}${row.isPad ? ' is-pad' : ''}${row.isStretch ? ' is-stretch' : ''}`
        return `<tr class="data-tr${emptyCls}">${stationTd}<td class="col-point">${this.escapeHtml(row.itemName)}</td>${slotCells(row)}</tr>`
      }).join('')
      const emptySlotCells = slotCells(null)
      const materials = (page.materials || []).map((m) =>
        `<div class="mat-line">${this.escapeHtml(m.InventoryCode)} ${this.escapeHtml(m.InventoryName)}</div>`
      ).join('')
      const ins = page.instructions || []
      const noteRows = ins.map((line, i) => {
        const side = i === 0
          ? `<td class="cell-center notes-side left-lbl" rowspan="${ins.length}">说明</td>`
          : ''
        return `<tr class="foot-tr foot-notes">${side}<td colspan="${page.colTotal - 1}" class="ta-l notes-body">${i + 1}.${this.escapeHtml(line)}</td></tr>`
      }).join('')
      const cols = slots.map(() => '<col class="col-slot" />').join('')
      const metaH = dispatchBlockPx(page.dispatchLineCount || 1)
      const metaRow = [
        `<tr class="meta-order-tr" style="height:${metaH}px">`,
        '<td class="meta-lbl left-lbl col-station">派单</td>',
        `<td colspan="${page.colTotal - 1}" class="meta-order-wrap">`,
        '<table class="meta-inner"><colgroup>',
        '<col class="mi-dispatch" />',
        '<col class="mi-prod-lbl" /><col class="mi-code" />',
        '<col class="mi-prod-lbl" /><col class="mi-prod-lbl" />',
        '<col class="mi-lbl-qty" /><col class="mi-qty" />',
        '<col class="mi-lbl-qty" /><col class="mi-qty" />',
        '</colgroup><tbody><tr>',
        `<td class="meta-val"><span class="dispatch-text">${page.dispatchHtml}</span></td>`,
        `<td class="meta-lbl meta-prod-lbl">产品名称</td><td class="meta-val meta-code">${this.escapeHtml(page.productName)}</td>`,
        `<td class="meta-lbl">生产数量</td><td class="meta-val">${this.escapeHtml(page.qtyText)}</td>`,
        `<td class="meta-lbl">不良数</td><td class="meta-val">${this.escapeHtml(page.defectQty)}</td>`,
        `<td class="meta-lbl">不良率</td><td class="meta-val">${this.escapeHtml(page.defectRate)}</td>`,
        '</tr></tbody></table></td></tr>',
      ].join('')
      const headerRows = [
        `<tr class="th-tr"><th rowspan="${page.headerRowspan}" class="col-station th-station-h left-lbl">工站</th>`,
        `<th rowspan="${page.headerRowspan}" class="col-point">检验重点</th>`,
        `<th colspan="${page.qualityColspan}">品质不良记录</th></tr>`,
        `<tr class="th-tr">${singleHeaders}</tr>`,
      ].join('')
      return [
        '<div class="ipqc-patrol-sheet">',
        `<div class="sheet-company">${this.escapeHtml(page.companyName)}</div>`,
        `<div class="sheet-title">${this.escapeHtml(page.reportTitle)}</div>`,
        '<div class="sheet-meta-line">',
        `<span>机台号：${this.escapeHtml(page.machineNo)}</span>`,
        `<span>生产日期：${this.escapeHtml(page.prodDateLabel)}</span>`,
        '</div>',
        '<table class="sheet-table"><colgroup>',
        '<col class="col-station" /><col class="col-point" />',
        cols,
        '</colgroup><tbody>',
        metaRow,
        headerRows,
        bodyRows,
        `<tr class="foot-tr foot-abnormal"><td colspan="2" class="cell-center">作业异常人员</td>${emptySlotCells}</tr>`,
        `<tr class="foot-tr foot-improve"><td colspan="2" class="cell-center">改善措施及处置方式</td>${emptySlotCells}</tr>`,
        `<tr class="foot-tr foot-material"><td class="cell-center mat-side left-lbl">材料确认</td>`,
        `<td colspan="${page.matContentSpan}" class="mat-content ta-l">${materials}</td>`,
        '<td class="cell-center mat-side">材料异常记录</td>',
        `<td colspan="${page.matEmptySpan}" class="mat-empty"></td></tr>`,
        noteRows,
        '</tbody></table>',
        `<div class="sheet-sign-line"><span class="sign-left">主管：</span><span class="sign-right">检验员：${this.escapeHtml(page.inspectorName || '')}</span></div>`,
        `<div class="sheet-doc-line"><span>单据编号：${this.escapeHtml(page.docNo)}　版次：${this.escapeHtml(page.version)}</span></div>`,
        '</div>',
      ].join('')
    },
    buildStampPageHtml(page) {
      const slots = page.timeSlots || []
      const leafCols = page.leafCols || []
      const snCount = page.sampleSnCount || 5
      const slotHeads = slots.map((s) =>
        `<td class="col-slot" colspan="${snCount}">${this.escapeHtml(s.label)}</td>`
      ).join('')
      const snHeads = leafCols.map((l) => `<td class="col-sn">${l.sn}</td>`).join('')
      const dimRows = (page.dimRows || []).map((row, ri) => {
        const side = ri === 0
          ? `<td class="station-v left-lbl" rowspan="${page.dimRows.length}">尺寸检验</td>`
          : ''
        const cells = leafCols.map((l) =>
          `<td class="col-sn cell-wrap">${this.escapeHtml(row.cells[l.key] || '')}</td>`
        ).join('')
        let tolHtml = ''
        if (row.tolLines && row.tolLines.length) {
          tolHtml = `<span class="dim-tol-stack">${row.tolLines.map((tl) =>
            `<span class="dim-tol-line">${this.escapeHtml(tl)}</span>`
          ).join('')}</span>`
        } else if (row.tolText) {
          tolHtml = `<span class="dim-tol-single">${this.escapeHtml(row.tolText)}</span>`
        }
        const label = `<div class="dim-label-inner"><span class="dim-label-main">${this.escapeHtml(row.labelMain || row.itemName || '')}</span>${tolHtml}</div>`
        return `<tr class="data-tr">${side}<td class="col-point dim-label">${label}</td>${cells}</tr>`
      }).join('')
      const dynRows = (page.dynRows || []).map((row) => {
        const cells = leafCols.map((l) =>
          `<td class="col-sn cell-wrap">${this.escapeHtml(row.cells[l.key] || '')}</td>`
        ).join('')
        return `<tr class="data-tr"><td class="col-point dyn-label" colspan="2">${this.escapeHtml(row.itemName)}</td>${cells}</tr>`
      }).join('')
      const leafN = leafCols.length
      const judgeCells = leafCols.map((l) =>
        `<td class="col-sn cell-wrap">${this.escapeHtml((page.judgeCells && page.judgeCells[l.key]) || '')}</td>`
      ).join('')
      const footLeft = page.footSpanLeft || 1
      const footLbl = page.footSpanLbl || 0
      const footRight = page.footSpanRight || 0
      let footInstr = `<tr class="foot-tr"><td colspan="2" class="cell-center">批示</td>`
        + `<td class="ta-l" colspan="${footLeft}">${this.escapeHtml(page.instruction || '')}</td>`
      let footSign = `<tr class="foot-tr"><td colspan="2" class="meta-lbl">主管：</td>`
        + `<td class="ta-l" colspan="${footLeft}">${this.escapeHtml(page.supervisorName || '')}</td>`
      if (footLbl > 0) {
        footInstr += `<td class="meta-lbl foot-lbl-wide" colspan="${footLbl}">备注</td>`
        footSign += `<td class="meta-lbl foot-lbl-wide" colspan="${footLbl}">检验员</td>`
      }
      if (footRight > 0) {
        footInstr += `<td class="ta-l" colspan="${footRight}">${this.escapeHtml(page.remark || '')}</td>`
        footSign += `<td class="ta-l" colspan="${footRight}">${this.escapeHtml(page.inspectorName || '')}</td>`
      }
      footInstr += '</tr>'
      footSign += '</tr>'
      const legend = (page.legend || []).map((x) => this.escapeHtml(x)).join('　　')
      const hs = page.headSpans || this.computeStampHeadSpans(2 + leafN)
      return [
        '<div class="ipqc-patrol-sheet is-stamp-patrol">',
        `<div class="sheet-company">${this.escapeHtml(page.companyName)}</div>`,
        '<div class="stamp-title-line">',
        `<span class="stamp-title-text">□${this.escapeHtml(page.reportTitle)}</span>`,
        '<span class="stamp-shift">班别：□白班□夜班</span>',
        '</div>',
        '<table class="sheet-table stamp-table"><colgroup>',
        '<col class="col-station" /><col class="col-point stamp-dim-col" />',
        leafCols.map(() => '<col class="col-sn" />').join(''),
        '</colgroup><tbody>',
        '<tr class="stamp-head-lbl">',
        `<td class="meta-lbl" colspan="${hs.date}">检验日期</td>`,
        `<td class="meta-lbl" colspan="${hs.dispatch}">派单号</td>`,
        `<td class="meta-lbl" colspan="${hs.name}">品名</td>`,
        `<td class="meta-lbl" colspan="${hs.code}">料号</td>`,
        `<td class="meta-lbl" colspan="${hs.machine}">机台</td>`,
        `<td class="meta-lbl" colspan="${hs.mat}">材质</td>`,
        `<td class="meta-lbl" colspan="${hs.cavity}">模穴号</td>`,
        `<td class="stamp-patrol-cell" colspan="${hs.patrol}" rowspan="2">巡检□</td>`,
        '</tr>',
        '<tr class="stamp-head-val">',
        `<td class="meta-val" colspan="${hs.date}">${this.escapeHtml(page.inspDateLabel)}</td>`,
        `<td class="meta-val" colspan="${hs.dispatch}">${this.escapeHtml(page.dispatchNo)}</td>`,
        `<td class="meta-val" colspan="${hs.name}">${this.escapeHtml(page.productName)}</td>`,
        `<td class="meta-val" colspan="${hs.code}">${this.escapeHtml(page.inventoryCode)}</td>`,
        `<td class="meta-val" colspan="${hs.machine}">${this.escapeHtml(page.machineNo)}</td>`,
        `<td class="meta-val" colspan="${hs.mat}">${this.escapeHtml(page.material || '')}</td>`,
        `<td class="meta-val" colspan="${hs.cavity}">${this.escapeHtml(page.cavityNo || '')}</td>`,
        '</tr>',
        `<tr class="th-tr"><td class="stamp-corner" colspan="2" rowspan="2">项目</td>${slotHeads}</tr>`,
        `<tr class="th-tr">${snHeads}</tr>`,
        dimRows,
        dynRows,
        `<tr class="foot-tr"><td colspan="2" class="cell-center">判定</td>${judgeCells}</tr>`,
        `<tr class="foot-tr"><td colspan="2" class="cell-center">最终判定</td>`,
        `<td colspan="${leafN}" class="ta-c judge-cell">`,
        `<span class="chk">${page.judgePass ? '☑' : '□'} 合格</span>`,
        `<span class="chk">${page.judgeFail ? '☑' : '□'} 不合格</span>`,
        '<span class="chk">□ 挑选</span><span class="chk">□ 重工</span></td></tr>',
        footInstr,
        footSign,
        '</tbody></table>',
        `<div class="sheet-legend">${legend}</div>`,
        `<div class="sheet-doc-line"><span>单据编号：${this.escapeHtml(page.docNo)}　版次：${this.escapeHtml(page.version)}</span></div>`,
        '</div>',
      ].join('')
    },
    doPrint() {
      if (!this.canPrint) return
      this.printing = true
      // 打印时再分页；预览保持整份连续（与完工入库一致）
      const printPages = this.buildPages(this.printModel, { paginate: true })
      const isStamp = this.printModel && this.printModel.layout === 'stamp-patrol'
      // 冲压表宽，默认横向；CSS @page 会决定浏览器打印对话框的纸张方向默认值
      const printCss = isStamp
        ? SHEET_CSS.replace(
          '@page { size: A4 portrait; margin: 8mm 7mm; }',
          '@page { size: A4 landscape; margin: 8mm 7mm; }'
        )
        : SHEET_CSS
      const html = [
        '<!DOCTYPE html><html><head><meta charset="utf-8">',
        `<style>${printCss}</style></head><body>`,
        printPages.map((p) => this.buildPageHtml(p)).join(''),
        '</body></html>',
      ].join('')
      const iframe = document.createElement('iframe')
      // 冲压横向 297×210；其它纵向 210×297
      const iframeBox = isStamp
        ? 'position:fixed;left:-10000px;top:0;width:297mm;height:210mm;border:0;visibility:hidden;'
        : 'position:fixed;left:-10000px;top:0;width:210mm;height:297mm;border:0;visibility:hidden;'
      iframe.setAttribute('style', iframeBox)
      document.body.appendChild(iframe)
      const doc = iframe.contentDocument || iframe.contentWindow.document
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
        }, 300)
      } catch (e) {
        cleanup()
        this.$message.error(this.$t('UI.打印失败'))
      }
    },
    resMessage(res) {
      if (!res) return this.$t('UI.暂无数据')
      if (typeof res.data === 'string' && res.data) return res.data
      if (res.data && res.data.Message) return res.data.Message
      return this.$t('UI.暂无数据')
    },
  },
}
</script>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  gap: 8px;
  margin-bottom: 10px;
  overflow-x: auto;
  min-height: 28px;
}
.toolbar-label {
  white-space: nowrap;
  flex: 0 0 auto;
  line-height: 28px;
  height: 28px;
}
.toolbar .t-search-out1 {
  float: none;
  margin-right: 0;
  min-width: 0;
  height: 28px;
}
.toolbar-template {
  width: 220px;
  flex: 0 0 220px;
}
.toolbar-inventory {
  width: 180px;
  flex: 0 0 180px;
}
.toolbar-machine {
  width: 110px;
  flex: 0 0 110px;
}
.toolbar-shift {
  width: 120px;
  flex: 0 0 120px;
}
.toolbar-date {
  width: 140px;
  flex: 0 0 140px;
}
.toolbar-template :deep(.el-select),
.toolbar-shift :deep(.el-select),
.toolbar-machine :deep(.el-input) {
  width: 100%;
}
/* 与 main.css / search.less 一致：筛选控件 28px；日期用 el-date-editor 定高 */
.toolbar :deep(.el-select__wrapper),
.toolbar :deep(.el-input__wrapper) {
  min-height: 28px !important;
  height: 28px !important;
  padding-top: 0;
  padding-bottom: 0;
  box-sizing: border-box;
}
.toolbar :deep(.el-date-editor.el-input),
.toolbar :deep(.el-date-editor.el-input__wrapper),
.toolbar :deep(.el-date-editor .el-input__wrapper) {
  height: 28px !important;
  min-height: 28px !important;
  width: 140px !important;
}
.toolbar :deep(.el-input__inner) {
  height: 26px !important;
  line-height: 26px !important;
}
.toolbar-preview-btn {
  height: 28px;
  padding: 0 12px;
  margin: 0;
  line-height: 26px;
  flex: 0 0 auto;
}
.print-preview-wrap {
  flex: 1 1 auto;
  min-height: 200px;
  max-height: 72vh;
  overflow: auto;
  background: #e8e8e8;
  padding: 12px;
}
.print-preview-frame {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  width: 100%;
}
/* 预览：高度随内容撑开；边距与首检预览一致 6mm 7mm；打印用 @page 8mm 7mm */
.ipqc-patrol-sheet.is-preview {
  width: 210mm;
  height: auto;
  min-height: 297mm;
  margin: 0 auto;
  padding: 6mm 7mm;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.15);
  color: #000;
  font-size: 12px;
  font-family: "SimSun", "Songti SC", "Microsoft YaHei", serif;
  line-height: 1.3;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  overflow: visible;
}
.ipqc-patrol-sheet.is-preview .sheet-table {
  flex: 0 0 auto;
  height: auto;
  min-height: 0;
}
.sheet-company {
  text-align: center;
  font-size: 18px;
  flex: 0 0 auto;
}
.sheet-title {
  text-align: center;
  font-size: 15px;
  margin: 2px 0 3px;
  flex: 0 0 auto;
}
.sheet-meta-line {
  display: flex;
  justify-content: space-between;
  margin-bottom: 2px;
  flex: 0 0 auto;
  font-size: 12px;
}
.sheet-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  flex: 0 0 auto;
  height: auto;
}
.sheet-table th,
.sheet-table td {
  border: 1px solid #000;
  padding: 1px 3px;
  vertical-align: middle;
  box-sizing: border-box;
}
.sheet-table th {
  text-align: center;
  font-weight: normal;
  background: transparent;
}
.col-station,
.left-lbl {
  width: 34px;
  text-align: center;
}
.col-point {
  width: 155px;
  word-break: break-all;
}
.col-slot {
  text-align: center;
  font-size: 12px;
}
.meta-order-tr > td.col-station {
  padding: 1px 2px !important;
  vertical-align: middle;
  height: auto;
}
.meta-order-tr td.meta-order-wrap {
  padding: 0 !important;
  vertical-align: middle;
  height: auto;
}
.meta-inner {
  width: 100%;
  height: auto;
  border-collapse: collapse;
  table-layout: fixed;
}
.meta-inner td {
  border: 1px solid #000;
  border-top: none;
  border-bottom: none;
  padding: 1px 2px !important;
  vertical-align: middle;
  font-size: 12px;
  line-height: 1.2;
  height: 22px;
  box-sizing: border-box;
}
.meta-inner td:first-child { border-left: none; }
.meta-inner td:last-child { border-right: none; }
.meta-inner .mi-dispatch { width: 22%; }
.meta-inner .mi-prod-lbl { width: 9%; }
.meta-inner .mi-code { width: 26%; }
.meta-inner .mi-lbl-qty { width: 7%; }
.meta-inner .mi-qty { width: 8%; }
.meta-lbl {
  text-align: center;
  white-space: nowrap;
  padding: 1px 2px;
  font-size: 12px;
}
.meta-prod-lbl {
  white-space: nowrap;
  letter-spacing: 0;
  overflow: visible;
}
.meta-val {
  text-align: left;
  vertical-align: middle;
  font-size: 12px;
}
.meta-code {
  word-break: break-all;
}
.th-station-h {
  writing-mode: horizontal-tb;
  text-orientation: mixed;
  letter-spacing: 0;
  white-space: nowrap;
  text-align: center;
  vertical-align: middle;
  padding: 2px 1px;
}
.station-v {
  writing-mode: vertical-rl;
  text-orientation: upright;
  letter-spacing: 2px;
  text-align: center;
  white-space: nowrap;
  word-break: keep-all;
  overflow: hidden;
}
.dispatch-text {
  white-space: pre;
  word-break: keep-all;
  overflow-wrap: normal;
  line-height: 1.25;
  font-size: 11px;
  display: block;
  overflow: hidden;
}
.ta-l {
  text-align: left;
}
.ta-c {
  text-align: center;
}
.cell-center {
  text-align: center;
  vertical-align: middle;
}
.th-tr th {
  height: 22px !important;
  font-size: 12px;
  box-sizing: border-box;
}
.data-tr td {
  height: 22px !important;
  box-sizing: border-box;
}
.data-tr.is-pad td {
  height: 22px !important;
}
.data-tr.is-empty td {
  height: 22px !important;
}
.data-tr.is-stretch td {
  height: 22px !important;
}
.foot-abnormal td {
  height: 22px !important;
  font-size: 12px;
}
.foot-improve td {
  height: 60px !important;
  font-size: 12px;
}
.foot-material td {
  height: 48px !important;
  vertical-align: top;
}
.mat-side {
  vertical-align: middle !important;
  white-space: normal;
  word-break: break-all;
  line-height: 1.2;
  font-size: 12px;
}
.mat-content {
  vertical-align: top;
  font-size: 12px;
  white-space: normal;
  word-break: break-all;
}
.mat-line {
  line-height: 1.3;
}
.mat-empty {
  min-width: 36px;
}
.notes-side {
  width: 34px;
  vertical-align: middle !important;
  white-space: normal;
  word-break: break-all;
  line-height: 1.2;
  font-size: 12px;
}
.notes-body {
  vertical-align: middle;
  font-size: 12px;
  padding: 1px 4px !important;
  height: 22px !important;
  max-height: 22px;
  white-space: normal;
  word-break: break-all;
}
.foot-notes td {
  height: 22px !important;
  max-height: 22px;
}
.sheet-sign-line {
  display: flex;
  justify-content: space-between;
  margin-top: 4px;
  padding: 0 40px 0 20px;
  flex: 0 0 auto;
  font-size: 12px;
}
.sheet-doc-line {
  display: flex;
  justify-content: flex-end;
  margin-top: 3px;
  flex: 0 0 auto;
  font-size: 12px;
}
.is-stamp-patrol .stamp-title-line {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  margin: 2px 0 4px;
  min-height: 22px;
}
.is-stamp-patrol .stamp-title-text {
  font-size: 15px;
  text-align: center;
}
.is-stamp-patrol .stamp-shift {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  font-size: 12px;
  white-space: nowrap;
}
.is-stamp-patrol.is-preview {
  width: 297mm;
  min-height: 210mm;
}
.is-stamp-patrol .stamp-table { font-size: 12px; }
.is-stamp-patrol .stamp-head-lbl td,
.is-stamp-patrol .stamp-head-val td {
  text-align: center;
  vertical-align: middle;
  font-size: 12px;
  height: 22px !important;
  min-height: 22px;
  box-sizing: border-box;
}
.is-stamp-patrol .stamp-patrol-cell {
  text-align: center;
  vertical-align: middle;
  white-space: nowrap;
  font-size: 12px;
}
.is-stamp-patrol .col-station { width: 28px; }
.is-stamp-patrol .stamp-dim-col,
.is-stamp-patrol .col-point {
  width: 118px;
}
.is-stamp-patrol .col-sn {
  text-align: center;
  font-size: 12px;
  padding: 1px 2px;
}
.is-stamp-patrol .data-tr .col-sn,
.is-stamp-patrol .foot-tr .col-sn,
.is-stamp-patrol .cell-wrap {
  font-size: 10px;
}
.is-stamp-patrol .cell-wrap {
  white-space: normal !important;
  word-break: break-all;
  overflow-wrap: anywhere;
  line-height: 1.15;
}
.is-stamp-patrol .dim-label {
  text-align: left;
  padding: 1px 3px !important;
  vertical-align: middle;
}
.is-stamp-patrol .dim-label-inner {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 3px;
  line-height: 1.15;
}
.is-stamp-patrol .dim-label-main {
  white-space: nowrap;
  font-size: 12px;
}
.is-stamp-patrol .dim-tol-single {
  white-space: nowrap;
  font-size: 12px;
}
.is-stamp-patrol .dim-tol-stack {
  display: inline-flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  line-height: 1.1;
  font-size: 12px;
}
.is-stamp-patrol .dim-tol-line {
  display: block;
  white-space: nowrap;
}
.is-stamp-patrol .dyn-label {
  text-align: center;
  vertical-align: middle;
  font-size: 12px;
}
.is-stamp-patrol .th-tr td,
.is-stamp-patrol .data-tr td,
.is-stamp-patrol .foot-tr td {
  height: 22px !important;
  min-height: 22px;
  vertical-align: middle;
  box-sizing: border-box;
  font-size: 12px;
}
.is-stamp-patrol .stamp-corner { text-align: center; }
.is-stamp-patrol .judge-cell { text-align: center; }
.is-stamp-patrol .judge-cell .chk { margin-right: 12px; }
.is-stamp-patrol .foot-lbl-wide { text-align: center; white-space: nowrap; }
.is-stamp-patrol .sheet-legend {
  margin-top: 6px;
  font-size: 12px;
}
.print-preview-empty {
  text-align: center;
  padding: 40px;
  color: #999;
}
</style>

<style>
.ipqc-patrol-daily-print-dialog.el-dialog {
  width: 1180px !important;
  max-width: 96vw;
  margin-top: 4vh !important;
  display: flex;
  flex-direction: column;
  max-height: 92vh;
}
.ipqc-patrol-daily-print-dialog .el-dialog__body {
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  padding-top: 8px;
  padding-bottom: 8px;
  display: flex;
  flex-direction: column;
}
.ipqc-patrol-daily-print-dialog .el-dialog__footer {
  flex: 0 0 auto;
}
</style>
