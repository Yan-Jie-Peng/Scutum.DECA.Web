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
        <el-select v-model="templateId" filterable>
          <el-option
            v-for="t in templates"
            :key="t.id"
            :label="t.name"
            :value="t.id"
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
      <div class="t-search-out1 toolbar-item toolbar-inventory">
        <el-select
          v-model="queryForm.inventoryCode"
          :placeholder="$t('UI.产品')"
          filterable
          clearable
          :disabled="!canLoadProductMachineOptions"
          :loading="optionLoading"
          @change="onInventoryCodeChange"
        >
          <el-option
            v-for="p in productOptions"
            :key="p.inventoryCode"
            :label="p.label"
            :value="p.inventoryCode"
          />
        </el-select>
      </div>
      <div class="t-search-out1 toolbar-item toolbar-machine">
        <el-select
          v-model="queryForm.machineNo"
          :placeholder="$t('UI.机台号')"
          filterable
          clearable
          :disabled="!canSelectMachine"
          :loading="optionLoading"
        >
          <el-option
            v-for="m in filteredMachineOptions"
            :key="m"
            :label="m"
            :value="m"
          />
        </el-select>
      </div>
      <el-button type="primary" class="toolbar-preview-btn" @click="onPreview">{{ $t('UI.预览') }}</el-button>
      <template v-if="isDemo">
        <span class="toolbar-label">{{ $t('UI.演示页数') }}</span>
        <el-select v-model="demoPageMode" style="width: 120px" @change="onDemoPageModeChange">
          <el-option :label="$t('UI.1页数据')" value="one" />
          <el-option :label="$t('UI.2页数据')" value="two" />
        </el-select>
        <el-tag type="warning" size="small" effect="plain">{{ $t('UI.演示数据') }}</el-tag>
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
            <span class="stamp-shift">班别：{{ page.shiftDay ? '☑' : '□' }}白班{{ page.shiftNight ? '☑' : '□' }}夜班</span>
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
      <div v-else-if="pages.length && isInjectionPage(pages[0])" class="print-preview-frame">
        <div
          v-for="(page, pIdx) in pages"
          :key="'inj-' + pIdx"
          class="ipqc-patrol-sheet is-preview is-injection-patrol"
        >
          <div class="sheet-company">{{ page.companyName }}</div>
          <div class="stamp-title-line">
            <span class="stamp-title-text">{{ page.reportTitle }}</span>
            <span class="stamp-shift">班别：{{ page.shiftDay ? '☑' : '□' }}白班{{ page.shiftNight ? '☑' : '□' }}夜班</span>
          </div>
          <table class="sheet-table inj-table">
            <colgroup>
              <col class="col-point" />
              <col v-for="slot in page.timeSlots" :key="'icg-' + slot.key" class="col-slot" />
            </colgroup>
            <tbody>
              <tr class="stamp-head-lbl">
                <td class="meta-lbl" :colspan="injHeadSpan(page, 'date')">检验日期</td>
                <td class="meta-lbl" :colspan="injHeadSpan(page, 'dispatch')">派单号</td>
                <td class="meta-lbl" :colspan="injHeadSpan(page, 'code')">料号</td>
                <td class="meta-lbl" :colspan="injHeadSpan(page, 'machine')">机台</td>
                <td class="meta-lbl" :colspan="injHeadSpan(page, 'mat')">材质</td>
                <td class="meta-lbl" :colspan="injHeadSpan(page, 'cavity')">穴数</td>
                <td class="meta-lbl" :colspan="injHeadSpan(page, 'tech')">技术员</td>
              </tr>
              <tr class="stamp-head-val">
                <td class="meta-val" :colspan="injHeadSpan(page, 'date')">{{ page.inspDateLabel }}</td>
                <td class="meta-val" :colspan="injHeadSpan(page, 'dispatch')">{{ page.dispatchNo }}</td>
                <td class="meta-val" :colspan="injHeadSpan(page, 'code')">{{ page.inventoryCode }}</td>
                <td class="meta-val" :colspan="injHeadSpan(page, 'machine')">{{ page.machineNo }}</td>
                <td class="meta-val" :colspan="injHeadSpan(page, 'mat')">{{ page.material }}</td>
                <td class="meta-val" :colspan="injHeadSpan(page, 'cavity')">{{ page.cavityNo }}</td>
                <td class="meta-val" :colspan="injHeadSpan(page, 'tech')">{{ page.technicianName }}</td>
              </tr>
              <tr class="th-tr">
                <td class="ta-c" :colspan="page.colTotal">{{ page.appearanceNote }}</td>
              </tr>
              <tr class="th-tr">
                <th class="col-point slash-cell">
                  <svg class="slash-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    <line x1="0" y1="0" x2="100" y2="100" stroke="#000" stroke-width="1.2" vector-effect="non-scaling-stroke" />
                  </svg>
                  <span class="slash-top">时间段</span>
                  <span class="slash-bottom">项目</span>
                </th>
                <th
                  v-for="slot in page.timeSlots"
                  :key="'ih-' + slot.key"
                  class="col-slot"
                >{{ slot.label }}</th>
              </tr>
              <tr
                v-for="(row, ri) in page.itemRows"
                :key="'ir-' + ri"
                class="data-tr"
              >
                <td class="col-point ta-c">{{ row.itemName }}</td>
                <td
                  v-for="slot in page.timeSlots"
                  :key="'ic-' + ri + '-' + slot.key"
                  class="col-slot"
                >{{ row.cells[slot.key] || '' }}</td>
              </tr>
              <tr class="foot-tr">
                <td class="cell-center">判定</td>
                <td
                  v-for="slot in page.timeSlots"
                  :key="'ij-' + slot.key"
                  class="col-slot"
                >{{ (page.judgeCells && page.judgeCells[slot.key]) || '' }}</td>
              </tr>
              <tr class="foot-tr">
                <td class="cell-center">最终判定</td>
                <td :colspan="page.colTotal - 1" class="ta-c judge-cell">
                  <span class="chk">{{ page.judgePass ? '☑' : '□' }} 合格</span>
                  <span class="chk">{{ page.judgeFail ? '☑' : '□' }} 不合格</span>
                  <span class="chk">{{ page.judgeReject ? '☑' : '□' }} 批退</span>
                  <span class="chk">{{ page.judgeRework ? '☑' : '□' }} 重工</span>
                </td>
              </tr>
              <tr class="foot-tr">
                <td class="meta-lbl">批示</td>
                <td class="ta-l" :colspan="page.footSpanLeft">{{ page.instruction }}</td>
                <td
                  v-if="page.footSpanLbl > 0"
                  class="meta-lbl"
                  :colspan="page.footSpanLbl"
                >备注</td>
                <td
                  v-if="page.footSpanRight > 0"
                  class="ta-l"
                  :colspan="page.footSpanRight"
                >{{ page.remark }}</td>
              </tr>
              <tr class="foot-tr">
                <td class="meta-lbl">主管：</td>
                <td class="ta-l" :colspan="page.footSpanLeft">{{ page.supervisorName }}</td>
                <td
                  v-if="page.footSpanLbl > 0"
                  class="meta-lbl"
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
          <div class="sheet-doc-line">
            <span>单据编号：{{ page.docNo }}　版次：{{ page.version }}</span>
          </div>
        </div>
      </div>
      <div v-else-if="pages.length && isDasiTiePage(pages[0])" class="print-preview-frame">
        <div
          v-for="(page, pIdx) in pages"
          :key="'dasi-' + pIdx"
          class="ipqc-patrol-sheet is-preview is-dasi-tie-patrol"
        >
          <div class="sheet-company">{{ page.companyName }}</div>
          <div class="sheet-title">{{ page.reportTitle }}</div>
          <div class="dasi-date-line">{{ page.labels.prodDate }}：{{ page.prodDateLabel }}</div>
          <table class="sheet-table">
            <colgroup>
              <col class="col-station" />
              <col class="col-point" />
              <col
                v-for="slot in page.timeSlots"
                :key="'dcg-' + slot.key"
                class="col-slot"
              />
            </colgroup>
            <tbody>
              <tr class="dasi-head-row">
                <td class="meta-lbl col-station">{{ page.labels.dispatch }}</td>
                <td
                  :colspan="(page.metaSpans && page.metaSpans.nestSpan) || 1"
                  class="dasi-pair-wrap"
                >
                  <div class="dasi-pair-flex">
                    <div class="dasi-pair-cell dasi-pair-dispatch">
                      <span class="dispatch-text" v-html="page.dispatchHtml"></span>
                    </div>
                    <div class="dasi-pair-cell dasi-pair-product ta-l">
                      {{ page.labels.productName }}: {{ page.productName }}
                    </div>
                  </div>
                </td>
                <td class="meta-lbl">{{ page.labels.qty }}</td>
                <td class="meta-val">{{ page.qtyText }}</td>
                <td class="meta-lbl">{{ page.labels.machine }}</td>
                <td class="meta-val">{{ page.machineNo }}</td>
                <td class="meta-lbl">{{ page.labels.technician }}</td>
                <td class="meta-val">{{ page.technicianName }}</td>
              </tr>
              <tr class="th-tr">
                <th :rowspan="page.headerRowspan" class="col-station th-station-h left-lbl">{{ page.labels.station }}</th>
                <th :rowspan="page.headerRowspan" class="col-point">{{ page.labels.point }}</th>
                <th :colspan="page.qualityColspan">{{ page.labels.quality }}</th>
              </tr>
              <tr class="th-tr">
                <th
                  v-for="slot in page.timeSlots"
                  :key="'dh-' + slot.key"
                  class="col-slot"
                >{{ slot.label }}</th>
              </tr>
              <tr
                v-for="(row, rIdx) in page.rows"
                :key="'dr-' + pIdx + '-' + rIdx"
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
                  :key="'dc-' + rIdx + '-' + slot.key"
                  class="col-slot"
                >{{ row.cells[slot.key] || '' }}</td>
              </tr>
              <tr class="foot-tr foot-abnormal">
                <td colspan="2" class="cell-center">{{ page.labels.abnormal }}</td>
                <td
                  v-for="slot in page.timeSlots"
                  :key="'dab-' + slot.key"
                  class="col-slot"
                ></td>
              </tr>
              <tr class="foot-tr foot-improve">
                <td colspan="2" class="cell-center">{{ page.labels.improve }}</td>
                <td
                  v-for="slot in page.timeSlots"
                  :key="'dim-' + slot.key"
                  class="col-slot"
                >{{ (page.improveCells && page.improveCells[slot.key]) || '' }}</td>
              </tr>
              <tr
                v-for="(line, i) in page.instructions"
                :key="'dins-' + i"
                class="foot-tr foot-notes"
              >
                <td
                  v-if="i === 0"
                  class="cell-center notes-side left-lbl col-station"
                  :rowspan="page.instructions.length"
                >{{ page.labels.notes }}</td>
                <td class="ta-l notes-body col-point">{{ i + 1 }}.{{ line }}</td>
                <td
                  v-for="slot in page.timeSlots"
                  :key="'dns-' + i + '-' + slot.key"
                  class="col-slot"
                ></td>
              </tr>
              <tr class="foot-tr">
                <td class="meta-lbl" :colspan="page.footSpanLabel || 1">{{ page.labels.instruction }}</td>
                <td
                  v-if="page.footSpanLeft > 0"
                  class="ta-l"
                  :colspan="page.footSpanLeft"
                ></td>
                <td
                  v-if="page.footSpanLbl > 0"
                  class="meta-lbl ta-l"
                  :colspan="page.footSpanLbl"
                >{{ page.labels.remark }}：</td>
                <td
                  v-if="page.footSpanRight > 0"
                  class="ta-l"
                  :colspan="page.footSpanRight"
                ></td>
              </tr>
              <tr class="foot-tr">
                <td class="meta-lbl" :colspan="page.footSpanLabel || 1">{{ page.labels.supervisor }}：</td>
                <td
                  v-if="page.footSpanLeft > 0"
                  class="ta-l"
                  :colspan="page.footSpanLeft"
                ></td>
                <td
                  v-if="page.footSpanLbl > 0"
                  class="meta-lbl ta-l"
                  :colspan="page.footSpanLbl"
                >{{ page.labels.inspector }}：</td>
                <td
                  v-if="page.footSpanRight > 0"
                  class="ta-l"
                  :colspan="page.footSpanRight"
                >{{ page.inspectorName }}</td>
              </tr>
            </tbody>
          </table>
          <div class="sheet-fill-spacer" aria-hidden="true"></div>
          <div class="sheet-doc-line">
            <span>{{ page.labels.docNo }}：{{ page.docNo }}　{{ page.labels.version }}：{{ page.version }}</span>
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
            <span>{{ page.labels.machine }}：{{ page.machineNo }}</span>
            <span>{{ page.labels.prodDate }}：{{ page.prodDateLabel }}</span>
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
              <!-- 派单行：派单占工站同宽列；右侧内嵌表分格（列宽与历史一致并归一到 100%） -->
              <tr class="meta-order-tr" :style="{ height: dispatchRowHeight(page) + 'px' }">
                <td
                  class="meta-lbl left-lbl col-station"
                  :style="{ height: dispatchRowHeight(page) + 'px' }"
                >{{ page.labels.dispatch }}</td>
                <td
                  :colspan="page.colTotal - 1"
                  class="meta-order-wrap"
                  :style="{ height: dispatchRowHeight(page) + 'px' }"
                >
                  <table class="meta-inner" :style="{ height: dispatchRowHeight(page) + 'px' }">
                    <colgroup>
                      <col class="mi-dispatch" />
                      <col class="mi-prod-lbl" />
                      <col class="mi-code" />
                      <col class="mi-qty-lbl" />
                      <col class="mi-qty-val" />
                      <col class="mi-lbl-qty" />
                      <col class="mi-qty" />
                      <col class="mi-lbl-qty" />
                      <col class="mi-qty" />
                    </colgroup>
                    <tbody>
                      <tr :style="{ height: dispatchRowHeight(page) + 'px' }">
                        <td class="meta-val" :style="{ height: dispatchRowHeight(page) + 'px' }">
                          <span class="dispatch-text" v-html="page.dispatchHtml"></span>
                        </td>
                        <td class="meta-lbl meta-prod-lbl" :style="{ height: dispatchRowHeight(page) + 'px' }">{{ page.labels.productName }}</td>
                        <td class="meta-val meta-code" :style="{ height: dispatchRowHeight(page) + 'px' }">{{ page.productName }}</td>
                        <td class="meta-lbl" :style="{ height: dispatchRowHeight(page) + 'px' }">{{ page.labels.qty }}</td>
                        <td class="meta-val" :style="{ height: dispatchRowHeight(page) + 'px' }">{{ page.qtyText }}</td>
                        <td class="meta-lbl" :style="{ height: dispatchRowHeight(page) + 'px' }">{{ page.labels.defectQty }}</td>
                        <td class="meta-val" :style="{ height: dispatchRowHeight(page) + 'px' }">{{ page.defectQty }}</td>
                        <td class="meta-lbl" :style="{ height: dispatchRowHeight(page) + 'px' }">{{ page.labels.defectRate }}</td>
                        <td class="meta-val" :style="{ height: dispatchRowHeight(page) + 'px' }">{{ page.defectRate }}</td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>

              <!-- 表头：工站二字横排；数据工站名仍竖排 -->
              <tr class="th-tr">
                <th :rowspan="page.headerRowspan" class="col-station th-station-h left-lbl">{{ page.labels.station }}</th>
                <th :rowspan="page.headerRowspan" class="col-point">{{ page.labels.point }}</th>
                <th :colspan="page.qualityColspan">{{ page.labels.quality }}</th>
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
                <td colspan="2" class="cell-center">{{ page.labels.abnormal }}</td>
                <td
                  v-for="slot in page.timeSlots"
                  :key="'ab-' + slot.key"
                  class="col-slot"
                ></td>
              </tr>
              <tr class="foot-tr foot-improve">
                <td colspan="2" class="cell-center">{{ page.labels.improve }}</td>
                <td
                  v-for="slot in page.timeSlots"
                  :key="'im-' + slot.key"
                  class="col-slot"
                >{{ (page.improveCells && page.improveCells[slot.key]) || '' }}</td>
              </tr>

              <!-- 材料：确认与说明同宽左列，标签可换行；右侧异常记录+空格 -->
              <tr v-if="page.showMaterial" class="foot-tr foot-material">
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

              <!-- 说明：标签横排；signInTable 时含签核行共合并（说明+5条+签核=6行） -->
              <tr
                v-for="(line, i) in page.instructions"
                :key="'ins-' + i"
                class="foot-tr foot-notes"
              >
                <td
                  v-if="i === 0"
                  class="cell-center notes-side left-lbl"
                  :rowspan="page.instructions.length + (page.signInTable ? 1 : 0)"
                >{{ page.labels.notes }}</td>
                <td :colspan="page.colTotal - 1" class="ta-l notes-body">{{ i + 1 }}.{{ line }}</td>
              </tr>
              <!-- 签核在表内：首列被说明 rowspan 占住，主管从第二格起 -->
              <tr v-if="page.signInTable" class="foot-tr foot-sign">
                <td class="ta-l" :colspan="Math.ceil((page.colTotal - 1) / 2)">{{ page.labels.supervisor }}：</td>
                <td class="ta-l" :colspan="Math.floor((page.colTotal - 1) / 2)">{{ page.labels.inspector }}：{{ page.inspectorName }}</td>
              </tr>
            </tbody>
          </table>

          <!-- 打印时由 flex 撑开，把签核顶到页底；预览不撑满 -->
          <div class="sheet-fill-spacer" aria-hidden="true"></div>

          <div v-if="!page.signInTable" class="sheet-sign-line">
            <span class="sign-left">{{ page.labels.supervisor }}：</span>
            <span class="sign-right">{{ page.labels.inspector }}：{{ page.inspectorName }}</span>
          </div>
          <div class="sheet-doc-line" :class="{ 'has-retention': !!page.retentionPeriod }">
            <span v-if="page.retentionPeriod" class="doc-retention">{{ page.labels.retention || '保存期限' }}：{{ page.retentionPeriod }}</span>
            <span v-if="page.showVersion">{{ page.labels.docNo }}：{{ page.docNo }} {{ page.labels.version }}：{{ page.version }}</span>
            <span v-else>{{ page.labels.docNo }}：{{ page.docNo }}</span>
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
        :disabled="!canPrint || DisabledBtn('QCM.IPQCPatrolOrder.Export')"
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
import {
  IPQC_AREA_CODE,
  IPQC_PATROL_TEMPLATE_AREA_CODES,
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

/**
 * 单页内容区高度与首检/@page 一致：上下各 8mm → A4 297 − 16 = 281mm。
 * 拆页按累计行高装箱；页内剩余高度用空数据行补满；打印前 DOM 实测回填/回退。
 */
const PX_PER_MM = 96 / 25.4
const SHEET_CONTENT_HEIGHT_PX = 281 * PX_PER_MM
const ROW_HEIGHT_PX = 22
/** 冲压巡检横打：A4 横向可印区（边距 8mm/7mm） */
const STAMP_PRINT_MARGIN_X_MM = 7
const STAMP_PRINT_MARGIN_Y_MM = 8
const STAMP_A4_W_MM = 297
const STAMP_A4_H_MM = 210
const STAMP_FIT_SCALE_MIN = 0.55
const STAMP_FIT_SCALE_MAX = 1.55
const STAMP_FIT_SAFETY = 0.99
const STAMP_FIT_PRINT_CSS = `
@media print {
  .ipqc-patrol-sheet.is-stamp-patrol {
    width: 100% !important;
    max-width: 100% !important;
    min-height: 0 !important;
    max-height: none !important;
    height: auto !important;
    padding: 0 !important;
    overflow: visible !important;
  }
}
`
/** 射出巡检竖打：A4 纵向可印区（边距 8mm/7mm） */
const INJ_PRINT_MARGIN_X_MM = 7
const INJ_PRINT_MARGIN_Y_MM = 8
const INJ_A4_W_MM = 210
const INJ_A4_H_MM = 297
const INJ_FIT_SCALE_MIN = 0.55
const INJ_FIT_SCALE_MAX = 1.55
const INJ_FIT_SAFETY = 0.99
const INJ_FIT_PRINT_CSS = `
@media print {
  .ipqc-patrol-sheet.is-injection-patrol {
    width: 100% !important;
    max-width: 100% !important;
    min-height: 0 !important;
    max-height: none !important;
    height: auto !important;
    padding: 0 !important;
    overflow: visible !important;
  }
}
`
/** 正文行高（12px * 1.3） */
const TEXT_LINE_PX = 16
/** 派单号每行约占高度（工单号不折行，仅 <br> 换行） */
const DISPATCH_LINE_PX = 14
/** 表外：公司名 + 标题 + 机台日期 + 签名 + 单据号 */
const OUTSIDE_TABLE_PX = 96
/** 表内固定（不含派单行、不含材料、不含说明）：表头两行44 + 异常22 + 改善60 */
const TABLE_FIXED_EXCEPT_DISPATCH_PX = 44 + 22 + 60
/** 材料确认行最小高度 */
const MATERIAL_ROW_PX = 48
/** 拆页安全余量（尽量小，把空间留给空行补满） */
const FILL_SAFETY_PX = 8
/** 检验重点列约可容纳汉字数（155px / ~12px） */
const POINT_CHARS_PER_LINE = 13
/** 说明正文约可容纳汉字数 */
const NOTES_CHARS_PER_LINE = 56
const VALUE_BOOLEAN = 1000
const VALUE_NUMERIC = 2000
/** 导出可纳入：已判定(110) + 已审核(200) */
const EXPORT_ORDER_STATUSES = [110, 200]

/** 黑绿端默认简体标签；开关轨道模板用繁体覆盖 */
const DEFAULT_DAILY_LABELS = {
  machine: '机台号',
  prodDate: '生产日期',
  dispatch: '派单',
  productName: '产品名称',
  qty: '生产数量',
  defectQty: '不良数',
  defectRate: '不良率',
  technician: '技术员',
  station: '工站',
  point: '检验重点',
  quality: '品质不良记录',
  abnormal: '作业异常人员',
  improve: '改善措施及处置方式',
  notes: '说明',
  instruction: '批示',
  remark: '备注',
  supervisor: '主管',
  inspector: '检验员',
  docNo: '单据编号',
  version: '版次',
}

function dispatchBlockPx(dispatchLineCount) {
  const n = Math.max(Number(dispatchLineCount) || 1, 1)
  return Math.max(ROW_HEIGHT_PX, n * DISPATCH_LINE_PX + 4)
}

function textBlockPx(text, charsPerLine, minPx = ROW_HEIGHT_PX) {
  const len = Array.from(String(text == null ? '' : text)).length
  const per = Math.max(Number(charsPerLine) || 1, 1)
  const lines = Math.max(1, Math.ceil(len / per) || 1)
  return Math.max(minPx, lines * TEXT_LINE_PX + 2)
}

function estimateDataRowPx(row) {
  if (!row) return ROW_HEIGHT_PX
  if (row.isPad || row.isEmpty) return ROW_HEIGHT_PX
  return textBlockPx(row.itemName, POINT_CHARS_PER_LINE, ROW_HEIGHT_PX)
}

function estimateNotesPx(instructions) {
  const list = Array.isArray(instructions) ? instructions : []
  if (!list.length) return 0
  return list.reduce((sum, line, i) => sum + textBlockPx(`${i + 1}.${line}`, NOTES_CHARS_PER_LINE, ROW_HEIGHT_PX), 0)
}

function estimateMaterialPx(materials, showMaterial) {
  if (!showMaterial) return 0
  const list = Array.isArray(materials) ? materials : []
  if (!list.length) return MATERIAL_ROW_PX
  const contentPx = list.reduce((sum, m) => {
    const line = `${(m && m.InventoryCode) || ''} ${(m && m.InventoryName) || ''}`.trim()
    return sum + textBlockPx(line || ' ', 42, TEXT_LINE_PX)
  }, 0)
  return Math.max(MATERIAL_ROW_PX, contentPx + 6)
}

/** 单页除数据行外的固定高度 */
function pageFixedPx(instructionCount, dispatchLineCount, materialPx, instructions) {
  const notesPx = instructions
    ? estimateNotesPx(instructions)
    : ROW_HEIGHT_PX * Math.max(Number(instructionCount) || 0, 0)
  const matPx = Math.max(0, Number(materialPx) || 0)
  return OUTSIDE_TABLE_PX
    + dispatchBlockPx(dispatchLineCount)
    + TABLE_FIXED_EXCEPT_DISPATCH_PX
    + matPx
    + notesPx
    + FILL_SAFETY_PX
}

/** 本页数据区可用高度 */
function dataBudgetPx(instructionCount, dispatchLineCount, materialPx, instructions) {
  const fixed = pageFixedPx(instructionCount, dispatchLineCount, materialPx, instructions)
  return Math.max(ROW_HEIGHT_PX, SHEET_CONTENT_HEIGHT_PX - fixed)
}

/** 按累计行高装箱：返回每页可容纳的最大行数（至少 1） */
function packRowCounts(rows, instructionCount, dispatchLineCount, materialPx, instructions) {
  const dataBudget = dataBudgetPx(instructionCount, dispatchLineCount, materialPx, instructions)
  const counts = []
  let i = 0
  const list = Array.isArray(rows) ? rows : []
  if (!list.length) return [0]
  while (i < list.length) {
    let used = 0
    let end = i
    while (end < list.length) {
      const h = estimateDataRowPx(list[end])
      if (end > i && used + h > dataBudget) break
      used += h
      end += 1
      if (end === i + 1 && used > dataBudget) break
    }
    if (end <= i) end = Math.min(i + 1, list.length)
    counts.push(end - i)
    i = end
  }
  return counts
}

/** 预算内空行：补在数据行后，把表格撑到页底（不计入工站组） */
function fillEmptyRows(slice, instructionCount, dispatchLineCount, materialPx, instructions) {
  const list = Array.isArray(slice) ? slice.slice() : []
  const dataBudget = dataBudgetPx(instructionCount, dispatchLineCount, materialPx, instructions)
  const used = list.reduce((sum, row) => sum + estimateDataRowPx(row), 0)
  const emptyN = Math.max(0, Math.floor((dataBudget - used) / ROW_HEIGHT_PX))
  for (let i = 0; i < emptyN; i += 1) {
    list.push({
      stationName: '',
      itemName: '',
      cells: {},
      isEmpty: true,
    })
  }
  return list
}

/** 从 start 起取完整工站组的结束下标（不含） */
function stationGroupEnd(rows, start) {
  const list = Array.isArray(rows) ? rows : []
  if (start >= list.length) return start
  const name = list[start].stationName
  if (!name || list[start].isEmpty) return start + 1
  let end = start + 1
  while (end < list.length && !list[end].isEmpty && list[end].stationName === name) end += 1
  return end
}

/**
 * 同时段明细：全合格 OK；有不合格则条数（判定行可 failAsNg→NG）；
 * 无判定时：非必检填 N/A（或模板 optionalEmptyText），必检为空。
 * 汇总判定时请只传入已判定结果（1/-1），勿混入未检 0，否则会把 OK 冲成空。
 */
function cellFromResults(results, options) {
  const optionalNa = !!(options && options.optionalNa)
  const emptyText = (options && options.emptyText != null && String(options.emptyText) !== '')
    ? String(options.emptyText)
    : OPTIONAL_EMPTY_TEXT
  if (!results || !results.length) return optionalNa ? emptyText : ''
  const failCount = results.filter((r) => Number(r) === -1).length
  if (failCount > 0) return (options && options.failAsNg) ? 'NG' : String(failCount)
  const allPass = results.every((r) => Number(r) === 1)
  if (allPass) return 'OK'
  const hasJudged = results.some((r) => Number(r) === 1 || Number(r) === -1)
  if (!hasJudged && optionalNa) return emptyText
  return ''
}

/** 仅已判定结果参与判定行汇总（忽略未检 0 / 空） */
function pushJudgedResult(results, raw) {
  if (raw == null || raw === '') return
  const r = Number(raw)
  if (r === 1 || r === -1) results.push(r)
}

/** 单头 InspResult；若未判定则按明细已检结果推断 */
function resolveOrdersJudgeFlags(orders) {
  let judgePass = false
  let judgeFail = false
    ; (orders || []).forEach((o) => {
      const r = Number(o && o.InspResult)
      if (r === 1) judgePass = true
      if (r === -1) judgeFail = true
    })
  if (!judgePass && !judgeFail) {
    let anyOk = false
    let anyNg = false
      ; (orders || []).forEach((o) => {
        ; (o.InspOrderDetail || []).forEach((d) => {
          const r = Number(d.InspResult)
          if (r === 1) anyOk = true
          if (r === -1) anyNg = true
        })
      })
    if (anyNg) judgeFail = true
    else if (anyOk) judgePass = true
  }
  if (judgeFail) judgePass = false
  return { judgePass, judgeFail }
}

/**
 * 检验行排序：全量按 InspItemSn 升序，再按首次出现提取工站顺序；
 * 工站内保持 InspItemSn 升序（不按工站名 localeCompare）。
 */
function sortByInspItemSnThenStation(items) {
  const list = (items || []).slice().sort((a, b) => (Number(a.inspItemSn) || 0) - (Number(b.inspItemSn) || 0))
  const stationOrder = []
  const byStation = {}
  list.forEach((it) => {
    const name = it.stationName != null ? String(it.stationName) : ''
    if (!byStation[name]) {
      byStation[name] = []
      stationOrder.push(name)
    }
    byStation[name].push(it)
  })
  const out = []
  stationOrder.forEach((name) => {
    byStation[name].forEach((it) => out.push(it))
  })
  return out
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
.dasi-date-line {
  text-align: right;
  font-size: 12px;
  margin: 0 0 2px;
  flex: 0 0 auto;
}
/* 大四铁：对照纸面 — 工站略宽、检验重点加宽、表内字略密 */
.is-dasi-tie-patrol {
  font-size: 11px;
  line-height: 1.25;
}
.is-dasi-tie-patrol .sheet-company { font-size: 16px; }
.is-dasi-tie-patrol .sheet-title { font-size: 14px; margin: 1px 0 2px; }
.is-dasi-tie-patrol .dasi-date-line { font-size: 11px; }
.is-dasi-tie-patrol .col-station,
.is-dasi-tie-patrol .left-lbl {
  width: 48px;
}
.is-dasi-tie-patrol .col-point {
  width: 36%;
  min-width: 180px;
}
.is-dasi-tie-patrol .col-slot,
.is-dasi-tie-patrol .th-tr .col-slot {
  font-size: 10px;
  white-space: nowrap;
  word-break: keep-all;
  padding: 1px 1px;
}
.is-dasi-tie-patrol .dasi-pair-wrap {
  padding: 0 !important;
  vertical-align: middle;
}
.is-dasi-tie-patrol .dasi-pair-flex {
  display: flex;
  align-items: stretch;
  width: 100%;
  min-height: 100%;
  height: 100%;
}
.is-dasi-tie-patrol .dasi-pair-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1px 4px;
  box-sizing: border-box;
  font-size: 11px;
  line-height: 1.2;
}
.is-dasi-tie-patrol .dasi-pair-dispatch {
  flex: 0 0 36%;
  width: 36%;
  border-right: 1px solid #000;
}
.is-dasi-tie-patrol .dasi-pair-product {
  flex: 1 1 auto;
  justify-content: flex-start;
  text-align: left;
}
.is-dasi-tie-patrol .dasi-head-row > td {
  text-align: center;
  font-size: 11px;
  height: 24px;
}
.is-dasi-tie-patrol .data-tr > .col-point,
.is-dasi-tie-patrol .foot-notes .notes-body {
  text-align: left;
  font-size: 10.5px;
  padding: 1px 4px;
}
.is-dasi-tie-patrol .th-tr th {
  font-size: 11px;
}
.is-dasi-tie-patrol .sheet-doc-line {
  font-size: 11px;
}
.sheet-table {
  /* 页底由预算内空行补满；spacer 仅占位，不再撑开大段空白 */
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  flex: 0 0 auto;
  height: auto;
}
.sheet-fill-spacer {
  flex: 0 0 0;
  height: 0;
  min-height: 0;
  width: 100%;
  overflow: hidden;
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
/* 非冲压/注塑：检验重点左对齐（冲压/注塑各自样式保持居中） */
.ipqc-patrol-sheet:not(.is-stamp-patrol):not(.is-injection-patrol) .data-tr > .col-point {
  text-align: left;
}
.col-slot { text-align: center; font-size: 12px; }
.meta-order-tr > td.col-station {
  padding: 1px 2px !important;
  vertical-align: middle;
  box-sizing: border-box;
}
.meta-order-tr td.meta-order-wrap {
  padding: 0 !important;
  vertical-align: top;
  box-sizing: border-box;
}
.meta-inner {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  box-sizing: border-box;
}
.meta-inner td {
  border: none;
  border-left: 1px solid #000;
  padding: 1px 2px !important;
  vertical-align: middle;
  font-size: 12px;
  line-height: 1.2;
  box-sizing: border-box;
}
.meta-inner td:first-child { border-left: none; }
/* 历史比例 22/9/26/9/9/7/8/7/8 合计 105%，归一到 100% 避免挤变形 */
.meta-inner .mi-dispatch { width: 21%; }
.meta-inner .mi-prod-lbl { width: 8.5%; }
.meta-inner .mi-code { width: 24.5%; }
.meta-inner .mi-qty-lbl { width: 8.5%; }
.meta-inner .mi-qty-val { width: 8.5%; }
.meta-inner .mi-lbl-qty { width: 6.5%; }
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
/* 数据行工站名竖排（字距收紧，少行也能放下较长工站名） */
.station-v {
  writing-mode: vertical-rl;
  text-orientation: upright;
  letter-spacing: 0;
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
.data-tr td { height: auto; min-height: 22px; box-sizing: border-box; }
.data-tr.is-pad td { height: 22px !important; }
.data-tr.is-empty td { height: 22px !important; }
.data-tr.is-stretch td { height: 22px !important; }
.foot-abnormal td { height: 22px !important; font-size: 12px; }
.foot-sign td { height: 22px !important; font-size: 12px; }
.foot-improve td { height: 60px !important; font-size: 12px; }
.foot-material td {
  min-height: 48px;
  height: auto !important;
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
  height: auto;
  min-height: 22px;
  white-space: normal;
  word-break: break-all;
}
.foot-notes td { height: auto; min-height: 22px; }
.sheet-sign-line {
  display: flex;
  justify-content: space-between;
  margin-top: 2px;
  padding: 0 40px 0 20px;
  flex: 0 0 auto;
  font-size: 12px;
}
.sheet-doc-line {
  display: flex;
  justify-content: flex-end;
  margin-top: 1px;
  flex: 0 0 auto;
  font-size: 12px;
}
.sheet-doc-line.has-retention {
  justify-content: space-between;
  padding: 0 0 0 0;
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
.is-injection-patrol .stamp-title-line {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  margin: 2px 0 4px;
  min-height: 22px;
  flex: 0 0 auto;
}
.is-injection-patrol .stamp-title-text {
  font-size: 15px;
  text-align: center;
}
.is-injection-patrol .stamp-shift {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  font-size: 12px;
  white-space: nowrap;
}
.is-injection-patrol .inj-table { font-size: 12px; }
.is-injection-patrol .stamp-head-lbl td,
.is-injection-patrol .stamp-head-val td {
  text-align: center;
  vertical-align: middle;
  font-size: 12px;
  height: 22px !important;
  min-height: 22px;
  box-sizing: border-box;
}
.is-injection-patrol .col-point {
  width: 140px;
  text-align: center;
  word-break: break-all;
}
.is-injection-patrol .col-slot {
  text-align: center;
  font-size: 12px;
}
.is-injection-patrol .slash-cell {
  position: relative;
  height: 36px !important;
  min-height: 36px !important;
  padding: 0 !important;
  overflow: hidden;
}
.is-injection-patrol .slash-cell .slash-line {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  display: block;
  pointer-events: none;
}
.is-injection-patrol .slash-cell .slash-top {
  position: absolute;
  right: 3px;
  top: 2px;
  font-size: 12px;
  line-height: 1;
  z-index: 1;
  font-weight: normal;
}
.is-injection-patrol .slash-cell .slash-bottom {
  position: absolute;
  left: 3px;
  bottom: 2px;
  font-size: 12px;
  line-height: 1;
  z-index: 1;
  font-weight: normal;
}
.is-injection-patrol .th-tr th,
.is-injection-patrol .th-tr td,
.is-injection-patrol .data-tr td,
.is-injection-patrol .foot-tr td {
  height: 22px !important;
  min-height: 22px;
  vertical-align: middle;
  box-sizing: border-box;
  font-size: 12px;
}
.is-injection-patrol .th-tr th.slash-cell {
  height: 36px !important;
  min-height: 36px !important;
}
.is-injection-patrol .judge-cell { text-align: center; }
.is-injection-patrol .judge-cell .chk { margin-right: 10px; }
@media print {
  /* 与首检一致：纸边距走 @page，sheet 自身不再叠 padding */
  @page { size: A4 portrait; margin: 8mm 7mm; }
  body { margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .is-injection-patrol .slash-cell .slash-line { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .ipqc-patrol-sheet {
    width: auto;
    max-width: 100%;
    /* 高度随内容；页内空白交给表格空行，避免 spacer 再垫出一块底空白 */
    height: auto;
    max-height: 281mm;
    min-height: 0;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    page-break-inside: avoid;
    overflow: hidden;
  }
  .sheet-fill-spacer {
    display: none;
  }
  .sheet-sign-line { margin-top: 2px; }
  .sheet-doc-line { margin-top: 1px; }
  /* 仅固定短行；材料/派单/多行检验重点/说明随内容增高，避免边框被 max-height 裁断 */
  .th-tr th,
  .data-tr.is-pad td,
  .data-tr.is-empty td,
  .foot-abnormal td {
    height: 22px !important;
    max-height: 22px !important;
    overflow: hidden;
  }
  .data-tr:not(.is-pad):not(.is-empty) td,
  .foot-notes td,
  .notes-body {
    height: auto !important;
    max-height: none !important;
    overflow: visible;
  }
  .foot-improve td {
    height: 60px !important;
    max-height: 60px !important;
  }
  .foot-material td {
    height: auto !important;
    max-height: none !important;
    min-height: 48px;
    overflow: visible;
    vertical-align: top;
  }
  .meta-order-tr > td.col-station,
  .meta-order-tr td.meta-order-wrap,
  .meta-inner,
  .meta-inner td {
    max-height: none !important;
    overflow: visible;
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
      allTemplates: IPQC_PATROL_DAILY_TEMPLATES,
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
      /** 列表页当前部门 AreaId；打开时带入 */
      areaId: null,
      /** 列表页当前区域 AreaCode；用于模板下拉过滤 */
      areaCode: null,
      shiftOptions: [],
      productOptions: [],
      /** 当日班次下去重机台（全量）；选产品后由 filteredMachineOptions 收窄 */
      machineOptionsAll: [],
      /** inventoryCode -> 机台号列表 */
      productMachineMap: {},
      optionLoading: false,
      optionLoadSeq: 0,
      /** 打开弹窗时抑制自动预览，避免初始化误触发 */
      suppressAutoPreview: false,
      previewTimer: null,
      /** 递增以丢弃过期的异步预览结果 */
      previewSeq: 0,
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
        IPQC_PATROL_TEMPLATE_AREA_CODES
      )
    },
    canPrint() {
      return !!this.printModel && this.pages.length > 0 && !this.loading && !this.printing
    },
    canLoadProductMachineOptions() {
      const f = this.queryForm
      return !!(
        f.reportDate
        && f.workShiftId != null
        && f.workShiftId !== ''
      )
    },
    canSelectMachine() {
      return this.canLoadProductMachineOptions && !!String(this.queryForm.inventoryCode || '').trim()
    },
    filteredMachineOptions() {
      const code = String(this.queryForm.inventoryCode || '').trim()
      if (!code) return this.machineOptionsAll || []
      const list = this.productMachineMap && this.productMachineMap[code]
      return Array.isArray(list) ? list : []
    },
    isExportQueryReady() {
      const f = this.queryForm
      return !!(
        this.templateId
        && (f.inventoryId || f.inventoryCode)
        && String(f.machineNo || '').trim()
        && f.workShiftId != null
        && f.workShiftId !== ''
        && f.reportDate
      )
    },
  },
  watch: {
    templateId() {
      this.scheduleAutoPreview()
    },
    'queryForm.inventoryId'() {
      this.scheduleAutoPreview()
    },
    'queryForm.inventoryCode'() {
      this.scheduleAutoPreview()
    },
    'queryForm.machineNo'() {
      this.scheduleAutoPreview()
    },
    'queryForm.workShiftId'() {
      this.onDateOrShiftChange()
    },
    'queryForm.reportDate'() {
      this.onDateOrShiftChange()
    },
  },
  beforeUnmount() {
    this.clearPreviewTimer()
    this.previewSeq += 1
    this.optionLoadSeq += 1
  },
  methods: {
    open(opts) {
      this.suppressAutoPreview = true
      this.clearPreviewTimer()
      this.previewSeq += 1
      this.optionLoadSeq += 1
      this.innerVisible = true
      this.printModel = null
      this.pages = []
      this.isDemo = false
      this.areaId = opts && opts.areaId != null && opts.areaId !== ''
        ? Number(opts.areaId)
        : null
      this.areaCode = opts && opts.areaCode != null && opts.areaCode !== ''
        ? String(opts.areaCode).trim()
        : null
      this.productOptions = []
      this.machineOptionsAll = []
      this.productMachineMap = {}
      this.queryForm = {
        inventoryId: '',
        inventoryCode: '',
        machineNo: '',
        workShiftId: null,
        reportDate: '',
      }
      this.ensureTemplateId()
      this.$nextTick(() => {
        this.suppressAutoPreview = false
        this.loadShiftOptions()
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
    clearPreviewTimer() {
      if (this.previewTimer) {
        clearTimeout(this.previewTimer)
        this.previewTimer = null
      }
    },
    scheduleAutoPreview() {
      if (this.suppressAutoPreview || !this.innerVisible) return
      this.clearPreviewTimer()
      this.previewTimer = setTimeout(() => {
        this.previewTimer = null
        this.autoPreviewNow()
      }, 400)
    },
    /** 条件变更后自动预览：条件不齐则静默；可复用缓存则本地换模板/班次，否则重查 */
    autoPreviewNow() {
      if (this.suppressAutoPreview || !this.innerVisible) return
      if (!this.isExportQueryReady) {
        if (this.pages.length || this.printModel) {
          this.previewSeq += 1
          this.clearPrintPreview()
          this.loading = false
        }
        return
      }
      if (USE_DEMO_DATA || this.isDemo) {
        this.loadDemo()
        return
      }
      if (this.canReuseCachedSource()) {
        this.refreshFromCachedSource()
        return
      }
      this.loadAndBuild()
    },
    /** 产品/机台/日期与上次预览一致时，切模板或班次只需本地重映射 */
    canReuseCachedSource() {
      const s = this.printModel && this.printModel._source
      if (!s || !Array.isArray(s.orders) || !s.orders.length) return false
      const f = this.queryForm
      return String(s.machineNo || '').trim() === String(f.machineNo || '').trim()
        && String(s.inventoryCode || '').trim() === String(f.inventoryCode || '').trim()
        && String(s.reportDate || '') === String(f.reportDate || '')
    },
    refreshFromCachedSource() {
      const source = this.printModel && this.printModel._source
      if (!source) {
        this.loadAndBuild()
        return
      }
      const reportDate = this.queryForm.reportDate || source.reportDate
      const shift = this.resolveSelectedShift()
      if (!reportDate || !shift) {
        this.failPrintPreview(this.$t('UI.请先配置班次'))
        return
      }
      const slots = this.buildTimeSlots(reportDate, shift)
      if (!slots.length) {
        this.failPrintPreview(this.$t('UI.请先配置班次'))
        return
      }
      this.previewSeq += 1
      this.printModel = this.mapPrintModel({
        ...source,
        timeSlots: slots,
        rawShifts: [shift],
      })
      this.printModel._source = source
      this.applyTemplateToModel()
      this.pages = this.buildPages(this.printModel)
      this.loading = false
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
    onDateOrShiftChange() {
      this.queryForm.inventoryId = ''
      this.queryForm.inventoryCode = ''
      this.queryForm.machineNo = ''
      this.productOptions = []
      this.machineOptionsAll = []
      this.productMachineMap = {}
      this.clearPrintPreview()
      this.loadProductMachineOptions()
      this.scheduleAutoPreview()
    },
    onInventoryCodeChange(code) {
      const hit = (this.productOptions || []).find((p) => p.inventoryCode === code)
      this.queryForm.inventoryId = hit && hit.inventoryId != null ? hit.inventoryId : ''
      const machines = code
        ? ((this.productMachineMap && this.productMachineMap[code]) || [])
        : (this.machineOptionsAll || [])
      const cur = String(this.queryForm.machineNo || '').trim()
      if (cur && machines.indexOf(cur) < 0) {
        this.queryForm.machineNo = ''
      }
    },
    /** 班次窗：GeneratedAt ∈ [startMs, endMs)（半开，避免白班结束点=夜班开始点双边命中） */
    orderInShiftWindow(order, reportDate, shiftWindow) {
      if (!order || !shiftWindow || !order.GeneratedAt) return false
      const t = this.$moment(order.GeneratedAt).valueOf()
      if (Number.isNaN(t)) return false
      return t >= shiftWindow.startMs && t < shiftWindow.endMs
    },
    /**
     * 是否属于报表日所选班次：
     * - InspOrderDate 在报表日～班次结束日（跨夜含次日）；
     * - GeneratedAt 落在班次窗（如 7 号夜班窗内的 8 号凌晨单可进）。
     */
    orderMatchesReportShift(order, reportDate, shiftWindow) {
      if (!order || !reportDate || !shiftWindow || !order.InspOrderDate) return false
      const d = this.$moment(order.InspOrderDate).format('YYYY-MM-DD')
      const endDate = this.$moment(shiftWindow.endMs).format('YYYY-MM-DD')
      if (d < reportDate || d > endDate) return false
      return this.orderInShiftWindow(order, reportDate, shiftWindow)
    },
    /**
     * 按状态分别拉巡检列表后去重合并（接口单次只支持一个 orderStatus）。
     * @param {object} baseParams startDate/endDate/areaId/inventoryCode 等（不含 orderStatus）
     * @returns {Promise<{ ok: boolean, list: object[], error?: any }>}
     */
    fetchPatrolInspOrdersMerged(baseParams) {
      const base = baseParams || {}
      const reqs = EXPORT_ORDER_STATUSES.map((orderStatus) => {
        const listParams = { ...base, orderStatus }
        const qs = Object.keys(listParams)
          .filter((k) => listParams[k] != null && listParams[k] !== '')
          .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(listParams[k])}`)
          .join('&')
        return this.$http.post(`/api/QualityMgmt/GetPatrolInspOrderList?${qs}`, '{}')
          .then((res) => {
            if (res.status !== 200) return { ok: false, res, list: [] }
            const list = Array.isArray(res.data) ? res.data : ((res.data && res.data.Collection) || [])
            return { ok: true, list }
          })
          .catch((err) => ({ ok: false, res: err, list: [] }))
      })
      return Promise.all(reqs).then((groups) => {
        const seen = {}
        const merged = []
        let anyOk = false
        let firstErr = null
        groups.forEach((g) => {
          if (!g.ok) {
            if (!firstErr) firstErr = g.res
            return
          }
          anyOk = true
            ; (g.list || []).forEach((o) => {
              const id = o && o.InspOrderId
              if (id == null || seen[id]) return
              seen[id] = true
              merged.push(o)
            })
        })
        if (!anyOk) return { ok: false, list: [], error: firstErr }
        return { ok: true, list: merged }
      })
    },
    loadProductMachineOptions() {
      const seq = ++this.optionLoadSeq
      if (!this.canLoadProductMachineOptions) {
        this.productOptions = []
        this.machineOptionsAll = []
        this.productMachineMap = {}
        this.optionLoading = false
        return Promise.resolve()
      }
      const reportDate = this.queryForm.reportDate
      const shift = this.resolveSelectedShift(this.shiftOptions)
      const shiftWindow = this.buildShiftWindow(reportDate, shift)
      if (!shiftWindow) {
        this.productOptions = []
        this.machineOptionsAll = []
        this.productMachineMap = {}
        return Promise.resolve()
      }
      this.optionLoading = true
      const endDate = this.$moment(shiftWindow.endMs).format('YYYY-MM-DD')
      const listParams = {
        startDate: reportDate,
        endDate,
      }
      if (this.areaId != null && !Number.isNaN(this.areaId)) {
        listParams.areaId = this.areaId
      }
      return this.fetchPatrolInspOrdersMerged(listParams).then((result) => {
        if (seq !== this.optionLoadSeq) return
        this.optionLoading = false
        if (!result.ok) {
          this.productOptions = []
          this.machineOptionsAll = []
          this.productMachineMap = {}
          this.$message.error(this.resMessage(result.error))
          return
        }
        const rawList = result.list || []
        const inShift = rawList.filter((o) => this.orderMatchesReportShift(o, reportDate, shiftWindow))
        const productMap = {}
        const machineSet = {}
        const productMachineSets = {}
        inShift.forEach((o) => {
          const code = String(o.InventoryCode || '').trim()
          const machine = String(o.MachineNo || '').trim()
          if (code && !productMap[code]) {
            const name = o.InventoryName || o.ProductName || ''
            productMap[code] = {
              inventoryCode: code,
              inventoryId: o.InventoryId != null ? o.InventoryId : '',
              label: name ? `${code} ${name}` : code,
            }
          }
          if (machine) machineSet[machine] = true
          if (code && machine) {
            if (!productMachineSets[code]) productMachineSets[code] = {}
            productMachineSets[code][machine] = true
          }
        })
        const sortZh = (a, b) => a.localeCompare(b, 'zh')
        this.productOptions = Object.keys(productMap).sort(sortZh).map((k) => productMap[k])
        this.machineOptionsAll = Object.keys(machineSet).sort(sortZh)
        const pm = {}
        Object.keys(productMachineSets).forEach((code) => {
          pm[code] = Object.keys(productMachineSets[code]).sort(sortZh)
        })
        this.productMachineMap = pm
        if (!inShift.length) {
          this.$message.warning(this.$t('UI.暂无数据'))
        }
      }).catch(() => {
        if (seq !== this.optionLoadSeq) return
        this.optionLoading = false
        this.productOptions = []
        this.machineOptionsAll = []
        this.productMachineMap = {}
      })
    },
    onPreview() {
      if (!this.isExportQueryReady) {
        this.$message.warning(this.$t('UI.请完善导出条件'))
        return
      }
      this.clearPreviewTimer()
      if (USE_DEMO_DATA) this.loadDemo()
      else this.loadAndBuild()
    },
    /** 演示：业务数据本地造，班次走真实接口 */
    loadDemo() {
      this.isDemo = true
      const seq = ++this.previewSeq
      this.loading = true
      const reportDate = this.queryForm.reportDate || this.$moment().format('YYYY-MM-DD')
      this.$http.post('/api/MasterData/GetWorkShiftList', JSON.stringify({})).then((shiftRes) => {
        if (seq !== this.previewSeq) return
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
        if (seq !== this.previewSeq) return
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
      // 一页演示（约 12 项；页底空白由 flex spacer 承担）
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
      // 两页演示：追加项目，打印时按行高装箱拆页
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
      const demoCode = pageMode === 'two' ? 'AT21 EV38-36' : 'AT21 EV38-35'
      return {
        companyName: '',
        reportTitle: '',
        docNo: '',
        version: '',
        instructions: [],
        machineNo: pageMode === 'two' ? '36#' : '35#',
        inventoryCode: demoCode,
        prodDateLabel: `${m.format('YY')}年${m.format('M')}月${m.format('D')}日`,
        dispatchLines: ['HMA-20072300063', 'HMA700828071'],
        dispatchHtml: 'HMA-20072300063<br/>HMA700828071',
        productName: demoCode,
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
      this.suppressAutoPreview = true
      this.clearPreviewTimer()
      this.previewSeq += 1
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
      this.areaId = null
      this.areaCode = null
      this.shiftOptions = []
      this.productOptions = []
      this.machineOptionsAll = []
      this.productMachineMap = {}
      this.optionLoading = false
    },
    applyTemplateToModel() {
      const tpl = getIpqcPatrolDailyTemplate(this.templateId)
      if (!tpl || !this.printModel) return
      this.printModel.layout = tpl.layout || 'daily-auto'
      this.printModel.companyName = tpl.companyName
      this.printModel.reportTitle = tpl.reportTitle
      this.printModel.docNo = tpl.docNo
      this.printModel.version = tpl.version
      this.printModel.showMaterial = tpl.showMaterial !== false
      this.printModel.showVersion = tpl.showVersion !== false
      this.printModel.signInTable = !!tpl.signInTable
      this.printModel.retentionPeriod = tpl.retentionPeriod || ''
      this.printModel.labels = Object.assign({}, DEFAULT_DAILY_LABELS, tpl.labels || {})
      const rawMachine = (this.printModel._source && this.printModel._source.machineNo != null)
        ? this.printModel._source.machineNo
        : this.printModel.machineNo
      this.printModel.machineNo = this.resolvePatrolLineValue(rawMachine, tpl)
      const code = this.printModel.inventoryCode
        || (this.printModel._source && this.printModel._source.inventoryCode)
        || (this.queryForm && this.queryForm.inventoryCode)
        || this.printModel.productName
        || ''
      if (tpl.instructionTemplates && tpl.instructionTemplates.length) {
        this.printModel.instructions = tpl.instructionTemplates.map((line) =>
          String(line).replace(/\{InventoryCode\}/g, code)
        )
      } else {
        this.printModel.instructions = (tpl.instructions || []).slice()
      }
      this.printModel.legend = (tpl.legend || []).slice()
      this.printModel.dimRowNames = (tpl.dimRows || []).slice()
      this.printModel.sampleSnCount = Number(tpl.sampleSnCount) || 5
      if (tpl.appearanceNote) {
        this.printModel.appearanceNote = tpl.appearanceNote
      }
    },
    /** 左上角线别显示值：开关轨道模板按 AreaCode 填「开关线/轨道线」，其余仍用机台号 */
    resolvePatrolLineValue(machineNo, tpl) {
      const mode = tpl && tpl.lineValueMode
      const code = this.areaCode != null ? String(this.areaCode).trim() : ''
      const machine = machineNo != null ? String(machineNo) : ''
      if (mode === 'switch-rail') {
        if (code === IPQC_AREA_CODE.SWITCH) return '开关线'
        if (code === IPQC_AREA_CODE.RAIL_TERMINAL) return '轨道线'
        return '开关线'
      }
      return machine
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
    /**
     * 材料确认行高度：不显示则为 0；显示则按条数估算，并用预览 DOM 实测取较大值。
     */
    measureMaterialBlockPx(showMaterial, materials) {
      if (!showMaterial) return 0
      const estimated = estimateMaterialPx(materials, true)
      try {
        const root = this.$el
        if (!root || !root.querySelector) return estimated
        const el = root.querySelector('.ipqc-patrol-sheet .foot-material')
          || root.querySelector('.foot-material')
        if (!el) return estimated
        const h = el.getBoundingClientRect().height
        if (!Number.isFinite(h) || h < 1) return estimated
        return Math.max(estimated, Math.ceil(h))
      } catch (e) {
        return estimated
      }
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
    buildTimeSlots(reportDate, shift) { // Modified to exclude 12-13 and 17-18 intervals
      const window = this.buildShiftWindow(reportDate, shift)
      if (!window) return []
      const start = this.$moment(window.startMs)
      const end = this.$moment(window.endMs)
      const slots = []
      let cursor = start.clone()
      let i = 0
      while (cursor.isBefore(end)) {
        // Skip excluded intervals 12:00-13:00 and 17:00-18:00
        const excl1Start = this.$moment(`${reportDate} 12:00`, 'YYYY-MM-DD HH:mm')
        const excl1End = this.$moment(`${reportDate} 13:00`, 'YYYY-MM-DD HH:mm')
        const excl2Start = this.$moment(`${reportDate} 17:00`, 'YYYY-MM-DD HH:mm')
        const excl2End = this.$moment(`${reportDate} 18:00`, 'YYYY-MM-DD HH:mm')
        // If cursor falls into excluded range, jump to its end
        if (cursor.isSameOrAfter(excl1Start) && cursor.isBefore(excl1End)) {
          cursor = excl1End.clone()
          continue
        }
        if (cursor.isSameOrAfter(excl2Start) && cursor.isBefore(excl2End)) {
          cursor = excl2End.clone()
          continue
        }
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
        for (let r = 0; r < ranges.length; r++) {
          const rg = ranges[r]
          // 与班次窗一致：半开 [start, end)，交接时刻归下一班次/下一时段
          if (t >= rg.startMs && t < rg.endMs) {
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
    failPrintPreview(message, asError, seq) {
      if (seq != null && seq !== this.previewSeq) return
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
      const seq = ++this.previewSeq
      if (!machineNo || !inventoryCode || !reportDate) {
        this.failPrintPreview(this.$t('UI.暂无数据'), false, seq)
        return
      }
      if (!shift || !shiftWindow) {
        this.failPrintPreview(this.$t('UI.请先配置班次'), false, seq)
        return
      }

      const timeSlots = this.buildTimeSlots(reportDate, shift)
      if (!timeSlots.length) {
        this.failPrintPreview(this.$t('UI.请先配置班次'), false, seq)
        return
      }

      this.loading = true
      // 列表接口无机台参数：按产品+日期拉回后前端再筛 MachineNo
      // 日期口径用 InspOrderDate；跨天班次仍把 endDate 扩到窗结束日，避免后端若按创建时间裁切时漏单
      // 导出口径：已判定(110) + 已审核(200)
      const endDate = this.$moment(shiftWindow.endMs).format('YYYY-MM-DD')
      const listParams = {
        startDate: reportDate,
        endDate,
        inventoryCode,
      }
      if (this.areaId != null && !Number.isNaN(this.areaId)) {
        listParams.areaId = this.areaId
      }

      Promise.all([
        this.fetchPatrolInspOrdersMerged(listParams),
        this.$http.post('/api/QualityMgmt/GetInspItemTypeList', JSON.stringify({
          sortConditions: [{ FieldName: 'InspItemTypeName', Operator: 'ASC' }],
        })),
        // 材质字典：按第一张单的备料名称匹配 DictionaryIndexCode=MaterialType
        loadMaterialDictItems(this.$http),
        // 技术员字典：按本区域 DictionaryIndexCode 去 Dictionary 表取人名
        loadAreaTechnicianDict(this.$http, { areaCode: this.areaCode }),
      ]).then(async ([listResult, typeRes, materialDictItems, technicianDict]) => {
        if (seq !== this.previewSeq) return
        this.materialDictItems = materialDictItems || []
        this.technicianDict = technicianDict || { options: [], nameMap: {}, indexCode: '', indexName: '' }
        if (!listResult.ok) {
          this.failPrintPreview(this.resMessage(listResult.error), true, seq)
          return
        }
        const rawList = listResult.list || []
        // 本页没带区域时，用订单上的 AreaCode 兜底再取一次本区域技术员字典
        if (!this.technicianDict.indexCode) {
          const orderAreaCode = (rawList.find((o) => o && o.AreaCode) || {}).AreaCode || ''
          if (orderAreaCode) {
            this.technicianDict = await loadAreaTechnicianDict(this.$http, { areaCode: orderAreaCode })
            if (seq !== this.previewSeq) return
          }
        }
        const orders = rawList.filter((o) => {
          if (String(o.MachineNo || '').trim() !== machineNo) return false
          if (String(o.InventoryCode || '') !== inventoryCode) return false
          return this.orderMatchesReportShift(o, reportDate, shiftWindow)
        })
        if (!orders.length) {
          this.failPrintPreview(this.$t('UI.暂无数据'), false, seq)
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
          if (seq !== this.previewSeq) return
          const enrichedOrders = orders.map((o, idx) => ({
            ...o,
            ...(details[idx] || {}),
          }))
          this.resolveMfgOrderIds(enrichedOrders).then((withMfg) => {
            if (seq !== this.previewSeq) return
            const tpl = getIpqcPatrolDailyTemplate(this.templateId)
            const needMaterial = !tpl || tpl.showMaterial !== false
            const finishWithMaterials = (payload) => {
              if (seq !== this.previewSeq) return
              const materials = Array.isArray(payload) ? payload : ((payload && payload.list) || [])
              const materialsByOrder = (payload && payload.byMfgOrderId) || {}
              this.printModel = this.mapPrintModel({
                machineNo,
                inventoryCode,
                reportDate,
                orders: withMfg,
                timeSlots,
                typeNameMap,
                materials,
                materialsByOrder,
                rawShifts: [shift],
              })
              this.printModel._source = {
                machineNo,
                inventoryCode,
                reportDate,
                orders: withMfg,
                typeNameMap,
                materials,
                materialsByOrder,
              }
              this.applyTemplateToModel()
              this.pages = this.buildPages(this.printModel)
              this.loading = false
            }
            if (!needMaterial) {
              finishWithMaterials([])
              return
            }
            this.loadMaterials(withMfg).then(finishWithMaterials).catch(() => {
              this.failPrintPreview(this.$t('UI.打印失败'), true, seq)
            })
          }).catch(() => {
            this.failPrintPreview(this.$t('UI.打印失败'), true, seq)
          })
        }).catch(() => {
          this.failPrintPreview(this.$t('UI.打印失败'), true, seq)
        })
      }).catch(() => {
        this.failPrintPreview(this.$t('UI.暂无数据'), true, seq)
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
              IsKey: resolveDetailIsKey(d, item),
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
        const byMfgOrderId = {}
        const map = {}
        const result = []
        ids.forEach((id, idx) => {
          const rows = []
          const seenInOrder = {}
          ;(lists[idx] || []).forEach((m) => {
            const code = m.InventoryCode || ''
            const name = m.InventoryName || ''
            const key = `${code}||${name}`
            if (!code && !name) return
            if (seenInOrder[key]) return
            seenInOrder[key] = true
            rows.push({ InventoryCode: code, InventoryName: name })
            if (map[key]) return
            map[key] = true
            result.push({ InventoryCode: code, InventoryName: name })
          })
          byMfgOrderId[id] = rows
        })
        if (anyFailed) {
          this.$message.warning(this.$t('UI.材料数据可能不完整或为空'))
        }
        return { list: result, byMfgOrderId }
      })
    },
    /**
     * 材质：只用第一张单的备料名称去匹配 MaterialType。
     * 多个备料时，按备料顺序显示第一个命中的材质。
     */
    resolveMaterialName(orders, materialsByOrder) {
      const list = Array.isArray(orders) ? orders : []
      const first = list[0]
      if (!first || first.MfgOrderId == null || first.MfgOrderId === '') return ''
      const rows = (materialsByOrder && materialsByOrder[first.MfgOrderId]) || []
      const names = rows.map((m) => m && m.InventoryName).filter((name) => name)
      return matchFirstMaterialDictName(names, this.materialDictItems)
    },
    /**
     * 技术员：取订单上 Technician 编码（首个非空），按 *_Technician 字典换成名称。
     * 未配置字典时回退显示原编码。
     */
    resolveTechnicianNameFromOrders(orders) {
      const list = Array.isArray(orders) ? orders : []
      const hit = list.find((o) => o && String(o.Technician == null ? '' : o.Technician).trim())
      if (!hit) return ''
      return resolveTechnicianName(hit.Technician, this.technicianDict)
    },
    mapPrintModel(args) {
      const tpl = getIpqcPatrolDailyTemplate(this.templateId)
      if (tpl && tpl.layout === 'stamp-patrol') {
        return this.mapStampPatrolModel(args, tpl)
      }
      if (tpl && tpl.layout === 'injection-patrol') {
        return this.mapInjectionPatrolModel(args, tpl)
      }
      if (tpl && tpl.layout === 'stamp-dasi-tie-patrol') {
        const model = this.mapDailyAutoModel(args)
        model.layout = 'stamp-dasi-tie-patrol'
        return model
      }
      return this.mapDailyAutoModel(args)
    },
    /** 按班次名/开始时刻识别白班、夜班（用于□白班□夜班勾选） */
    resolveShiftDayNight(shift) {
      if (!shift) return { day: false, night: false }
      const name = String(shift.WorkShiftName || shift.ShiftName || shift.Name || '')
      if (/夜/.test(name)) return { day: false, night: true }
      if (/白|日/.test(name)) return { day: true, night: false }
      const start = this.normalizeTime(shift.StartTime)
      const h = Number(String(start).split(':')[0])
      if (!Number.isFinite(h)) return { day: false, night: false }
      if (h >= 18 || h < 6) return { day: false, night: true }
      return { day: true, night: false }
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
    /** 非必检空值文案：模板 optionalEmptyText，默认 N/A */
    getOptionalEmptyText(tpl) {
      const t = tpl || getIpqcPatrolDailyTemplate(this.templateId)
      const v = t && t.optionalEmptyText
      return v != null && String(v) !== '' ? String(v) : OPTIONAL_EMPTY_TEXT
    },
    formatStampDetailCell(detail) {
      const emptyText = this.getOptionalEmptyText()
      if (!detail) return fillOptionalNa('', detail, emptyText)
      const vt = detail.ValueType
      const isBool = vt == VALUE_BOOLEAN || vt == String(VALUE_BOOLEAN)
      if (isBool) {
        if (Number(detail.InspResult) === -1) return 'NG'
        if (Number(detail.InspResult) === 1) return 'OK'
        return fillOptionalNa('', detail, emptyText)
      }
      if (detail.InspItemValue == null || detail.InspItemValue === '') return fillOptionalNa('', detail, emptyText)
      return this.formatByPrecision(detail.InspItemValue, detail.ValuePrecision)
    },
    mapStampPatrolModel({ machineNo, inventoryCode, reportDate, orders, timeSlots, typeNameMap, materials, materialsByOrder, rawShifts }, tpl) {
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
        ; (timeSlots || []).forEach((slot) => {
          for (let sn = 1; sn <= snCount; sn++) {
            leafCols.push({
              key: `${slot.key}__${sn}`,
              slotKey: slot.key,
              sn,
            })
          }
        })

      // 仅有单的时段才对非必检空格填 NA；无单时段留空
      const slotsWithOrders = {}
      sorted.forEach((o) => {
        const sk = this.findSlotKey(timeSlots, o.GeneratedAt)
        if (sk) slotsWithOrders[sk] = true
      })

      // itemKey -> { name, typeId, stationName, inspItemSn, valueType, precision, limits, byLeaf }
      const itemMap = {}
      sorted.forEach((o) => {
        const slotKey = this.findSlotKey(timeSlots, o.GeneratedAt)
        if (!slotKey) return
          ; (o.InspOrderDetail || []).forEach((d) => {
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
                isKey: isRiskInspItem(d),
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

      const emptyText = this.getOptionalEmptyText(tpl)
      const makeCells = (entry) => {
        const cells = {}
        leafCols.forEach((leaf) => {
          const d = entry && entry.byLeaf ? entry.byLeaf[leaf.key] : null
          if (d) cells[leaf.key] = this.formatStampDetailCell(d)
          else {
            const slotHasOrder = !!slotsWithOrders[leaf.slotKey]
            cells[leaf.key] = (entry && entry.isKey === false && slotHasOrder) ? emptyText : ''
          }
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

      const dynRows = sortByInspItemSnThenStation(
        Object.values(itemMap).filter((it) => !dimSet[it.itemName])
      ).map((it) => ({
        itemName: it.itemName,
        cells: makeCells(it),
      }))

      const judgeCells = {}
      leafCols.forEach((leaf) => {
        const results = []
        Object.values(itemMap).forEach((it) => {
          const d = it.byLeaf[leaf.key]
          if (!d) return
          pushJudgedResult(results, d.InspResult)
        })
        judgeCells[leaf.key] = cellFromResults(results, { failAsNg: true })
      })

      const mfgNos = []
      const seenNo = {}
      sorted.forEach((o) => {
        const no = o.MfgOrderNo || ''
        if (!no || seenNo[no]) return
        seenNo[no] = true
        mfgNos.push(no)
      })

      const { judgePass, judgeFail } = resolveOrdersJudgeFlags(sorted)

      const first = sorted[0] || {}
      const last = sorted[sorted.length - 1] || {}
      const m = this.$moment(reportDate)
      const inspDateLabel = m.isValid()
        ? `${m.format('YY')}年${m.format('M')}月${m.format('D')}日`
        : reportDate
      const shift = this.resolveSelectedShift(rawShifts) || (rawShifts && rawShifts[0]) || null
      const shiftDN = this.resolveShiftDayNight(shift)
      const productName = first.InventoryName || first.ProductName || first.InventoryCode || inventoryCode || ''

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
        productName,
        inspDateLabel,
        dispatchNo: mfgNos.join('/'),
        material: this.resolveMaterialName(sorted, materialsByOrder),
        cavityNo: last.Qty != null && last.Qty !== '' ? last.Qty : (first.Qty != null && first.Qty !== '' ? first.Qty : ''),
        timeSlots: timeSlots || [],
        leafCols,
        sampleSnCount: snCount,
        dimRows,
        dynRows,
        judgeCells,
        judgePass,
        judgeFail,
        shiftDay: !!shiftDN.day,
        shiftNight: !!shiftDN.night,
        finalJudge: '',
        instruction: '',
        supervisorName: last.ReviewedByName || '',
        inspectorName: last.CreatedByName || '',
        remark: last.Memo || '',
        materials: materials || [],
        reportDate,
        rawShifts: rawShifts || [],
      }
    },
    mapInjectionPatrolModel({ machineNo, inventoryCode, reportDate, orders, timeSlots, typeNameMap, materials, materialsByOrder, rawShifts }, tpl) {
      const sorted = orders.slice().sort((a, b) => {
        const ta = a.GeneratedAt ? this.$moment(a.GeneratedAt).valueOf() : 0
        const tb = b.GeneratedAt ? this.$moment(b.GeneratedAt).valueOf() : 0
        return ta - tb
      })
      const slots = timeSlots || []
      const slotsWithOrders = {}
      sorted.forEach((o) => {
        const sk = this.findSlotKey(slots, o.GeneratedAt)
        if (sk) slotsWithOrders[sk] = true
      })
      const itemMap = {}
      sorted.forEach((o) => {
        const slotKey = this.findSlotKey(slots, o.GeneratedAt)
          ; (o.InspOrderDetail || []).forEach((d) => {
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
                isKey: isRiskInspItem(d),
                slotResults: {},
              }
            }
            if (!slotKey) return
            if (!itemMap[key].slotResults[slotKey]) itemMap[key].slotResults[slotKey] = []
            itemMap[key].slotResults[slotKey].push(d.InspResult)
          })
      })

      const emptyText = this.getOptionalEmptyText(tpl)
      const itemRows = sortByInspItemSnThenStation(Object.values(itemMap)).map((row) => {
        const cells = {}
        slots.forEach((s) => {
          cells[s.key] = cellFromResults(
            (row.slotResults && row.slotResults[s.key]) || [],
            { optionalNa: row.isKey === false && !!slotsWithOrders[s.key], emptyText }
          )
        })
        return { itemName: row.itemName, cells }
      })

      const judgeCells = {}
      slots.forEach((s) => {
        const results = []
        Object.values(itemMap).forEach((it) => {
          const list = (it.slotResults && it.slotResults[s.key]) || []
          list.forEach((r) => pushJudgedResult(results, r))
        })
        judgeCells[s.key] = cellFromResults(results, { failAsNg: true, emptyText })
      })

      const mfgNos = []
      const seenNo = {}
      sorted.forEach((o) => {
        const no = o.MfgOrderNo || ''
        if (!no || seenNo[no]) return
        seenNo[no] = true
        mfgNos.push(no)
      })

      const first = sorted[0] || {}
      const last = sorted[sorted.length - 1] || {}
      const { judgePass, judgeFail } = resolveOrdersJudgeFlags(sorted)
      const lastResult = Number(last.InspResult)
      const m = this.$moment(reportDate)
      const inspDateLabel = m.isValid()
        ? `${m.format('YY')}年${m.format('M')}月${m.format('D')}日`
        : reportDate
      const shift = this.resolveSelectedShift(rawShifts) || (rawShifts && rawShifts[0]) || null
      const shiftDN = this.resolveShiftDayNight(shift)
      const productName = first.InventoryName || first.ProductName || first.InventoryCode || inventoryCode || ''

      return {
        layout: 'injection-patrol',
        companyName: '',
        reportTitle: '',
        docNo: '',
        version: '',
        appearanceNote: (tpl && tpl.appearanceNote) || '外观检验（巡检一次至少检 5 模）',
        machineNo,
        inventoryCode: first.InventoryCode || inventoryCode || '',
        inspDateLabel,
        dispatchNo: mfgNos.join('/'),
        material: this.resolveMaterialName(sorted, materialsByOrder),
        cavityNo: last.Qty != null && last.Qty !== '' ? last.Qty : (first.Qty != null && first.Qty !== '' ? first.Qty : ''),
        technicianName: this.resolveTechnicianNameFromOrders(sorted),
        timeSlots: slots,
        itemRows,
        judgeCells,
        judgePass,
        judgeFail,
        judgeReject: lastResult === 2,
        judgeRework: lastResult === 3,
        shiftDay: !!shiftDN.day,
        shiftNight: !!shiftDN.night,
        instruction: '',
        supervisorName: last.ReviewedByName || '',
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
        sumQty += q
        // 不良按明细重算（含非必检规则），不直接信库 QualifiedQty
        sumDefect += calcDefectQty(o.InspOrderDetail || [], q)
      })
      const defectRate = sumQty > 0
        ? `${((sumDefect / sumQty) * 100).toFixed(2).replace(/\.?0+$/, '')}%`
        : '0%'

      const m = this.$moment(reportDate)
      const prodDateLabel = m.isValid()
        ? `${m.format('YY')}年${m.format('M')}月${m.format('D')}日`
        : reportDate

      const slotsWithOrders = {}
      sorted.forEach((o) => {
        const sk = this.findSlotKey(timeSlots, o.GeneratedAt)
        if (sk) slotsWithOrders[sk] = true
      })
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
                isKey: isRiskInspItem(d),
                slotResults: {},
              }
            }
            if (!slotKey) return
            if (!itemMap[key].slotResults[slotKey]) itemMap[key].slotResults[slotKey] = []
            itemMap[key].slotResults[slotKey].push(d.InspResult)
          })
      })

      const emptyText = this.getOptionalEmptyText()
      const itemRows = sortByInspItemSnThenStation(Object.values(itemMap)).map((row) => {
        const cells = {}
        timeSlots.forEach((s) => {
          const results = (row.slotResults && row.slotResults[s.key]) || []
          cells[s.key] = cellFromResults(results, {
            optionalNa: row.isKey === false && !!slotsWithOrders[s.key],
            emptyText,
          })
        })
        return {
          stationName: row.stationName,
          itemName: row.itemName,
          cells,
        }
      })

      // 改善措施及处置方式：有单时段填「抽样」+抽样数量(Qty)，同列多单数量相加
      const improveCells = {}
      const improveQtySum = {}
      timeSlots.forEach((s) => {
        improveCells[s.key] = ''
        improveQtySum[s.key] = 0
      })
      sorted.forEach((o) => {
        const sk = this.findSlotKey(timeSlots, o.GeneratedAt)
        if (!sk || improveQtySum[sk] == null) return
        const q = Number(o.Qty)
        if (!Number.isFinite(q) || q < 0) return
        improveQtySum[sk] += q
      })
      timeSlots.forEach((s) => {
        if (improveQtySum[s.key] > 0) {
          improveCells[s.key] = `抽样${improveQtySum[s.key]}`
        } else if (slotsWithOrders[s.key]) {
          improveCells[s.key] = '抽样'
        }
      })

      const first = sorted[0] || {}
      const last = sorted[sorted.length - 1] || {}
      const code = first.InventoryCode || inventoryCode || ''
      return {
        layout: 'daily-auto',
        companyName: '',
        reportTitle: '',
        docNo: '',
        version: '',
        instructions: [],
        machineNo,
        inventoryCode: code,
        prodDateLabel,
        dispatchLines,
        dispatchHtml: dispatchLines.map((x) => this.escapeHtml(x)).join('<br/>'),
        productName: code,
        qtyText,
        technicianName: this.resolveTechnicianNameFromOrders(sorted),
        inspectorName: last.CreatedByName || '',
        defectQty: sumDefect,
        defectRate,
        timeSlots,
        itemRows,
        improveCells,
        materials: materials || [],
        reportDate,
        rawShifts: rawShifts || [],
      }
    },
    isStampPage(page) {
      return !!(page && page.layout === 'stamp-patrol' && page.headSpans)
    },
    isInjectionPage(page) {
      return !!(page && page.layout === 'injection-patrol' && page.headSpans)
    },
    isDasiTiePage(page) {
      return !!(page && page.layout === 'stamp-dasi-tie-patrol')
    },
    stampHeadSpan(page, key) {
      const spans = (page && page.headSpans) || this.computeStampHeadSpans(8)
      const n = Number(spans[key])
      return Number.isFinite(n) && n > 0 ? n : 1
    },
    injHeadSpan(page, key) {
      const spans = (page && page.headSpans) || this.computeInjectionHeadSpans(7)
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
    /**
     * 工站竖排：按「竖排字高 / 行高」估算最少行数再补空（非一字一行）。
     * 约 11px/字、行高 22px → 所需行数 ≈ ceil(字数*11/22)，再与真实项数取大。
     */
    padRowsByStationHeight(itemRows) {
      const CHAR_PX = 11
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
        const byFont = nameLen > 0
          ? Math.ceil((nameLen * CHAR_PX) / ROW_HEIGHT_PX)
          : 1
        const need = Math.max(g.rows.length, byFont)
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
      if (model.layout === 'injection-patrol') {
        return this.buildInjectionPages(model)
      }
      // 预览默认不分页（整份连续）；打印传 paginate:true
      const paginate = options.paginate === true
      const timeSlots = model.timeSlots || []
      const spans = this.calcTableSpans(timeSlots.length)
      const paddedAll = this.padRowsByStationHeight(model.itemRows || [])
      const instructionCount = (model.instructions || []).length
      const showMaterial = model.showMaterial !== false
      const showVersion = model.showVersion !== false
      const signInTable = !!model.signInTable
      const labels = Object.assign({}, DEFAULT_DAILY_LABELS, model.labels || {})
      // 材料高度：条数估算为主；预览 DOM 仅在略高时采用，避免实测偏大把工站挤到下一页
      const estimatedMat = estimateMaterialPx(showMaterial ? model.materials : [], showMaterial)
      const measuredMat = this.measureMaterialBlockPx(showMaterial, model.materials)
      const materialPx = measuredMat > estimatedMat && measuredMat <= estimatedMat * 1.25
        ? measuredMat
        : estimatedMat
      const dispatchLineCount = Math.max(
        (model.dispatchLines && model.dispatchLines.length) || 0,
        String(model.dispatchHtml || '').split(/<br\s*\/?>/i).filter(Boolean).length,
        1
      )
      const instructions = model.instructions || []
      const headerRowspan = 2
      const pages = []
      const isDasiTie = model.layout === 'stamp-dasi-tie-patrol'
      const dasiFoot = isDasiTie ? this.computeDasiTieFootSpans(spans.qualityColspan) : null
      const dasiMeta = isDasiTie ? this.computeDasiTieMetaSpans(spans.qualityColspan) : null
      const makePage = (slice, withFill) => {
        const base = Array.isArray(slice) ? slice.slice() : []
        const filled = withFill
          ? fillEmptyRows(base, instructionCount, dispatchLineCount, materialPx, instructions)
          : base
        const rows = this.withStationRowspan(filled)
        return {
          layout: model.layout || 'daily-auto',
          companyName: model.companyName,
          reportTitle: model.reportTitle,
          docNo: model.docNo,
          version: model.version,
          showMaterial,
          showVersion,
          signInTable,
          retentionPeriod: model.retentionPeriod || '',
          labels,
          instructions,
          machineNo: model.machineNo,
          prodDateLabel: model.prodDateLabel,
          dispatchHtml: model.dispatchHtml,
          dispatchLineCount,
          productName: model.productName,
          qtyText: model.qtyText,
          inspectorName: model.inspectorName || '',
          technicianName: model.technicianName || '',
          defectQty: model.defectQty,
          defectRate: model.defectRate,
          timeSlots,
          improveCells: model.improveCells || {},
          materials: showMaterial ? (model.materials || []) : [],
          rows,
          headerRowspan,
          metaSpans: dasiMeta,
          footSpanLabel: dasiFoot ? dasiFoot.label : 1,
          footSpanLeft: dasiFoot ? dasiFoot.left : 0,
          footSpanLbl: dasiFoot ? dasiFoot.lbl : 0,
          footSpanRight: dasiFoot ? dasiFoot.right : 0,
          ...spans,
        }
      }
      // 预览：整份连续（不补空行）；打印：装箱 + 不拆工站组 + 预算内空行补满
      if (!paginate) {
        pages.push(makePage(paddedAll.slice(), false))
        return pages
      }
      let i = 0
      while (i < paddedAll.length) {
        const remain = paddedAll.slice(i)
        const counts = packRowCounts(
          remain,
          instructionCount,
          dispatchLineCount,
          materialPx,
          instructions
        )
        let take = Math.max(1, counts[0] || 1)
        let end = Math.min(i + take, paddedAll.length)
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
          }
        }
        if (end <= i) end = Math.min(i + 1, paddedAll.length)
        pages.push(makePage(paddedAll.slice(i, end), true))
        i = end
      }
      if (!pages.length) {
        pages.push(makePage([], true))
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
        shiftDay: !!model.shiftDay,
        shiftNight: !!model.shiftNight,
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
    buildInjectionPages(model) {
      const slots = model.timeSlots || []
      const colTotal = Math.max(2, 1 + slots.length)
      const headSpans = this.computeInjectionHeadSpans(colTotal)
      const foot = this.computeInjectionFootSpans(colTotal)
      return [{
        layout: 'injection-patrol',
        companyName: model.companyName,
        reportTitle: model.reportTitle,
        docNo: model.docNo,
        version: model.version,
        appearanceNote: model.appearanceNote || '外观检验（巡检一次至少检 5 模）',
        inspDateLabel: model.inspDateLabel,
        dispatchNo: model.dispatchNo,
        inventoryCode: model.inventoryCode,
        machineNo: model.machineNo,
        material: model.material || '',
        cavityNo: model.cavityNo || '',
        technicianName: model.technicianName || '',
        timeSlots: slots,
        itemRows: model.itemRows || [],
        judgeCells: model.judgeCells || {},
        judgePass: !!model.judgePass,
        judgeFail: !!model.judgeFail,
        judgeReject: !!model.judgeReject,
        judgeRework: !!model.judgeRework,
        shiftDay: !!model.shiftDay,
        shiftNight: !!model.shiftNight,
        instruction: model.instruction || '',
        supervisorName: model.supervisorName || '',
        inspectorName: model.inspectorName || '',
        remark: model.remark || '',
        colTotal,
        headSpans,
        footSpanLeft: foot.left,
        footSpanLbl: foot.lbl,
        footSpanRight: foot.right,
      }]
    },
    /** 头栏 7 格 colspan，合计 = 1 + 时段列数 */
    computeInjectionHeadSpans(totalCols) {
      const total = Math.max(Number(totalCols) || 7, 7)
      const weights = [12, 16, 16, 12, 10, 12, 12]
      const sumW = weights.reduce((a, b) => a + b, 0)
      const spans = weights.map((w) => Math.max(1, Math.round((total * w) / sumW)))
      let diff = total - spans.reduce((a, b) => a + b, 0)
      spans[1] = Math.max(1, spans[1] + diff)
      return {
        date: spans[0],
        dispatch: spans[1],
        code: spans[2],
        machine: spans[3],
        mat: spans[4],
        cavity: spans[5],
        tech: spans[6],
      }
    },
    /**
     * 大四铁表头：派单号=1(工站)；派单值+产品合计占「检验重点+多余时段」；
     * 生产数量/值/机台/值/技术员/值 各 1；多出的格给产品。
     */
    computeDasiTieMetaSpans(slotCount) {
      const n = Math.max(Number(slotCount) || 0, 0)
      // 派单值+产品 始终嵌在「检验重点」列宽内；时段>6 时多出的格并入该嵌套格（给产品）
      return {
        nestPair: true,
        dispatchLbl: 1,
        nestSpan: 1 + Math.max(0, n - 6),
      }
    },
    /** 批示/主管标签=工站1格；值=检验重点+(时段-3)=n-2；备注：1 + 值2 */
    computeDasiTieFootSpans(slotCount) {
      const n = Math.max(Number(slotCount) || 0, 0)
      if (n <= 0) return { label: 1, left: 0, lbl: 0, right: 0 }
      if (n === 1) return { label: 1, left: 1, lbl: 0, right: 0 }
      if (n === 2) return { label: 1, left: 1, lbl: 1, right: 0 }
      if (n === 3) return { label: 1, left: 1, lbl: 1, right: 1 }
      return { label: 1, left: n - 2, lbl: 1, right: 2 }
    },
    /** 批示/主管占 1 列标签；备注/检验员标签 1 列；左右值合计 = colTotal - 2 */
    computeInjectionFootSpans(colTotal) {
      const n = Math.max(Number(colTotal) || 2, 2)
      if (n <= 2) return { left: 0, lbl: 0, right: 0 }
      const rest = n - 2
      let left = Math.max(1, Math.floor(rest / 2))
      let right = rest - left
      if (right < 1) {
        right = 1
        left = Math.max(1, rest - 1)
      }
      return { left, lbl: 1, right }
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
      if (page.layout === 'injection-patrol') {
        return this.buildInjectionPageHtml(page)
      }
      if (page.layout === 'stamp-dasi-tie-patrol') {
        return this.buildDasiTiePageHtml(page)
      }
      const labels = Object.assign({}, DEFAULT_DAILY_LABELS, page.labels || {})
      const showMaterial = page.showMaterial !== false
      const showVersion = page.showVersion !== false
      const slots = page.timeSlots || []
      const singleHeaders = slots.map((x) =>
        `<th class="col-slot">${this.escapeHtml(x.label)}</th>`
      ).join('')
      const slotCells = (row) => slots.map((x) => {
        const text = row ? this.escapeHtml(row.cells[x.key] || '') : ''
        return `<td class="col-slot">${text}</td>`
      }).join('')
      const improveSlotCells = slots.map((x) => {
        const text = this.escapeHtml((page.improveCells && page.improveCells[x.key]) || '')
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
      const notesRowspan = ins.length + (page.signInTable ? 1 : 0)
      const noteRows = ins.map((line, i) => {
        const side = i === 0
          ? `<td class="cell-center notes-side left-lbl" rowspan="${notesRowspan}">${this.escapeHtml(labels.notes)}</td>`
          : ''
        return `<tr class="foot-tr foot-notes">${side}<td colspan="${page.colTotal - 1}" class="ta-l notes-body">${i + 1}.${this.escapeHtml(line)}</td></tr>`
      }).join('')
      const signRest = Math.max(page.colTotal - 1, 1)
      const signLeft = Math.ceil(signRest / 2)
      const signRight = Math.floor(signRest / 2)
      const cols = slots.map(() => '<col class="col-slot" />').join('')
      const metaH = dispatchBlockPx(page.dispatchLineCount || 1)
      const metaRow = [
        `<tr class="meta-order-tr" style="height:${metaH}px">`,
        `<td class="meta-lbl left-lbl col-station" style="height:${metaH}px">${this.escapeHtml(labels.dispatch)}</td>`,
        `<td colspan="${page.colTotal - 1}" class="meta-order-wrap" style="height:${metaH}px">`,
        `<table class="meta-inner" style="height:${metaH}px"><colgroup>`,
        '<col class="mi-dispatch" />',
        '<col class="mi-prod-lbl" /><col class="mi-code" />',
        '<col class="mi-qty-lbl" /><col class="mi-qty-val" />',
        '<col class="mi-lbl-qty" /><col class="mi-qty" />',
        '<col class="mi-lbl-qty" /><col class="mi-qty" />',
        `</colgroup><tbody><tr style="height:${metaH}px">`,
        `<td class="meta-val" style="height:${metaH}px"><span class="dispatch-text">${page.dispatchHtml}</span></td>`,
        `<td class="meta-lbl meta-prod-lbl" style="height:${metaH}px">${this.escapeHtml(labels.productName)}</td>`,
        `<td class="meta-val meta-code" style="height:${metaH}px">${this.escapeHtml(page.productName)}</td>`,
        `<td class="meta-lbl" style="height:${metaH}px">${this.escapeHtml(labels.qty)}</td>`,
        `<td class="meta-val" style="height:${metaH}px">${this.escapeHtml(page.qtyText)}</td>`,
        `<td class="meta-lbl" style="height:${metaH}px">${this.escapeHtml(labels.defectQty)}</td>`,
        `<td class="meta-val" style="height:${metaH}px">${this.escapeHtml(page.defectQty)}</td>`,
        `<td class="meta-lbl" style="height:${metaH}px">${this.escapeHtml(labels.defectRate)}</td>`,
        `<td class="meta-val" style="height:${metaH}px">${this.escapeHtml(page.defectRate)}</td>`,
        '</tr></tbody></table></td></tr>',
      ].join('')
      const headerRows = [
        `<tr class="th-tr"><th rowspan="${page.headerRowspan}" class="col-station th-station-h left-lbl">${this.escapeHtml(labels.station)}</th>`,
        `<th rowspan="${page.headerRowspan}" class="col-point">${this.escapeHtml(labels.point)}</th>`,
        `<th colspan="${page.qualityColspan}">${this.escapeHtml(labels.quality)}</th></tr>`,
        `<tr class="th-tr">${singleHeaders}</tr>`,
      ].join('')
      const materialRow = showMaterial
        ? [
          `<tr class="foot-tr foot-material"><td class="cell-center mat-side left-lbl">材料确认</td>`,
          `<td colspan="${page.matContentSpan}" class="mat-content ta-l">${materials}</td>`,
          '<td class="cell-center mat-side">材料异常记录</td>',
          `<td colspan="${page.matEmptySpan}" class="mat-empty"></td></tr>`,
        ].join('')
        : ''
      const docRight = showVersion
        ? `${this.escapeHtml(labels.docNo)}：${this.escapeHtml(page.docNo)} ${this.escapeHtml(labels.version)}：${this.escapeHtml(page.version)}`
        : `${this.escapeHtml(labels.docNo)}：${this.escapeHtml(page.docNo)}`
      const retention = page.retentionPeriod
        ? `<span class="doc-retention">${this.escapeHtml(labels.retention || '保存期限')}：${this.escapeHtml(page.retentionPeriod)}</span>`
        : ''
      const docLineCls = page.retentionPeriod ? 'sheet-doc-line has-retention' : 'sheet-doc-line'
      return [
        '<div class="ipqc-patrol-sheet">',
        `<div class="sheet-company">${this.escapeHtml(page.companyName)}</div>`,
        `<div class="sheet-title">${this.escapeHtml(page.reportTitle)}</div>`,
        '<div class="sheet-meta-line">',
        `<span>${this.escapeHtml(labels.machine)}：${this.escapeHtml(page.machineNo)}</span>`,
        `<span>${this.escapeHtml(labels.prodDate)}：${this.escapeHtml(page.prodDateLabel)}</span>`,
        '</div>',
        '<table class="sheet-table"><colgroup>',
        '<col class="col-station" /><col class="col-point" />',
        cols,
        '</colgroup><tbody>',
        metaRow,
        headerRows,
        bodyRows,
        `<tr class="foot-tr foot-abnormal"><td colspan="2" class="cell-center">${this.escapeHtml(labels.abnormal)}</td>${emptySlotCells}</tr>`,
        `<tr class="foot-tr foot-improve"><td colspan="2" class="cell-center">${this.escapeHtml(labels.improve)}</td>${improveSlotCells}</tr>`,
        materialRow,
        noteRows,
        page.signInTable
          ? [
            '<tr class="foot-tr foot-sign">',
            `<td class="ta-l" colspan="${signLeft}">${this.escapeHtml(labels.supervisor)}：</td>`,
            `<td class="ta-l" colspan="${signRight}">${this.escapeHtml(labels.inspector)}：${this.escapeHtml(page.inspectorName || '')}</td>`,
            '</tr>',
          ].join('')
          : '',
        '</tbody></table>',
        '<div class="sheet-fill-spacer" aria-hidden="true"></div>',
        page.signInTable
          ? ''
          : `<div class="sheet-sign-line"><span class="sign-left">${this.escapeHtml(labels.supervisor)}：</span><span class="sign-right">${this.escapeHtml(labels.inspector)}：${this.escapeHtml(page.inspectorName || '')}</span></div>`,
        `<div class="${docLineCls}">${retention}<span>${docRight}</span></div>`,
        '</div>',
      ].join('')
    },
    buildDasiTiePageHtml(page) {
      const labels = Object.assign({}, DEFAULT_DAILY_LABELS, page.labels || {})
      const slots = page.timeSlots || []
      const meta = page.metaSpans || this.computeDasiTieMetaSpans(slots.length)
      const footLabel = page.footSpanLabel || 1
      const footLeft = page.footSpanLeft || 0
      const footLbl = page.footSpanLbl || 0
      const footRight = page.footSpanRight || 0
      const singleHeaders = slots.map((x) =>
        `<th class="col-slot">${this.escapeHtml(x.label)}</th>`
      ).join('')
      const slotCells = (row) => slots.map((x) => {
        const text = row ? this.escapeHtml(row.cells[x.key] || '') : ''
        return `<td class="col-slot">${text}</td>`
      }).join('')
      const improveSlotCells = slots.map((x) => {
        const text = this.escapeHtml((page.improveCells && page.improveCells[x.key]) || '')
        return `<td class="col-slot">${text}</td>`
      }).join('')
      const emptySlotCells = slotCells(null)
      const bodyRows = (page.rows || []).map((row) => {
        const stationTd = row.showStation
          ? `<td class="col-station station-v left-lbl" rowspan="${row.stationRowspan}">${this.escapeHtml(row.stationName)}</td>`
          : ''
        const emptyCls = `${row.isEmpty ? ' is-empty' : ''}${row.isPad ? ' is-pad' : ''}${row.isStretch ? ' is-stretch' : ''}`
        return `<tr class="data-tr${emptyCls}">${stationTd}<td class="col-point">${this.escapeHtml(row.itemName)}</td>${slotCells(row)}</tr>`
      }).join('')
      const ins = page.instructions || []
      const noteRows = ins.map((line, i) => {
        const side = i === 0
          ? `<td class="cell-center notes-side left-lbl col-station" rowspan="${ins.length}">${this.escapeHtml(labels.notes)}</td>`
          : ''
        return `<tr class="foot-tr foot-notes">${side}<td class="ta-l notes-body col-point">${i + 1}.${this.escapeHtml(line)}</td>${emptySlotCells}</tr>`
      }).join('')
      let footInstr = `<tr class="foot-tr"><td class="meta-lbl" colspan="${footLabel}">${this.escapeHtml(labels.instruction || '批示')}</td>`
      let footSign = `<tr class="foot-tr"><td class="meta-lbl" colspan="${footLabel}">${this.escapeHtml(labels.supervisor)}：</td>`
      if (footLeft > 0) {
        footInstr += `<td class="ta-l" colspan="${footLeft}"></td>`
        footSign += `<td class="ta-l" colspan="${footLeft}"></td>`
      }
      if (footLbl > 0) {
        footInstr += `<td class="meta-lbl ta-l" colspan="${footLbl}">${this.escapeHtml(labels.remark || '备注')}：</td>`
        footSign += `<td class="meta-lbl ta-l" colspan="${footLbl}">${this.escapeHtml(labels.inspector)}：</td>`
      }
      if (footRight > 0) {
        footInstr += `<td class="ta-l" colspan="${footRight}"></td>`
        footSign += `<td class="ta-l" colspan="${footRight}">${this.escapeHtml(page.inspectorName || '')}</td>`
      }
      footInstr += '</tr>'
      footSign += '</tr>'
      const cols = slots.map(() => '<col class="col-slot" />').join('')
      const prodText = `${this.escapeHtml(labels.productName)}: ${this.escapeHtml(page.productName)}`
      let metaCells = `<td class="meta-lbl col-station">${this.escapeHtml(labels.dispatch)}</td>`
      metaCells += [
        `<td colspan="${meta.nestSpan || 1}" class="dasi-pair-wrap">`,
        '<div class="dasi-pair-flex">',
        `<div class="dasi-pair-cell dasi-pair-dispatch"><span class="dispatch-text">${page.dispatchHtml || ''}</span></div>`,
        `<div class="dasi-pair-cell dasi-pair-product ta-l">${prodText}</div>`,
        '</div></td>',
      ].join('')
      metaCells += [
        `<td class="meta-lbl">${this.escapeHtml(labels.qty)}</td>`,
        `<td class="meta-val">${this.escapeHtml(page.qtyText)}</td>`,
        `<td class="meta-lbl">${this.escapeHtml(labels.machine)}</td>`,
        `<td class="meta-val">${this.escapeHtml(page.machineNo)}</td>`,
        `<td class="meta-lbl">${this.escapeHtml(labels.technician || '技术员')}</td>`,
        `<td class="meta-val">${this.escapeHtml(page.technicianName || '')}</td>`,
      ].join('')
      return [
        '<div class="ipqc-patrol-sheet is-dasi-tie-patrol">',
        `<div class="sheet-company">${this.escapeHtml(page.companyName)}</div>`,
        `<div class="sheet-title">${this.escapeHtml(page.reportTitle)}</div>`,
        `<div class="dasi-date-line">${this.escapeHtml(labels.prodDate)}：${this.escapeHtml(page.prodDateLabel)}</div>`,
        '<table class="sheet-table"><colgroup>',
        '<col class="col-station" /><col class="col-point" />',
        cols,
        '</colgroup><tbody>',
        `<tr class="dasi-head-row">${metaCells}</tr>`,
        `<tr class="th-tr"><th rowspan="${page.headerRowspan}" class="col-station th-station-h left-lbl">${this.escapeHtml(labels.station)}</th>`,
        `<th rowspan="${page.headerRowspan}" class="col-point">${this.escapeHtml(labels.point)}</th>`,
        `<th colspan="${page.qualityColspan}">${this.escapeHtml(labels.quality)}</th></tr>`,
        `<tr class="th-tr">${singleHeaders}</tr>`,
        bodyRows,
        `<tr class="foot-tr foot-abnormal"><td colspan="2" class="cell-center">${this.escapeHtml(labels.abnormal)}</td>${emptySlotCells}</tr>`,
        `<tr class="foot-tr foot-improve"><td colspan="2" class="cell-center">${this.escapeHtml(labels.improve)}</td>${improveSlotCells}</tr>`,
        noteRows,
        footInstr,
        footSign,
        '</tbody></table>',
        '<div class="sheet-fill-spacer" aria-hidden="true"></div>',
        `<div class="sheet-doc-line"><span>${this.escapeHtml(labels.docNo)}：${this.escapeHtml(page.docNo)}　${this.escapeHtml(labels.version)}：${this.escapeHtml(page.version)}</span></div>`,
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
        `<span class="stamp-shift">班别：${page.shiftDay ? '☑' : '□'}白班${page.shiftNight ? '☑' : '□'}夜班</span>`,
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
    buildInjectionPageHtml(page) {
      const slots = page.timeSlots || []
      const colTotal = page.colTotal || Math.max(2, 1 + slots.length)
      const hs = page.headSpans || this.computeInjectionHeadSpans(colTotal)
      const footLeft = page.footSpanLeft || 0
      const footLbl = page.footSpanLbl || 0
      const footRight = page.footSpanRight || 0
      const slotHeads = slots.map((s) =>
        `<th class="col-slot">${this.escapeHtml(s.label)}</th>`
      ).join('')
      const itemRows = (page.itemRows || []).map((row) => {
        const cells = slots.map((s) =>
          `<td class="col-slot">${this.escapeHtml((row.cells && row.cells[s.key]) || '')}</td>`
        ).join('')
        return `<tr class="data-tr"><td class="col-point ta-c">${this.escapeHtml(row.itemName || '')}</td>${cells}</tr>`
      }).join('')
      const judgeCells = slots.map((s) =>
        `<td class="col-slot">${this.escapeHtml((page.judgeCells && page.judgeCells[s.key]) || '')}</td>`
      ).join('')
      let footInstr = `<tr class="foot-tr"><td class="meta-lbl">批示</td>`
      let footSign = `<tr class="foot-tr"><td class="meta-lbl">主管：</td>`
      if (footLeft > 0) {
        footInstr += `<td class="ta-l" colspan="${footLeft}">${this.escapeHtml(page.instruction || '')}</td>`
        footSign += `<td class="ta-l" colspan="${footLeft}">${this.escapeHtml(page.supervisorName || '')}</td>`
      }
      if (footLbl > 0) {
        footInstr += `<td class="meta-lbl" colspan="${footLbl}">备注</td>`
        footSign += `<td class="meta-lbl" colspan="${footLbl}">检验员</td>`
      }
      if (footRight > 0) {
        footInstr += `<td class="ta-l" colspan="${footRight}">${this.escapeHtml(page.remark || '')}</td>`
        footSign += `<td class="ta-l" colspan="${footRight}">${this.escapeHtml(page.inspectorName || '')}</td>`
      }
      footInstr += '</tr>'
      footSign += '</tr>'
      const slashCell = [
        '<th class="col-point slash-cell">',
        '<svg class="slash-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">',
        '<line x1="0" y1="0" x2="100" y2="100" stroke="#000" stroke-width="1.2" vector-effect="non-scaling-stroke" />',
        '</svg>',
        '<span class="slash-top">时间段</span>',
        '<span class="slash-bottom">项目</span>',
        '</th>',
      ].join('')
      return [
        '<div class="ipqc-patrol-sheet is-injection-patrol">',
        `<div class="sheet-company">${this.escapeHtml(page.companyName)}</div>`,
        '<div class="stamp-title-line">',
        `<span class="stamp-title-text">${this.escapeHtml(page.reportTitle)}</span>`,
        `<span class="stamp-shift">班别：${page.shiftDay ? '☑' : '□'}白班${page.shiftNight ? '☑' : '□'}夜班</span>`,
        '</div>',
        '<table class="sheet-table inj-table"><colgroup>',
        '<col class="col-point" />',
        slots.map(() => '<col class="col-slot" />').join(''),
        '</colgroup><tbody>',
        '<tr class="stamp-head-lbl">',
        `<td class="meta-lbl" colspan="${hs.date}">检验日期</td>`,
        `<td class="meta-lbl" colspan="${hs.dispatch}">派单号</td>`,
        `<td class="meta-lbl" colspan="${hs.code}">料号</td>`,
        `<td class="meta-lbl" colspan="${hs.machine}">机台</td>`,
        `<td class="meta-lbl" colspan="${hs.mat}">材质</td>`,
        `<td class="meta-lbl" colspan="${hs.cavity}">穴数</td>`,
        `<td class="meta-lbl" colspan="${hs.tech}">技术员</td>`,
        '</tr>',
        '<tr class="stamp-head-val">',
        `<td class="meta-val" colspan="${hs.date}">${this.escapeHtml(page.inspDateLabel)}</td>`,
        `<td class="meta-val" colspan="${hs.dispatch}">${this.escapeHtml(page.dispatchNo)}</td>`,
        `<td class="meta-val" colspan="${hs.code}">${this.escapeHtml(page.inventoryCode)}</td>`,
        `<td class="meta-val" colspan="${hs.machine}">${this.escapeHtml(page.machineNo)}</td>`,
        `<td class="meta-val" colspan="${hs.mat}">${this.escapeHtml(page.material || '')}</td>`,
        `<td class="meta-val" colspan="${hs.cavity}">${this.escapeHtml(page.cavityNo || '')}</td>`,
        `<td class="meta-val" colspan="${hs.tech}">${this.escapeHtml(page.technicianName || '')}</td>`,
        '</tr>',
        `<tr class="th-tr"><td class="ta-c" colspan="${colTotal}">${this.escapeHtml(page.appearanceNote || '')}</td></tr>`,
        `<tr class="th-tr">${slashCell}${slotHeads}</tr>`,
        itemRows,
        `<tr class="foot-tr"><td class="cell-center">判定</td>${judgeCells}</tr>`,
        `<tr class="foot-tr"><td class="cell-center">最终判定</td>`,
        `<td colspan="${Math.max(1, colTotal - 1)}" class="ta-c judge-cell">`,
        `<span class="chk">${page.judgePass ? '☑' : '□'} 合格</span>`,
        `<span class="chk">${page.judgeFail ? '☑' : '□'} 不合格</span>`,
        `<span class="chk">${page.judgeReject ? '☑' : '□'} 批退</span>`,
        `<span class="chk">${page.judgeRework ? '☑' : '□'} 重工</span>`,
        '</td></tr>',
        footInstr,
        footSign,
        '</tbody></table>',
        `<div class="sheet-doc-line"><span>单据编号：${this.escapeHtml(page.docNo)}　版次：${this.escapeHtml(page.version)}</span></div>`,
        '</div>',
      ].join('')
    },
    /** 按打印内容区量高度：去掉 min-height/padding/spacer/空行，避免屏显误判 */
    measureSheetContentPx(el, hideEmptyRows) {
      if (!el) return 0
      const spacer = el.querySelector('.sheet-fill-spacer')
      const emptyRows = hideEmptyRows
        ? Array.from(el.querySelectorAll('tr.data-tr.is-empty'))
        : []
      const prev = {
        minHeight: el.style.minHeight,
        height: el.style.height,
        maxHeight: el.style.maxHeight,
        padding: el.style.padding,
        spacerDisplay: spacer ? spacer.style.display : '',
        emptyDisplay: emptyRows.map((r) => r.style.display),
      }
      el.style.minHeight = '0'
      el.style.height = 'auto'
      el.style.maxHeight = 'none'
      el.style.padding = '0'
      if (spacer) spacer.style.display = 'none'
      emptyRows.forEach((r) => { r.style.display = 'none' })
      const h = el.scrollHeight || el.getBoundingClientRect().height || 0
      el.style.minHeight = prev.minHeight
      el.style.height = prev.height
      el.style.maxHeight = prev.maxHeight
      el.style.padding = prev.padding
      if (spacer) spacer.style.display = prev.spacerDisplay
      emptyRows.forEach((r, i) => { r.style.display = prev.emptyDisplay[i] || '' })
      return h
    },
    stripEmptyRows(rows) {
      return (rows || []).filter((r) => !r.isEmpty)
    },
    refillPageRows(page, dataRows) {
      const instructions = page.instructions || []
      const materialPx = estimateMaterialPx(page.materials, page.showMaterial !== false)
      const filled = fillEmptyRows(
        dataRows,
        instructions.length,
        page.dispatchLineCount || 1,
        materialPx,
        instructions
      )
      return {
        ...page,
        rows: this.withStationRowspan(filled),
      }
    },
    /**
     * 打印前实测校正：
     * 1) 第 N 页偏矮则从第 N+1 页整组工站回填（解决第 1 页大留白）
     * 2) 仍超高则整组工站后移
     */
    refinePrintPagesByMeasure(doc, pages, skipRefine) {
      // 冲压/射出无 daily-auto 空行分页模型，跳过实测回填
      if (skipRefine || !pages || pages.length === 0) return pages
      const limitPx = SHEET_CONTENT_HEIGHT_PX
      let next = pages.map((p) => this.refillPageRows(p, this.stripEmptyRows(p.rows)))
      const render = () => {
        doc.body.innerHTML = next.map((p) => this.buildPageHtml(p)).join('')
        return Array.from(doc.querySelectorAll('.ipqc-patrol-sheet'))
      }
      let els = render()
      // 回填：前页偏矮时，把后页开头的完整工站组挪上来
      for (let round = 0; round < 8; round += 1) {
        let moved = false
        for (let idx = 0; idx < next.length - 1; idx += 1) {
          const h = this.measureSheetContentPx(els[idx], true)
          if (!Number.isFinite(h) || h > limitPx - ROW_HEIGHT_PX) continue
          const curData = this.stripEmptyRows(next[idx].rows)
          const nextData = this.stripEmptyRows(next[idx + 1].rows)
          if (!nextData.length) continue
          const gEnd = stationGroupEnd(nextData, 0)
          const take = nextData.slice(0, gEnd)
          const trialData = curData.concat(take)
          const trialPage = this.refillPageRows(next[idx], trialData)
          const trialHtml = this.buildPageHtml(trialPage)
          const holder = doc.createElement('div')
          holder.innerHTML = trialHtml
          doc.body.appendChild(holder)
          const trialEl = holder.querySelector('.ipqc-patrol-sheet')
          const trialH = this.measureSheetContentPx(trialEl, true)
          doc.body.removeChild(holder)
          if (!Number.isFinite(trialH) || trialH > limitPx + 1) continue
          next[idx] = trialPage
          const remain = nextData.slice(gEnd)
          if (remain.length) {
            next[idx + 1] = this.refillPageRows(next[idx + 1], remain)
          } else {
            next.splice(idx + 1, 1)
          }
          moved = true
          els = render()
          break
        }
        if (!moved) break
      }
      // 回退：整页（含空行）仍超高时，先丢掉空行再测；还超再挪末尾工站组
      for (let round = 0; round < 6; round += 1) {
        els = render()
        let pushed = false
        for (let idx = 0; idx < next.length; idx += 1) {
          const fullH = this.measureSheetContentPx(els[idx], false)
          if (!Number.isFinite(fullH) || fullH <= limitPx + 1) continue
          const curData = this.stripEmptyRows(next[idx].rows)
          const contentH = this.measureSheetContentPx(els[idx], true)
          if (Number.isFinite(contentH) && contentH <= limitPx + 1) {
            // 仅空行把页撑破：按实测可容纳的空行数重填
            const room = Math.max(0, limitPx - contentH)
            const emptyN = Math.floor(room / ROW_HEIGHT_PX)
            const trimmed = curData.slice()
            for (let e = 0; e < emptyN; e += 1) {
              trimmed.push({
                stationName: '',
                itemName: '',
                cells: {},
                isEmpty: true,
              })
            }
            next[idx] = {
              ...next[idx],
              rows: this.withStationRowspan(trimmed),
            }
            pushed = true
            break
          }
          if (curData.length <= 1) continue
          let gStart = curData.length - 1
          const name = curData[gStart].stationName
          while (
            gStart > 0
            && !curData[gStart - 1].isEmpty
            && curData[gStart - 1].stationName === name
          ) {
            gStart -= 1
          }
          if (gStart <= 0) gStart = Math.max(1, curData.length - 1)
          const keep = curData.slice(0, gStart)
          const move = curData.slice(gStart)
          const pageMeta = next[idx]
          next[idx] = this.refillPageRows(pageMeta, keep)
          if (idx + 1 < next.length) {
            next[idx + 1] = this.refillPageRows(
              next[idx + 1],
              move.concat(this.stripEmptyRows(next[idx + 1].rows))
            )
          } else {
            next.push(this.refillPageRows(pageMeta, move))
          }
          pushed = true
          break
        }
        if (!pushed) break
      }
      // 仍偏矮：按实测再补空行，把说明与签核之间的底空白吃进表格
      els = render()
      next = next.map((p, idx) => {
        const el = els[idx]
        if (!el) return p
        const contentH = this.measureSheetContentPx(el, true)
        if (!Number.isFinite(contentH) || contentH >= limitPx - ROW_HEIGHT_PX) return p
        const room = Math.max(0, limitPx - contentH)
        const emptyN = Math.floor(room / ROW_HEIGHT_PX)
        const data = this.stripEmptyRows(p.rows)
        const filled = data.slice()
        for (let e = 0; e < emptyN; e += 1) {
          filled.push({
            stationName: '',
            itemName: '',
            cells: {},
            isEmpty: true,
          })
        }
        return {
          ...p,
          rows: this.withStationRowspan(filled),
        }
      })
      return next
    },
    /** mm→px 探针（跟当前 iframe 文档一致） */
    stampPxPerMm(doc) {
      try {
        const d = doc.createElement('div')
        d.style.cssText = 'position:absolute;left:-99999px;top:0;width:100mm;height:100mm;padding:0;margin:0;border:0;'
        doc.body.appendChild(d)
        const px = d.offsetWidth / 100
        doc.body.removeChild(d)
        if (px > 1) return px
      } catch (e) { /* ignore */ }
      return PX_PER_MM
    },
    /** 冲压横打撑满覆盖样式 */
    buildStampFitOverrideCss(idx, fontS, rowS) {
      const f = Number(fontS) || 1
      const r = Number(rowS) || 1
      const sel = `.ipqc-patrol-sheet.is-stamp-patrol[data-stamp-fit="${idx}"]`
      return [
        `${sel}{padding:0!important;width:100%!important;max-width:100%!important;min-height:0!important;max-height:none!important;height:auto!important;box-sizing:border-box!important;font-size:${12 * f}px!important;overflow:visible!important;}`,
        `${sel} .sheet-company{font-size:${18 * f}px!important;}`,
        `${sel} .stamp-title-text{font-size:${15 * f}px!important;}`,
        `${sel} .stamp-shift{font-size:${12 * f}px!important;}`,
        `${sel} .stamp-title-line{margin:${2 * r}px 0 ${4 * r}px!important;min-height:${22 * r}px!important;}`,
        `${sel} .stamp-table{font-size:${12 * f}px!important;}`,
        // 左右用 2：与 .is-stamp-patrol .col-sn 一致（勿用表通用 3，子列会挤换行）
        `${sel} .stamp-table th,${sel} .stamp-table td{height:${22 * r}px!important;min-height:${22 * r}px!important;max-height:none!important;padding:${1 * r}px ${2 * f}px!important;font-size:${12 * f}px!important;box-sizing:border-box!important;}`,
        `${sel} .stamp-table td.station-v{height:auto!important;min-height:0!important;}`,
        `${sel} .stamp-table td.judge-cell{height:${28 * r}px!important;min-height:${28 * r}px!important;}`,
        `${sel} .stamp-table .col-sn,${sel} .stamp-table .cell-wrap{font-size:${10 * f}px!important;}`,
        `${sel} .dim-label-main,${sel} .dim-tol-single,${sel} .dyn-label{font-size:${12 * f}px!important;}`,
        `${sel} .dim-tol-stack{font-size:${12 * f}px!important;}`,
        `${sel} .sheet-legend{margin-top:${6 * r}px!important;font-size:${12 * f}px!important;}`,
        `${sel} .sheet-doc-line{margin-top:${1 * r}px!important;font-size:${12 * f}px!important;}`,
      ].join('\n')
    },
    /**
     * 冲压巡检仅打印一页撑满（预览不调）：
     * 横向 A4；偏高 → 字号+行高同缩；偏矮 → 只均分行高（字号不变）。
     */
    fitStampSheetsForPrint(doc) {
      if (!doc || !doc.body) return
      const pxPerMm = this.stampPxPerMm(doc)
      const contentWmm = STAMP_A4_W_MM - STAMP_PRINT_MARGIN_X_MM * 2
      const contentHmm = STAMP_A4_H_MM - STAMP_PRINT_MARGIN_Y_MM * 2
      const contentWpx = contentWmm * pxPerMm
      const targetH = Math.floor(contentHmm * pxPerMm * STAMP_FIT_SAFETY)
      const sheets = Array.prototype.slice.call(doc.querySelectorAll('.ipqc-patrol-sheet.is-stamp-patrol'))
      if (!sheets.length || !targetH) return

      const clamp = (v) => {
        let n = Number(v) || 1
        if (n > STAMP_FIT_SCALE_MAX) n = STAMP_FIT_SCALE_MAX
        if (n < STAMP_FIT_SCALE_MIN) n = STAMP_FIT_SCALE_MIN
        return n
      }

      let baseCss = null
      const applyCss = (list) => {
        const css = list.map((s, idx) => this.buildStampFitOverrideCss(idx, s.fontS, s.rowS)).join('\n')
        let el = doc.getElementById('stamp-fit-override')
        if (!el) {
          el = doc.createElement('style')
          el.id = 'stamp-fit-override'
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

      const clearTdBoxInline = (el) => {
        Array.prototype.forEach.call(el.querySelectorAll('.stamp-table th, .stamp-table td'), (td) => {
          td.style.removeProperty('height')
          td.style.removeProperty('min-height')
          td.style.removeProperty('max-height')
          td.style.removeProperty('padding')
          td.style.removeProperty('padding-top')
          td.style.removeProperty('padding-bottom')
          td.style.removeProperty('font-size')
        })
      }

      const isStretchRow = (tr) => !!(tr && tr.querySelector && tr.querySelector('td, th'))

      const stretchRowsToTarget = (el, gapPx) => {
        if (gapPx < 1) return gapPx
        const trs = Array.prototype.filter.call(el.querySelectorAll('.stamp-table tr'), isStretchRow)
        if (!trs.length) return gapPx
        const bump = gapPx / trs.length
        trs.forEach((tr) => {
          Array.prototype.forEach.call(tr.querySelectorAll('td, th'), (td) => {
            const cls = String(td.className || '')
            if (cls.indexOf('station-v') >= 0) return
            let base = 22
            if (cls.indexOf('judge-cell') >= 0) base = 28
            td.style.setProperty('height', (base + bump) + 'px', 'important')
            td.style.setProperty('min-height', (base + bump) + 'px', 'important')
            td.style.setProperty('max-height', 'none', 'important')
            td.style.setProperty('padding-top', '1px', 'important')
            td.style.setProperty('padding-bottom', '1px', 'important')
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
              const cur = parseFloat(td.style.height) || 22
              td.style.setProperty('height', (cur + bump2) + 'px', 'important')
              td.style.setProperty('min-height', (cur + bump2) + 'px', 'important')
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
              td.style.setProperty('min-height', (cur * factor) + 'px', 'important')
            })
          })
          void el.offsetHeight
          remain = targetH - (el.scrollHeight || 0)
        }
        return remain
      }

      const scales = sheets.map((el, idx) => {
        el.setAttribute('data-stamp-fit', String(idx))
        el.style.zoom = ''
        el.style.padding = '0'
        el.style.minHeight = '0'
        el.style.maxHeight = 'none'
        el.style.width = contentWpx + 'px'
        el.style.maxWidth = contentWpx + 'px'
        el.style.boxSizing = 'border-box'
        return { fontS: 1, rowS: 1 }
      })
      applyCss(scales)

      const shrinkSheet = (el, idx, h0) => {
        clearTdBoxInline(el)
        let scale = clamp(targetH / h0)
        for (let i = 0; i < 8; i++) {
          scales[idx] = { fontS: scale, rowS: scale }
          applyCss(scales)
          const h = el.scrollHeight || 0
          if (!h) break
          const next = clamp(targetH / h)
          if (Math.abs(next - scale) < 0.008) {
            scale = next
            break
          }
          scale = next
        }
        scales[idx] = { fontS: scale, rowS: scale }
        applyCss(scales)
        return scale
      }

      const results = []
      sheets.forEach((el, idx) => {
        clearTdBoxInline(el)
        const h0 = el.scrollHeight || el.getBoundingClientRect().height || 0
        if (!h0) {
          results[idx] = { mode: 'skip', h0: 0, h1: 0 }
          return
        }
        if (h0 > targetH) {
          const scale = shrinkSheet(el, idx, h0)
          el.setAttribute('data-fit-scale', scale.toFixed(3))
          results[idx] = { mode: 'shrink', fontS: scale, rowS: scale, h0, h1: el.scrollHeight }
        } else {
          scales[idx] = { fontS: 1, rowS: 1 }
          applyCss(scales)
          const gap = targetH - h0
          const remain = stretchRowsToTarget(el, gap)
          let h1 = el.scrollHeight || 0
          if (h1 > targetH + 2) {
            const scale = shrinkSheet(el, idx, h1)
            h1 = el.scrollHeight || 0
            el.setAttribute('data-fit-scale', scale.toFixed(3))
            results[idx] = {
              mode: 'stretch-then-shrink',
              fontS: scale,
              rowS: scale,
              h0,
              h1,
              gap: Math.round(gap),
              remain: Math.round(targetH - h1),
            }
          } else {
            const effective = h0 > 0 ? h1 / h0 : 1
            el.setAttribute('data-fit-scale', effective.toFixed(3))
            results[idx] = {
              mode: 'stretch-rows',
              fontS: 1,
              rowS: Number(effective.toFixed(4)),
              h0,
              h1,
              gap: Math.round(gap),
              remain: Math.round(remain),
            }
          }
        }
        const hFinal = el.scrollHeight || 0
        if (hFinal && hFinal <= targetH * 1.02) {
          el.style.setProperty('page-break-inside', 'avoid', 'important')
          el.style.setProperty('break-inside', 'avoid', 'important')
        }
      })
      console.info('[IpqcStampPatrol] fit', {
        pxPerMm: Number(pxPerMm.toFixed(3)),
        contentWpx: Math.round(contentWpx),
        targetH,
        results,
      })
    },
    /** 射出竖打撑满覆盖样式；基础字号略大于默认 12（仅本模板） */
    buildInjectionFitOverrideCss(idx, fontS, rowS) {
      const f = Number(fontS) || 1
      const r = Number(rowS) || 1
      // 仅射出：基准 13/16/20，不参与偏矮放大算法，避免撑满失效
      const body = 13 * f
      const title = 16 * f
      const company = 20 * f
      const sel = `.ipqc-patrol-sheet.is-injection-patrol[data-inj-fit="${idx}"]`
      return [
        `${sel}{padding:0!important;width:100%!important;max-width:100%!important;min-height:0!important;max-height:none!important;height:auto!important;box-sizing:border-box!important;font-size:${body}px!important;overflow:visible!important;}`,
        `${sel} .sheet-company{font-size:${company}px!important;}`,
        `${sel} .stamp-title-text{font-size:${title}px!important;}`,
        `${sel} .stamp-shift{font-size:${body}px!important;}`,
        `${sel} .stamp-title-line{margin:${2 * r}px 0 ${4 * r}px!important;min-height:${22 * r}px!important;}`,
        `${sel} .inj-table{font-size:${body}px!important;}`,
        `${sel} .inj-table th,${sel} .inj-table td{height:${22 * r}px!important;min-height:${22 * r}px!important;max-height:none!important;padding:${1 * r}px ${3 * f}px!important;font-size:${body}px!important;box-sizing:border-box!important;}`,
        `${sel} .inj-table .col-slot{white-space:nowrap!important;}`,
        `${sel} .inj-table th.slash-cell,${sel} .inj-table td.slash-cell{height:${36 * r}px!important;min-height:${36 * r}px!important;padding:0!important;}`,
        `${sel} .inj-table .slash-top,${sel} .inj-table .slash-bottom{font-size:${body}px!important;}`,
        `${sel} .inj-table td.judge-cell{height:${28 * r}px!important;min-height:${28 * r}px!important;}`,
        `${sel} .sheet-doc-line{margin-top:${1 * r}px!important;font-size:${body}px!important;}`,
      ].join('\n')
    },
    /**
     * 射出巡检仅打印一页撑满（预览不调）：
     * 纵向 A4；偏高 → 字号+行高同缩；偏矮 → 只均分行高（字号用模板基准，不随矮而放大）。
     */
    fitInjectionSheetsForPrint(doc) {
      if (!doc || !doc.body) return
      const pxPerMm = this.stampPxPerMm(doc)
      const contentWmm = INJ_A4_W_MM - INJ_PRINT_MARGIN_X_MM * 2
      const contentHmm = INJ_A4_H_MM - INJ_PRINT_MARGIN_Y_MM * 2
      const contentWpx = contentWmm * pxPerMm
      const targetH = Math.floor(contentHmm * pxPerMm * INJ_FIT_SAFETY)
      const sheets = Array.prototype.slice.call(doc.querySelectorAll('.ipqc-patrol-sheet.is-injection-patrol'))
      if (!sheets.length || !targetH) return

      const clamp = (v) => {
        let n = Number(v) || 1
        if (n > INJ_FIT_SCALE_MAX) n = INJ_FIT_SCALE_MAX
        if (n < INJ_FIT_SCALE_MIN) n = INJ_FIT_SCALE_MIN
        return n
      }

      let baseCss = null
      const applyCss = (list) => {
        const css = list.map((s, idx) => this.buildInjectionFitOverrideCss(idx, s.fontS, s.rowS)).join('\n')
        let el = doc.getElementById('inj-fit-override')
        if (!el) {
          el = doc.createElement('style')
          el.id = 'inj-fit-override'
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

      const clearTdBoxInline = (el) => {
        Array.prototype.forEach.call(el.querySelectorAll('.inj-table th, .inj-table td'), (td) => {
          td.style.removeProperty('height')
          td.style.removeProperty('min-height')
          td.style.removeProperty('max-height')
          td.style.removeProperty('padding')
          td.style.removeProperty('padding-top')
          td.style.removeProperty('padding-bottom')
          td.style.removeProperty('font-size')
        })
      }

      const isStretchRow = (tr) => !!(tr && tr.querySelector && tr.querySelector('td, th'))

      const stretchRowsToTarget = (el, gapPx) => {
        if (gapPx < 1) return gapPx
        const trs = Array.prototype.filter.call(el.querySelectorAll('.inj-table tr'), isStretchRow)
        if (!trs.length) return gapPx
        const bump = gapPx / trs.length
        trs.forEach((tr) => {
          Array.prototype.forEach.call(tr.querySelectorAll('td, th'), (td) => {
            const cls = String(td.className || '')
            if (cls.indexOf('slash-cell') >= 0) {
              td.style.setProperty('height', (36 + bump) + 'px', 'important')
              td.style.setProperty('min-height', (36 + bump) + 'px', 'important')
              td.style.setProperty('padding', '0', 'important')
              return
            }
            let base = 22
            if (cls.indexOf('judge-cell') >= 0) base = 28
            td.style.setProperty('height', (base + bump) + 'px', 'important')
            td.style.setProperty('min-height', (base + bump) + 'px', 'important')
            td.style.setProperty('max-height', 'none', 'important')
            td.style.setProperty('padding-top', '1px', 'important')
            td.style.setProperty('padding-bottom', '1px', 'important')
          })
        })
        void el.offsetHeight
        let hNow = el.scrollHeight || 0
        let remain = targetH - hNow
        if (remain > 2) {
          const bump2 = remain / trs.length
          trs.forEach((tr) => {
            Array.prototype.forEach.call(tr.querySelectorAll('td, th'), (td) => {
              const cur = parseFloat(td.style.height) || 22
              td.style.setProperty('height', (cur + bump2) + 'px', 'important')
              td.style.setProperty('min-height', (cur + bump2) + 'px', 'important')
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
              td.style.setProperty('min-height', (cur * factor) + 'px', 'important')
            })
          })
          void el.offsetHeight
          remain = targetH - (el.scrollHeight || 0)
        }
        return remain
      }

      const scales = sheets.map((el, idx) => {
        el.setAttribute('data-inj-fit', String(idx))
        el.style.zoom = ''
        el.style.padding = '0'
        el.style.minHeight = '0'
        el.style.maxHeight = 'none'
        el.style.width = contentWpx + 'px'
        el.style.maxWidth = contentWpx + 'px'
        el.style.boxSizing = 'border-box'
        return { fontS: 1, rowS: 1 }
      })
      applyCss(scales)

      const shrinkSheet = (el, idx, h0) => {
        clearTdBoxInline(el)
        let scale = clamp(targetH / h0)
        for (let i = 0; i < 8; i++) {
          scales[idx] = { fontS: scale, rowS: scale }
          applyCss(scales)
          const h = el.scrollHeight || 0
          if (!h) break
          const next = clamp(targetH / h)
          if (Math.abs(next - scale) < 0.008) {
            scale = next
            break
          }
          scale = next
        }
        scales[idx] = { fontS: scale, rowS: scale }
        applyCss(scales)
        return scale
      }

      const results = []
      sheets.forEach((el, idx) => {
        clearTdBoxInline(el)
        const h0 = el.scrollHeight || el.getBoundingClientRect().height || 0
        if (!h0) {
          results[idx] = { mode: 'skip', h0: 0, h1: 0 }
          return
        }
        if (h0 > targetH) {
          const scale = shrinkSheet(el, idx, h0)
          el.setAttribute('data-fit-scale', scale.toFixed(3))
          results[idx] = { mode: 'shrink', fontS: scale, rowS: scale, h0, h1: el.scrollHeight }
        } else {
          scales[idx] = { fontS: 1, rowS: 1 }
          applyCss(scales)
          const gap = targetH - h0
          const remain = stretchRowsToTarget(el, gap)
          let h1 = el.scrollHeight || 0
          if (h1 > targetH + 2) {
            const scale = shrinkSheet(el, idx, h1)
            h1 = el.scrollHeight || 0
            el.setAttribute('data-fit-scale', scale.toFixed(3))
            results[idx] = {
              mode: 'stretch-then-shrink',
              fontS: scale,
              rowS: scale,
              h0,
              h1,
              gap: Math.round(gap),
              remain: Math.round(targetH - h1),
            }
          } else {
            const effective = h0 > 0 ? h1 / h0 : 1
            el.setAttribute('data-fit-scale', effective.toFixed(3))
            results[idx] = {
              mode: 'stretch-rows',
              fontS: 1,
              rowS: Number(effective.toFixed(4)),
              h0,
              h1,
              gap: Math.round(gap),
              remain: Math.round(remain),
            }
          }
        }
        const hFinal = el.scrollHeight || 0
        if (hFinal && hFinal <= targetH * 1.02) {
          el.style.setProperty('page-break-inside', 'avoid', 'important')
          el.style.setProperty('break-inside', 'avoid', 'important')
        }
      })
      console.info('[IpqcInjectionPatrol] fit', {
        pxPerMm: Number(pxPerMm.toFixed(3)),
        contentWpx: Math.round(contentWpx),
        targetH,
        results,
      })
    },
    doPrint() {
      if (!this.canPrint) return
      this.printing = true
      let printPages = this.buildPages(this.printModel, { paginate: true })
      const layout = this.printModel && this.printModel.layout
      const isStamp = layout === 'stamp-patrol'
      const isInjection = layout === 'injection-patrol'
      const skipRefine = isStamp || isInjection
      let printCss = SHEET_CSS
      if (isStamp) {
        printCss = SHEET_CSS.replace(
          '@page { size: A4 portrait; margin: 8mm 7mm; }',
          '@page { size: A4 landscape; margin: 8mm 7mm; }'
        ) + STAMP_FIT_PRINT_CSS
      } else if (isInjection) {
        printCss = SHEET_CSS + INJ_FIT_PRINT_CSS
      }
      const writeHtml = (pages) => [
        '<!DOCTYPE html><html><head><meta charset="utf-8">',
        `<style>${printCss}</style></head><body>`,
        pages.map((p) => this.buildPageHtml(p)).join(''),
        '</body></html>',
      ].join('')
      const iframe = document.createElement('iframe')
      // 测高：宽=可印区，高放宽避免裁切 scrollHeight
      let iframeBox = 'position:fixed;left:-10000px;top:0;width:210mm;height:297mm;border:0;visibility:hidden;'
      if (isStamp) {
        iframeBox = `position:fixed;left:-10000px;top:0;width:${STAMP_A4_W_MM - STAMP_PRINT_MARGIN_X_MM * 2}mm;height:${STAMP_A4_H_MM * 2}mm;border:0;visibility:hidden;`
      } else if (isInjection) {
        iframeBox = `position:fixed;left:-10000px;top:0;width:${INJ_A4_W_MM - INJ_PRINT_MARGIN_X_MM * 2}mm;height:${INJ_A4_H_MM * 2}mm;border:0;visibility:hidden;`
      }
      iframe.setAttribute('style', iframeBox)
      document.body.appendChild(iframe)
      const doc = iframe.contentDocument || iframe.contentWindow.document
      doc.open()
      doc.write(writeHtml(printPages))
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
        win.onafterprint = () => {
          cleanup()
          this.innerVisible = false
        }
        // 取消打印时部分浏览器不触发 afterprint，用 matchMedia / focus 兜底复位 loading
        try {
          const mql = win.matchMedia && win.matchMedia('print')
          if (mql) {
            const onChange = (e) => {
              if (!e.matches) cleanup()
            }
            if (mql.addEventListener) mql.addEventListener('change', onChange)
            else if (mql.addListener) mql.addListener(onChange)
          }
        } catch (e) { /* ignore */ }
        const onFocus = () => {
          setTimeout(cleanup, 400)
        }
        win.addEventListener('focus', onFocus)
        setTimeout(() => {
          try {
            printPages = this.refinePrintPagesByMeasure(doc, printPages, skipRefine)
            doc.open()
            doc.write(writeHtml(printPages))
            doc.close()
            setTimeout(() => {
              try {
                if (isStamp) {
                  try {
                    this.fitStampSheetsForPrint(doc)
                  } catch (fitErr) {
                    console.warn('[IpqcStampPatrol] fit failed', fitErr)
                  }
                } else if (isInjection) {
                  try {
                    this.fitInjectionSheetsForPrint(doc)
                  } catch (fitErr) {
                    console.warn('[IpqcInjectionPatrol] fit failed', fitErr)
                  }
                }
                win.focus()
                win.print()
              } catch (e) {
                this.$message.error(this.$t('UI.打印失败'))
              } finally {
                // 与首检一致：print() 返回后即可复位，避免取消后一直 loading
                cleanup()
              }
            }, (isStamp || isInjection) ? 120 : 80)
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
  width: 160px;
  flex: 0 0 160px;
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
.toolbar-machine :deep(.el-select) {
  width: 100%;
}
.toolbar-inventory :deep(.search-out) {
  width: 100%;
  height: 28px;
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
.ipqc-patrol-sheet.is-preview .sheet-fill-spacer {
  display: none;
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
.dasi-date-line {
  text-align: right;
  font-size: 12px;
  margin: 0 0 2px;
  flex: 0 0 auto;
}
.is-dasi-tie-patrol {
  font-size: 11px;
  line-height: 1.25;
}
.is-dasi-tie-patrol .sheet-company { font-size: 16px; }
.is-dasi-tie-patrol .sheet-title { font-size: 14px; margin: 1px 0 2px; }
.is-dasi-tie-patrol .dasi-date-line { font-size: 11px; }
.is-dasi-tie-patrol .col-station,
.is-dasi-tie-patrol .left-lbl {
  width: 48px;
}
.is-dasi-tie-patrol .col-point {
  width: 36%;
  min-width: 180px;
}
.is-dasi-tie-patrol .col-slot,
.is-dasi-tie-patrol .th-tr .col-slot {
  font-size: 10px;
  white-space: nowrap;
  word-break: keep-all;
  padding: 1px 1px;
}
.is-dasi-tie-patrol .dasi-pair-wrap {
  padding: 0 !important;
  vertical-align: middle;
}
.is-dasi-tie-patrol .dasi-pair-flex {
  display: flex;
  align-items: stretch;
  width: 100%;
  min-height: 100%;
  height: 100%;
}
.is-dasi-tie-patrol .dasi-pair-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1px 4px;
  box-sizing: border-box;
  font-size: 11px;
  line-height: 1.2;
}
.is-dasi-tie-patrol .dasi-pair-dispatch {
  flex: 0 0 36%;
  width: 36%;
  border-right: 1px solid #000;
}
.is-dasi-tie-patrol .dasi-pair-product {
  flex: 1 1 auto;
  justify-content: flex-start;
  text-align: left;
}
.is-dasi-tie-patrol .dasi-head-row > td {
  text-align: center;
  font-size: 11px;
  height: 24px;
}
.is-dasi-tie-patrol .data-tr > .col-point,
.is-dasi-tie-patrol .foot-notes .notes-body {
  text-align: left;
  font-size: 10.5px;
  padding: 1px 4px;
}
.is-dasi-tie-patrol .th-tr th {
  font-size: 11px;
}
.is-dasi-tie-patrol .sheet-doc-line {
  font-size: 11px;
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
/* 非冲压/注塑：检验重点左对齐（冲压/注塑各自样式保持居中） */
.ipqc-patrol-sheet:not(.is-stamp-patrol):not(.is-injection-patrol) .data-tr > .col-point {
  text-align: left;
}
.col-slot {
  text-align: center;
  font-size: 12px;
}
.meta-order-tr > td.col-station {
  padding: 1px 2px !important;
  vertical-align: middle;
  box-sizing: border-box;
}
.meta-order-tr td.meta-order-wrap {
  padding: 0 !important;
  vertical-align: top;
  box-sizing: border-box;
}
.meta-inner {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  box-sizing: border-box;
}
.meta-inner td {
  border: none;
  border-left: 1px solid #000;
  padding: 1px 2px !important;
  vertical-align: middle;
  font-size: 12px;
  line-height: 1.2;
  box-sizing: border-box;
}
.meta-inner td:first-child { border-left: none; }
.meta-inner .mi-dispatch { width: 21%; }
.meta-inner .mi-prod-lbl { width: 8.5%; }
.meta-inner .mi-code { width: 24.5%; }
.meta-inner .mi-qty-lbl { width: 8.5%; }
.meta-inner .mi-qty-val { width: 8.5%; }
.meta-inner .mi-lbl-qty { width: 6.5%; }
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
  letter-spacing: 0;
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
  height: auto;
  min-height: 22px;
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
  min-height: 48px;
  height: auto !important;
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
  height: auto;
  min-height: 22px;
  white-space: normal;
  word-break: break-all;
}
.foot-notes td {
  height: auto;
  min-height: 22px;
}
.sheet-sign-line {
  display: flex;
  justify-content: space-between;
  margin-top: 2px;
  padding: 0 40px 0 20px;
  flex: 0 0 auto;
  font-size: 12px;
}
.sheet-doc-line {
  display: flex;
  justify-content: flex-end;
  margin-top: 1px;
  flex: 0 0 auto;
  font-size: 12px;
}
.sheet-doc-line.has-retention {
  justify-content: space-between;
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
.is-injection-patrol .stamp-title-line {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  margin: 2px 0 4px;
  min-height: 22px;
}
.is-injection-patrol .stamp-title-text {
  font-size: 15px;
  text-align: center;
}
.is-injection-patrol .stamp-shift {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  font-size: 12px;
  white-space: nowrap;
}
.is-injection-patrol.is-preview {
  width: 210mm;
  min-height: 297mm;
}
.is-injection-patrol .inj-table { font-size: 12px; }
.is-injection-patrol .stamp-head-lbl td,
.is-injection-patrol .stamp-head-val td {
  text-align: center;
  vertical-align: middle;
  font-size: 12px;
  height: 22px !important;
  min-height: 22px;
  box-sizing: border-box;
}
.is-injection-patrol .col-point {
  width: 140px;
  text-align: center;
  word-break: break-all;
}
.is-injection-patrol .col-slot {
  text-align: center;
  font-size: 12px;
}
.is-injection-patrol .slash-cell {
  position: relative;
  height: 36px !important;
  min-height: 36px !important;
  padding: 0 !important;
  overflow: hidden;
}
.is-injection-patrol .slash-cell .slash-line {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  display: block;
  pointer-events: none;
}
.is-injection-patrol .slash-cell .slash-top {
  position: absolute;
  right: 3px;
  top: 2px;
  font-size: 12px;
  line-height: 1;
  z-index: 1;
  font-weight: normal;
}
.is-injection-patrol .slash-cell .slash-bottom {
  position: absolute;
  left: 3px;
  bottom: 2px;
  font-size: 12px;
  line-height: 1;
  z-index: 1;
  font-weight: normal;
}
.is-injection-patrol .th-tr th,
.is-injection-patrol .th-tr td,
.is-injection-patrol .data-tr td,
.is-injection-patrol .foot-tr td {
  height: 22px !important;
  min-height: 22px;
  vertical-align: middle;
  box-sizing: border-box;
  font-size: 12px;
}
.is-injection-patrol .th-tr th.slash-cell {
  height: 36px !important;
  min-height: 36px !important;
}
.is-injection-patrol .judge-cell { text-align: center; }
.is-injection-patrol .judge-cell .chk { margin-right: 10px; }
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
