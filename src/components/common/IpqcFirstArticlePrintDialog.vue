<template>
  <el-dialog
    class="ipqc-fa-print-dialog"
    :title="$t('UI.导出')"
    v-model="innerVisible"
    :close-on-click-modal="false"
    :append-to-body="true"
    width="840px"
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
        <!-- 开关轨道 / 轨道式端子 -->
        <div
          v-if="printModel.layout === 'switch-rail' || printModel.layout === 'rail-terminal'"
          class="fa-sheet is-preview"
        >
          <div class="sheet-company">{{ printModel.companyName }}</div>
          <div class="sheet-title">{{ printModel.reportTitle }}</div>
          <div class="sheet-meta-line">
            <span>{{ printModel.machineLabel || '机台号' }}：{{ printModel.machineNo }}</span>
            <span>日　期：{{ printModel.dateLabel }}</span>
          </div>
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
              <tr class="check-head">
                <td :colspan="printModel.checkColSpans.station"></td>
                <td :colspan="printModel.checkColSpans.sn">项次</td>
                <td :colspan="printModel.checkColSpans.item">检验项目</td>
                <td :colspan="printModel.checkColSpans.qty">检验数量</td>
                <td :colspan="printModel.checkColSpans.result">检验结果</td>
                <td
                  v-if="printModel.showCheckMemo"
                  :colspan="printModel.checkColSpans.memo"
                >备　注</td>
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
                    :colspan="printModel.checkColSpans.station"
                    :rowspan="grp.items.length"
                    :style="stationVSpanStyle(grp)"
                  >{{ grp.stationName }}</td>
                  <td :colspan="printModel.checkColSpans.sn" :style="checkContentRowStyle(item, grp)">{{ item.sn }}</td>
                  <td
                    class="ta-l pre-line"
                    :colspan="printModel.checkColSpans.item"
                    :style="checkContentRowStyle(item, grp)"
                  >
                    <span v-if="item.itemNameHtml" v-html="item.itemNameHtml"></span>
                    <template v-else>{{ item.itemName }}</template>
                  </td>
                  <td :colspan="printModel.checkColSpans.qty" :style="checkContentRowStyle(item, grp)">{{ item.inspQty }}</td>
                  <td class="pre-line" :colspan="printModel.checkColSpans.result" :style="checkContentRowStyle(item, grp)">{{ item.resultText }}</td>
                  <td
                    v-if="printModel.showCheckMemo"
                    class="ta-l"
                    :colspan="printModel.checkColSpans.memo"
                    :style="checkContentRowStyle(item, grp)"
                  >{{ item.memo }}</td>
                </tr>
              </template>
              <tr v-if="!(printModel.boolGroups && printModel.boolGroups.length)">
                <td colspan="14"></td>
              </tr>
              <tr class="dim-title-tr">
                <td colspan="14" class="dim-title-cell">尺　寸　检　验</td>
              </tr>
              <tr class="dim-head">
                <td colspan="2">项　目</td>
                <td v-for="col in printModel.dimColumns" :key="'dh-' + col">{{ col }}</td>
              </tr>
              <tr class="dim-row">
                <td colspan="2">标准值</td>
                <td v-for="col in printModel.dimColumns" :key="'dn-' + col">{{ (printModel.dimMeta[col] && printModel.dimMeta[col].nominal) || '' }}</td>
              </tr>
              <tr class="dim-row">
                <td colspan="2">公　差</td>
                <td
                  v-for="col in printModel.dimColumns"
                  :key="'dt-' + col"
                  class="tol-cell"
                >{{ (printModel.dimMeta[col] && printModel.dimMeta[col].tolerance) || '' }}</td>
              </tr>
              <tr class="dim-row">
                <td colspan="2">量　具</td>
                <td v-for="col in printModel.dimColumns" :key="'dg-' + col">{{ (printModel.dimMeta[col] && printModel.dimMeta[col].gauge) || '' }}</td>
              </tr>
              <tr
                v-for="(row, ri) in printModel.sampleRows"
                :key="'ds-' + ri"
                class="dim-row"
              >
                <td v-if="ri === 0" class="station-v" :rowspan="printModel.sampleRows.length">实测值</td>
                <td>{{ ri + 1 }}</td>
                <td v-for="col in printModel.dimColumns" :key="'dv-' + ri + '-' + col">{{ row.cells[col] || '' }}</td>
              </tr>
              <tr class="dim-row">
                <td colspan="2">检验结果</td>
                <td v-for="col in printModel.dimColumns" :key="'dr-' + col">{{ (printModel.dimResults && printModel.dimResults[col]) || '' }}</td>
              </tr>
              <tr class="judge-tr">
                <td colspan="14" class="judge-cell">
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

        <!-- 射出/冲压 D版（模穴超页行数时多页） -->
        <template v-else-if="printModel.layout === 'injection-stamp-d'">
          <div
            v-for="(sheet, sIdx) in stampPreviewSheets"
            :key="'isd-' + sIdx"
            class="fa-sheet is-preview is-injection-stamp"
            :style="stampSheetColStyle(sheet)"
          >
          <div class="sheet-company">{{ sheet.companyName }}</div>
          <div class="is-head-free">
            <div class="sheet-title head-left">□射出　□冲压　{{ sheet.reportTitle }}</div>
            <div class="head-right">
              <div class="head-meta-grid">
                <div class="head-cell">组模员：</div>
                <div class="head-cell">{{ sheet.moldSetter }}</div>
                <div class="head-cell">订单量：</div>
                <div class="head-cell">{{ sheet.orderQtyLabel }}</div>
                <div class="head-cell">周期：</div>
              </div>
              <div class="head-shift">
                <div class="head-cell">□白班</div>
                <div class="head-cell"></div>
                <div class="head-cell">□夜班</div>
                <div class="head-cell"></div>
                <div class="head-cell"></div>
              </div>
            </div>
          </div>
          <table class="sheet-table">
            <colgroup>
              <!-- 实测值半列；序号列起与字母列同宽（col-dim） -->
              <col class="col-l1" />
              <col
                v-for="n in Math.max(1, (sheet.colTotal || 14) - 1)"
                :key="'is-cg-' + n"
                class="col-dim"
              />
            </colgroup>
            <tbody>
              <tr class="meta-tr">
                <td
                  v-for="(lbl, mi) in sheet.headerLabels"
                  :key="'hl-' + mi"
                  class="meta-lbl"
                  :colspan="sheet.headerSpans[mi]"
                >{{ lbl }}</td>
              </tr>
              <tr class="meta-tr">
                <td
                  v-for="(val, mi) in sheet.headerValues"
                  :key="'hv-' + mi"
                  class="meta-val"
                  :colspan="sheet.headerSpans[mi]"
                >{{ val }}</td>
              </tr>

              <template v-for="(block, bi) in sheet.dimBlocks" :key="'db-' + bi">
                <tr v-if="bi === 0" class="dim-title-tr">
                  <td :colspan="sheet.colTotal || 14" class="dim-title-cell">尺　寸　检　验</td>
                </tr>
                <tr class="dim-head">
                  <td colspan="2">项　目</td>
                  <td v-for="col in block.columns" :key="'idh-' + bi + '-' + col">{{ dimColLabel(col) }}</td>
                </tr>
                <tr class="dim-row">
                  <td colspan="2">标准值</td>
                  <td v-for="col in block.columns" :key="'idn-' + bi + '-' + col">{{ (block.meta[col] && block.meta[col].nominal) || '' }}</td>
                </tr>
                <tr class="dim-row">
                  <td colspan="2">公　差</td>
                  <td
                    v-for="col in block.columns"
                    :key="'idt-' + bi + '-' + col"
                    class="tol-cell"
                  >{{ (block.meta[col] && block.meta[col].tolerance) || '' }}</td>
                </tr>
                <tr class="dim-row">
                  <td colspan="2">量　具</td>
                  <td v-for="col in block.columns" :key="'idg-' + bi + '-' + col">{{ (block.meta[col] && block.meta[col].gauge) || '' }}</td>
                </tr>
                <tr
                  v-for="(row, ri) in block.sampleRows"
                  :key="'ids-' + bi + '-' + ri"
                  class="dim-row"
                >
                  <td v-if="ri === 0" class="station-v" :rowspan="block.sampleRows.length">实测值</td>
                  <td>{{ (sheet.sampleIndexOffset || 0) + ri + 1 }}</td>
                  <td v-for="col in block.columns" :key="'idv-' + bi + '-' + ri + '-' + col">{{ row.cells[col] || '' }}</td>
                </tr>
                <tr class="dim-row">
                  <td colspan="2">判　定</td>
                  <td v-for="col in block.columns" :key="'idr-' + bi + '-' + col">{{ (block.results && block.results[col]) || '' }}</td>
                </tr>
              </template>

                <tr v-for="(note, ni) in sheet.appearanceNotes" :key="'an-' + ni">
                  <td :colspan="sheet.colTotal || 14" class="note-cell">{{ note }}</td>
                </tr>
              <tr class="slot-head">
                <td colspan="2" class="slash-cell">
                  <svg class="slash-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    <line x1="0" y1="0" x2="100" y2="100" stroke="#000" stroke-width="1.2" vector-effect="non-scaling-stroke" />
                  </svg>
                  <span class="slash-top">时间段</span>
                  <span class="slash-bottom">项目</span>
                </td>
                <td
                  v-for="(slot, si) in sheet.timeSlots"
                  :key="'sh-' + si"
                  colspan="2"
                  class="slot-stack"
                >
                  <div>{{ slot.day }}</div>
                  <div>{{ slot.night }}</div>
                </td>
                <td v-if="stampSlotPadSpan(sheet)" :colspan="stampSlotPadSpan(sheet)"></td>
              </tr>
              <tr
                v-for="(item, ai) in sheet.appearanceItems"
                :key="'ai-' + ai"
                class="check-row"
              >
                <td colspan="2">{{ item.itemName }}</td>
                <td
                  v-for="(sv, si) in item.slotValues"
                  :key="'as-' + ai + '-' + si"
                  colspan="2"
                >{{ sv }}</td>
                <td v-if="stampSlotPadSpan(sheet)" :colspan="stampSlotPadSpan(sheet)"></td>
              </tr>
              <tr v-if="!(sheet.appearanceItems && sheet.appearanceItems.length)">
                <td :colspan="sheet.colTotal || 14"></td>
              </tr>
              <tr class="dim-row">
                <td colspan="2">判　定</td>
                <td
                  v-for="(slot, si) in sheet.timeSlots"
                  :key="'pj-' + si"
                  colspan="2"
                >{{ (sheet.appearanceSlotJudges && sheet.appearanceSlotJudges[si]) || '' }}</td>
                <td v-if="stampSlotPadSpan(sheet)" :colspan="stampSlotPadSpan(sheet)"></td>
              </tr>
                <tr class="judge-tr">
                  <td colspan="2" class="meta-lbl">最终判定</td>
                  <td :colspan="sheet.judgeContentSpan || 12" class="judge-cell">
                    <span class="chk">{{ sheet.judgePass ? '☑' : '□' }} 合格</span>
                    <span class="chk">{{ sheet.judgeFail ? '☑' : '□' }} 不合格</span>
                    <span class="chk">{{ sheet.judgeReject ? '☑' : '□' }} 批退</span>
                    <span class="chk">{{ sheet.judgeRework ? '☑' : '□' }} 重工</span>
                  </td>
                </tr>
                <tr>
                  <td colspan="2" class="meta-lbl">批示</td>
                  <td :colspan="sheet.footValLeft || 6" class="ta-l">{{ sheet.instruction }}</td>
                  <td colspan="2" class="meta-lbl">备注</td>
                  <td :colspan="sheet.footValRight || 4" class="ta-l">{{ sheet.remark }}</td>
                </tr>
                <tr>
                  <td colspan="2" class="meta-lbl">主管：</td>
                  <td :colspan="sheet.footValLeft || 6" class="ta-l">{{ sheet.supervisorName }}</td>
                  <td colspan="2" class="meta-lbl">检验员：</td>
                  <td :colspan="sheet.footValRight || 4" class="ta-l">{{ sheet.qaName }}</td>
                </tr>
                <tr>
                  <td :colspan="sheet.colTotal || 14" class="sheet-legend-cell">
                    <span v-for="(lg, li) in sheet.legend" :key="'ilg-' + li">{{ lg }}　　</span>
                  </td>
                </tr>
                <tr>
                  <td :colspan="sheet.colTotal || 14" class="sheet-doc-cell">
                    单据编号:{{ sheet.docNo }}　版次:{{ sheet.version }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </template>

        <!-- 射出/冲压 C版（模穴超页行数时多页） -->
        <template v-else-if="printModel.layout === 'injection-stamp-c'">
          <div
            v-for="(sheet, sIdx) in stampPreviewSheets"
            :key="'isc-' + sIdx"
            class="fa-sheet is-preview is-injection-stamp is-injection-stamp-c"
            :style="stampSheetColStyle(sheet)"
          >
          <div class="sheet-company">{{ sheet.companyName }}</div>
          <div class="sheet-title">□射出　□冲压　{{ sheet.reportTitle }}</div>
          <table class="sheet-table">
            <colgroup>
              <!-- 实测值半列；序号列起与字母列同宽（col-dim） -->
              <col class="col-l1" />
              <col
                v-for="n in Math.max(1, (sheet.colTotal || 14) - 1)"
                :key="'isc-cg-' + n"
                class="col-dim"
              />
            </colgroup>
            <tbody>
              <tr class="meta-tr">
                <td
                  v-for="(lbl, mi) in sheet.headerLabels"
                  :key="'rhl-' + mi"
                  class="meta-lbl"
                  :colspan="sheet.headerSpans[mi]"
                >{{ lbl }}</td>
                <td class="insp-type-cell" colspan="2">□首检</td>
              </tr>
              <tr class="meta-tr">
                <td
                  v-for="(val, mi) in sheet.headerValues"
                  :key="'rhv-' + mi"
                  class="meta-val"
                  :colspan="sheet.headerSpans[mi]"
                  :rowspan="2"
                >{{ val }}</td>
                <td class="insp-type-cell" colspan="2">□巡檢</td>
              </tr>
              <tr class="meta-tr">
                <td class="insp-type-cell" colspan="2">□末檢</td>
              </tr>

              <template v-for="(block, bi) in sheet.dimBlocks" :key="'rdb-' + bi">
                <tr v-if="bi === 0" class="dim-title-tr">
                  <td :colspan="sheet.colTotal || 14" class="dim-title-cell">尺　寸　检　验</td>
                </tr>
                <tr class="dim-head">
                  <td colspan="2">项　目</td>
                  <td v-for="col in block.columns" :key="'rdh-' + bi + '-' + col">{{ dimColLabel(col) }}</td>
                  <td v-if="bi === 0" rowspan="4">{{ sheet.sideLabel }}</td>
                  <td v-else></td>
                </tr>
                <tr class="dim-row">
                  <td colspan="2">标准值</td>
                  <td v-for="col in block.columns" :key="'rdn-' + bi + '-' + col">{{ (block.meta[col] && block.meta[col].nominal) || '' }}</td>
                  <td v-if="bi !== 0"></td>
                </tr>
                <tr class="dim-row">
                  <td colspan="2">公　差</td>
                  <td
                    v-for="col in block.columns"
                    :key="'rdt-' + bi + '-' + col"
                    class="tol-cell"
                  >{{ (block.meta[col] && block.meta[col].tolerance) || '' }}</td>
                  <td v-if="bi !== 0"></td>
                </tr>
                <tr class="dim-row">
                  <td colspan="2">量　具</td>
                  <td v-for="col in block.columns" :key="'rdg-' + bi + '-' + col">{{ (block.meta[col] && block.meta[col].gauge) || '' }}</td>
                  <td v-if="bi !== 0"></td>
                </tr>
                <tr
                  v-for="(row, ri) in block.sampleRows"
                  :key="'rds-' + bi + '-' + ri"
                  class="dim-row"
                >
                  <td v-if="ri === 0" class="station-v" :rowspan="block.sampleRows.length">实测值</td>
                  <td>{{ (sheet.sampleIndexOffset || 0) + ri + 1 }}</td>
                  <td v-for="col in block.columns" :key="'rdv-' + bi + '-' + ri + '-' + col">{{ row.cells[col] || '' }}</td>
                  <td>{{ bi === 0 ? ((sheet.sideSamples && sheet.sideSamples[ri]) || '') : '' }}</td>
                </tr>
                <tr class="dim-row">
                  <td colspan="2">判　定</td>
                  <td v-for="col in block.columns" :key="'rdr-' + bi + '-' + col">{{ (block.results && block.results[col]) || '' }}</td>
                  <td>{{ bi === 0 ? sheet.sideResult : '' }}</td>
                </tr>
              </template>

                <tr v-for="(note, ni) in sheet.appearanceNotes" :key="'ran-' + ni">
                  <td :colspan="sheet.colTotal || 14" class="note-cell">{{ note }}</td>
                </tr>
              <tr class="slot-head">
                <td colspan="2" class="slash-cell">
                  <svg class="slash-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    <line x1="0" y1="0" x2="100" y2="100" stroke="#000" stroke-width="1.2" vector-effect="non-scaling-stroke" />
                  </svg>
                  <span class="slash-top">时间段</span>
                  <span class="slash-bottom">项目</span>
                </td>
                <td
                  v-for="(slot, si) in sheet.timeSlots"
                  :key="'rsh-' + si"
                  colspan="2"
                >{{ slot.label }}</td>
                <td v-if="stampSlotPadSpan(sheet)" :colspan="stampSlotPadSpan(sheet)"></td>
              </tr>
              <tr
                v-for="(item, ai) in sheet.appearanceItems"
                :key="'rai-' + ai"
                class="check-row"
              >
                <td colspan="2">{{ item.itemName }}</td>
                <td
                  v-for="(sv, si) in item.slotValues"
                  :key="'ras-' + ai + '-' + si"
                  colspan="2"
                >{{ sv }}</td>
                <td v-if="stampSlotPadSpan(sheet)" :colspan="stampSlotPadSpan(sheet)"></td>
              </tr>
              <tr v-if="!(sheet.appearanceItems && sheet.appearanceItems.length)">
                <td :colspan="sheet.colTotal || 14"></td>
              </tr>
              <tr class="dim-row">
                <td colspan="2">判　定</td>
                <td
                  v-for="(slot, si) in sheet.timeSlots"
                  :key="'rpj-' + si"
                  colspan="2"
                >{{ (sheet.appearanceSlotJudges && sheet.appearanceSlotJudges[si]) || '' }}</td>
                <td v-if="stampSlotPadSpan(sheet)" :colspan="stampSlotPadSpan(sheet)"></td>
              </tr>
                <tr class="judge-tr">
                  <td colspan="2" class="meta-lbl">最终判定</td>
                  <td :colspan="sheet.judgeContentSpan || 12" class="judge-cell">
                    <span class="chk">{{ sheet.judgePass ? '☑' : '□' }} 合格</span>
                    <span class="chk">{{ sheet.judgeFail ? '☑' : '□' }} 不合格</span>
                    <span class="chk">{{ sheet.judgeReject ? '☑' : '□' }} 批退</span>
                    <span class="chk">{{ sheet.judgeRework ? '☑' : '□' }} 重工</span>
                  </td>
                </tr>
                <tr>
                  <td colspan="2" class="meta-lbl">批示</td>
                  <td :colspan="sheet.footValLeft || 6" class="ta-l">{{ sheet.instruction }}</td>
                  <td colspan="2" class="meta-lbl">备注</td>
                  <td :colspan="sheet.footValRight || 4" class="ta-l">{{ sheet.remark }}</td>
                </tr>
                <tr>
                  <td colspan="2" class="meta-lbl">主管：</td>
                  <td :colspan="sheet.footValLeft || 6" class="ta-l">{{ sheet.supervisorName }}</td>
                  <td colspan="2" class="meta-lbl">检验员：</td>
                  <td :colspan="sheet.footValRight || 4" class="ta-l">{{ sheet.qaName }}</td>
                </tr>
                <tr>
                  <td :colspan="sheet.colTotal || 14" class="sheet-legend-cell">
                    <span v-for="(lg, li) in sheet.legend" :key="'rlg-' + li">{{ lg }}　　</span>
                  </td>
                </tr>
                <tr>
                  <td :colspan="sheet.colTotal || 14" class="sheet-doc-cell">
                    单据编号:{{ sheet.docNo }}　版次:{{ sheet.version }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </template>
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
import {
  IPQC_AREA_CODE,
  IPQC_FA_TEMPLATE_AREA_CODES,
  filterIpqcTemplatesByAreaCode,
} from '@/config/print/ipqcTemplateArea'
import {
  calcDefectQty,
  fillOptionalNa,
  isRiskInspItem,
  resolveDetailIsKey,
  OPTIONAL_EMPTY_TEXT,
} from '@/utils/inspQualifiedQty'
import { loadMaterialDictItems, matchFirstMaterialDictName } from '@/utils/materialDict'
import { loadAreaTechnicianDict, resolveTechnicianName } from '@/utils/technicianDict'

const VALUE_BOOLEAN = 1000
const VALUE_NUMERIC = 2000
/**
 * 仅打印一页撑满（预览不动）：
 * - 宽度始终 100%，列比例固定（不用 zoom）
 * - 内容偏高：字号+行高一起缩小
 * - 内容偏矮：只加大行高，字号不变
 */
const FA_PRINT_MARGIN_X_MM = 7
const FA_PRINT_MARGIN_Y_MM = 8
const FA_A4_W_MM = 210
const FA_A4_H_MM = 297
const FA_FIT_SCALE_MIN = 0.55
const FA_FIT_SCALE_MAX = 1.45
const FA_FIT_SAFETY = 0.99
const SHEET_CSS = `
* { box-sizing: border-box; }
body { margin: 0; padding: 0; background: #fff; }
.fa-sheet {
  --fa-fit-font: 1;
  --fa-fit-row: 1;
  width: 210mm;
  padding: 6mm 7mm;
  color: #000;
  font-size: calc(12px * var(--fa-fit-font));
  font-family: "SimSun", "Songti SC", "Microsoft YaHei", serif;
  line-height: 1.3;
  background: #fff;
}
.sheet-company { text-align: center; font-size: calc(18px * var(--fa-fit-font)); color: #000; }
.sheet-title {
  text-align: center; font-size: calc(15px * var(--fa-fit-font)); color: #000;
  margin: calc(2px * var(--fa-fit-row)) 0 calc(3px * var(--fa-fit-row));
}
.sheet-meta-line {
  display: flex; justify-content: space-between;
  margin-bottom: calc(2px * var(--fa-fit-row));
  font-size: calc(12px * var(--fa-fit-font)); color: #000;
}
.sheet-table {
  width: 100%; border-collapse: collapse; table-layout: fixed;
}
.sheet-table th, .sheet-table td {
  border: 1px solid #000;
  padding: calc(2px * var(--fa-fit-row)) calc(3px * var(--fa-fit-font));
  vertical-align: middle;
  text-align: center; font-weight: normal; word-break: break-all;
  height: calc(22px * var(--fa-fit-row));
  box-sizing: border-box;
}
.judge-cell {
  padding: calc(4px * var(--fa-fit-row)) calc(6px * var(--fa-fit-font));
  height: calc(28px * var(--fa-fit-row));
  box-sizing: border-box;
}
/* 左两列合计 = 1 个尺寸列：整表按 13 等分（左1 + 尺寸12） */
.col-l1 { width: calc(100% / 26); }
.col-l2 { width: calc(100% / 26); }
.col-dim { width: calc(100% / 13); }
/* 射出/冲压：实测值半列，序号起与字母列同宽；--fa-half-units=2*colTotal-1 保证总宽=100% */
.is-injection-stamp .col-l1 { width: calc(100% / var(--fa-half-units, 27)); }
.is-injection-stamp .col-dim { width: calc(200% / var(--fa-half-units, 27)); }
/* 高于 .sheet-table td 的 text-align:center，使检验项目等左对齐生效；最终判定/说明不设 ta-l，保持居中 */
.sheet-table td.ta-l { text-align: left; }
.sheet-table td.pre-line { white-space: pre-line; line-height: 1.35; vertical-align: middle; }
.sheet-table .fill-blank {
  display: inline-block;
  min-width: 3.2em;
  margin: 0 2px;
  padding: 0 3px 1px;
  border-bottom: 1px solid #000;
  text-align: center;
  line-height: 1.2;
  vertical-align: baseline;
  box-decoration-break: clone;
}
.meta-lbl { white-space: nowrap; text-align: center; }
.meta-val { text-align: left; }
.station-v {
  writing-mode: vertical-rl; text-orientation: upright; letter-spacing: 2px;
  white-space: nowrap; text-align: center; word-break: keep-all;
  /* rowspan：勿用统一 22px 压扁竖排；行高由被跨行决定，字多行少时再内联撑开 */
  height: auto;
}
.dim-head > td:first-child,
.dim-row > td:first-child {
  white-space: nowrap; word-break: keep-all;
}
.tol-cell {
  white-space: pre-line;
  line-height: 1.15;
  font-size: calc(12px * var(--fa-fit-font));
  padding: 0 calc(2px * var(--fa-fit-font));
}
.dim-title-cell { text-align: center; font-weight: bold; letter-spacing: 6px; }
.judge-cell .chk { margin-right: 18px; }
.fa-sheet + .fa-sheet { page-break-before: always; }
/* 图例/单据号收进表内末行，避免拆到下一页 */
.sheet-table td.sheet-legend-cell,
.sheet-table td.sheet-doc-cell {
  border: none;
  height: auto;
  padding: calc(4px * var(--fa-fit-row)) 2px 0;
  font-size: calc(12px * var(--fa-fit-font));
  text-align: left;
}
.sheet-table td.sheet-doc-cell { text-align: right; padding-top: calc(2px * var(--fa-fit-row)); }
.sheet-legend { margin-top: calc(6px * var(--fa-fit-row)); font-size: calc(12px * var(--fa-fit-font)); }
.sheet-sign-line {
  display: flex; justify-content: space-between;
  margin-top: calc(8px * var(--fa-fit-row)); padding: 0 8px;
}
.sheet-doc-line { text-align: right; margin-top: calc(6px * var(--fa-fit-row)); }
.is-head-free {
  display: flex; justify-content: space-between; align-items: flex-start;
  margin: calc(2px * var(--fa-fit-row)) 0 calc(4px * var(--fa-fit-row));
  border: none; color: #000; width: 100%;
}
.is-head-free .sheet-title.head-left {
  text-align: right; margin: 0; flex: 1 1 auto; min-width: 0; padding-right: 20px;
}
/* 右侧 5 格合计 = 5 个 .col-dim（整表 13 等分里的 5 份） */
.is-head-free .head-right {
  flex: 0 0 calc(100% * 5 / 13); width: calc(100% * 5 / 13);
  font-size: calc(10px * var(--fa-fit-font)); line-height: 1; color: #000;
}
.is-injection-stamp .is-head-free .head-right {
  flex: 0 0 calc(100% * 10 / var(--fa-half-units, 27));
  width: calc(100% * 10 / var(--fa-half-units, 27));
}
.is-head-free .head-meta-grid,
.is-head-free .head-shift {
  display: grid;
  grid-template-columns: repeat(5, calc(100% / 5));
  width: 100%;
  align-items: center;
}
.is-head-free .head-shift { margin-top: 2px; }
.is-head-free .head-cell {
  width: 100%; box-sizing: border-box;
  white-space: nowrap; padding: 0 2px;
  overflow: hidden; text-overflow: ellipsis;
}
.slot-stack { line-height: 1.2; }
.slash-cell {
  position: relative;
  height: calc(36px * var(--fa-fit-row)) !important;
  padding: 0 !important;
  overflow: hidden;
}
.slash-cell .slash-line {
  position: absolute; left: 0; top: 0; width: 100%; height: 100%;
  display: block; pointer-events: none;
}
.slash-cell .slash-top {
  position: absolute; right: 3px; top: 2px;
  font-size: calc(12px * var(--fa-fit-font)); line-height: 1; z-index: 1;
}
.slash-cell .slash-bottom {
  position: absolute; left: 3px; bottom: 2px;
  font-size: calc(12px * var(--fa-fit-font)); line-height: 1; z-index: 1;
}
.insp-type-cell {
  text-align: left;
  padding: calc(2px * var(--fa-fit-row)) calc(4px * var(--fa-fit-font));
  font-size: calc(12px * var(--fa-fit-font)); white-space: nowrap;
}
@media print {
  @page { size: A4 portrait; margin: 8mm 7mm; }
  body { margin: 0; padding: 0; }
  /* 宽度始终铺满可印区，列比例由 col 百分比固定 */
  .fa-sheet { padding: 0; width: 100%; max-width: 100%; }
  .fa-sheet + .fa-sheet { page-break-before: always; }
  .slash-cell .slash-line { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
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
      allTemplates: IPQC_FIRST_ARTICLE_TEMPLATES,
      /** 列表页当前区域 AreaCode；打开时带入 */
      areaCode: null,
      printModel: null,
      typeNameMap: {},
      /** 材质字典项（DictionaryIndexCode=MaterialType），按产品名称匹配出材质 */
      materialDictItems: [],
      /** 技术员字典（本区域对应的 *_Technician 分类下的 Dictionary 明细） */
      technicianDict: { options: [], nameMap: {}, indexCode: '', indexName: '' },
    }
  },
  computed: {
    templates() {
      return filterIpqcTemplatesByAreaCode(
        this.allTemplates,
        this.areaCode,
        IPQC_FA_TEMPLATE_AREA_CODES
      )
    },
    canPrint() {
      return !!(this.printModel && !this.loading && !this.printing)
    },
    /** 射出/冲压：模穴超每页行数时按页预览 */
    stampPreviewSheets() {
      const m = this.printModel
      if (!m) return []
      if (m.layout === 'injection-stamp-c' || m.layout === 'injection-stamp-d') {
        return (m.stampPages && m.stampPages.length) ? m.stampPages : [m]
      }
      return [m]
    },
  },
  methods: {
    open(row, opts) {
      this.seedRow = row || null
      this.areaCode = opts && opts.areaCode != null && opts.areaCode !== ''
        ? String(opts.areaCode).trim()
        : null
      this.innerVisible = true
      this.printModel = null
      this.ensureTemplateId()
      this.$nextTick(() => {
        this.loadTypeMap().then(() => this.loadAndBuild())
      })
    },
    ensureTemplateId() {
      const list = this.templates || []
      if (!list.length) {
        this.templateId = ''
        return
      }
      if (!list.some((t) => t.id === this.templateId)) {
        this.templateId = list[0].id
      }
    },
    onClosed() {
      this.seedRow = null
      this.areaCode = null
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
    isNumericType(val) {
      return val == VALUE_NUMERIC || val == String(VALUE_NUMERIC)
    },
    escapeHtml(str) {
      return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
    },
    /** 竖排工位名跨行高度：默认紧凑 22px/行；仅当字数多于行数时略撑开 */
    stationVSpanHeight(name, rowCount) {
      const n = Array.from(String(name || '')).length || 1
      const rows = Math.max(1, Number(rowCount) || 1)
      const base = rows * 22
      if (rows >= n) return base
      const textH = n * 14 + Math.max(0, n - 1) * 2 + 4
      return Math.max(textH, base)
    },
    stationVRowHeight(name, rowCount) {
      const rows = Math.max(1, Number(rowCount) || 1)
      return Math.ceil(this.stationVSpanHeight(name, rowCount) / rows)
    },
    stationVSpanStyle(grp) {
      const rows = (grp && grp.items && grp.items.length) || 1
      const h = this.stationVSpanHeight(grp && grp.stationName, rows)
      if (h <= rows * 22) return null
      return { height: `${h}px` }
    },
    stationVRowStyle(grp) {
      const rows = (grp && grp.items && grp.items.length) || 1
      const h = this.stationVRowHeight(grp && grp.stationName, rows)
      if (h <= 22) return null
      return { height: `${h}px` }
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
    formatTolHtml(text) {
      return this.escapeHtml(text || '').replace(/\n/g, '<br>')
    },
    formatDefectRate(qty, defect) {
      const q = Number(qty) || 0
      if (q <= 0) return ''
      const d = Number(defect) || 0
      const rate = (d / q) * 100
      return `${rate.toFixed(2).replace(/\.?0+$/, '')}%`
    },
    colResultText(list, options) {
      // 无实测值且非明确不合格的明细不计入；全无有效样本则空（非必检填 N/A）
      const failAsNg = !!(options && options.failAsNg)
      const samples = (list || []).filter((d) => {
        if (!d) return false
        if (Number(d.InspResult) === -1) return true
        const v = d.InspItemValue
        return v != null && v !== ''
      })
      if (!samples.length) return this.fillOptionalEmpty('', list)
      let fail = 0
      samples.forEach((d) => {
        if (this.isFailDetail(d)) fail += 1
      })
      if (fail === 0) return 'OK'
      return failAsNg ? 'NG' : String(fail)
    },
    isParamConfirmItem(name) {
      return String(name || '').trim() === '参数确认'
    },
    /** 射出/冲压外观格：参数确认 → OK/NG；其它 → 不合格条数（0/1/2/3…）；非必检无结果 → N/A */
    formatStampAppearanceCell(item) {
      if (!item) return ''
      if (this.isParamConfirmItem(item.itemName)) {
        return this.colResultText(item.results, { failAsNg: true })
      }
      const samples = (item.results || []).filter((d) => {
        if (!d) return false
        if (Number(d.InspResult) === -1) return true
        const v = d.InspItemValue
        return v != null && v !== ''
      })
      if (!samples.length) return this.fillOptionalEmpty('', item.results)
      let fail = 0
      samples.forEach((d) => {
        if (this.isFailDetail(d)) fail += 1
      })
      return String(fail)
    },
    sortStampAppearanceItems(boolItems) {
      const list = (boolItems || []).slice()
      list.sort((a, b) => {
        const ap = this.isParamConfirmItem(a.itemName) ? 1 : 0
        const bp = this.isParamConfirmItem(b.itemName) ? 1 : 0
        if (ap !== bp) return ap - bp
        return (Number(a.inspItemSn) || 0) - (Number(b.inspItemSn) || 0)
      })
      return list
    },
    /** 外观区判定行：按时段用明细结果汇总 → OK / NG / 空 */
    buildAppearanceSlotJudgesFromItems(boolItems, hitIndex, slotCount) {
      const n = Math.max(Number(slotCount) || 0, 0)
      const hit = Number(hitIndex)
      const all = (boolItems || []).flatMap((it) => it.results || [])
      const summary = this.colResultText(all, { failAsNg: true })
      const judges = []
      for (let si = 0; si < n; si++) {
        judges.push(Number.isFinite(hit) && hit >= 0 && si === hit ? summary : '')
      }
      return judges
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
      // 材质字典与首件单并行加载（材质按备料名称匹配 MaterialType）
      const materialReady = loadMaterialDictItems(this.$http)
      this.$http.get('/api/QualityMgmt/GetFirstArticleInspOrderById', { id }).then((res) => {
        if (res.status !== 200 || !res.data) {
          this.loading = false
          this.printModel = null
          this.$message.error(this.resMessage(res))
          return
        }
        const data = res.data
        const details = data.InspOrderDetail || []
        // 技术员字典按单据所属区域取：订单上的 AreaCode 优先，其次列表页带入的 areaCode
        const areaCode = data.AreaCode || this.areaCode
        const finish = (mergedDetails) => {
          Promise.all([
            materialReady,
            loadAreaTechnicianDict(this.$http, { areaCode, areaName: data.AreaName }),
          ]).then(([items, techDict]) => {
            this.materialDictItems = items || []
            this.technicianDict = techDict || { options: [], nameMap: {}, indexCode: '', indexName: '' }
            this.resolveWorkOrderQty(data).then((order) => {
              this.loadPrepMaterials(order).then((rows) => {
                this.loadInventoryPropsForRail(order, tpl).then((inventoryProps) => {
                  this.printModel = this.mapPrintModel(
                    { ...order, prepMaterials: rows, inventoryProps },
                    mergedDetails,
                    tpl
                  )
                  this.loading = false
                })
              })
            })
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
            const unitFromDetail = (d.UnitSymbol != null && d.UnitSymbol !== '')
              ? d.UnitSymbol
              : (d.Unit != null && d.Unit !== '' ? d.Unit : '')
            const unitFromSip = (item.UnitSymbol != null && item.UnitSymbol !== '')
              ? item.UnitSymbol
              : (item.Unit != null && item.Unit !== '' ? item.Unit : '')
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
              ValueDefault: d.ValueDefault != null ? d.ValueDefault : item.ValueDefault,
              MeasurementDevice: (d.MeasurementDevice != null && d.MeasurementDevice !== '')
                ? d.MeasurementDevice
                : (item.MeasurementDevice || item.Gauge || ''),
              UnitSymbol: unitFromDetail || unitFromSip || '',
              IsKey: resolveDetailIsKey(d, item),
              // 单据明细无备注时回退 SIP 项目备注（如螺丝扭力测试说明）
              Memo: (d.Memo != null && String(d.Memo).trim() !== '')
                ? d.Memo
                : (item.Memo || ''),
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
      const hasQty = this.hasRealWorkOrderQty(order.WorkOrderQty)
      const hasMfg = order && order.MfgOrderId != null && order.MfgOrderId !== ''
      if (hasQty && hasMfg) return Promise.resolve(order)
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
    loadPrepMaterials(order) {
      const mfgOrderId = order && order.MfgOrderId
      if (mfgOrderId == null || mfgOrderId === '') return Promise.resolve([])
      const sortFilter = {
        sortConditions: [{ FieldName: 'Id', Operator: 'ASC' }],
        filterConditions: [
          { FieldName: 'MfgOrderId', FieldValues: [mfgOrderId], Operator: 'Equals' },
        ],
      }
      return this.$http.post('/api/RawMaterialMgmt/GetMaterialRequirementList', JSON.stringify(sortFilter))
        .then((res) => {
          if (res.status !== 200) return []
          const data = res.data
          const list = Array.isArray(data) ? data : ((data && data.Collection) || [])
          const seen = {}
          const rows = []
          list.forEach((m) => {
            const code = (m && m.InventoryCode) || ''
            const name = (m && m.InventoryName) || ''
            const key = `${code}||${name}`
            if (!name || seen[key]) return
            seen[key] = true
            rows.push({ InventoryCode: code, InventoryName: name })
          })
          return rows
        })
        .catch(() => [])
    },
    collectBoolItems(details, dimColumns) {
      return this.collectCheckSectionItems(details, {
        includeExtraNumeric: false,
        dimColumns: dimColumns || [],
      })
    },
    /**
     * 射出/冲压外观行排除名：尺寸字母列（含多出字母）+ C 版侧栏名。
     * 与开关模板一致：同名布尔项只进尺寸区，外观不再出一行。
     */
    stampAppearanceExcludeNames(details, tpl) {
      const names = []
      const seen = {}
      const add = (n) => {
        const name = n != null ? String(n).trim() : ''
        if (!name || this.isStampPadCol(name) || seen[name]) return
        seen[name] = true
        names.push(name)
      }
        ;[...(tpl.dimColumnsUpper || []), ...(tpl.dimColumnsLower || [])].forEach(add)
      this.collectStampExtraDimColumns(details, tpl).forEach(add)
        ; (tpl.sideColumnNames || []).forEach(add)
      if (tpl.sideColumnLabel) add(tpl.sideColumnLabel)
      return names
    },
    /** 上表检验项目：布尔；可选并入不在尺寸列名中的数值型。凡项目名落在尺寸列（A–K/试装等）的一律只进下表 */
    collectCheckSectionItems(details, options) {
      const opts = options || {}
      const includeExtraNumeric = !!opts.includeExtraNumeric
      const dimSet = {}
        ; (opts.dimColumns || []).forEach((n) => {
          if (n != null && n !== '') dimSet[String(n)] = true
        })
      const itemMap = {}
        ; (details || []).forEach((d) => {
          const isBool = this.isBooleanType(d.ValueType)
          const isNum = this.isNumericType(d.ValueType)
          if (!isBool && !(includeExtraNumeric && isNum)) return
          const name = d.InspItemName != null ? String(d.InspItemName) : ''
          // 与下表尺寸列同名（含布尔型 D 等）→ 只写尺寸区，上表不出现
          if (name && dimSet[name]) return
          const typeId = d.InspItemType
          const itemKey = d.SipInspItemId || `${typeId}||${name}`
          const sn = d.InspItemSn != null ? Number(d.InspItemSn) : 0
          if (!itemMap[itemKey]) {
            itemMap[itemKey] = {
              typeId,
              stationName: this.typeNameMap[typeId] || (typeId != null ? String(typeId) : ''),
              itemName: name,
              inspItemSn: sn,
              valueType: isNum ? 'numeric' : 'bool',
              results: [],
              memo: d.Memo || '',
            }
          } else {
            if (sn < (itemMap[itemKey].inspItemSn || 0)) {
              itemMap[itemKey].inspItemSn = sn
            }
            if (!itemMap[itemKey].memo && d.Memo) {
              itemMap[itemKey].memo = d.Memo
            }
          }
          itemMap[itemKey].results.push(d)
        })
      // 全量按 InspItemSn 升序；工站顺序由首次出现决定（不按工站名 localeCompare）
      return Object.values(itemMap).sort((a, b) => (Number(a.inspItemSn) || 0) - (Number(b.inspItemSn) || 0))
    },
    /** 数值型备注：每条实测值+单位，多条用 / 分隔（备注不填 NA） */
    formatNumericCheckMemo(results) {
      return (results || []).map((d) => {
        if (!d || d.InspItemValue == null || d.InspItemValue === '') return ''
        const num = this.formatByPrecision(d.InspItemValue, d.ValuePrecision)
        if (num === '') return ''
        const unit = d.UnitSymbol != null && d.UnitSymbol !== ''
          ? String(d.UnitSymbol)
          : (d.Unit != null && d.Unit !== '' ? String(d.Unit) : '')
        return unit ? `${num}${unit}` : num
      }).filter(Boolean).join(' / ')
    },
    /** 单条明细：数值+单位（无值返回空） */
    formatDetailValueWithUnit(d) {
      if (!d || d.InspItemValue == null || d.InspItemValue === '') return ''
      const num = this.formatByPrecision(d.InspItemValue, d.ValuePrecision)
      if (num === '') return ''
      const unit = d.UnitSymbol != null && d.UnitSymbol !== ''
        ? String(d.UnitSymbol)
        : (d.Unit != null && d.Unit !== '' ? String(d.Unit) : '')
      return unit ? `${num}${unit}` : num
    },
    /**
     * 不在尺寸列中的数值型项目 → 备注行文案：
     * 「项目名称：数值+单位 数值+单位…」（空格分隔）
     */
    collectExtraDimMemoLines(details, dimColumns) {
      const dimSet = {}
        ; (dimColumns || []).forEach((n) => {
          if (n != null && n !== '') dimSet[String(n)] = true
        })
      const itemMap = {}
        ; (details || []).forEach((d) => {
          if (!this.isNumericType(d.ValueType)) return
          const name = d.InspItemName != null ? String(d.InspItemName) : ''
          if (!name || dimSet[name]) return
          const key = d.SipInspItemId || `${d.InspItemType}||${name}`
          const sn = d.InspItemSn != null ? Number(d.InspItemSn) : 0
          if (!itemMap[key]) {
            itemMap[key] = { itemName: name, inspItemSn: sn, results: [] }
          } else if (sn < (itemMap[key].inspItemSn || 0)) {
            itemMap[key].inspItemSn = sn
          }
          itemMap[key].results.push(d)
        })
      return Object.values(itemMap)
        .sort((a, b) => (Number(a.inspItemSn) || 0) - (Number(b.inspItemSn) || 0))
        .map((it) => {
          const vals = (it.results || [])
            .slice()
            .sort((a, b) => (Number(a.InspSn) || 0) - (Number(b.InspSn) || 0))
            .map((d) => this.formatDetailValueWithUnit(d))
            .filter(Boolean)
            .join(' ')
          return vals ? `${it.itemName}：${vals}` : `${it.itemName}：`
        })
    },
    /** 将多余尺寸备注从上表第一行起写入 memo；行不够则追加空检验行 */
    applyExtraDimMemosToGroups(boolGroups, memoLines) {
      const lines = memoLines || []
      if (!lines.length) return boolGroups || []
      const groups = (boolGroups || []).slice()
      const flat = []
      groups.forEach((g) => {
        ; (g.items || []).forEach((it) => {
          flat.push(it)
        })
      })
      let i = 0
      for (; i < lines.length && i < flat.length; i++) {
        // 保留 SIP/明细已有备注，额外尺寸备注追加其后
        flat[i].memo = flat[i].memo
          ? `${flat[i].memo}；${lines[i]}`
          : lines[i]
      }
      if (i >= lines.length) return groups
      if (!groups.length) {
        groups.push({ stationName: '', items: [] })
      }
      const last = groups[groups.length - 1]
      for (; i < lines.length; i++) {
        last.items.push({
          sn: last.items.length + 1,
          itemName: '',
          inspQty: '',
          resultText: '',
          memo: lines[i],
        })
      }
      return groups
    },
    buildDimBlock(details, columns, sampleRowCount, options) {
      const failAsNg = !!(options && options.failAsNg)
      const emptyText = options && options.emptyText != null
        ? options.emptyText
        : this.getOptionalEmptyText()
      const cols = (columns || []).slice()
      const byName = {}
      details.forEach((d) => {
        const name = d.InspItemName != null ? String(d.InspItemName) : ''
        if (!name || !cols.includes(name)) return
        if (!byName[name]) byName[name] = []
        byName[name].push(d)
      })
      Object.keys(byName).forEach((name) => {
        byName[name].sort((a, b) => (a.InspSn || 0) - (b.InspSn || 0))
      })
      const meta = {}
      const results = {}
      cols.forEach((col) => {
        // 顺延对齐用的空列：只占位，不填 N/A
        if (this.isStampPadCol(col)) {
          meta[col] = { gauge: '', nominal: '', tolerance: '' }
          results[col] = ''
          return
        }
        const list = byName[col] || []
        const first = list[0] || {}
        meta[col] = {
          gauge: first.MeasurementDevice != null && first.MeasurementDevice !== '' ? String(first.MeasurementDevice) : '',
          nominal: first.NominalValue != null && first.NominalValue !== '' ? String(first.NominalValue) : '',
          tolerance: this.formatTolerance(first),
        }
        results[col] = this.colResultText(list, { failAsNg })
      })
      const sampleRows = []
      const count = Number(sampleRowCount) || 8
      for (let i = 0; i < count; i++) {
        const cells = {}
        cols.forEach((col) => {
          if (this.isStampPadCol(col)) {
            cells[col] = ''
            return
          }
          const list = byName[col] || []
          const d = list[i]
          const raw = d && d.InspItemValue != null && d.InspItemValue !== ''
            ? this.formatByPrecision(d.InspItemValue, d.ValuePrecision)
            : ''
          // 非必检：该行无值时填 N/A（有明细用明细；无该行仍用列首条判断是否非必检）
          cells[col] = fillOptionalNa(raw, d || list[0], emptyText)
        })
        sampleRows.push({ cells })
      }
      return { columns: cols, meta, results, sampleRows }
    },
    /** 指定尺寸列：实测值各行与检验结果固定填 OK（如试装） */
    applyForceOkDimColumns(block, columns) {
      if (!block || !columns || !columns.length) return block
      const colSet = {}
        ; (block.columns || []).forEach((c) => { colSet[c] = true })
      columns.forEach((col) => {
        if (!colSet[col]) return
        if (block.results) block.results[col] = 'OK'
          ; (block.sampleRows || []).forEach((row) => {
            if (!row.cells) row.cells = {}
            row.cells[col] = 'OK'
          })
      })
      return block
    },
    inMinuteRange(mins, range) {
      if (!range || range.length < 4) return false
      const s = range[0] * 60 + range[1]
      const e = range[2] * 60 + range[3]
      if (e > s) return mins >= s && mins < e
      return mins >= s || mins < e
    },
    slotStartMinutes(slot) {
      if (!slot) return null
      if (slot.range && slot.range.length >= 2) return slot.range[0] * 60 + slot.range[1]
      if (slot.dayRange && slot.dayRange.length >= 2) return slot.dayRange[0] * 60 + slot.dayRange[1]
      return null
    },
    /**
     * @param {object} [options]
     * @param {boolean} [options.gapToNext] 未命中时段时，落到开始时间晚于当前的下一格
     */
    findTimeSlotIndex(dateVal, slots, options) {
      if (!dateVal || !slots || !slots.length) return -1
      const m = this.$moment(dateVal)
      if (!m.isValid()) return -1
      const mins = m.hours() * 60 + m.minutes()
      for (let i = 0; i < slots.length; i++) {
        const slot = slots[i]
        if (slot.range && this.inMinuteRange(mins, slot.range)) return i
        if (this.inMinuteRange(mins, slot.dayRange) || this.inMinuteRange(mins, slot.nightRange)) {
          return i
        }
      }
      if (!(options && options.gapToNext)) return -1
      for (let i = 0; i < slots.length; i++) {
        const start = this.slotStartMinutes(slots[i])
        if (start != null && mins < start) return i
      }
      return -1
    },
    findSideDetails(details, names) {
      const listNames = names || []
      for (let i = 0; i < listNames.length; i++) {
        const name = listNames[i]
        const matched = (details || []).filter((d) => String(d.InspItemName || '') === name)
        if (matched.length) return matched
      }
      return []
    },
    mapPrintModel(order, details, tpl) {
      const layout = tpl.layout || 'switch-rail'
      if (layout === 'injection-stamp-d') {
        return this.mapInjectionStampDModel(order, details, tpl)
      }
      if (layout === 'injection-stamp-c') {
        return this.mapInjectionStampCModel(order, details, tpl)
      }
      return this.mapSwitchRailModel(order, details, tpl)
    },
    /** 是否需要存货属性（轨道改写 / 开关·自动手工螺丝扭力） */
    needsInventoryProps(tpl) {
      if (!tpl) return false
      return tpl.layout === 'rail-terminal' || tpl.layout === 'switch-rail'
    },
    /** 拉取存货属性：轨道文案 + 开关/自动手工螺丝扭力 */
    loadInventoryPropsForRail(order, tpl) {
      if (!this.needsInventoryProps(tpl)) return Promise.resolve([])
      const inventoryId = order && order.InventoryId
      if (!inventoryId) return Promise.resolve([])
      return this.$http.get('/api/MasterData/GetInventoryById', { id: inventoryId }).then((res) => {
        if (res.status === 200 && res.data && Array.isArray(res.data.InventoryProp)) {
          return res.data.InventoryProp
        }
        return []
      }).catch(() => [])
    },
    /** 螺丝扭力测试（名称包含）：原名后追加属性「扭力」值 */
    appendScrewTorqueProp(itemName, inventoryProps) {
      const name = itemName != null ? String(itemName).trim() : ''
      if (name.indexOf('螺丝扭力测试') < 0) return itemName
      const v = this.getInventoryPropValueByFuzzy(inventoryProps, '扭力')
      return v ? `${name}${v}` : name
    },
    /** 按 PropCode 取存货属性值 */
    getInventoryPropValueByCode(props, propCode) {
      const code = propCode != null ? String(propCode) : ''
      if (!code) return ''
      const hit = (props || []).find((p) => String(p.PropCode || '') === code)
      if (!hit || hit.PropValue == null) return ''
      return String(hit.PropValue).trim()
    },
    /** 属性模糊匹配：优先 PropCode 全等，再 PropCode/PropName 包含关键字 */
    getInventoryPropValueByFuzzy(props, keyword) {
      const key = keyword != null ? String(keyword) : ''
      if (!key) return ''
      const exact = this.getInventoryPropValueByCode(props, key)
      if (exact) return exact
      const hit = (props || []).find((p) => {
        const code = String(p.PropCode || '')
        const name = String(p.PropName || '')
        return code.indexOf(key) >= 0 || name.indexOf(key) >= 0
      })
      if (!hit || hit.PropValue == null) return ''
      return String(hit.PropValue).trim()
    },
    /** 数值型检验结果：实测值(+单位)用 / 分隔 */
    formatNumericResultSlash(results) {
      return (results || []).map((d) => this.formatDetailValueWithUnit(d))
        .filter((s) => s !== '').join('/')
    },
    railBlank(fallback) {
      return fallback || '________'
    },
    /** 拉拔力填空：无值用下划线占位；有值时数值下方仍保留横线（内联样式，预览 v-html 也能生效） */
    railFillBlankHtml(val) {
      if (!val) return '________'
      const style = 'display:inline-block;min-width:3.2em;margin:0 2px;padding:0 3px 1px;border-bottom:1px solid #000;text-align:center;line-height:1.2;vertical-align:baseline;'
      return `<span class="fill-blank" style="${style}">${this.escapeHtml(val)}</span>`
    },
    /** 耐电压属性值匹配 1600/2200/3000（支持带 V） */
    matchRailVoltageOption(propValue) {
      const raw = propValue != null ? String(propValue).trim() : ''
      if (!raw) return ''
      const opts = ['1600', '2200', '3000']
      const digits = raw.replace(/[^\d]/g, '')
      for (let i = 0; i < opts.length; i++) {
        if (raw === opts[i] || raw === `${opts[i]}V` || digits === opts[i]) return opts[i]
      }
      return ''
    },
    /**
     * 轨道首检耐电压文案：
     * 29 → 耐电压测试1分钟（□1600V□2200V□3000V）按属性勾选
     * 32 → 耐电压1分钟{值}V
     */
    formatRailWithstandVoltageItemName(inventoryProps, tpl) {
      const v = this.getInventoryPropValueByCode(inventoryProps, '耐电压')
      const is29 = !!(tpl && (tpl.id === 'ipqc-fa-rail-terminal' || tpl.docNo === 'QR-0803-29'))
      if (is29) {
        const matched = this.matchRailVoltageOption(v)
        const mark = (opt) => (matched === opt ? '☑' : '□')
        return `耐电压测试1分钟（${mark('1600')}1600V${mark('2200')}2200V${mark('3000')}3000V)`
      }
      return `耐电压1分钟${v || '\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0'}V`
    },
    /**
     * 轨道首检上表检验项目改写：
     * 推入力 / 耐电压1分钟 / 螺丝扭力测试(模糊) / 拉拔力合并行
     */
    formatRailTerminalCheckItemName(itemName, inventoryProps, tpl) {
      const name = itemName != null ? String(itemName).trim() : ''
      if (name === '推入力') {
        const v = this.getInventoryPropValueByCode(inventoryProps, '推入力')
        return `推入力测试（N)不可大于${v || '\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0'}N`
      }
      if (name === '耐电压1分钟') {
        return this.formatRailWithstandVoltageItemName(inventoryProps, tpl)
      }
      if (name.indexOf('螺丝扭力测试') >= 0) {
        return this.appendScrewTorqueProp(name, inventoryProps)
      }
      return itemName
    },
    /** propPrefix：如「末件检_」——标题仅第一行加前缀；属性 PropCode 同步加前缀 */
    formatRailPullForceItemName(inventoryProps, propPrefix) {
      const p = propPrefix != null ? String(propPrefix) : ''
      const maxDia = this.getInventoryPropValueByCode(inventoryProps, `${p}最大线径`)
      const maxForce = this.getInventoryPropValueByCode(inventoryProps, `${p}最大拉拔力`)
      const minDia = this.getInventoryPropValueByCode(inventoryProps, `${p}最小线径`)
      const minForce = this.getInventoryPropValueByCode(inventoryProps, `${p}最小拉拔力`)
      const title = `${p}拉拔力测试 (N)`
      return {
        text: [
          title,
          `最大线径${this.railBlank(maxDia)}拉拔力${this.railBlank(maxForce)}`,
          `最小线径${this.railBlank(minDia)}拉拔力${this.railBlank(minForce)}`,
        ].join('\n'),
        html: [
          this.escapeHtml(title),
          `最大线径${this.railFillBlankHtml(maxDia)}拉拔力${this.railFillBlankHtml(maxForce)}`,
          `最小线径${this.railFillBlankHtml(minDia)}拉拔力${this.railFillBlankHtml(minForce)}`,
        ].join('<br>'),
      }
    },
    isRailForceQtyOneItem(name) {
      const n = name != null ? String(name).trim() : ''
      return n === '推入力'
        || n === '接地片与导电片分离力必须大于3KG'
        || n === '拉拔力最大线径'
        || n === '拉拔力最小线径'
        || n === '末件检_拉拔力最大线径'
        || n === '末件检_拉拔力最小线径'
        || n === '__rail_pull_force__'
        || n === '__rail_pull_force_final__'
    },
    /** 轨道首检：上表行结果/数量（数值型填实测值；指定项数量固定 1） */
    buildRailTerminalCheckRow(it, inventoryProps, emptyText, options) {
      const opts = options || {}
      const rawName = it.itemName != null ? String(it.itemName).trim() : ''
      let resultText
      if (opts.pullForceMerged) {
        const maxLine = this.formatNumericResultSlash(opts.maxResults)
        const minLine = this.formatNumericResultSlash(opts.minResults)
        const hasAny = !!(maxLine || minLine)
        if (!hasAny) {
          const all = [].concat(opts.maxResults || [], opts.minResults || [])
          resultText = this.fillOptionalEmpty('', all.length ? all : (it.results || []))
        } else {
          resultText = `${maxLine || ''}\n${minLine || ''}`
        }
      } else if (it.valueType === 'numeric') {
        const vals = this.formatNumericResultSlash(it.results)
        resultText = vals || this.fillOptionalEmpty('', it.results)
      } else {
        resultText = this.colResultText(it.results)
      }
      let inspQty = resultText === emptyText ? emptyText : ((it.results && it.results.length) || '')
      if (opts.forceQtyOne || this.isRailForceQtyOneItem(rawName)) {
        if (resultText !== emptyText) inspQty = 1
      }
      let itemName = ''
      let itemNameHtml = ''
      if (opts.pullForceMerged) {
        const formatted = this.formatRailPullForceItemName(inventoryProps, opts.propPrefix || '')
        itemName = formatted.text
        itemNameHtml = formatted.html
      } else {
        itemName = this.formatRailTerminalCheckItemName(rawName, inventoryProps, opts.tpl)
      }
      const memo = it.valueType === 'numeric'
        ? this.formatNumericCheckMemo(it.results)
        : (it.memo || '')
      return { itemName, itemNameHtml, inspQty, resultText, memo }
    },
    /** 轨道首检：合并一对拉拔力最大/最小线径 */
    mergeRailPullForcePair(checkItems, inventoryProps, emptyText, pair, tpl) {
      const maxName = pair.maxName
      const minName = pair.minName
      const propPrefix = pair.propPrefix || ''
      const mergedKey = pair.mergedKey || '__rail_pull_force__'
      let maxItem = null
      let minItem = null
        ; (checkItems || []).forEach((it) => {
          const n = it.itemName != null ? String(it.itemName).trim() : ''
          if (n === maxName) maxItem = it
          else if (n === minName) minItem = it
        })
      if (!maxItem && !minItem) return null
      const host = maxItem || minItem
      const mergedResults = [].concat(
        (maxItem && maxItem.results) || [],
        (minItem && minItem.results) || []
      )
      const row = this.buildRailTerminalCheckRow(
        {
          itemName: mergedKey,
          valueType: 'numeric',
          results: mergedResults,
          memo: '',
        },
        inventoryProps,
        emptyText,
        {
          pullForceMerged: true,
          forceQtyOne: true,
          propPrefix,
          tpl,
          maxResults: (maxItem && maxItem.results) || [],
          minResults: (minItem && minItem.results) || [],
        }
      )
      return {
        maxName,
        minName,
        stationName: host.stationName,
        row,
      }
    },
    /** 轨道首检：合并拉拔力 / 末件检_拉拔力两项并套用文案/数量/结果规则 */
    buildRailTerminalBoolGroups(checkItems, inventoryProps, emptyText, tpl) {
      const pairs = [
        {
          maxName: '拉拔力最大线径',
          minName: '拉拔力最小线径',
          propPrefix: '',
          mergedKey: '__rail_pull_force__',
        },
        {
          maxName: '末件检_拉拔力最大线径',
          minName: '末件检_拉拔力最小线径',
          propPrefix: '末件检_',
          mergedKey: '__rail_pull_force_final__',
        },
      ]
      const mergedByName = {}
      pairs.forEach((pair) => {
        const merged = this.mergeRailPullForcePair(checkItems, inventoryProps, emptyText, pair, tpl)
        if (!merged) return
        mergedByName[pair.maxName] = merged
        mergedByName[pair.minName] = merged
      })
      const groupMap = {}
      const groupOrder = []
      const doneMerged = {}
      const pushRow = (stationName, row) => {
        const gkey = stationName || ''
        if (!groupMap[gkey]) {
          groupMap[gkey] = { stationName: gkey, items: [] }
          groupOrder.push(gkey)
        }
        groupMap[gkey].items.push({
          sn: groupMap[gkey].items.length + 1,
          itemName: row.itemName,
          itemNameHtml: row.itemNameHtml || '',
          inspQty: row.inspQty,
          resultText: row.resultText,
          memo: row.memo,
        })
      }
        ; (checkItems || []).forEach((it) => {
          const n = it.itemName != null ? String(it.itemName).trim() : ''
          const merged = mergedByName[n]
          if (merged) {
            const key = `${merged.maxName}|${merged.minName}`
            if (doneMerged[key]) return
            doneMerged[key] = true
            pushRow(merged.stationName, merged.row)
            return
          }
          pushRow(
            it.stationName,
            this.buildRailTerminalCheckRow(it, inventoryProps, emptyText, { tpl })
          )
        })
      return groupOrder.map((k) => groupMap[k])
    },
    /** 检验项目/结果多行时撑开行高（勿写死过小 height，避免字压在表格横线上） */
    checkContentRowStyle(item, grp) {
      const nameLines = String((item && item.itemName) || '').split('\n').length
      const htmlLines = item && item.itemNameHtml
        ? String(item.itemNameHtml).split(/<br\s*\/?>/i).length
        : 0
      const resultLines = String((item && item.resultText) || '').split('\n').length
      const lines = Math.max(nameLines, htmlLines, resultLines, 1)
      if (lines <= 1) return this.stationVRowStyle(grp)
      return { height: 'auto', minHeight: `${lines * 18 + 8}px` }
    },
    /** 换行文本转打印 HTML */
    formatMultilineHtml(text) {
      return this.escapeHtml(text || '').replace(/\n/g, '<br>')
    },
    /**
     * 材质：按该单备料名称匹配 MaterialType。
     * 多个备料时显示第一个命中的材质。
     */
    resolveMaterialName(order) {
      const rows = (order && order.prepMaterials) || []
      const names = rows.map((m) => m && m.InventoryName).filter((name) => name)
      return matchFirstMaterialDictName(names, this.materialDictItems)
    },
    /** 技术员：订单 Technician 存的是字典编码，导出换成名称（未配置时回退显示编码） */
    resolveTechnicianName(order) {
      return resolveTechnicianName(order && order.Technician, this.technicianDict)
    },
    /** 展示为空时填「/」（0 保留） */
    slashIfEmpty(val) {
      if (val == null) return '/'
      if (typeof val === 'number') return Number.isNaN(val) ? '/' : val
      const s = String(val).trim()
      return s === '' ? '/' : val
    },
    /** 非必检空值文案：模板 optionalEmptyText，默认 N/A */
    getOptionalEmptyText(tpl) {
      const t = tpl || getIpqcFirstArticleTemplate(this.templateId)
      const v = t && t.optionalEmptyText
      return v != null && String(v) !== '' ? String(v) : OPTIONAL_EMPTY_TEXT
    },
    fillOptionalEmpty(display, detailsOrItem, tpl) {
      return fillOptionalNa(display, detailsOrItem, this.getOptionalEmptyText(tpl))
    },
    /** 左上角线别/机台显示值：按模板 lineValueMode + 当前 AreaCode / 模板类型 */
    resolveFaLineValue(order, tpl) {
      const mode = tpl && tpl.lineValueMode
      const code = this.areaCode != null ? String(this.areaCode).trim() : ''
      const machine = (order && order.MachineNo) || ''
      if (mode === 'auto-manual') {
        // 手工线区固定「手工线」；自动组装填机台号
        if (code === IPQC_AREA_CODE.MANUAL_LINE) return '手工线'
        return machine
      }
      if (mode === 'switch-rail') {
        // 优先按当前区域；区域不明时按模板（开关 / 轨道式端子）
        if (code === IPQC_AREA_CODE.SWITCH) return '开关线'
        if (code === IPQC_AREA_CODE.RAIL_TERMINAL) return '轨道线'
        if (tpl.layout === 'rail-terminal') return '轨道线'
        return '开关线'
      }
      return machine
    },
    /** 自动组手工线：名称含「螺丝扭力测试」时备注写死 */
    resolveAutoManualScrewTorqueMemo(itemName, tpl) {
      if (!tpl || tpl.id !== 'ipqc-fa-auto-manual-line') return null
      const name = itemName != null ? String(itemName) : ''
      if (name.indexOf('螺丝扭力测试') < 0) return null
      return 'MX/MWX/ME/MC/OS19001系列无螺丝'
    },
    mapSwitchRailModel(order, details, tpl) {
      const qty = Number(order.Qty) || 0
      // 不良按明细重算合格数（含非必检规则），不直接信库 QualifiedQty
      const defect = calcDefectQty(details, qty)
      const inspResult = Number(order.InspResult)
      const woQty = this.hasRealWorkOrderQty(order.WorkOrderQty) ? order.WorkOrderQty : ''
      const inspQtyText = qty || ''
      const dimColumns = tpl.dimColumns || []
      const checkItems = this.collectCheckSectionItems(details, {
        includeExtraNumeric: !!tpl.checkIncludeExtraNumeric,
        dimColumns,
      })
      const emptyText = this.getOptionalEmptyText(tpl)
      const inventoryProps = (order && order.inventoryProps) || []
      let boolGroups
      if (tpl.layout === 'rail-terminal') {
        boolGroups = this.buildRailTerminalBoolGroups(checkItems, inventoryProps, emptyText, tpl)
      } else {
        const groupMap = {}
        const groupOrder = []
        checkItems.forEach((it) => {
          const gkey = it.stationName || ''
          if (!groupMap[gkey]) {
            groupMap[gkey] = { stationName: gkey, items: [] }
            groupOrder.push(gkey)
          }
          const itemCount = (it.results && it.results.length) || 0
          const resultText = this.colResultText(it.results)
          // 非必检未检：结果与检验数量均填 N/A；已检则数量为明细条数
          const inspQty = resultText === emptyText ? emptyText : (itemCount || '')
          const fixedMemo = this.resolveAutoManualScrewTorqueMemo(it.itemName, tpl)
          const memo = fixedMemo != null
            ? fixedMemo
            : (it.valueType === 'numeric'
              ? this.formatNumericCheckMemo(it.results)
              : (it.memo || ''))
          groupMap[gkey].items.push({
            sn: groupMap[gkey].items.length + 1,
            itemName: this.appendScrewTorqueProp(it.itemName, inventoryProps),
            inspQty,
            resultText,
            memo,
          })
        })
        boolGroups = groupOrder.map((k) => groupMap[k])
      }
      if (tpl.extraDimInMemo) {
        const memoLines = this.collectExtraDimMemoLines(details, dimColumns)
        boolGroups = this.applyExtraDimMemosToGroups(boolGroups, memoLines)
          // 额外尺寸写入备注后，螺丝扭力行仍强制固定文案
          ; (boolGroups || []).forEach((g) => {
            ; (g.items || []).forEach((item) => {
              const fixed = this.resolveAutoManualScrewTorqueMemo(item.itemName, tpl)
              if (fixed != null) item.memo = fixed
            })
          })
      }
      const block = this.applyForceOkDimColumns(
        this.buildDimBlock(details, dimColumns, Number(tpl.sampleRowCount) || 10),
        tpl.forceOkDimColumns
      )
      return {
        layout: tpl.layout || 'switch-rail',
        showCheckMemo: tpl.showCheckMemo !== false,
        checkColSpans: tpl.checkColSpans || { station: 2, sn: 1, item: 4, qty: 1, result: 2, memo: 4 },
        companyName: tpl.companyName,
        reportTitle: tpl.reportTitle,
        docNo: tpl.docNo,
        version: tpl.version,
        legend: (tpl.legend || []).slice(),
        machineLabel: tpl.machineLabel || '机台号',
        machineNo: this.resolveFaLineValue(order, tpl),
        dateLabel: this.formatDateLabel(order.InspOrderDate || order.GeneratedAt),
        productCode: order.InventoryCode || '',
        customerName: this.slashIfEmpty(order.CustomerName || order.CustName || ''),
        orderNo: this.slashIfEmpty(order.ErpOrderNo || order.SaleOrderNo || order.OrderNo || ''),
        orderQty: woQty,
        dispatchNo: order.MfgOrderNo || '',
        dispatchQty: woQty,
        inspQty: inspQtyText,
        defectQty: defect || (defect === 0 ? 0 : ''),
        defectRate: this.formatDefectRate(qty, defect),
        boolGroups,
        dimColumns: block.columns,
        dimMeta: block.meta,
        dimResults: block.results,
        sampleRows: block.sampleRows,
        judgePass: inspResult === 1,
        judgeStop: inspResult === -1,
        judgeSpecial: false,
        supervisorName: order.ReviewedByName || '',
        qaName: order.CreatedByName || '',
        prodLineName: '',
      }
    },
    /** 射出/冲压：单页实测行数（模板默认，如 C 版 10） */
    resolveStampPageSize(tpl) {
      return Number(tpl && tpl.sampleRowCount) || 10
    },
    /**
     * 射出/冲压：实测总行数。
     * 穴数超过单页行数时取穴数，再按页切分（换页，不当页加行）。
     */
    resolveStampTotalSampleRows(tpl, order) {
      const pageSize = this.resolveStampPageSize(tpl)
      const cavity = Number(order && order.Qty) || 0
      return cavity > pageSize ? cavity : pageSize
    },
    /** 按单页行数切成多页；每页固定 size 行序号（末页不足则空行补齐） */
    splitStampSamplePages(model, pageSize) {
      const size = Math.max(1, Number(pageSize) || 10)
      const blocks = model.dimBlocks || []
      const side = model.sideSamples || null
      const total = Math.max(
        size,
        ...blocks.map((b) => (b.sampleRows || []).length),
        side ? side.length : 0
      )
      const padRows = (rows, cols) => {
        const list = (rows || []).slice()
        while (list.length < size) {
          const cells = {}
            ; (cols || []).forEach((c) => { cells[c] = '' })
          list.push({ cells })
        }
        return list
      }
      const padSide = (arr) => {
        const list = (arr || []).slice()
        while (list.length < size) list.push('')
        return list
      }
      const pages = []
      for (let start = 0; start < total; start += size) {
        const end = Math.min(start + size, total)
        const page = {
          ...model,
          sampleIndexOffset: start,
          dimBlocks: blocks.map((block) => ({
            ...block,
            sampleRows: padRows((block.sampleRows || []).slice(start, end), block.columns),
          })),
        }
        delete page.stampPages
        if (side) page.sideSamples = padSide(side.slice(start, end))
        pages.push(page)
      }
      return pages
    },
    attachStampPages(model, tpl) {
      const pages = this.splitStampSamplePages(model, this.resolveStampPageSize(tpl))
      model.stampPages = pages
      return model
    },
    /** 字母尺寸列排序：A…Z、AA… */
    sortLetterDimColumns(names) {
      return (names || []).slice().sort((a, b) => {
        const na = String(a).toUpperCase()
        const nb = String(b).toUpperCase()
        if (na.length !== nb.length) return na.length - nb.length
        return na < nb ? -1 : na > nb ? 1 : 0
      })
    },
    /**
     * 固定上下行字母列之外、明细里出现的字母型数值尺寸（如 C 版固定到 V 后多出的 W、X）。
     */
    collectStampExtraDimColumns(details, tpl) {
      const fixed = {}
        ;[
          ...(tpl.dimColumnsUpper || []),
          ...(tpl.dimColumnsLower || []),
          ...(tpl.sideColumnNames || []),
          tpl.sideColumnLabel,
        ].forEach((n) => {
          if (n != null && String(n).trim() !== '') fixed[String(n).trim()] = true
        })
      const seen = {}
      const names = []
        ; (details || []).forEach((d) => {
          if (!this.isNumericType(d.ValueType)) return
          const name = d.InspItemName != null ? String(d.InspItemName).trim() : ''
          if (!name || fixed[name] || seen[name]) return
          if (!/^[A-Za-z]+$/.test(name)) return
          seen[name] = true
          names.push(name)
        })
      return this.sortLetterDimColumns(names)
    },
    isStampPadCol(col) {
      if (col == null) return true
      const s = String(col)
      return s.trim() === '' || s.indexOf('__pad') === 0
    },
    dimColLabel(col) {
      return this.isStampPadCol(col) ? '' : String(col)
    },
    /**
     * 射出/冲压尺寸块：固定上下行字母 + 多出字母合并排序后均分两行；
     * 总数为奇数时上行多 1 列，下行末尾留空对齐。
     * @returns {{ blocks: object[], letterColCount: number }}
     */
    buildStampDimBlocks(details, tpl, sampleCount, dimOpts) {
      const fixed = []
      const seen = {}
        ;[
          ...(tpl.dimColumnsUpper || []),
          ...(tpl.dimColumnsLower || []),
        ].forEach((n) => {
          const name = n != null ? String(n).trim() : ''
          if (!name || this.isStampPadCol(name) || seen[name]) return
          seen[name] = true
          fixed.push(name)
        })
      const extras = this.collectStampExtraDimColumns(details, tpl)
      extras.forEach((n) => {
        if (!n || seen[n]) return
        seen[n] = true
        fixed.push(n)
      })
      const sorted = this.sortLetterDimColumns(fixed)
      const n = sorted.length
      const upperLen = Math.max(1, Math.ceil(n / 2))
      const upperCols = sorted.slice(0, upperLen)
      const lowerCols = sorted.slice(upperLen)
      // 单数：下行末尾补空列，与上行列数一致
      let padI = 0
      while (lowerCols.length < upperLen) lowerCols.push(`__pad${padI++}`)
      return {
        letterColCount: upperLen,
        blocks: [
          this.buildDimBlock(details, upperCols, sampleCount, dimOpts),
          this.buildDimBlock(details, lowerCols, sampleCount, dimOpts),
        ],
      }
    },
    /** C/D 整表列数：左 2 + 字母列 +（C 版侧栏 1） */
    stampSheetColTotal(letterColCount, withSide) {
      return 2 + Math.max(1, Number(letterColCount) || 1) + (withSide ? 1 : 0)
    },
    /** 时段区右侧补列：尺寸区变宽后与整表对齐 */
    stampSlotPadSpan(sheet) {
      const total = (sheet && sheet.colTotal) || 14
      const slots = ((sheet && sheet.timeSlots) || []).length
      return Math.max(0, total - 2 - slots * 2)
    },
    /**
     * 射出/冲压半份列宽单元：实测值 1 半份 + 其余每列 2 半份 = 2*colTotal - 1。
     * 序号列用 col-dim（与 A/B/C 同宽）；总宽必须 = 100%，否则 Chrome 打印会缩小裁切。
     */
    stampHalfUnits(sheetOrColTotal) {
      const total = typeof sheetOrColTotal === 'number'
        ? sheetOrColTotal
        : ((sheetOrColTotal && sheetOrColTotal.colTotal) || 14)
      return Math.max(3, 2 * Number(total) - 1)
    },
    stampSheetColStyle(sheetOrColTotal) {
      return { '--fa-half-units': String(this.stampHalfUnits(sheetOrColTotal)) }
    },
    stampSheetColStyleAttr(sheetOrColTotal) {
      return `--fa-half-units:${this.stampHalfUnits(sheetOrColTotal)}`
    },
    /** 表头 spans 合计不足时，加到最后一格，与尺寸区列数对齐 */
    alignStampHeaderSpans(spans, colTotal, trailingCols) {
      const list = (spans || []).slice()
      if (!list.length) return list
      const trail = Number(trailingCols) || 0
      const sum = list.reduce((a, b) => a + (Number(b) || 0), 0) + trail
      const pad = (Number(colTotal) || sum) - sum
      if (pad > 0) list[list.length - 1] = (Number(list[list.length - 1]) || 0) + pad
      return list
    },
    mapInjectionStampDModel(order, details, tpl) {
      const inspResult = Number(order.InspResult)
      const dateRaw = order.InspOrderDate || order.GeneratedAt
      const slotTimeRaw = order.JudgedAt || ''
      const sampleCount = this.resolveStampTotalSampleRows(tpl, order)
      const dimOpts = { failAsNg: true }
      const built = this.buildStampDimBlocks(details, tpl, sampleCount, dimOpts)
      const dimBlocks = built.blocks
      const colTotal = this.stampSheetColTotal(built.letterColCount, false)
      const timeSlots = (tpl.timeSlotColumns || []).slice()
      const hit = this.findTimeSlotIndex(slotTimeRaw, timeSlots)
      const excludeNames = this.stampAppearanceExcludeNames(details, tpl)
      const boolItems = this.sortStampAppearanceItems(this.collectBoolItems(details, excludeNames))
      const appearanceItems = boolItems.map((it) => {
        const slotValues = timeSlots.map(() => '')
        if (hit >= 0) slotValues[hit] = this.formatStampAppearanceCell(it)
        return { itemName: it.itemName, slotValues }
      })
      const appearanceSlotJudges = this.buildAppearanceSlotJudgesFromItems(boolItems, hit, timeSlots.length)
      const cavityQty = Number(order.Qty) || 0
      const headerLabels = ['检验日期', '派单号', '料号', '机台', '材质', '穴数', '接班数量', '下班数量', '生产总数', '技术员']
      const headerSpans = this.alignStampHeaderSpans(
        [2, 2, 3, 1, 1, 1, 1, 1, 1, 1],
        colTotal,
        0
      )
      const headerValues = [
        this.formatDateLabel(dateRaw),
        order.MfgOrderNo || '',
        order.InventoryCode || '',
        order.MachineNo || '',
        this.resolveMaterialName(order),
        cavityQty || '',
        '',
        '',
        '',
        this.resolveTechnicianName(order),
      ]
      const footMid = Math.max(0, colTotal - 4)
      const footValLeft = Math.floor(footMid / 2)
      const footValRight = footMid - footValLeft
      return this.attachStampPages({
        layout: 'injection-stamp-d',
        companyName: tpl.companyName,
        reportTitle: tpl.reportTitle,
        docNo: tpl.docNo,
        version: tpl.version,
        legend: (tpl.legend || []).slice(),
        appearanceNotes: (tpl.appearanceNotes || []).slice(),
        moldSetter: '',
        orderQtyLabel: '',
        cycleLabel: '',
        headerLabels,
        headerSpans,
        headerValues,
        colTotal,
        dimLetterColCount: built.letterColCount,
        judgeContentSpan: colTotal - 2,
        footValLeft,
        footValRight,
        dimBlocks,
        timeSlots,
        appearanceItems,
        appearanceSlotJudges,
        judgePass: inspResult === 1,
        judgeFail: inspResult === -1,
        judgeReject: false,
        judgeRework: false,
        instruction: '',
        remark: order.Memo || '',
        supervisorName: order.ReviewedByName || '',
        qaName: order.CreatedByName || '',
      }, tpl)
    },
    mapInjectionStampCModel(order, details, tpl) {
      const inspResult = Number(order.InspResult)
      const dateRaw = order.InspOrderDate || order.GeneratedAt
      const slotTimeRaw = order.JudgedAt || ''
      const sampleCount = this.resolveStampTotalSampleRows(tpl, order)
      const sideNames = tpl.sideColumnNames || ['试装', '备注/试装', '备注']
      const sideLabel = tpl.sideColumnLabel || '备注/试装'
      const sideDetails = this.findSideDetails(details, sideNames).slice()
      sideDetails.sort((a, b) => (a.InspSn || 0) - (b.InspSn || 0))
      const sideSamples = []
      for (let i = 0; i < sampleCount; i++) {
        const d = sideDetails[i]
        const raw = d && d.InspItemValue != null && d.InspItemValue !== ''
          ? String(d.InspItemValue)
          : ''
        sideSamples.push(this.fillOptionalEmpty(raw, d || sideDetails[0]))
      }
      const dimOpts = { failAsNg: true }
      const built = this.buildStampDimBlocks(details, tpl, sampleCount, dimOpts)
      const dimBlocks = built.blocks
      const colTotal = this.stampSheetColTotal(built.letterColCount, true)
      const timeSlots = (tpl.timeSlotColumns || []).slice()
      const hit = this.findTimeSlotIndex(slotTimeRaw, timeSlots, { gapToNext: !!tpl.slotGapToNext })
      const excludeNames = this.stampAppearanceExcludeNames(details, tpl)
      const boolItems = this.sortStampAppearanceItems(this.collectBoolItems(details, excludeNames))
      const appearanceItems = boolItems.map((it) => {
        const slotValues = timeSlots.map(() => '')
        if (hit >= 0) slotValues[hit] = this.formatStampAppearanceCell(it)
        return { itemName: it.itemName, slotValues }
      })
      const appearanceSlotJudges = this.buildAppearanceSlotJudgesFromItems(boolItems, hit, timeSlots.length)
      const cavityQty = Number(order.Qty) || 0
      const headerLabels = ['检验日期', '派单号', '品名', '料号', '机台', '材质', '模穴号']
      const headerSpans = this.alignStampHeaderSpans(
        [2, 2, 3, 2, 1, 1, 1],
        colTotal,
        2
      )
      const headerValues = [
        this.formatDateLabel(dateRaw),
        order.MfgOrderNo || '',
        order.InventoryName || order.ProductName || order.InventoryCode || '',
        order.InventoryCode || '',
        order.MachineNo || '',
        this.resolveMaterialName(order),
        cavityQty || '',
      ]
      const footMid = Math.max(0, colTotal - 4)
      const footValLeft = Math.floor(footMid / 2)
      const footValRight = footMid - footValLeft
      return this.attachStampPages({
        layout: 'injection-stamp-c',
        companyName: tpl.companyName,
        reportTitle: tpl.reportTitle,
        docNo: tpl.docNo,
        version: tpl.version,
        legend: (tpl.legend || []).slice(),
        appearanceNotes: (tpl.appearanceNotes || []).slice(),
        headerLabels,
        headerSpans,
        headerValues,
        colTotal,
        dimLetterColCount: built.letterColCount,
        judgeContentSpan: colTotal - 2,
        footValLeft,
        footValRight,
        dimBlocks,
        sideLabel,
        sideResult: this.colResultText(sideDetails, { failAsNg: true }),
        sideSamples,
        timeSlots,
        appearanceItems,
        appearanceSlotJudges,
        judgePass: inspResult === 1,
        judgeFail: inspResult === -1,
        judgeReject: false,
        judgeRework: false,
        instruction: '',
        remark: order.Memo || '',
        supervisorName: order.ReviewedByName || '',
        qaName: order.CreatedByName || '',
      }, tpl)
    },
    buildPrintHtml(model) {
      if (model.layout === 'injection-stamp-d') {
        return this.buildInjectionStampDPrintHtml(model)
      }
      if (model.layout === 'injection-stamp-c') {
        return this.buildInjectionStampCPrintHtml(model)
      }
      return this.buildSwitchRailPrintHtml(model)
    },
    stampPrintPages(model) {
      return (model && model.stampPages && model.stampPages.length)
        ? model.stampPages
        : [model]
    },
    buildSwitchRailPrintHtml(model) {
      const dimCols = model.dimColumns || []
      const sampleCount = (model.sampleRows || []).length
      const spans = model.checkColSpans || { station: 2, sn: 1, item: 4, qty: 1, result: 2, memo: 4 }
      const showMemo = model.showCheckMemo !== false
      const boolRows = (model.boolGroups || []).map((grp) => {
        const rows = (grp.items || []).length
        const spanH = this.stationVSpanHeight(grp.stationName, rows)
        const rowH = this.stationVRowHeight(grp.stationName, rows)
        const needSpan = spanH > rows * 22
        const needRow = rowH > 22
        return grp.items.map((item, ii) => {
          const groupTd = ii === 0
            ? `<td class="station-v" colspan="${spans.station}" rowspan="${rows}"${needSpan ? ` style="height:${spanH}px"` : ''}>${this.escapeHtml(grp.stationName)}</td>`
            : ''
          const contentStyle = this.checkContentRowStyle(item, grp)
          const minH = contentStyle && contentStyle.minHeight
            ? parseInt(String(contentStyle.minHeight), 10) || 0
            : 0
          const fixedH = contentStyle && contentStyle.height && contentStyle.height !== 'auto'
            ? parseInt(String(contentStyle.height), 10) || 0
            : 0
          const useH = Math.max(needRow ? rowH : 0, minH, fixedH)
          const rowStyle = useH > 22
            ? ` style="height:auto;min-height:${useH}px"`
            : ''
          const memoTd = showMemo
            ? `<td class="ta-l" colspan="${spans.memo}"${rowStyle}>${this.escapeHtml(item.memo)}</td>`
            : ''
          return `<tr class="check-row">${groupTd}<td colspan="${spans.sn}"${rowStyle}>${item.sn}</td>`
            + `<td class="ta-l pre-line" colspan="${spans.item}"${rowStyle}>${item.itemNameHtml || this.formatMultilineHtml(item.itemName)}</td>`
            + `<td colspan="${spans.qty}"${rowStyle}>${this.escapeHtml(item.inspQty)}</td>`
            + `<td class="pre-line" colspan="${spans.result}"${rowStyle}>${this.formatMultilineHtml(item.resultText)}</td>`
            + `${memoTd}</tr>`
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
        return `<td class="tol-cell">${this.formatTolHtml(v)}</td>`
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
      const checkHead = `<tr class="check-head"><td colspan="${spans.station}"></td>`
        + `<td colspan="${spans.sn}">项次</td>`
        + `<td colspan="${spans.item}">检验项目</td>`
        + `<td colspan="${spans.qty}">检验数量</td>`
        + `<td colspan="${spans.result}">检验结果</td>`
        + (showMemo ? `<td colspan="${spans.memo}">备　注</td>` : '')
        + '</tr>'

      return [
        '<!DOCTYPE html><html><head><meta charset="utf-8">',
        `<style>${SHEET_CSS}</style></head><body>`,
        '<div class="fa-sheet">',
        `<div class="sheet-company">${this.escapeHtml(model.companyName)}</div>`,
        `<div class="sheet-title">${this.escapeHtml(model.reportTitle)}</div>`,
        '<div class="sheet-meta-line">',
        `<span>${this.escapeHtml(model.machineLabel || '机台号')}：${this.escapeHtml(model.machineNo)}</span>`,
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
        checkHead,
        boolRows,
        '<tr class="dim-title-tr"><td colspan="14" class="dim-title-cell">尺　寸　检　验</td></tr>',
        `<tr class="dim-head"><td colspan="2">项　目</td>${dimHeads}</tr>`,
        `<tr class="dim-row"><td colspan="2">标准值</td>${dimNominal}</tr>`,
        `<tr class="dim-row"><td colspan="2">公　差</td>${dimTol}</tr>`,
        `<tr class="dim-row"><td colspan="2">量　具</td>${dimGauge}</tr>`,
        dimSamples,
        `<tr class="dim-row"><td colspan="2">检验结果</td>${dimResults}</tr>`,
        '<tr class="judge-tr"><td colspan="14" class="judge-cell">最终判定：',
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
    buildInjectionStampDSheetHtml(model) {
      const colTotal = model.colTotal || 14
      const judgeSpan = model.judgeContentSpan || (colTotal - 2)
      const footLeft = model.footValLeft || 6
      const footRight = model.footValRight || 4
      const slotPad = this.stampSlotPadSpan(model)
      const slotPadTd = slotPad ? `<td colspan="${slotPad}"></td>` : ''
      // 实测值半列 + 序号起整列（与字母列同宽）
      const colgroup = '<colgroup><col class="col-l1" />'
        + Array(Math.max(1, colTotal - 1)).fill('<col class="col-dim" />').join('')
        + '</colgroup>'
      const idxOff = Number(model.sampleIndexOffset) || 0
      const headerLbl = (model.headerLabels || []).map((lbl, i) =>
        `<td class="meta-lbl" colspan="${model.headerSpans[i]}">${this.escapeHtml(lbl)}</td>`
      ).join('')
      const headerVal = (model.headerValues || []).map((val, i) =>
        `<td class="meta-val" colspan="${model.headerSpans[i]}">${this.escapeHtml(val)}</td>`
      ).join('')
      const dimBlocksHtml = (model.dimBlocks || []).map((block, bi) => {
        const cols = block.columns || []
        const sampleCount = (block.sampleRows || []).length
        const heads = cols.map((c) => `<td>${this.escapeHtml(this.dimColLabel(c))}</td>`).join('')
        const nominal = cols.map((c) => `<td>${this.escapeHtml((block.meta[c] && block.meta[c].nominal) || '')}</td>`).join('')
        const tol = cols.map((c) => `<td class="tol-cell">${this.formatTolHtml((block.meta[c] && block.meta[c].tolerance) || '')}</td>`).join('')
        const gauge = cols.map((c) => `<td>${this.escapeHtml((block.meta[c] && block.meta[c].gauge) || '')}</td>`).join('')
        const samples = (block.sampleRows || []).map((row, ri) => {
          const cells = cols.map((c) => `<td>${this.escapeHtml(row.cells[c] || '')}</td>`).join('')
          const measuredTd = ri === 0
            ? `<td class="station-v" rowspan="${sampleCount}">实测值</td>`
            : ''
          return `<tr class="dim-row">${measuredTd}<td>${idxOff + ri + 1}</td>${cells}</tr>`
        }).join('')
        const results = cols.map((c) => `<td>${this.escapeHtml((block.results && block.results[c]) || '')}</td>`).join('')
        const headRows = bi === 0
          ? [
            `<tr class="dim-title-tr"><td colspan="${colTotal}" class="dim-title-cell">尺　寸　检　验</td></tr>`,
            `<tr class="dim-head"><td colspan="2">项　目</td>${heads}</tr>`,
          ].join('')
          : `<tr class="dim-head"><td colspan="2">项　目</td>${heads}</tr>`
        return [
          headRows,
          `<tr class="dim-row"><td colspan="2">标准值</td>${nominal}</tr>`,
          `<tr class="dim-row"><td colspan="2">公　差</td>${tol}</tr>`,
          `<tr class="dim-row"><td colspan="2">量　具</td>${gauge}</tr>`,
          samples,
          `<tr class="dim-row"><td colspan="2">判　定</td>${results}</tr>`,
        ].join('')
      }).join('')
      const notes = (model.appearanceNotes || []).map((n) =>
        `<tr><td colspan="${colTotal}" class="note-cell">${this.escapeHtml(n)}</td></tr>`
      ).join('')
      const slotHead = (model.timeSlots || []).map((s) =>
        `<td colspan="2" class="slot-stack"><div>${this.escapeHtml(s.day)}</div><div>${this.escapeHtml(s.night)}</div></td>`
      ).join('')
      const emptySlots = (model.timeSlots || []).map(() => '<td colspan="2"></td>').join('')
      const appRows = (model.appearanceItems || []).map((item) => {
        const cells = (item.slotValues || []).map((v) =>
          `<td colspan="2">${this.escapeHtml(v)}</td>`
        ).join('')
        return `<tr class="check-row"><td colspan="2">${this.escapeHtml(item.itemName)}</td>${cells}${slotPadTd}</tr>`
      }).join('') || `<tr><td colspan="${colTotal}"></td></tr>`
      const appJudges = (model.appearanceSlotJudges || []).map((v) =>
        `<td colspan="2">${this.escapeHtml(v || '')}</td>`
      ).join('') || emptySlots
      const legend = (model.legend || []).map((x) => this.escapeHtml(x)).join('　　')

      return [
        `<div class="fa-sheet is-injection-stamp" style="${this.stampSheetColStyleAttr(colTotal)}">`,
        `<div class="sheet-company">${this.escapeHtml(model.companyName)}</div>`,
        '<div class="is-head-free">',
        `<div class="sheet-title head-left">□射出　□冲压　${this.escapeHtml(model.reportTitle)}</div>`,
        '<div class="head-right"><div class="head-meta-grid">',
        `<div class="head-cell">组模员：</div><div class="head-cell">${this.escapeHtml(model.moldSetter)}</div>`,
        `<div class="head-cell">订单量：</div><div class="head-cell">${this.escapeHtml(model.orderQtyLabel)}</div>`,
        '<div class="head-cell">周期：</div>',
        '</div><div class="head-shift">',
        '<div class="head-cell">□白班</div><div class="head-cell"></div>',
        '<div class="head-cell">□夜班</div><div class="head-cell"></div><div class="head-cell"></div>',
        '</div></div></div>',
        `<table class="sheet-table">${colgroup}<tbody>`,
        `<tr class="meta-tr">${headerLbl}</tr>`,
        `<tr class="meta-tr">${headerVal}</tr>`,
        dimBlocksHtml,
        notes,
        '<tr class="slot-head"><td colspan="2" class="slash-cell">',
        '<svg class="slash-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">',
        '<line x1="0" y1="0" x2="100" y2="100" stroke="#000" stroke-width="1.2" vector-effect="non-scaling-stroke" />',
        '</svg>',
        '<span class="slash-top">时间段</span><span class="slash-bottom">项目</span></td>',
        `${slotHead}${slotPadTd}</tr>`,
        appRows,
        `<tr class="dim-row"><td colspan="2">判　定</td>${appJudges}${slotPadTd}</tr>`,
        '<tr class="judge-tr"><td colspan="2" class="meta-lbl">最终判定</td>',
        `<td colspan="${judgeSpan}" class="judge-cell">`,
        `<span class="chk">${model.judgePass ? '☑' : '□'} 合格</span>`,
        `<span class="chk">${model.judgeFail ? '☑' : '□'} 不合格</span>`,
        `<span class="chk">${model.judgeReject ? '☑' : '□'} 批退</span>`,
        `<span class="chk">${model.judgeRework ? '☑' : '□'} 重工</span>`,
        '</td></tr>',
        `<tr><td colspan="2" class="meta-lbl">批示</td><td colspan="${footLeft}" class="ta-l">${this.escapeHtml(model.instruction)}</td>`,
        `<td colspan="2" class="meta-lbl">备注</td><td colspan="${footRight}" class="ta-l">${this.escapeHtml(model.remark)}</td></tr>`,
        `<tr><td colspan="2" class="meta-lbl">主管：</td><td colspan="${footLeft}" class="ta-l">${this.escapeHtml(model.supervisorName)}</td>`,
        `<td colspan="2" class="meta-lbl">检验员：</td><td colspan="${footRight}" class="ta-l">${this.escapeHtml(model.qaName)}</td></tr>`,
        `<tr><td colspan="${colTotal}" class="sheet-legend-cell">${legend}</td></tr>`,
        `<tr><td colspan="${colTotal}" class="sheet-doc-cell">单据编号:${this.escapeHtml(model.docNo)}　版次:${this.escapeHtml(model.version)}</td></tr>`,
        '</tbody></table>',
        '</div>',
      ].join('')
    },
    buildInjectionStampDPrintHtml(model) {
      const sheets = this.stampPrintPages(model).map((p) => this.buildInjectionStampDSheetHtml(p)).join('')
      return [
        '<!DOCTYPE html><html><head><meta charset="utf-8">',
        `<style>${SHEET_CSS}</style></head><body>`,
        sheets,
        '</body></html>',
      ].join('')
    },
    buildInjectionStampCSheetHtml(model) {
      const colTotal = model.colTotal || 14
      const judgeSpan = model.judgeContentSpan || (colTotal - 2)
      const footLeft = model.footValLeft || 6
      const footRight = model.footValRight || 4
      const slotPad = this.stampSlotPadSpan(model)
      const slotPadTd = slotPad ? `<td colspan="${slotPad}"></td>` : ''
      // 实测值半列 + 序号起整列（与字母列同宽）
      const colgroup = '<colgroup><col class="col-l1" />'
        + Array(Math.max(1, colTotal - 1)).fill('<col class="col-dim" />').join('')
        + '</colgroup>'
      const idxOff = Number(model.sampleIndexOffset) || 0
      const headerLbl = (model.headerLabels || []).map((lbl, i) =>
        `<td class="meta-lbl" colspan="${model.headerSpans[i]}">${this.escapeHtml(lbl)}</td>`
      ).join('')
      const headerVal = (model.headerValues || []).map((val, i) =>
        `<td class="meta-val" colspan="${model.headerSpans[i]}" rowspan="2">${this.escapeHtml(val)}</td>`
      ).join('')
      const sideSamples = model.sideSamples || []
      const dimBlocksHtml = (model.dimBlocks || []).map((block, bi) => {
        const cols = block.columns || []
        const sampleCount = (block.sampleRows || []).length
        const heads = cols.map((c) => `<td>${this.escapeHtml(this.dimColLabel(c))}</td>`).join('')
        const nominal = cols.map((c) => `<td>${this.escapeHtml((block.meta[c] && block.meta[c].nominal) || '')}</td>`).join('')
        const tol = cols.map((c) => `<td class="tol-cell">${this.formatTolHtml((block.meta[c] && block.meta[c].tolerance) || '')}</td>`).join('')
        const gauge = cols.map((c) => `<td>${this.escapeHtml((block.meta[c] && block.meta[c].gauge) || '')}</td>`).join('')
        const sideJudge = bi === 0 ? this.escapeHtml(model.sideResult || '') : ''
        const samples = (block.sampleRows || []).map((row, ri) => {
          const cells = cols.map((c) => `<td>${this.escapeHtml(row.cells[c] || '')}</td>`).join('')
          const measuredTd = ri === 0
            ? `<td class="station-v" rowspan="${sampleCount}">实测值</td>`
            : ''
          const sideCell = bi === 0
            ? `<td>${this.escapeHtml(sideSamples[ri] || '')}</td>`
            : '<td></td>'
          return `<tr class="dim-row">${measuredTd}<td>${idxOff + ri + 1}</td>${cells}${sideCell}</tr>`
        }).join('')
        const results = cols.map((c) => `<td>${this.escapeHtml((block.results && block.results[c]) || '')}</td>`).join('')
        const headRows = bi === 0
          ? `<tr class="dim-title-tr"><td colspan="${colTotal}" class="dim-title-cell">尺　寸　检　验</td></tr>`
          : ''
        const sideHeadCell = bi === 0
          ? `<td rowspan="4">${this.escapeHtml(model.sideLabel || '')}</td>`
          : '<td></td>'
        const lowerSidePad = bi === 0 ? '' : '<td></td>'
        return [
          headRows,
          `<tr class="dim-head"><td colspan="2">项　目</td>${heads}${sideHeadCell}</tr>`,
          `<tr class="dim-row"><td colspan="2">标准值</td>${nominal}${lowerSidePad}</tr>`,
          `<tr class="dim-row"><td colspan="2">公　差</td>${tol}${lowerSidePad}</tr>`,
          `<tr class="dim-row"><td colspan="2">量　具</td>${gauge}${lowerSidePad}</tr>`,
          samples,
          `<tr class="dim-row"><td colspan="2">判　定</td>${results}<td>${sideJudge}</td></tr>`,
        ].join('')
      }).join('')
      const notes = (model.appearanceNotes || []).map((n) =>
        `<tr><td colspan="${colTotal}" class="note-cell">${this.escapeHtml(n)}</td></tr>`
      ).join('')
      const slotHead = (model.timeSlots || []).map((s) =>
        `<td colspan="2">${this.escapeHtml(s.label || '')}</td>`
      ).join('')
      const emptySlots = (model.timeSlots || []).map(() => '<td colspan="2"></td>').join('')
      const appRows = (model.appearanceItems || []).map((item) => {
        const cells = (item.slotValues || []).map((v) =>
          `<td colspan="2">${this.escapeHtml(v)}</td>`
        ).join('')
        return `<tr class="check-row"><td colspan="2">${this.escapeHtml(item.itemName)}</td>${cells}${slotPadTd}</tr>`
      }).join('') || `<tr><td colspan="${colTotal}"></td></tr>`
      const appJudges = (model.appearanceSlotJudges || []).map((v) =>
        `<td colspan="2">${this.escapeHtml(v || '')}</td>`
      ).join('') || emptySlots
      const legend = (model.legend || []).map((x) => this.escapeHtml(x)).join('　　')

      return [
        `<div class="fa-sheet is-injection-stamp is-injection-stamp-c" style="${this.stampSheetColStyleAttr(colTotal)}">`,
        `<div class="sheet-company">${this.escapeHtml(model.companyName)}</div>`,
        `<div class="sheet-title">□射出　□冲压　${this.escapeHtml(model.reportTitle)}</div>`,
        `<table class="sheet-table">${colgroup}<tbody>`,
        `<tr class="meta-tr">${headerLbl}<td class="insp-type-cell" colspan="2">□首检</td></tr>`,
        `<tr class="meta-tr">${headerVal}<td class="insp-type-cell" colspan="2">□巡檢</td></tr>`,
        '<tr class="meta-tr"><td class="insp-type-cell" colspan="2">□末檢</td></tr>',
        dimBlocksHtml,
        notes,
        '<tr class="slot-head"><td colspan="2" class="slash-cell">',
        '<svg class="slash-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">',
        '<line x1="0" y1="0" x2="100" y2="100" stroke="#000" stroke-width="1.2" vector-effect="non-scaling-stroke" />',
        '</svg>',
        '<span class="slash-top">时间段</span><span class="slash-bottom">项目</span></td>',
        `${slotHead}${slotPadTd}</tr>`,
        appRows,
        `<tr class="dim-row"><td colspan="2">判　定</td>${appJudges}${slotPadTd}</tr>`,
        '<tr class="judge-tr"><td colspan="2" class="meta-lbl">最终判定</td>',
        `<td colspan="${judgeSpan}" class="judge-cell">`,
        `<span class="chk">${model.judgePass ? '☑' : '□'} 合格</span>`,
        `<span class="chk">${model.judgeFail ? '☑' : '□'} 不合格</span>`,
        `<span class="chk">${model.judgeReject ? '☑' : '□'} 批退</span>`,
        `<span class="chk">${model.judgeRework ? '☑' : '□'} 重工</span>`,
        '</td></tr>',
        `<tr><td colspan="2" class="meta-lbl">批示</td><td colspan="${footLeft}" class="ta-l">${this.escapeHtml(model.instruction)}</td>`,
        `<td colspan="2" class="meta-lbl">备注</td><td colspan="${footRight}" class="ta-l">${this.escapeHtml(model.remark)}</td></tr>`,
        `<tr><td colspan="2" class="meta-lbl">主管：</td><td colspan="${footLeft}" class="ta-l">${this.escapeHtml(model.supervisorName)}</td>`,
        `<td colspan="2" class="meta-lbl">检验员：</td><td colspan="${footRight}" class="ta-l">${this.escapeHtml(model.qaName)}</td></tr>`,
        `<tr><td colspan="${colTotal}" class="sheet-legend-cell">${legend}</td></tr>`,
        `<tr><td colspan="${colTotal}" class="sheet-doc-cell">单据编号:${this.escapeHtml(model.docNo)}　版次:${this.escapeHtml(model.version)}</td></tr>`,
        '</tbody></table>',
        '</div>',
      ].join('')
    },
    buildInjectionStampCPrintHtml(model) {
      const sheets = this.stampPrintPages(model).map((p) => this.buildInjectionStampCSheetHtml(p)).join('')
      return [
        '<!DOCTYPE html><html><head><meta charset="utf-8">',
        `<style>${SHEET_CSS}</style></head><body>`,
        sheets,
        '</body></html>',
      ].join('')
    },
    /** mm→px 探针（跟当前 iframe 文档一致） */
    faPxPerMm(doc) {
      try {
        const d = doc.createElement('div')
        d.style.cssText = 'position:absolute;left:-99999px;top:0;width:100mm;height:100mm;padding:0;margin:0;border:0;'
        doc.body.appendChild(d)
        const px = d.offsetWidth / 100
        doc.body.removeChild(d)
        if (px > 1) return px
      } catch (e) { /* ignore */ }
      return 96 / 25.4
    },
    /** 生成打印撑满覆盖样式（硬编码 px，不依赖变量是否生效） */
    buildFaFitOverrideCss(idx, fontS, rowS) {
      const f = Number(fontS) || 1
      const r = Number(rowS) || 1
      const sel = `.fa-sheet[data-fa-fit="${idx}"]`
      return [
        `${sel}{--fa-fit-font:${f};--fa-fit-row:${r};padding:0!important;width:100%!important;max-width:100%!important;box-sizing:border-box!important;font-size:${12 * f}px!important;}`,
        `${sel} .sheet-company{font-size:${18 * f}px!important;}`,
        `${sel} .sheet-title{font-size:${15 * f}px!important;margin:${2 * r}px 0 ${3 * r}px!important;}`,
        `${sel} .sheet-meta-line{margin-bottom:${2 * r}px!important;font-size:${12 * f}px!important;}`,
        `${sel} .sheet-table th,${sel} .sheet-table td{height:${22 * r}px!important;padding:${2 * r}px ${3 * f}px!important;font-size:${12 * f}px!important;box-sizing:border-box!important;}`,
        `${sel} .sheet-table td.station-v{height:auto!important;}`,
        `${sel} .sheet-table td.slash-cell{height:${36 * r}px!important;padding:0!important;}`,
        `${sel} .sheet-table td.judge-cell{height:${28 * r}px!important;padding:${4 * r}px ${6 * f}px!important;}`,
        `${sel} .sheet-table td.sheet-legend-cell,${sel} .sheet-table td.sheet-doc-cell{height:auto!important;padding:${4 * r}px 2px 0!important;font-size:${12 * f}px!important;}`,
        `${sel} .sheet-table td.sheet-doc-cell{padding-top:${2 * r}px!important;}`,
        `${sel} .tol-cell{font-size:${12 * f}px!important;padding:0 ${2 * f}px!important;}`,
        `${sel} .insp-type-cell{padding:${2 * r}px ${4 * f}px!important;font-size:${12 * f}px!important;}`,
        `${sel} .is-head-free{margin:${2 * r}px 0 ${4 * r}px!important;}`,
        `${sel} .is-head-free .head-right{font-size:${10 * f}px!important;}`,
        `${sel} .slash-cell .slash-top,${sel} .slash-cell .slash-bottom{font-size:${12 * f}px!important;}`,
      ].join('\n')
    },
    /**
     * 仅打印一页撑满（预览不调）：
     * 宽度始终 100%；偏高 → 字号+行高同缩；偏矮 → 剩余高度均分到各数据行。
     * 多页（模穴>10）时：先按最高页统一缩小，再逐页补行高，最后 min-height 对齐同一可印高，避免各页底距不一致。
     */
    fitFaSheetsForPrint(doc) {
      if (!doc || !doc.body) return
      const pxPerMm = this.faPxPerMm(doc)
      const contentWmm = FA_A4_W_MM - FA_PRINT_MARGIN_X_MM * 2
      const contentHmm = FA_A4_H_MM - FA_PRINT_MARGIN_Y_MM * 2
      const contentWpx = contentWmm * pxPerMm
      const targetH = Math.floor(contentHmm * pxPerMm * FA_FIT_SAFETY)
      const sheets = Array.prototype.slice.call(doc.querySelectorAll('.fa-sheet'))
      if (!sheets.length || !targetH) return

      const clamp = (v) => {
        let n = Number(v) || 1
        if (n > FA_FIT_SCALE_MAX) n = FA_FIT_SCALE_MAX
        if (n < FA_FIT_SCALE_MIN) n = FA_FIT_SCALE_MIN
        return n
      }

      let baseCss = null
      const applyCss = (list) => {
        const css = list.map((s, idx) => this.buildFaFitOverrideCss(idx, s.fontS, s.rowS)).join('\n')
        let el = doc.getElementById('fa-fit-override')
        if (!el) {
          el = doc.createElement('style')
          el.id = 'fa-fit-override'
          doc.body.appendChild(el)
        }
        el.textContent = css
        const headStyle = doc.querySelector('head style')
        if (headStyle) {
          if (baseCss == null) baseCss = headStyle.textContent || ''
          headStyle.textContent = baseCss + '\n' + css
        }
        void doc.body.offsetHeight
      }

      const isStretchRow = (tr) => {
        if (!tr || !tr.querySelector) return false
        if (tr.querySelector('.sheet-legend-cell, .sheet-doc-cell')) return false
        return !!tr.querySelector('td, th')
      }

      const clearTdBoxInline = (el) => {
        Array.prototype.forEach.call(el.querySelectorAll('.sheet-table th, .sheet-table td'), (td) => {
          td.style.removeProperty('height')
          td.style.removeProperty('padding')
          td.style.removeProperty('padding-top')
          td.style.removeProperty('padding-bottom')
          td.style.removeProperty('font-size')
        })
      }

      /**
       * 偏矮：固定基础行高 + 缺口/行数 一次写入（禁止用 getBoundingClientRect 累加，会撑爆分页）
       * @param {number} [rowScale] 当前共用缩小比，基础行高按此缩放
       */
      const stretchRowsToTarget = (el, gapPx, rowScale) => {
        if (gapPx < 1) return gapPx
        const rs = Number(rowScale) > 0 ? Number(rowScale) : 1
        const trs = Array.prototype.filter.call(el.querySelectorAll('.sheet-table tr'), isStretchRow)
        if (!trs.length) return gapPx
        const bump = gapPx / trs.length
        trs.forEach((tr) => {
          Array.prototype.forEach.call(tr.querySelectorAll('td, th'), (td) => {
            const cls = String(td.className || '')
            if (cls.indexOf('station-v') >= 0) return
            if (cls.indexOf('sheet-legend-cell') >= 0 || cls.indexOf('sheet-doc-cell') >= 0) return
            let base = 22 * rs
            if (cls.indexOf('slash-cell') >= 0) base = 36 * rs
            else if (cls.indexOf('judge-cell') >= 0) base = 28 * rs
            td.style.setProperty('height', (base + bump) + 'px', 'important')
            if (cls.indexOf('slash-cell') >= 0) {
              td.style.setProperty('padding', '0', 'important')
            } else {
              td.style.setProperty('padding-top', '2px', 'important')
              td.style.setProperty('padding-bottom', '2px', 'important')
            }
          })
        })
        void el.offsetHeight
        let hNow = el.scrollHeight || 0
        let remain = targetH - hNow
        if (remain > 2) {
          const bump2 = remain / trs.length
          trs.forEach((tr) => {
            Array.prototype.forEach.call(tr.querySelectorAll('td, th'), (td) => {
              const cls = String(td.className || '')
              if (cls.indexOf('station-v') >= 0) return
              if (cls.indexOf('sheet-legend-cell') >= 0 || cls.indexOf('sheet-doc-cell') >= 0) return
              const cur = parseFloat(td.style.height) || (22 * rs)
              td.style.setProperty('height', (cur + bump2) + 'px', 'important')
            })
          })
          void el.offsetHeight
          hNow = el.scrollHeight || 0
          remain = targetH - hNow
        }
        if (hNow > targetH + 1) {
          const factor = targetH / hNow
          trs.forEach((tr) => {
            Array.prototype.forEach.call(tr.querySelectorAll('td, th'), (td) => {
              const cur = parseFloat(td.style.height)
              if (!cur) return
              td.style.setProperty('height', (cur * factor) + 'px', 'important')
            })
          })
          void el.offsetHeight
          remain = targetH - (el.scrollHeight || 0)
        }
        return remain
      }

      const results = []
      const scales = sheets.map((el, idx) => {
        el.setAttribute('data-fa-fit', String(idx))
        el.style.zoom = ''
        el.style.padding = '0'
        el.style.minHeight = '0'
        el.style.width = contentWpx + 'px'
        el.style.maxWidth = contentWpx + 'px'
        el.style.boxSizing = 'border-box'
        return { fontS: 1, rowS: 1 }
      })
      applyCss(scales)

      // 先统一测高；多页时用「最高页」决定共用缩小比，避免各页字号/底距不一致
      const heights0 = sheets.map((el) => {
        clearTdBoxInline(el)
        return el.scrollHeight || el.getBoundingClientRect().height || 0
      })
      let sharedScale = 1
      heights0.forEach((h0) => {
        if (!h0 || h0 <= targetH) return
        const s = clamp(targetH / h0)
        if (s < sharedScale) sharedScale = s
      })

      if (sharedScale < 1) {
        for (let round = 0; round < 8; round++) {
          sheets.forEach((_, idx) => {
            scales[idx] = { fontS: sharedScale, rowS: sharedScale }
          })
          applyCss(scales)
          let maxH = 0
          sheets.forEach((el) => {
            const h = el.scrollHeight || 0
            if (h > maxH) maxH = h
          })
          if (!maxH) break
          const next = clamp(targetH / maxH)
          if (Math.abs(next - sharedScale) < 0.008) {
            sharedScale = next
            break
          }
          sharedScale = next
        }
        sheets.forEach((_, idx) => {
          scales[idx] = { fontS: sharedScale, rowS: sharedScale }
        })
        applyCss(scales)
      }

      sheets.forEach((el, idx) => {
        const h0 = heights0[idx] || 0
        if (!h0) {
          results[idx] = { fontS: 1, rowS: 1, mode: 'skip', h0: 0, h1: 0 }
          return
        }
        let h1 = el.scrollHeight || 0
        let mode = sharedScale < 1 ? 'shared-shrink' : 'fit'
        let remain = targetH - h1
        if (remain > 2) {
          clearTdBoxInline(el)
          // 保持当前 scales（可能已是 sharedScale），只补行高
          applyCss(scales)
          remain = stretchRowsToTarget(el, remain, scales[idx].rowS)
          h1 = el.scrollHeight || 0
          mode = sharedScale < 1 ? 'shared-shrink+stretch' : 'stretch-rows'
        }
        if (h1 > targetH + 2) {
          // 单页仍超：在共用比例上再收一点（只动本页 CSS 比例会破坏多页一致，改为行高收回）
          const trs = Array.prototype.filter.call(el.querySelectorAll('.sheet-table tr'), isStretchRow)
          const factor = targetH / h1
          trs.forEach((tr) => {
            Array.prototype.forEach.call(tr.querySelectorAll('td, th'), (td) => {
              const cur = parseFloat(td.style.height)
              if (!cur) return
              td.style.setProperty('height', (cur * factor) + 'px', 'important')
            })
          })
          void el.offsetHeight
          h1 = el.scrollHeight || 0
          remain = targetH - h1
          mode = 'stretch-clamp'
        }
        // 统一页高：内容不够高时用 min-height 补齐，保证每页底边对齐同一可印高度
        el.style.setProperty('min-height', targetH + 'px', 'important')
        el.style.setProperty('page-break-inside', 'avoid', 'important')
        el.style.setProperty('break-inside', 'avoid', 'important')
        el.setAttribute('data-fit-scale', Number(sharedScale < 1 ? sharedScale : (h0 > 0 ? h1 / h0 : 1)).toFixed(3))
        results[idx] = {
          fontS: scales[idx].fontS,
          rowS: scales[idx].rowS,
          mode,
          h0,
          h1,
          sharedScale,
          remain: Math.round(targetH - (el.scrollHeight || 0)),
        }
      })

      console.info('[IpqcFA] fit', {
        pxPerMm: Number(pxPerMm.toFixed(3)),
        contentWpx: Math.round(contentWpx),
        targetH,
        sheetCount: sheets.length,
        sharedScale,
        results,
      })
    },
    doPrint() {
      if (!this.canPrint) return
      this.printing = true
      let iframe = null
      let cleaned = false
      const cleanup = () => {
        if (cleaned) return
        cleaned = true
        this.printing = false
        setTimeout(() => {
          if (iframe && iframe.parentNode) iframe.parentNode.removeChild(iframe)
        }, 500)
      }
      try {
        const html = this.buildPrintHtml(this.printModel)
        iframe = document.createElement('iframe')
        iframe.setAttribute('title', 'ipqc-fa-print')
        // 与巡检日报一致：离屏但仍参与布局，用 px 宽高保证可测
        const pxPerMm = 96 / 25.4
        const wPx = Math.round((FA_A4_W_MM - FA_PRINT_MARGIN_X_MM * 2) * pxPerMm)
        const hPx = Math.round(FA_A4_H_MM * 2 * pxPerMm)
        iframe.setAttribute(
          'style',
          `position:fixed;left:-10000px;top:0;width:${wPx}px;height:${hPx}px;border:0;visibility:hidden;`
        )
        document.body.appendChild(iframe)
        const win = iframe.contentWindow
        const doc = iframe.contentDocument || (win && win.document)
        if (!win || !doc) throw new Error('no iframe document')
        doc.open()
        doc.write(html)
        doc.close()
        win.onafterprint = cleanup
        setTimeout(() => {
          try {
            this.fitFaSheetsForPrint(doc)
            setTimeout(() => {
              try {
                win.focus()
                win.print()
                setTimeout(cleanup, 60 * 1000)
              } catch (e) {
                console.error('[IpqcFA] print failed', e)
                this.$message.warning(this.$t('UI.打印失败'))
                cleanup()
              }
            }, 100)
          } catch (e) {
            console.error('[IpqcFA] fit/print failed', e)
            this.$message.warning(this.$t('UI.打印失败'))
            cleanup()
          }
        }, 450)
      } catch (e) {
        console.error('[IpqcFA] doPrint failed', e)
        cleanup()
        this.$message.warning(this.$t('UI.打印失败'))
      }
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
  width: 350px;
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
.fa-sheet.is-preview.is-injection-stamp {
  padding: 4mm 5mm;
}
.sheet-company { text-align: center; font-size: 18px; color: #000; }
.sheet-title { text-align: center; font-size: 15px; color: #000; margin: 2px 0 3px; }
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
  height: 22px;
  box-sizing: border-box;
}
/* 左两列合计 = 1 个尺寸列：整表按 13 等分（左1 + 尺寸12） */
.col-l1 { width: calc(100% / 26); }
.col-l2 { width: calc(100% / 26); }
.col-dim { width: calc(100% / 13); }
/* 射出/冲压：实测值半列，序号起与字母列同宽 */
.is-injection-stamp .col-l1 { width: calc(100% / var(--fa-half-units, 27)); }
.is-injection-stamp .col-dim { width: calc(200% / var(--fa-half-units, 27)); }
/* 高于 .sheet-table td 的 text-align:center，使检验项目等左对齐生效；最终判定/说明不设 ta-l，保持居中 */
.sheet-table td.ta-l { text-align: left; }
.sheet-table td.pre-line { white-space: pre-line; line-height: 1.35; vertical-align: middle; }
.sheet-table .fill-blank {
  display: inline-block;
  min-width: 3.2em;
  margin: 0 2px;
  padding: 0 3px 1px;
  border-bottom: 1px solid #000;
  text-align: center;
  line-height: 1.2;
  vertical-align: baseline;
}
.meta-lbl { white-space: nowrap; text-align: center; }
.meta-val { text-align: left; }
.station-v {
  writing-mode: vertical-rl;
  text-orientation: upright;
  letter-spacing: 2px;
  white-space: nowrap;
  word-break: keep-all;
  height: auto;
}
.dim-head > td:first-child,
.dim-row > td:first-child {
  white-space: nowrap;
  word-break: keep-all;
}
.tol-cell {
  white-space: pre-line;
  line-height: 1.15;
  font-size: 12px;
  padding: 0 2px;
}
.dim-title-cell {
  text-align: center;
  font-weight: bold;
  letter-spacing: 6px;
}
.judge-cell { padding: 4px 6px; height: 28px; }
.judge-cell .chk { margin-right: 18px; }
.print-preview-frame .fa-sheet.is-preview + .fa-sheet.is-preview {
  margin-top: 16px;
}
.sheet-table td.sheet-legend-cell,
.sheet-table td.sheet-doc-cell {
  border: none;
  height: auto;
  padding: 4px 2px 0;
  font-size: 12px;
  text-align: left;
}
.sheet-table td.sheet-doc-cell { text-align: right; padding-top: 2px; }
.sheet-legend { margin-top: 6px; font-size: 12px; }
.sheet-sign-line {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
  padding: 0 8px;
}
.sheet-doc-line { text-align: right; margin-top: 6px; }
.is-head-free {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin: 2px 0 4px;
  border: none;
  color: #000;
  width: 100%;
}
.is-head-free .sheet-title.head-left {
  text-align: right;
  margin: 0;
  flex: 1 1 auto;
  min-width: 0;
  padding-right: 20px;
}
.is-head-free .head-right {
  flex: 0 0 calc(100% * 5 / 13);
  width: calc(100% * 5 / 13);
  font-size: 10px;
  line-height: 1;
  color: #000;
}
.is-injection-stamp .is-head-free .head-right {
  flex: 0 0 calc(100% * 10 / var(--fa-half-units, 27));
  width: calc(100% * 10 / var(--fa-half-units, 27));
}
.is-head-free .head-meta-grid,
.is-head-free .head-shift {
  display: grid;
  grid-template-columns: repeat(5, calc(100% / 5));
  width: 100%;
  align-items: center;
}
.is-head-free .head-shift { margin-top: 2px; }
.is-head-free .head-cell {
  width: 100%;
  box-sizing: border-box;
  white-space: nowrap;
  padding: 0 2px;
  overflow: hidden;
  text-overflow: ellipsis;
}
.slot-stack { line-height: 1.2; }
.slash-cell {
  position: relative;
  height: 36px!important;
  padding: 0 !important;
  overflow: hidden;
}
.slash-cell .slash-line {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  display: block;
  pointer-events: none;
}
.slash-cell .slash-top {
  position: absolute;
  right: 3px;
  top: 2px;
  font-size: 12px;
  line-height: 1;
  z-index: 1;
}
.slash-cell .slash-bottom {
  position: absolute;
  left: 3px;
  bottom: 2px;
  font-size: 12px;
  line-height: 1;
  z-index: 1;
}
.insp-type-cell {
  text-align: left;
  padding: 2px 4px;
  font-size: 12px;
  white-space: nowrap;
}
</style>

<style>
/* v-html 注入的填空下划线：需非 scoped，预览才能与打印一致 */
.sheet-table .fill-blank {
  display: inline-block;
  min-width: 3.2em;
  margin: 0 2px;
  padding: 0 3px 1px;
  border-bottom: 1px solid #000;
  text-align: center;
  line-height: 1.2;
  vertical-align: baseline;
}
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
