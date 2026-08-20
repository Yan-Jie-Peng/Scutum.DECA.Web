<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="title" v-model:quickValue="searchData.QuickKeyword" :showColumnSetting="enableColumnSetting" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #filters>
          <div style="margin-right:10px;display:flex;align-items:center;">
            <el-checkbox-group v-model="CheckListList" style="display:inline-block;margin-left:30px;margin-right:10px" class="chart-check">
              <el-checkbox label="100" class="checkItem-status checkItem-status-green">{{ $t('UI.创建') }}</el-checkbox>
              <el-checkbox label="200" class="checkItem-status checkItem-status-blue">{{ $t('UI.审核') }}</el-checkbox>
            </el-checkbox-group>
          </div>
          <div class="t-search-out1">
            <inventory-select v-model="searchData.InventoryId" v-model:keyword="searchData.InventoryCode" :filters="InventoryFilters" :placeholder="$t('UI.产品')"></inventory-select>
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.InspOrderNo" :placeholder="$t('UI.单据号')" clearable />
          </div>
          <div class="t-search-out1">
            <el-date-picker style="width:300px" v-model="searchData.DataRange" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" @change="changeDate"></el-date-picker>
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
        </template>
      </SearchToolbar>

      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border header-cell-class-name="table-header" v-loading="loading">
          <template v-if="enableColumnSetting">
            <el-table-column v-for="col in columns" :key="col.ColumnCode" :prop="col.ColumnCode" :label="col.ColumnDisplayName" :min-width="widthToMinPx(col.ColumnWidth)" :align="alignToEl(col.AlignMode)" header-align="center" :fixed="freezeToEl(col.FreezeMode) || undefined">
              <template #default="{ row }">
                <div v-if="col.cellType === 'inspOrderStatus'" :class="getStatusTagClass(row.InspOrderStatus)" class="tag-status">{{ getSipStatusText(row.InspOrderStatus) }}</div>
                <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
              </template>
            </el-table-column>
          </template>
          <template v-else>
            <el-table-column prop="InspOrderNo" :label="$t('UI.单据号')" min-width="130" show-overflow-tooltip></el-table-column>
            <el-table-column prop="InspOrderDate" :label="$t('UI.质检日期')" width="110" :formatter="DateTimeFormat"></el-table-column>
            <el-table-column prop="InspOrderStatus" :label="$t('UI.状态')" width="90">
              <template #default="{row}">
                <div :class="getStatusTagClass(row.InspOrderStatus)" class="tag-status">{{ getSipStatusText(row.InspOrderStatus) }}</div>
              </template>
            </el-table-column>
            <el-table-column v-if="showSourceField" prop="SourceNo" :label="$t('UI.生产订单')" min-width="130" show-overflow-tooltip></el-table-column>
            <el-table-column prop="InventoryCode" :label="$t('UI.产品编码')" min-width="120" show-overflow-tooltip></el-table-column>
            <el-table-column prop="InventoryName" :label="$t('UI.产品')" min-width="120" show-overflow-tooltip></el-table-column>
            <el-table-column prop="BatchNo" :label="$t('UI.产品批次')" min-width="100" show-overflow-tooltip></el-table-column>
            <el-table-column prop="Qty" :label="$t('UI.检测数量')" width="100"></el-table-column>
            <el-table-column prop="QualifiedQty" :label="$t('UI.合格数量')" width="110"></el-table-column>
            <el-table-column prop="SipName" :label="$t('UI.SIP名称')" min-width="120" show-overflow-tooltip></el-table-column>
          </template>
          <el-table-column :label="$t('UI.操作')" width="80" fixed="right" align="center" header-align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="show($index, row)">{{ $t('UI.查看') }}</el-button>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.编辑') }}</el-button>
                  <el-button text class="main-operation-button" v-show="CheckVisiable(row)" @click="check($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.审核') }}</el-button>
                  <el-button text class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.撤审') }}</el-button>
                  <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t('UI.删除') }}</el-button>
                </template>
                <div class="table-set-btn">
                  <el-button icon="el-icon-setting" type="text" style="font-size:16px;"></el-button>
                </div>
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
      </div>
    </div>

    <!-- 新增 Step1 -->
    <el-dialog class="dialog-mini" :title="$t('UI.新增')" v-model="step1Visible" :close-on-click-modal="false">
      <el-form ref="step1Form" :model="addForm" label-width="110px" :rules="step1Rules">
        <el-form-item :label="$t('UI.单据号')" prop="InspOrderNo">
          <el-input v-model="addForm.InspOrderNo" disabled :placeholder="$t('UI.输入文本')"></el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.单据日期')" prop="InspOrderDate">
          <el-date-picker v-model="addForm.InspOrderDate" value-format="YYYY-MM-DD" format="YYYY-MM-DD" type="date" :placeholder="$t('UI.输入日期')" style="width:100%"></el-date-picker>
        </el-form-item>
        <el-form-item v-if="showSourceField" :label="$t('UI.选择工单')" prop="SourceId">
          <WorkOrderSelect v-if="isIpqc" v-model="addForm.SourceId" :name="addForm.WorkOrderNo" :width="1100" :placeholder="$t('UI.请选择')" label-field="WorkOrderNo" :filter-items="workOrderFilterItems" @change="onWorkOrderChange"></WorkOrderSelect>
          <ProdCpltOrderSelect v-else v-model="addForm.SourceId" :name="addForm.WorkOrderNo" :width="1100" :placeholder="$t('UI.请选择')" :filter-items="prodCpltOrderFilterItems" @change="onProdCpltOrderChange"></ProdCpltOrderSelect>
        </el-form-item>
        <el-form-item :label="$t('UI.订单号')">
          <el-input v-model="addForm.ErpMfgOrderNo" disabled :placeholder="$t('UI.输入文本')"></el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.产品')" prop="InventoryId">
          <inventory-select v-model="addForm.InventoryId" :name="addForm.InventoryCode" :disabled="!!addForm.SourceId" :filters="InventoryFilters" :placeholder="$t('UI.请选择')" @change="onInventoryChange"></inventory-select>
        </el-form-item>
        <el-form-item :label="$t('UI.批次')">
          <el-input v-model="addForm.BatchNo" maxlength="50" :placeholder="$t('UI.输入文本')"></el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.检验类型')">
          <el-input :model-value="inspTypeDisplay" disabled></el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.SIP规程')" prop="SipId">
          <el-select v-model="addForm.SipId" filterable clearable :disabled="!addForm.InventoryId" :placeholder="$t('UI.请选择')" style="width:100%" @change="onSipChange">
            <el-option v-for="item in SipList" :key="item.SipId" :value="item.SipId" :label="formatSipOption(item)"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('UI.样本数量')" prop="Qty">
          <el-input-number v-model="addForm.Qty" :min="0" :controls="false" style="width:100%"></el-input-number>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" class="dialog-footer-sure" @click="goStep2">{{ $t('UI.下一步') }}</el-button>
          <el-button class="dialog-footer-cancel" @click="step1Visible = false">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 新增 Step2 -->
    <el-dialog class="dialog-mini" :title="$t('UI.质检明细')" v-model="step2Visible" :close-on-click-modal="false">
      <el-form label-width="110px">
        <el-form-item :label="$t('UI.选择项目')">
          <el-checkbox-group v-model="selectedItemIds" class="item-check-group">
            <el-checkbox v-for="item in remainingSipItems" :key="item.SipInspItemId" :label="item.SipInspItemId" class="item-check">{{ item.InspItemName }}</el-checkbox>
          </el-checkbox-group>
          <div v-if="!remainingSipItems.length" class="item-empty">{{ $t('UI.暂无数据') }}</div>
        </el-form-item>
        <el-form-item :label="$t('UI.检测类型')">
          <el-select v-model="batchInspectMode" :placeholder="$t('UI.请选择')" style="width:100%">
            <el-option :label="$t('UI.全检')" value="full"></el-option>
            <el-option :label="$t('UI.抽检')" value="sample"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('UI.检测数量')">
          <el-input-number v-model="batchQty" :min="1" :controls="false" style="width:100%"></el-input-number>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button v-if="showContinueBtn" type="info" class="dialog-footer-sure" :loading="edit_loading" @click="stageCurrentBatch">{{ $t('UI.继续') }}</el-button>
          <el-button v-if="showSaveBtn" type="info" class="dialog-footer-sure" :loading="edit_loading" @click="finishAndSave">{{ $t('UI.保存') }}</el-button>
          <el-button class="dialog-footer-cancel" @click="step2Visible = false">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 编辑 / 查看 -->
    <el-dialog class="dialog-large" :title="dialogName" v-model="editVisible" :close-on-click-modal="false" top="5vh">
      <div class="edit-layout" v-loading="loadingEdit">
        <div class="edit-left">
          <el-form label-width="100px">
            <el-form-item :label="$t('UI.单据号')"><el-input :model-value="formData.InspOrderNo" disabled></el-input></el-form-item>
            <el-form-item :label="$t('UI.单据日期')"><el-input :model-value="formData.InspOrderDate" disabled></el-input></el-form-item>
            <el-form-item :label="$t('UI.选择工单')"><el-input :model-value="formData.WorkOrderNo || formData.SourceNo" disabled></el-input></el-form-item>
            <el-form-item :label="$t('UI.订单号')"><el-input :model-value="formData.ErpMfgOrderNo" disabled></el-input></el-form-item>
            <el-form-item :label="$t('UI.产品')"><el-input :model-value="productDisplay" disabled></el-input></el-form-item>
            <el-form-item :label="$t('UI.批次')"><el-input :model-value="formData.BatchNo" disabled></el-input></el-form-item>
            <el-form-item :label="$t('UI.检验类型')"><el-input :model-value="editInspTypeDisplay" disabled></el-input></el-form-item>
            <el-form-item :label="$t('UI.SIP规程')"><el-input :model-value="formData.SipName" disabled></el-input></el-form-item>
            <el-form-item :label="$t('UI.样本数量')"><el-input :model-value="formData.Qty" disabled></el-input></el-form-item>
            <el-form-item :label="$t('UI.创建人')"><el-input :model-value="formData.CreatedByName || formData.GeneratedByName" disabled></el-input></el-form-item>
            <el-form-item :label="$t('UI.创建时间')"><el-input :model-value="formatDateTime(formData.CreatedAt || formData.GeneratedAt)" disabled></el-input></el-form-item>
          </el-form>
        </div>
        <div class="edit-right">
          <div v-for="group in countGroups" :key="'cnt-' + group.rowCount" class="count-box">
            <div v-for="section in group.typeBlocks" :key="'cnt-' + group.rowCount + '-' + section.key" class="type-block" :class="'type-' + section.key">
              <div v-for="(chunk, ci) in section.chunks" :key="'cnt-' + group.rowCount + '-' + section.key + '-' + ci" class="type-chunk">
                <div class="matrix-header-row">
                  <span class="sn-spacer"></span>
                  <div class="col-grid" :class="{ 'col-grid-string': section.key === 'string' }" :style="chunkGridStyle(section.key)">
                    <div v-for="col in chunk.columns" :key="'h-' + col.SipInspItemId" class="col-header">
                      <div class="item-name">{{ col.InspItemName }}</div>
                      <template v-if="section.key === 'numeric'">
                        <div class="spec-line"><span class="spec-label">{{ $t('UI.单位') }}</span><span class="spec-val">{{ col.UnitSymbol || '-' }}</span></div>
                        <div class="spec-line"><span class="spec-label">USL</span><span class="spec-val">{{ displayLimit(col.UslValue) }}</span></div>
                        <div class="spec-line"><span class="spec-label">LSL</span><span class="spec-val">{{ displayLimit(col.LslValue) }}</span></div>
                      </template>
                    </div>
                  </div>
                </div>
                <div class="section-divider"></div>
                <div v-for="sn in group.sns" :key="'cnt-' + group.rowCount + '-' + section.key + '-' + ci + '-' + sn" class="matrix-data-row">
                  <span class="sn-badge">{{ sn }}</span>
                  <div class="col-grid" :class="{ 'col-grid-string': section.key === 'string' }" :style="chunkGridStyle(section.key)">
                    <div v-for="col in chunk.columns" :key="'c-' + col.SipInspItemId + '-' + sn" class="col-cell">
                      <template v-if="cellOf(col.SipInspItemId, sn)">
                        <el-input-number
                          v-if="section.key === 'numeric'"
                          v-model="cellOf(col.SipInspItemId, sn).InspItemValue"
                          :precision="col.ValuePrecision || 0"
                          :controls="false"
                          :disabled="!canEdit"
                          class="cell-input"
                          @change="onNumericChange(cellOf(col.SipInspItemId, sn), col)"
                        ></el-input-number>
                        <el-radio-group
                          v-else-if="section.key === 'boolean'"
                          v-model="cellOf(col.SipInspItemId, sn).InspResult"
                          :class="['bool-group', { 'is-picked': isResultPicked(cellOf(col.SipInspItemId, sn)) }]"
                          :disabled="!canEdit"
                        >
                          <el-radio :label="-1" @click.stop="toggleInspResult(cellOf(col.SipInspItemId, sn), -1)"><span class="ng-text">NG</span></el-radio>
                          <el-radio :label="1" @click.stop="toggleInspResult(cellOf(col.SipInspItemId, sn), 1)"><span class="ok-text">OK</span></el-radio>
                        </el-radio-group>
                        <div v-else class="string-cell">
                          <el-input v-model="cellOf(col.SipInspItemId, sn).InspItemValue" :disabled="!canEdit" :placeholder="$t('UI.输入文本')" class="cell-input"></el-input>
                          <el-radio-group v-model="cellOf(col.SipInspItemId, sn).InspResult" :disabled="!canEdit" class="string-result">
                            <el-radio :label="1" @click.stop="toggleInspResult(cellOf(col.SipInspItemId, sn), 1)"><span class="ok-text">{{ $t('UI.合格') }}</span></el-radio>
                            <el-radio :label="-1" @click.stop="toggleInspResult(cellOf(col.SipInspItemId, sn), -1)"><span class="ng-text">{{ $t('UI.不合格') }}</span></el-radio>
                          </el-radio-group>
                        </div>
                      </template>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div v-if="!countGroups.length" class="nodata">{{ $t('UI.暂无数据') }}</div>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button v-if="canEdit" @click="resetDetails">{{ $t('UI.重置') }}</el-button>
          <el-button v-if="canEdit" type="warning" :loading="edit_loading" @click="saveDetails">{{ $t('UI.保存') }}</el-button>
          <!-- <el-button v-if="canEdit" type="success" @click="onReleaseClick">{{ $t('UI.放行') }}</el-button> -->
          <el-button class="dialog-footer-cancel" @click="editVisible = false">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>

    <UiColumnSettingDialog v-if="enableColumnSetting" ref="colSetting" :ui-table-code="uiTableCode" :default-columns="defaultColumns" :has-db-config="hasDbConfig" @saved="onColumnSettingSaved" />
  </div>
</template>

<script>
import UiColumnSettingDialog from '@/components/common/UiColumnSettingDialog.vue'
import ProdCpltOrderSelect from '@/components/common/ProdCpltOrderSelect.vue'
import {
  mergeColumns, sortForTable, resolveDefaultColumns, alignToEl, freezeToEl, widthToMinPx, formatCellValue
} from '@/utils/uiColumn'
import { getUiTableColumns, parseUiSettingResponse } from '@/api/uiSetting'

const STAGE_IPQC = 2000
const STAGE_FQC = 3000
const VALUE_BOOLEAN = 1000
const VALUE_NUMERIC = 2000

export default {
  name: 'InspOrderPage',
  components: { UiColumnSettingDialog, ProdCpltOrderSelect },
  props: {
    controlPlanStage: { type: [Number, String], required: true },
    title: { type: String, required: true },
    suffix: { type: String, default: 'QCM.InspOrder.' },
    uiTableCode: { type: String, default: '' },
    defaultColumns: { type: Array, default: () => [] }
  },
  data() {
    return {
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      InventoryFilters: [{ FieldName: 'IsSelf', FieldValues: [true], Operator: 'Equals' }],
      workOrderFilterItems: ['AreaId', 'WorkOrderType', 'WorkOrderNo', 'ProductCode', 'ProductName'],
      prodCpltOrderFilterItems: ['AreaId', 'MfgOrderNo', 'ProductCode', 'ProductName'],
      loading: false,
      loadingEdit: false,
      edit_loading: false,
      canEdit: false,
      dialogName: '',
      editVisible: false,
      step1Visible: false,
      step2Visible: false,
      searchData: {
        QuickKeyword: '', InspOrderNo: '', InventoryId: '', InventoryCode: '', DataRange: null, PageIndex: 1, PageSize: 20
      },
      tableData: [],
      TotalCount: 0,
      CheckListList: ['100', '200'],
      SipStatusMap: { 100: 'UI.创建', 200: 'UI.审核' },
      StatusClassMap: { 100: 'tag-status-green', 200: 'tag-status-blue' },
      SipList: [],
      SipTypeList: [],
      InspTypeList: [],
      sipDetail: null,
      stagedBatches: [],
      selectedItemIds: [],
      batchQty: 1,
      batchInspectMode: 'full',
      addForm: {},
      formData: {},
      snapshotDetails: [],
      step1Rules: {
        InspOrderNo: [{ required: true, message: this.$t('UI.请输入单据号'), trigger: 'change' }],
        InspOrderDate: [{ required: true, message: this.$t('UI.请填写质检日期'), trigger: 'change' }],
        InventoryId: [{ required: true, message: this.$t('UI.请选择产品'), trigger: 'change' }],
        SipId: [{ required: true, message: this.$t('UI.请选择SIP'), trigger: 'change' }],
        Qty: [{ required: true, message: this.$t('UI.请填写检测数量'), trigger: 'change' }],
        SourceId: [{
          required: true,
          validator: (rule, value, callback) => {
            if (!this.showSourceField) return callback()
            if (value === '' || value == null || value === 0) callback(new Error(this.$t('UI.请选择生产订单')))
            else callback()
          },
          trigger: 'change'
        }]
      }
    }
  },
  computed: {
    enableColumnSetting() {
      return !!this.uiTableCode && (this.defaultColumns || []).length > 0
    },
    showSourceField() {
      const stage = Number(this.controlPlanStage)
      return stage === STAGE_IPQC || stage === STAGE_FQC
    },
    isIpqc() { return Number(this.controlPlanStage) === STAGE_IPQC },
    isFqc() { return Number(this.controlPlanStage) === STAGE_FQC },
    inspTypeDisplay() {
      if (!this.sipDetail) return ''
      return [this.getEnumText(this.SipTypeList, this.sipDetail.SipType), this.getEnumText(this.InspTypeList, this.sipDetail.InspType)].filter(Boolean).join('-')
    },
    editInspTypeDisplay() {
      return [this.getEnumText(this.SipTypeList, this.formData._SipType || this.formData.ControlPlanStage), this.getEnumText(this.InspTypeList, this.formData.InspType)].filter(Boolean).join('-')
    },
    productDisplay() {
      return [this.formData.InventoryCode, this.formData.InventoryName].filter(Boolean).join(' ')
    },
    stagedItemIdSet() {
      const set = new Set()
      this.stagedBatches.forEach((b) => (b.itemIds || []).forEach((id) => set.add(id)))
      return set
    },
    remainingSipItems() {
      return ((this.sipDetail && this.sipDetail.SipInspItem) || [])
        .slice()
        .sort((a, b) => (a.InspItemSn || 0) - (b.InspItemSn || 0))
        .filter((item) => !this.stagedItemIdSet.has(item.SipInspItemId))
    },
    allItemsStaged() {
      const total = ((this.sipDetail && this.sipDetail.SipInspItem) || []).length
      return total > 0 && this.remainingSipItems.length === 0
    },
    isSelectingAllRemaining() {
      return this.remainingSipItems.length > 0 && this.selectedItemIds.length === this.remainingSipItems.length
    },
    showContinueBtn() {
      return this.remainingSipItems.length > 0 && !this.isSelectingAllRemaining
    },
    showSaveBtn() {
      return this.allItemsStaged || this.isSelectingAllRemaining
    },
    countGroups() {
      const details = this.formData.InspOrderDetail || []
      if (!details.length) return []
      const byItem = {}
      details.forEach((d) => {
        const id = d.SipInspItemId
        if (!byItem[id]) {
          byItem[id] = {
            SipInspItemId: id,
            InspItemName: d.InspItemName || d._InspItemName || '',
            ValueType: d.ValueType != null ? d.ValueType : d._ValueType,
            ValuePrecision: d._ValuePrecision || d.ValuePrecision || 0,
            UnitSymbol: d._UnitSymbol || d.UnitSymbol || '',
            LslValue: d._LslValue != null ? d._LslValue : d.LslValue,
            UslValue: d._UslValue != null ? d._UslValue : d.UslValue,
            InspItemSn: d.InspItemSn != null ? d.InspItemSn : (d._InspItemSn || 0),
            rows: []
          }
        }
        byItem[id].rows.push(d)
      })
      Object.values(byItem).forEach((col) => {
        col.rows.sort((a, b) => (a.InspSn || 0) - (b.InspSn || 0))
        col.rowCount = col.rows.length
      })

      const chunkItems = (items, chunkSize) => {
        const cols = items.slice().sort((a, b) => (a.InspItemSn || 0) - (b.InspItemSn || 0))
        const chunks = []
        for (let i = 0; i < cols.length; i += chunkSize) {
          chunks.push({ columns: cols.slice(i, i + chunkSize) })
        }
        return chunks
      }

      const byCount = {}
      Object.values(byItem).forEach((col) => {
        const key = col.rowCount
        if (!byCount[key]) byCount[key] = []
        byCount[key].push(col)
      })

      const typeDefs = [
        { key: 'numeric', chunkSize: 8, match: (c) => this.isNumericType(c.ValueType) },
        { key: 'boolean', chunkSize: 8, match: (c) => this.isBooleanType(c.ValueType) },
        { key: 'string', chunkSize: 2, match: (c) => !this.isNumericType(c.ValueType) && !this.isBooleanType(c.ValueType) }
      ]

      return Object.keys(byCount)
        .map(Number)
        .sort((a, b) => b - a)
        .map((rowCount) => {
          const items = byCount[rowCount]
          const typeBlocks = typeDefs
            .map((tdef) => {
              const matched = items.filter(tdef.match)
              return { key: tdef.key, chunks: chunkItems(matched, tdef.chunkSize) }
            })
            .filter((b) => b.chunks.length)
          return {
            rowCount,
            sns: Array.from({ length: rowCount }, (_, i) => i + 1),
            typeBlocks
          }
        })
        .filter((g) => g.typeBlocks.length)
    }
  },
  async mounted() {
    this.loadSipEnums()
    if (this.enableColumnSetting) await this.loadColumns()
    this.getData()
  },
  methods: {
    alignToEl, freezeToEl, widthToMinPx,
    formatCell(val, col) { return formatCellValue(val, col, this.$moment) },
    applyColumnConfig(dbCols) {
      const defaults = resolveDefaultColumns(this.defaultColumns, this.$t.bind(this))
      this.allColumns = mergeColumns(defaults, dbCols || [])
      this.columns = sortForTable(this.allColumns.filter((c) => c.IsVisible !== false))
    },
    async loadColumns() {
      if (!this.enableColumnSetting) return
      this.applyColumnConfig([])
      this.hasDbConfig = false
      try {
        const res = await getUiTableColumns(this.uiTableCode)
        if (res && res.status === 200) {
          const { columns, canReset } = parseUiSettingResponse(res, this.uiTableCode)
          this.hasDbConfig = canReset
          this.applyColumnConfig(columns)
        }
      } catch (_e) { /* keep defaults */ }
    },
    openColumnSetting() {
      this.$refs.colSetting && this.$refs.colSetting.open(this.allColumns)
    },
    async onColumnSettingSaved(payload) {
      if (payload && payload.useDefault) {
        this.hasDbConfig = false
        this.applyColumnConfig([])
        return
      }
      await this.loadColumns()
    },
    getSipStatusText(status) {
      const key = this.SipStatusMap[status] || this.SipStatusMap[String(status)]
      return key ? this.$t(key) : ''
    },
    getStatusTagClass(status) {
      return this.StatusClassMap[status] || this.StatusClassMap[String(status)] || ''
    },
    isStatus(row, status) {
      const val = row && row.InspOrderStatus != null ? row.InspOrderStatus : row
      return val == status || val == String(status)
    },
    EditVisiable(row) { return this.isStatus(row, 100) },
    CheckVisiable(row) { return this.isStatus(row, 100) },
    UnCheckVisiable(row) { return this.isStatus(row, 200) },
    DeleteVisiable(row) { return this.isStatus(row, 100) },
    changeDate() { },
    getEnumText(list, val) {
      const o = (list || []).find((a) => a.EnumValue == val)
      return o ? o.DisplayName : ''
    },
    formatSipOption(item) {
      return [this.getEnumText(this.SipTypeList, item.SipType), this.getEnumText(this.InspTypeList, item.InspType), item.SipName, item.SipVersion].filter(Boolean).join('-')
    },
    formatDateValue(val) {
      if (!val) return ''
      const m = this.$moment(val)
      return m.isValid() ? m.format('YYYYMMDD') : ''
    },
    formatDateTime(val) {
      if (!val) return ''
      const m = this.$moment(val)
      return m.isValid() ? m.format('YYYY-MM-DD HH:mm:ss') : val
    },
    displayLimit(val) { return val === '' || val == null ? '-' : val },
    isBooleanType(val) { return val == VALUE_BOOLEAN || val == String(VALUE_BOOLEAN) },
    isNumericType(val) { return val == VALUE_NUMERIC || val == String(VALUE_NUMERIC) },
    hasNumericLimit(val) {
      if (val === '' || val == null) return false
      const n = typeof val === 'number' ? val : parseFloat(val)
      return !Number.isNaN(n)
    },
    toNumericLimit(val) { return typeof val === 'number' ? val : parseFloat(val) },
    toInt(val) {
      if (val === null || val === undefined) return val
      const n = typeof val === 'string' ? parseInt(val, 10) : val
      return Number.isNaN(n) ? val : n
    },
    loadSipEnums() {
      this.$http.post('/api/QualityMgmt/GetSipTypeList', JSON.stringify({})).then((res) => {
        if (res.status === 200) this.SipTypeList = res.data || []
      })
      this.$http.post('/api/QualityMgmt/GetInspTypeList', JSON.stringify({})).then((res) => {
        if (res.status === 200) this.InspTypeList = res.data || []
      })
    },
    handleAdd() {
      this.SipList = []
      this.sipDetail = null
      this.stagedBatches = []
      this.selectedItemIds = []
      this.batchQty = 1
      this.batchInspectMode = 'full'
      this.step1Visible = true
      this.$nextTick(() => {
        this.addForm = {
          BatchNo: '',
          Qty: 0,
          InspOrderDate: this.$moment().format('YYYY-MM-DD')
        }
        this.$http.get('/api/SystemMgmt/GetOrderNo', { orderType: 1040 }).then((res) => {
          if (res.status === 200) this.addForm.InspOrderNo = res.data
        })
        this.$refs.step1Form && this.$refs.step1Form.resetFields()
      })
    },
    onWorkOrderChange(row) {
      if (row && row.WorkOrderId) {
        this.addForm.SourceId = row.WorkOrderId
        this.addForm.WorkOrderNo = row.WorkOrderNo || ''
        this.addForm.ErpMfgOrderNo = row.MfgOrderNo || ''
        this.addForm.BatchNo = this.formatDateValue(row.WorkOrderDate)
        this.addForm.InventoryId = row.ProductId || row.InventoryId || ''
        this.addForm.InventoryCode = row.ProductCode || row.InventoryCode || ''
        this.addForm.InventoryName = row.ProductName || row.InventoryName || ''
        this.addForm.SipId = null
        this.addForm.SipName = ''
        this.sipDetail = null
        this.getSipList()
      } else {
        this.addForm.SourceId = ''
        this.addForm.WorkOrderNo = ''
        this.addForm.ErpMfgOrderNo = ''
      }
    },
    onProdCpltOrderChange(row) {
      if (row && row.ProdCpltOrderId) {
        this.addForm.SourceId = row.ProdCpltOrderId
        this.addForm.WorkOrderNo = row.ProdCpltOrderNo || row.MfgOrderNo || ''
        this.addForm.ErpMfgOrderNo = row.MfgOrderNo || ''
        this.addForm.BatchNo = this.formatDateValue(row.ProdCpltOrderDate)
        this.addForm.InventoryId = row.ProductId || row.InventoryId || ''
        this.addForm.InventoryCode = row.ProductCode || row.InventoryCode || ''
        this.addForm.InventoryName = row.ProductName || row.InventoryName || ''
        this.addForm.SipId = null
        this.addForm.SipName = ''
        this.sipDetail = null
        this.getSipList()
      } else {
        this.addForm.SourceId = ''
        this.addForm.WorkOrderNo = ''
        this.addForm.ErpMfgOrderNo = ''
      }
    },
    onInventoryChange(val) {
      if (val && val.InventoryId) {
        this.addForm.InventoryName = val.InventoryName
        this.addForm.InventoryCode = val.InventoryCode || this.addForm.InventoryCode
      }
      this.addForm.SipId = null
      this.addForm.SipName = ''
      this.sipDetail = null
      this.getSipList()
    },
    getSipList() {
      if (!this.addForm.InventoryId) {
        this.SipList = []
        return
      }
      const sortFilter = {
        filterConditions: [
          { FieldName: 'SipStatus', FieldValues: ['300'], Operator: 'Equals' },
          { FieldName: 'InventoryId', FieldValues: [this.addForm.InventoryId], Operator: 'Equals' },
          { FieldName: 'SipType', FieldValues: [Number(this.controlPlanStage)], Operator: 'Equals' }
        ]
      }
      this.$http.post('/api/QualityMgmt/GetSipList', JSON.stringify(sortFilter)).then((res) => {
        if (res.status === 200) {
          this.SipList = res.data.Collection || []
          if (this.SipList.length === 1 && !this.addForm.SipId) {
            this.addForm.SipId = this.SipList[0].SipId
            this.onSipChange(this.addForm.SipId)
          }
        } else this.SipList = []
      }).catch(() => { this.SipList = [] })
    },
    onSipChange(sipId) {
      if (!sipId) {
        this.sipDetail = null
        this.addForm.SipName = ''
        return
      }
      this.$http.get('/api/QualityMgmt/GetSipById', { id: sipId }).then((res) => {
        if (res.status === 200) {
          this.sipDetail = res.data
          this.addForm.SipName = res.data.SipName
          if (res.data.SampleSize != null || res.data.SamplingSize != null) {
            this.addForm.Qty = res.data.SampleSize != null ? res.data.SampleSize : res.data.SamplingSize
          }
        } else this.$message.error(this.resMessage(res))
      })
    },
    goStep2() {
      this.$refs.step1Form.validate((valid) => {
        if (!valid) return
        if (this.showSourceField && !this.addForm.SourceId) {
          this.$message.warning(this.$t('UI.请选择生产订单'))
          return
        }
        if (!this.sipDetail || !(this.sipDetail.SipInspItem || []).length) {
          this.$message.warning(this.$t('UI.暂无数据'))
          return
        }
        this.stagedBatches = []
        this.selectedItemIds = []
        this.batchQty = this.addForm.Qty > 0 ? Number(this.addForm.Qty) : 1
        this.batchInspectMode = 'full'
        this.step1Visible = false
        this.step2Visible = true
      })
    },
    stageCurrentBatch() {
      if (!this.selectedItemIds.length) {
        this.$message.warning(this.$t('UI.请选择项目'))
        return false
      }
      if (!this.batchQty || this.batchQty < 1) {
        this.$message.warning(this.$t('UI.请填写检测数量'))
        return false
      }
      this.stagedBatches.push({
        itemIds: this.selectedItemIds.slice(),
        qty: Number(this.batchQty),
        inspectMode: this.batchInspectMode
      })
      this.selectedItemIds = []
      return true
    },
    finishAndSave() {
      if (!this.allItemsStaged && !this.stageCurrentBatch()) return
      this.saveSkeleton()
    },
    buildDetailSkeleton() {
      const itemMap = {}
        ; ((this.sipDetail && this.sipDetail.SipInspItem) || []).forEach((item) => { itemMap[item.SipInspItemId] = item })
      const details = []
      this.stagedBatches.forEach((batch) => {
        ; (batch.itemIds || []).forEach((itemId) => {
          if (!itemMap[itemId]) return
          for (let sn = 1; sn <= batch.qty; sn++) {
            details.push({ InspSn: sn, InventorySn: String(sn), SipInspItemId: itemId, InspItemValue: '', InspResult: 0 })
          }
        })
      })
      return details
    },
    saveSkeleton() {
      if (!this.allItemsStaged) {
        this.$message.warning(this.$t('UI.请选择全部检验项目'))
        return
      }
      const details = this.buildDetailSkeleton()
      if (!details.length) {
        this.$message.warning(this.$t('UI.暂无数据'))
        return
      }
      const maxQty = Math.max(...this.stagedBatches.map((b) => b.qty), 0)
      const payload = {
        InspOrderDate: this.addForm.InspOrderDate,
        InspOrderNo: this.addForm.InspOrderNo,
        SourceType: this.isIpqc ? 'WorkOrder' : (this.isFqc ? 'ProdCpltOrder' : ''),
        SourceId: this.addForm.SourceId || 0,
        ControlPlanStage: Number(this.controlPlanStage),
        InventoryId: this.addForm.InventoryId,
        BatchNo: this.addForm.BatchNo || '',
        SipId: this.addForm.SipId,
        Qty: maxQty,
        QualifiedQty: 0,
        Memo: '',
        CreatedBy: this.$store.state.UserId,
        GeneratedBy: this.$store.state.UserId,
        CreatedAt: this.$moment().format('YYYY-MM-DD HH:mm:ss'),
        GeneratedAt: this.$moment().format('YYYY-MM-DD HH:mm:ss'),
        InspOrderDetail: details
      }
      this.edit_loading = true
      this.$http.post('/api/QualityMgmt/CreateInspOrder', JSON.stringify(payload)).then((res) => {
        this.edit_loading = false
        if (res.status === 200) {
          this.$message.success(this.$t('UI.保存成功'))
          this.step2Visible = false
          this.searchData.PageIndex = 1
          this.getData()
        } else this.$message.error(this.resMessage(res))
      }).catch(() => { this.edit_loading = false })
    },
    handleEdit(index, row) { this.openEdit(row.InspOrderId, true) },
    show(index, row) { this.openEdit(row.InspOrderId, false) },
    openEdit(id, canEdit) {
      this.canEdit = !!canEdit
      this.dialogName = canEdit ? this.$t('UI.编辑') : this.$t('UI.查看')
      this.editVisible = true
      this.loadingEdit = true
      this.$http.get('/api/QualityMgmt/GetInspOrderById', { id }).then((res) => {
        if (res.status !== 200) {
          this.loadingEdit = false
          this.$message.error(this.resMessage(res))
          return
        }
        const data = res.data || {}
        if (!data.InspOrderDetail) data.InspOrderDetail = []
        data.WorkOrderNo = data.SourceNo || ''
        data.ErpMfgOrderNo = data.SourceNo || ''
        if (!data.SipId) {
          this.loadingEdit = false
          this.formData = data
          this.snapshotDetails = JSON.parse(JSON.stringify(data.InspOrderDetail || []))
          return
        }
        this.$http.get('/api/QualityMgmt/GetSipById', { id: data.SipId }).then((sipRes) => {
          this.loadingEdit = false
          if (sipRes.status === 200) {
            const sip = sipRes.data
            data._SipType = sip.SipType
            data.InspType = sip.InspType
            data.SipName = data.SipName || sip.SipName
            data.InspOrderDetail = this.enrichDetails(sip, data.InspOrderDetail)
          }
          this.formData = data
          this.snapshotDetails = JSON.parse(JSON.stringify(data.InspOrderDetail || []))
        }).catch(() => {
          this.loadingEdit = false
          this.formData = data
          this.snapshotDetails = JSON.parse(JSON.stringify(data.InspOrderDetail || []))
        })
      }).catch(() => { this.loadingEdit = false })
    },
    enrichDetails(sip, details) {
      const map = {}
        ; (sip.SipInspItem || []).forEach((item) => { map[item.SipInspItemId] = item })
      return (details || []).map((row) => {
        const item = map[row.SipInspItemId] || {}
        const valueType = row.ValueType != null ? row.ValueType : item.ValueType
        let inspItemValue = row.InspItemValue
        if (this.isNumericType(valueType)) {
          if (inspItemValue === '' || inspItemValue == null) {
            inspItemValue = null
          } else {
            const n = Number(inspItemValue)
            inspItemValue = Number.isNaN(n) ? null : n
          }
        } else if (inspItemValue == null) {
          inspItemValue = ''
        }
        return {
          ...row,
          InspResult: this.toInt(row.InspResult) || 0,
          InspItemValue: inspItemValue,
          InspItemName: row.InspItemName || item.InspItemName,
          ValueType: valueType,
          _InspItemName: item.InspItemName || row.InspItemName,
          _ValueType: valueType,
          _ValuePrecision: item.ValuePrecision || 0,
          _LslValue: item.LslValue,
          _UslValue: item.UslValue,
          _UnitSymbol: item.UnitSymbol || '',
          _InspItemSn: item.InspItemSn || 0,
          UnitSymbol: item.UnitSymbol || '',
          LslValue: item.LslValue,
          UslValue: item.UslValue,
          ValuePrecision: item.ValuePrecision || 0,
          InspItemSn: item.InspItemSn || 0
        }
      })
    },
    cellOf(sipInspItemId, sn) {
      return (this.formData.InspOrderDetail || []).find((d) => d.SipInspItemId == sipInspItemId && Number(d.InspSn) === Number(sn))
    },
    chunkGridStyle(typeKey) {
      if (typeKey === 'string') return { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }
      return { gridTemplateColumns: 'repeat(8, minmax(0, 1fr))' }
    },
    onNumericChange(cell, col) {
      if (!cell) return
      const val = parseFloat(cell.InspItemValue)
      if (cell.InspItemValue === '' || cell.InspItemValue == null || Number.isNaN(val)) {
        cell.InspResult = 0
        return
      }
      let pass = true
      if (this.hasNumericLimit(col.LslValue) && val < this.toNumericLimit(col.LslValue)) pass = false
      if (this.hasNumericLimit(col.UslValue) && val > this.toNumericLimit(col.UslValue)) pass = false
      cell.InspResult = pass ? 1 : -1
    },
    isResultPicked(cell) {
      if (!cell) return false
      const r = this.toInt(cell.InspResult)
      return r === 1 || r === -1
    },
    toggleInspResult(cell, val) {
      if (!cell || !this.canEdit) return
      const cur = this.toInt(cell.InspResult)
      if (cur === val) {
        setTimeout(() => {
          cell.InspResult = 0
          this.onBooleanChange(cell)
        }, 0)
      } else {
        cell.InspResult = val
        this.onBooleanChange(cell)
      }
    },
    onBooleanChange(cell) {
      if (!cell) return
      const result = this.toInt(cell.InspResult)
      if (result === 1) cell.InspItemValue = this.isBooleanType(cell.ValueType || cell._ValueType) ? 'OK' : cell.InspItemValue
      else if (result === -1) cell.InspItemValue = this.isBooleanType(cell.ValueType || cell._ValueType) ? 'NG' : cell.InspItemValue
      else if (this.isBooleanType(cell.ValueType || cell._ValueType)) cell.InspItemValue = ''
    },
    resetDetails() {
      this.formData.InspOrderDetail = JSON.parse(JSON.stringify(this.snapshotDetails || []))
    },
    prepareDetailsForSave() {
      return (this.formData.InspOrderDetail || []).map((row) => {
        const item = { ...row }
        if (this.isBooleanType(item.ValueType || item._ValueType)) {
          const result = this.toInt(item.InspResult)
          if (result === 1) item.InspItemValue = 'OK'
          else if (result === -1) item.InspItemValue = 'NG'
          else item.InspItemValue = ''
        }
        Object.keys(item).forEach((key) => { if (key.startsWith('_')) delete item[key] })
        if (item.InspItemValue == null) item.InspItemValue = ''
        else item.InspItemValue = String(item.InspItemValue)
        item.InspResult = this.toInt(item.InspResult) || 0
        return item
      })
    },
    calcQualifiedQty(details) {
      const bySn = {}
        ; (details || []).forEach((d) => {
          const sn = d.InspSn
          if (!bySn[sn]) bySn[sn] = []
          bySn[sn].push(this.toInt(d.InspResult))
        })
      return Object.values(bySn).filter((arr) => arr.length && arr.every((r) => r === 1)).length
    },
    saveDetails() {
      if (this.edit_loading) return
      this.edit_loading = true
      const details = this.prepareDetailsForSave()
      const payload = {
        ...this.formData,
        InspOrderDetail: details,
        QualifiedQty: this.calcQualifiedQty(details),
        CreatedBy: this.$store.state.UserId,
        CreatedAt: this.$moment().format('YYYY-MM-DD HH:mm:ss')
      }
      Object.keys(payload).forEach((key) => { if (key.startsWith('_')) delete payload[key] })
      this.$http.post('/api/QualityMgmt/UpdateInspOrder', JSON.stringify(payload)).then((res) => {
        this.edit_loading = false
        if (res.status === 200) {
          this.$message.success(this.$t('UI.保存成功'))
          this.formData.QualifiedQty = payload.QualifiedQty
          this.snapshotDetails = JSON.parse(JSON.stringify(this.formData.InspOrderDetail || []))
          this.getData()
        } else this.$message.error(this.resMessage(res))
      }).catch(() => { this.edit_loading = false })
    },
    onReleaseClick() { },
    refreshSearch() { this.searchData.PageIndex = 1; this.getData() },
    handleFilterApply() { this.searchData.QuickKeyword = ''; this.refreshSearch() },
    handleQuickBlurSearch() {
      this.searchData.InventoryId = ''
      this.searchData.InventoryCode = ''
      this.searchData.InspOrderNo = ''
      this.searchData.DataRange = null
      this.refreshSearch()
    },
    resetSearch() {
      this.searchData.InventoryId = ''
      this.searchData.InventoryCode = ''
      this.searchData.InspOrderNo = ''
      this.searchData.DataRange = null
      this.refreshSearch()
    },
    getData() {
      const sortFilter = {
        sortConditions: [{ FieldName: 'InspOrderId', Operator: 'DESC' }],
        pageCondition: { PageIndex: this.searchData.PageIndex, PageSize: this.searchData.PageSize }
      }
      const filters = [
        { FieldName: 'ControlPlanStage', FieldValues: [Number(this.controlPlanStage)], Operator: 'Equals' }
      ]
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== '') return
      if (this.searchData.InventoryId) filters.push({ FieldName: 'InventoryId', FieldValues: [this.searchData.InventoryId], Operator: 'Equals' })
      else if (this.searchData.InventoryCode) filters.push({ FieldName: 'InventoryCode', FieldValues: [this.searchData.InventoryCode], Operator: 'Contains' })
      if (this.searchData.InspOrderNo) filters.push({ FieldName: 'InspOrderNo', FieldValues: [this.searchData.InspOrderNo], Operator: 'Contains' })
      if (this.searchData.DataRange && this.searchData.DataRange.length === 2) {
        filters.push({ FieldName: 'InspOrderDate', FieldValues: [this.searchData.DataRange[0]], Operator: 'GreaterThanOrEqual' })
        filters.push({ FieldName: 'InspOrderDate', FieldValues: [this.searchData.DataRange[1]], Operator: 'LessThanOrEqual' })
      }
      if (this.CheckListList.length > 0) filters.push({ FieldName: 'InspOrderStatus', FieldValues: this.CheckListList, Operator: 'Or' })
      sortFilter.filterConditions = filters
      this.loading = true
      this.$http.post('/api/QualityMgmt/GetInspOrderList', JSON.stringify(sortFilter)).then((res) => {
        this.loading = false
        if (res.status === 200) {
          this.TotalCount = res.data.TotalCount
          this.tableData = res.data.Collection || []
        } else this.$message.error(this.resMessage(res))
      }).catch(() => { this.loading = false })
    },
    check(index, row) {
      const doc = this
      doc.$confirmCheckMsg(function () {
        doc.$http.get('/api/QualityMgmt/ReviewInspOrder', { id: row.InspOrderId, userId: doc.$store.state.UserId }).then((res) => {
          if (res.status === 200) { doc.$message.success(doc.$t('UI.审核成功')); doc.getData() }
          else doc.$message.error(doc.resMessage(res))
        })
      })
    },
    uncheck(index, row) {
      const doc = this
      doc.$confirmUnCheckMsg(function () {
        doc.$http.get('/api/QualityMgmt/UnReviewInspOrder', { id: row.InspOrderId, userId: doc.$store.state.UserId }).then((res) => {
          if (res.status === 200) { doc.$message.success(doc.$t('UI.撤销审核成功')); doc.getData() }
          else doc.$message.error(doc.resMessage(res))
        })
      })
    },
    deleteRow(index, row) {
      const doc = this
      doc.$confirmMsg(function () {
        doc.$http.get('/api/QualityMgmt/DeleteInspOrderById', { id: row.InspOrderId }).then((res) => {
          if (res.status === 200) { doc.$message.success(doc.$t('UI.删除成功')); doc.getData() }
          else doc.$message.error(doc.resMessage(res))
        })
      })
    },
    handleSizeChange(val) { this.searchData.PageSize = val; this.searchData.PageIndex = 1; this.getData() },
    handleCurrentChange(val) { this.searchData.PageIndex = val; this.getData() }
  }
}
</script>

<style scoped>
.item-check-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 220px;
  overflow-y: auto;
  width: 100%;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 8px 10px;
  box-sizing: border-box;
}
.item-check { margin-right: 0; height: auto; }
.item-empty { color: #909399; font-size: 13px; padding: 8px 0; }
.edit-layout {
  display: flex;
  gap: 16px;
  min-height: 480px;
  max-height: calc(90vh - 160px);
}
.edit-left {
  width: 280px;
  flex-shrink: 0;
  overflow-y: auto;
  border-right: 1px solid #ebeef5;
  padding-right: 10px;
}
.edit-right {
  flex: 1;
  min-width: 0;
  overflow: auto;
  font-size: 14px;
  color: #606266;
}
.count-box {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 12px;
  margin-bottom: 14px;
}
.count-box:last-child {
  margin-bottom: 0;
}
.type-block {
  margin-bottom: 14px;
}
.type-block:last-child {
  margin-bottom: 0;
}
.type-chunk {
  margin-bottom: 12px;
}
.type-chunk:last-child {
  margin-bottom: 0;
}
.type-block + .type-block {
  padding-top: 12px;
  border-top: 1px dashed #e4e7ed;
}
.matrix-header-row,
.matrix-data-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}
.matrix-data-row {
  margin-top: 10px;
  align-items: center;
}
.sn-spacer {
  flex-shrink: 0;
  width: 28px;
}
.sn-badge {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  line-height: 26px;
  text-align: center;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  color: #606266;
  font-size: 14px;
  box-sizing: border-box;
}
.col-grid {
  flex: 1;
  min-width: 0;
  display: grid;
  gap: 10px;
  max-width: 100%;
}
.col-grid-string {
  max-width: none;
  width: 100%;
}
.col-header {
  text-align: center;
  min-width: 0;
}
.item-name {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  line-height: 1.4;
  margin-bottom: 4px;
  word-break: break-all;
}
.spec-line {
  display: grid;
  grid-template-columns: 2.8em minmax(2.5em, auto);
  justify-content: center;
  align-items: baseline;
  column-gap: 12px;
  font-size: 14px;
  line-height: 1.5;
  color: #606266;
}
.spec-label {
  text-align: right;
  color: #606266;
}
.spec-val {
  text-align: left;
  color: #606266;
  font-variant-numeric: tabular-nums;
}
.section-divider {
  margin: 10px 0 0 38px;
  border-top: 1px solid #dcdfe6;
}
.col-cell {
  min-width: 0;
  display: flex;
  justify-content: center;
}
.col-grid-string .col-cell {
  width: 100%;
  justify-content: stretch;
}
.col-grid-string .col-header {
  text-align: center;
}
.cell-input {
  width: 100%;
}
.bool-group {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  width: 100%;
}
.bool-group.is-picked :deep(.el-radio) {
  opacity: 0.35;
  transition: opacity 0.15s;
}
.bool-group.is-picked :deep(.el-radio.is-checked) {
  opacity: 1;
}
.ng-text { color: #f56c6c; }
.ok-text { color: #67c23a; }
.string-cell {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12px;
  width: 100%;
}
.string-cell .cell-input {
  flex: 1;
  min-width: 0;
}
.string-result {
  flex-shrink: 0;
  white-space: nowrap;
}
.nodata {
  text-align: center;
  color: #909399;
  padding: 40px 0;
}
</style>
