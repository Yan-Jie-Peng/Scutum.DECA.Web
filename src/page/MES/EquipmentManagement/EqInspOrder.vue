<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.点检单')" :showQuick="false" :popoverWidth="520" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #filters>
          <div style="margin-right:10px;display:flex;align-items:center;">
            <el-checkbox-group v-model="CheckListList" style="display:inline-block;margin-left:10px;margin-right:10px" class="chart-check">
              <el-checkbox label="100" class="checkItem-status checkItem-status-orange">{{ $t('UI.新建') }}</el-checkbox>
              <el-checkbox label="200" class="checkItem-status checkItem-status-purple">{{ $t('UI.执行') }}</el-checkbox>
              <el-checkbox label="300" class="checkItem-status checkItem-status-blue">{{ $t('UI.已完成') }}</el-checkbox>
              <el-checkbox label="400" class="checkItem-status checkItem-status-gray">{{ $t('UI.已关闭') }}</el-checkbox>
            </el-checkbox-group>
          </div>
          <div class="t-search-out1">
            <EqSelect v-model="searchData.EqId" />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.OrderNO" :placeholder="$t('UI.单据号')" clearable />
          </div>
          <div class="t-search-out1">
            <el-date-picker v-model="searchData.DataRange" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" style="width:100%" @change="changeDate" />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column
            v-for="col in columns"
            :key="col.ColumnCode"
            :prop="col.ColumnCode"
            :label="col.ColumnDisplayName"
            :min-width="widthToMinPx(col.ColumnWidth)"
            :align="alignToEl(col.AlignMode)"
            header-align="center"
            :fixed="freezeToEl(col.FreezeMode) || undefined"
          >
            <template #default="{ row }">
              <template v-if="col.cellType === 'eqInspOrderStatus'">
                <div v-show="String(row.EqInspOrderStatus)=='100'" class="tag-status tag-status-orange">{{ $t('UI.新建') }}</div>
                <div v-show="String(row.EqInspOrderStatus)=='200'" class="tag-status tag-status-purple">{{ $t('UI.执行') }}</div>
                <div v-show="String(row.EqInspOrderStatus)=='300'" class="tag-status tag-status-blue">{{ $t('UI.已完成') }}</div>
                <div v-show="String(row.EqInspOrderStatus)=='400'" class="tag-status tag-status-gray">{{ $t('UI.已关闭') }}</div>
              </template>
              <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" fixed="right" width="80" align="center" header-align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="show($index, row)"  >{{ $t('UI.查看') }}</el-button>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.编辑') }}</el-button>
                  <el-button text class="main-operation-button" v-show="StartVisiable(row)" @click="start($index, row)" :disabled="DisabledBtn(suffix+'Start')">{{ $t('UI.启动') }}</el-button>
                  <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t('UI.删除') }}</el-button>
                  <el-button text class="main-operation-button" v-show="CompleteVisiable(row)" @click="complete($index, row)" :disabled="DisabledBtn(suffix+'Complete')">{{ $t('UI.完成') }}</el-button>
                  <el-button text class="main-operation-button" v-show="CloseVisiable(row)" @click="close($index, row)" :disabled="DisabledBtn(suffix+'Close')">{{ $t('UI.关闭') }}</el-button>
                </template>
                <div class="table-set-btn">
                  <el-button icon="el-icon-setting" text style="font-size:16px;"></el-button>
                </div>
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount" />
      </div>
    </div>

    <el-dialog class="dialog-medium" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form v-loading="loadingEdit" ref="formData" :model="formData" label-width="120px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item :label="$t('UI.单据号') + ':'" prop="OrderNO">
              <el-input v-model="formData.OrderNO" :disabled="!canEditHeader || !!formData.EqInspOrderId" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.单据日期') + ':'" prop="PlanDate">
              <el-date-picker v-model="formData.PlanDate" value-format="YYYY-MM-DD" format="YYYY-MM-DD" type="date" :placeholder="$t('UI.输入日期')" :disabled="!canEditHeader" style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8" >
            <el-form-item :label="$t('UI.设备分类') + ':'" prop="EqClassId">
              <el-cascader
                v-model="formData.EqClassId"
                :options="eqClassTree"
                :props="eqClassTreeProps"
                filterable
                clearable
                :placeholder="$t('UI.请选择')"
                :disabled="!canEditHeader || !!formData.EqInspOrderId"
                style="width:100%"
                @change="changeEqClass"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.设备') + ':'" prop="EqId">
              <EqSelect
                v-if="canEditHeader && !formData.EqInspOrderId"
                v-model="formData.EqId"
                :name="formData.EqName"
                :filters="eqSelectFilters"
                :disabled="!formData.EqClassId"
                @change="onEqSelectChange"
              />
              <el-input v-else :model-value="formData.EqName" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.点检规格书') + ':'" prop="EqInspSpecId">
              <el-select
                v-if="canEditHeader && !formData.EqInspOrderId"
                v-model="formData.EqInspSpecId"
                filterable
                clearable
                :disabled="!formData.EqClassId"
                :placeholder="$t('UI.请选择')"
                style="width:100%"
                @change="onEqInspSpecChange"
              >
                <el-option v-for="item in EqInspSpecList" :key="item.EqInspSpecId" :value="item.EqInspSpecId" :label="formatEqInspSpecOption(item)"></el-option>
              </el-select>
              <el-input v-else :model-value="eqInspSpecDisplay" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" :autosize="{ minRows: 2 }" v-model="formData.Memo" :disabled="!canEditHeader" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs>
        <el-tab-pane :label="$t('UI.点检项目')">
          <el-table v-loading="loadingEdit" :data="formData.EqInspDetail" class="table" ref="eqInspDetailTable" header-cell-class-name="table-header" :max-height="350" border>
            <el-table-column prop="EqInspItemSn" :label="$t('UI.序号')" width="70" />
            <el-table-column prop="EqInspItemName" :label="$t('UI.检验项目')" min-width="120" />
            <el-table-column prop="NominalValue" :label="$t('UI.标准值')" min-width="90">
              <template #default="scope">
                <span v-if="isBooleanType(scope.row.ValueType)">{{ scope.row.NominalValue === '1' || scope.row.NominalValue === 1 ? 'OK' : scope.row.NominalValue === '0' || scope.row.NominalValue === 0 ? 'NG' : (scope.row.NominalValue ?? '-') }}</span>
                <span v-else>{{ scope.row.NominalValue ?? '-' }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="LslValue" :label="$t('UI.下限LSL')" min-width="90">
              <template #default="scope">
                <span>{{ isNumericType(scope.row.ValueType) ? (scope.row.LslValue ?? '-') : '-' }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="UslValue" :label="$t('UI.上限USL')" min-width="90">
              <template #default="scope">
                <span>{{ isNumericType(scope.row.ValueType) ? (scope.row.UslValue ?? '-') : '-' }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="InspMethodDesc" :label="$t('UI.检验方法描述')" min-width="140" show-overflow-tooltip />
            <!-- 新建时结果不落库，仅展示规程参数 -->
            <el-table-column v-if="showResultColumns" prop="EqInspValue" :label="$t('UI.点检结果值')" min-width="120">
              <template #default="scope">
                <el-input-number
                  v-if="isNumericType(scope.row.ValueType)"
                  v-model="scope.row.EqInspValue"
                  :precision="Number(scope.row.ValuePrecision) || 0"
                  :controls="false"
                  style="width:100%"
                  :disabled="!canEditResult"
                  @change="onNumericChange(scope.row)"
                ></el-input-number>
                <el-input
                  v-else-if="isStringType(scope.row.ValueType)"
                  v-model="scope.row.EqInspValue"
                  :disabled="!canEditResult"
                />
                <span v-else-if="isBooleanType(scope.row.ValueType)">{{ scope.row.EqInspValue || '-' }}</span>
                <el-input v-else v-model="scope.row.EqInspValue" :disabled="!canEditResult" />
              </template>
            </el-table-column>
            <el-table-column v-if="showResultColumns" prop="EqInspResult" :label="$t('UI.点检结果')" width="170">
              <template #default="scope">
                <el-radio-group
                  v-if="isBooleanType(scope.row.ValueType)"
                  v-model="scope.row.EqInspResult"
                  size="small"
                  :disabled="!canEditResult"
                >
                  <el-radio :label="1" @click.stop="toggleInspResult(scope.row, 1)"><span style="color:green">OK</span></el-radio>
                  <el-radio :label="-1" @click.stop="toggleInspResult(scope.row, -1)"><span style="color:red">NG</span></el-radio>
                </el-radio-group>
                <span v-else-if="isNumericType(scope.row.ValueType)">{{ getInspResultText(scope.row.EqInspResult) }}</span>
                <el-radio-group
                  v-else
                  v-model="scope.row.EqInspResult"
                  size="small"
                  :disabled="!canEditResult"
                >
                  <el-radio :label="1" @click.stop="toggleInspResult(scope.row, 1)"><span style="color:green">{{ $t('UI.合格') }}</span></el-radio>
                  <el-radio :label="-1" @click.stop="toggleInspResult(scope.row, -1)"><span style="color:red">{{ $t('UI.不合格') }}</span></el-radio>
                </el-radio-group>
              </template>
            </el-table-column>
            <el-table-column v-if="showResultColumns" prop="Remark" :label="$t('UI.备注')" min-width="120">
              <template #default="scope">
                <el-input v-model="scope.row.Remark" :disabled="!canEditResult" />
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t('UI.确定') }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>
    <UiColumnSettingDialog
      ref="colSetting"
      :ui-table-code="UI_TABLE_CODE"
      :default-columns="DEFAULT_COLUMNS"
      :has-db-config="hasDbConfig"
      @saved="onColumnSettingSaved"
    />
  </div>
</template>

<script>
import { getEqClassList } from '@/api/equipment/eqClass'
import { getEqById } from '@/api/equipment/eq'
import UiColumnSettingDialog from '@/components/common/UiColumnSettingDialog.vue'
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/eqInspOrder'
import { buildEqClassTree, EQ_CLASS_TREE_PROPS } from '@/utils/eqClassTree'
import {
  mergeColumns,
  sortForTable,
  resolveDefaultColumns,
  alignToEl,
  freezeToEl,
  widthToMinPx,
  formatCellValue,
} from '@/utils/uiColumn'
import { getUiTableColumns, parseUiSettingResponse } from '@/api/uiSetting'

const VALUE_BOOLEAN = 1000
const VALUE_NUMERIC = 2000
const VALUE_STRING = 3000

export default {
  name: 'EqInspOrder',
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'EQP.EqInspOrder.',
      eqClassList: [],
      eqClassTree: [],
      eqClassTreeProps: EQ_CLASS_TREE_PROPS,
      EqInspSpecList: [],
      canEdit: false,
      loading: false,
      edit_loading: false,
      dialogName: '',
      searchData: {
        EqId: '',
        OrderNO: '',
        DataRange: null,
        PageIndex: 1,
        PageSize: 20,
      },
      tableData: [],
      ruleForm: {
        EqClassId: [{ required: true, message: this.$t('UI.请选择设备分类'), trigger: 'change' }],
        OrderNO: [{ required: true, message: this.$t('UI.请填写点检单号'), trigger: 'change' }],
        PlanDate: [{ required: true, message: this.$t('UI.请选择点检日期'), trigger: 'change' }],
        EqId: [{ required: true, message: this.$t('UI.请选择设备'), trigger: 'change' }],
        EqInspSpecId: [{ required: true, message: this.$t('UI.请选择点检规格书'), trigger: 'change' }],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      CheckListList: ['100', '200', '300'],
      loadingEdit: false,
    }
  },
  computed: {
    orderStatus() {
      return String(this.formData.EqInspOrderStatus || '100')
    },
    /** 新增或新建态可改头信息；执行态锁定 */
    canEditHeader() {
      return this.canEdit && this.orderStatus === '100'
    },
    /** Create 不落结果：仅已有单据且新建/执行态可填 */
    canEditResult() {
      return this.canEdit && !!this.formData.EqInspOrderId && (this.orderStatus === '100' || this.orderStatus === '200')
    },
    /** 新建时结果列不展示，只展示规程参数 */
    showResultColumns() {
      return !!this.formData.EqInspOrderId
    },
    eqSelectFilters() {
      if (!this.formData.EqClassId) return []
      return [{ FieldName: 'EqClassId', FieldValues: [this.formData.EqClassId], Operator: 'Equals' }]
    },
    eqDisplayName() {
      return (this.formData.EqCode || '') + ' ' + (this.formData.EqName || '')
    },
    eqInspSpecDisplay() {
      const item = (this.EqInspSpecList || []).find(s => s.EqInspSpecId == this.formData.EqInspSpecId)
      if (item) return this.formatEqInspSpecOption(item)
      const name = this.formData.EqInspSpecName || ''
      const ver = this.formData.EqInspSpecVersion || ''
      return ver ? `${name} (${ver})` : name
    },
  },
  async mounted() {
    await this.loadColumns()
    this.searchData.DataRange = this.getDefaultDateRange()
    this.initEqClassList()
    this.getData()
  },
  methods: {
    alignToEl,
    freezeToEl,
    widthToMinPx,
    formatCell(val, col) {
      return formatCellValue(val, col, this.$moment)
    },
    applyColumnConfig(dbCols) {
      const defaults = resolveDefaultColumns(DEFAULT_COLUMNS, this.$t.bind(this))
      this.allColumns = mergeColumns(defaults, dbCols || [])
      this.columns = sortForTable(this.allColumns.filter(c => c.IsVisible !== false))
    },
    async loadColumns() {
      this.applyColumnConfig([])
      this.hasDbConfig = false
      try {
        const res = await getUiTableColumns(UI_TABLE_CODE)
        if (res && res.status === 200) {
          const { columns, canReset } = parseUiSettingResponse(res, UI_TABLE_CODE)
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
    getDefaultDateRange() {
      return [
        this.$moment().add(-15, 'days').format('YYYY-MM-DD'),
        this.$moment().add(15, 'days').format('YYYY-MM-DD'),
      ]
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
    toInt(val) {
      if (val === null || val === undefined) return val
      const n = typeof val === 'string' ? parseInt(val, 10) : val
      return Number.isNaN(n) ? val : n
    },
    getInspResultText(val) {
      const v = this.toInt(val)
      if (v === 1) return this.$t('UI.合格')
      if (v === -1) return this.$t('UI.不合格')
      return '-'
    },
    toggleInspResult(row, val) {
      const cur = this.toInt(row.EqInspResult)
      if (cur === val) {
        setTimeout(() => {
          row.EqInspResult = 0
          if (this.isBooleanType(row.ValueType)) row.EqInspValue = ''
        }, 0)
      } else {
        row.EqInspResult = val
        if (this.isBooleanType(row.ValueType)) {
          row.EqInspValue = val === 1 ? 'OK' : 'NG'
        }
      }
    },
    onNumericChange(row) {
      const val = parseFloat(row.EqInspValue)
      if (row.EqInspValue === '' || row.EqInspValue == null || Number.isNaN(val)) {
        row.EqInspResult = 0
        return
      }
      let pass = true
      if (row.LslValue !== '' && row.LslValue != null && val < Number(row.LslValue)) pass = false
      if (row.UslValue !== '' && row.UslValue != null && val > Number(row.UslValue)) pass = false
      row.EqInspResult = pass ? 1 : -1
    },
    formatEqInspSpecOption(item) {
      return [item.EqInspSpecCode, item.EqInspSpecName, item.EqInspSpecVersion].filter(Boolean).join('-')
    },
    getEqInspSpecList() {
      if (!this.formData.EqClassId) {
        this.EqInspSpecList = []
        return
      }
      const sortFilter = {
        filterConditions: [
          { FieldName: 'EqInspSpecStatus', FieldValues: ['300'], Operator: 'Equals' },
          { FieldName: 'EqClassId', FieldValues: [this.formData.EqClassId], Operator: 'Equals' },
        ],
      }
      this.$http.post('/api/MaintMgmt/GetEqInspSpecList', JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          this.EqInspSpecList = res.data.Collection || []
          if (this.EqInspSpecList.length === 1 && !this.formData.EqInspSpecId) {
            this.formData.EqInspSpecId = this.EqInspSpecList[0].EqInspSpecId
            this.onEqInspSpecChange(this.formData.EqInspSpecId)
          }
        } else {
          this.EqInspSpecList = []
        }
      }).catch(() => { this.EqInspSpecList = [] })
    },
    initEqClassList() {
      getEqClassList({}).then(res => {
        if (res.status == 200) {
          const list = res.data.Collection || []
          this.eqClassList = list
          this.eqClassTree = buildEqClassTree(list)
        }
      })
    },
    changeEqClass() {
      this.formData.EqId = ''
      this.formData.EqCode = ''
      this.formData.EqName = ''
      this.formData.EqInspSpecId = ''
      this.formData.EqInspSpecName = ''
      this.formData.EqInspSpecVersion = ''
      this.formData.EqInspDetail = []
      this.EqInspSpecList = []
      this.getEqInspSpecList()
    },
    onEqSelectChange(row) {
      if (!row || !row.EqId) {
        this.formData.EqCode = ''
        this.formData.EqName = ''
        return
      }
      this.formData.EqCode = row.EqCode
      this.formData.EqName = row.EqName
    },
    onEqInspSpecChange(specId) {
      if (!specId) {
        this.formData.EqInspSpecName = ''
        this.formData.EqInspSpecVersion = ''
        this.formData.EqInspDetail = []
        return
      }
      const item = (this.EqInspSpecList || []).find(s => s.EqInspSpecId == specId)
      if (item) {
        this.formData.EqInspSpecName = item.EqInspSpecName
        this.formData.EqInspSpecVersion = item.EqInspSpecVersion
      }
      this.selectEqInspSpec(specId)
    },
    selectEqInspSpec(specId) {
      if (!specId) {
        this.formData.EqInspDetail = []
        return
      }
      this.$http.get('/api/MaintMgmt/GetEqInspSpecById', { id: specId }).then(res => {
        if (res.status == 200) {
          const spec = res.data
          this.formData.EqInspSpecName = spec.EqInspSpecName
          this.formData.EqInspSpecVersion = spec.EqInspSpecVersion
          this.formData.EqInspDetail = (spec.EqInspItem || []).map(item => ({
            EqInspDetailId: 0,
            EqInspOrderId: 0,
            EqInspItemId: item.EqInspItemId,
            EqInspValue: this.isNumericType(item.ValueType) ? null : '',
            EqInspResult: 0,
            Remark: '',
            EqInspItemSn: item.EqInspItemSn,
            EqInspItemName: item.EqInspItemName,
            ValueType: item.ValueType,
            ValuePrecision: item.ValuePrecision,
            NominalValue: item.NominalValue,
            LslValue: item.LslValue,
            UslValue: item.UslValue,
            InspMethodDesc: item.InspMethodDesc,
          }))
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
    mergeSpecFieldsToDetail(specItems) {
      const list = Array.isArray(this.formData.EqInspDetail) ? this.formData.EqInspDetail : []
      list.forEach(detail => {
        const spec = (specItems || []).find(s => s.EqInspItemId == detail.EqInspItemId)
        if (!spec) return
        detail.EqInspItemSn = spec.EqInspItemSn
        detail.EqInspItemName = spec.EqInspItemName
        detail.ValueType = spec.ValueType
        detail.ValuePrecision = spec.ValuePrecision
        detail.NominalValue = spec.NominalValue
        detail.LslValue = spec.LslValue
        detail.UslValue = spec.UslValue
        detail.InspMethodDesc = spec.InspMethodDesc
        detail.EqInspResult = this.toInt(detail.EqInspResult)
        if (this.isNumericType(spec.ValueType)) {
          if (detail.EqInspValue === '' || detail.EqInspValue == null) {
            detail.EqInspValue = null
          } else {
            const n = Number(detail.EqInspValue)
            detail.EqInspValue = Number.isNaN(n) ? null : n
          }
        } else if (this.isBooleanType(spec.ValueType)) {
          const r = this.toInt(detail.EqInspResult)
          if (r === 1) detail.EqInspValue = 'OK'
          else if (r === -1) detail.EqInspValue = 'NG'
          else if (detail.EqInspValue === '1' || detail.EqInspValue === 1) {
            detail.EqInspValue = 'OK'
            if (!detail.EqInspResult) detail.EqInspResult = 1
          } else if (detail.EqInspValue === '0' || detail.EqInspValue === 0) {
            detail.EqInspValue = 'NG'
            if (!detail.EqInspResult) detail.EqInspResult = -1
          }
        }
      })
    },
    EditVisiable(row) {
      const s = String(row.EqInspOrderStatus)
      return s === '100' || s === '200'
    },
    StartVisiable(row) {
      return row.EqInspOrderStatus == '100' || row.EqInspOrderStatus == 100
    },
    DeleteVisiable(row) {
      return row.EqInspOrderStatus == '100' || row.EqInspOrderStatus == 100
    },
    CompleteVisiable(row) {
      return row.EqInspOrderStatus == '200' || row.EqInspOrderStatus == 200
    },
    CloseVisiable(row) {
      return row.EqInspOrderStatus == '300' || row.EqInspOrderStatus == 300
    },
    changeDate() {
      this.searchData.PageIndex = 1
      this.getData()
    },
    refreshSearch() {
      this.searchData.PageIndex = 1
      this.getData()
    },
    handleFilterApply() {
      this.refreshSearch()
    },
    resetSearch() {
      this.searchData.EqId = ''
      this.searchData.OrderNO = ''
      this.searchData.DataRange = this.getDefaultDateRange()
      this.refreshSearch()
    },
    getData() {
      const sortFilter = {
        sortConditions: [{ FieldName: 'EqInspOrderId', Operator: 'DESC' }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize,
        },
      }
      const filters = []
      if (this.searchData.EqId) {
        filters.push({ FieldName: 'EqId', FieldValues: [this.searchData.EqId], Operator: 'Equals' })
      }
      if (this.searchData.OrderNO) {
        filters.push({ FieldName: 'OrderNO', FieldValues: [this.searchData.OrderNO], Operator: 'Contains' })
      }
      if (this.searchData.DataRange && this.searchData.DataRange.length > 0) {
        filters.push({
          FieldName: 'PlanDate',
          FieldValues: [this.$moment(this.searchData.DataRange[0]).format('YYYY-MM-DD')],
          Operator: 'IsGreaterThanOrEqaulTo',
        })
        filters.push({
          FieldName: 'PlanDate',
          FieldValues: [this.$moment(this.searchData.DataRange[1]).add(1, 'day').format('YYYY-MM-DD')],
          Operator: 'IsLessThan',
        })
      }
      if (this.CheckListList.length > 0) {
        filters.push({ FieldName: 'EqInspOrderStatus', FieldValues: this.CheckListList, Operator: 'Or' })
      }
      sortFilter.filterConditions = filters
      this.loading = true
      this.$http.post('/api/MaintMgmt/GetEqInspOrderList', JSON.stringify(sortFilter)).then(res => {
        this.loading = false
        if (res.status == 200) {
          const result = res.data
          this.TotalCount = result.TotalCount
          this.tableData = result.Collection || []
        } else {
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => { this.loading = false })
    },
    handleAdd() {
      this.canEdit = true
      this.editVisible = true
      this.dialogName = this.$t('UI.新增')
      this.$nextTick(() => {
        this.formData = {
          Memo: '',
          EqInspDetail: [],
          PlanDate: this.$moment().format('YYYY-MM-DD'),
          EqInspOrderStatus: '100',
          EqClassId: '',
        }
        this.$http.get('/api/SystemMgmt/GetOrderNo', { orderType: '1051' }).then(res => {
          if (res.status == 200) {
            this.formData.OrderNO = res.data
          }
        })
        this.$refs.formData.resetFields()
      })
    },
    show(index, row) {
      this.canEdit = false
      this.dialogName = this.$t('UI.查看')
      this.getById(row)
    },
    handleEdit(index, row) {
      this.canEdit = true
      this.dialogName = this.$t('UI.编辑')
      this.getById(row)
    },
    getById(row) {
      this.editVisible = true
      this.loadingEdit = true
      this.$http.get('/api/MaintMgmt/GetEqInspOrderById', { id: row.EqInspOrderId }).then(async res => {
        this.loadingEdit = false
        if (res.status != 200) {
          this.$message.error(this.resMessage(res))
          return
        }
        this.formData = res.data
        if (!Array.isArray(this.formData.EqInspDetail)) {
          this.formData.EqInspDetail = []
        }
        if (!this.formData.EqClassId && this.formData.EqId) {
          const eqRes = await getEqById(this.formData.EqId)
          if (eqRes.status == 200) {
            const eq = eqRes.data
            if (eq.EqClassId) this.formData.EqClassId = eq.EqClassId
            if (!this.formData.EqCode) this.formData.EqCode = eq.EqCode
            if (!this.formData.EqName) this.formData.EqName = eq.EqName
          }
        }
        if (this.formData.EqInspSpecId) {
          const specRes = await this.$http.get('/api/MaintMgmt/GetEqInspSpecById', { id: this.formData.EqInspSpecId })
          if (specRes.status == 200) {
            this.formData.EqInspSpecVersion = specRes.data.EqInspSpecVersion
            this.mergeSpecFieldsToDetail(specRes.data.EqInspItem)
          }
        }
        this.getEqInspSpecList()
      })
    },
    normalizeDetailForSave(requireFilled) {
      const list = this.formData.EqInspDetail || []
      for (let i = 0; i < list.length; i++) {
        const row = list[i]
        const result = this.toInt(row.EqInspResult)
        if (this.isBooleanType(row.ValueType)) {
          if (requireFilled && result !== 1 && result !== -1) {
            this.$message.warning(this.$t('UI.明细第') + (i + 1) + this.$t('UI.行，点检结果未填写'))
            return false
          }
          row.EqInspValue = result === 1 ? 'OK' : result === -1 ? 'NG' : ''
        } else if (this.isNumericType(row.ValueType)) {
          if (requireFilled) {
            if (row.EqInspValue === '' || row.EqInspValue == null) {
              this.$message.warning(this.$t('UI.明细第') + (i + 1) + this.$t('UI.行，点检结果值不能为空'))
              return false
            }
            if (result !== 1 && result !== -1) {
              this.$message.warning(this.$t('UI.明细第') + (i + 1) + this.$t('UI.行，点检结果未填写'))
              return false
            }
          }
          row.EqInspValue = row.EqInspValue == null || row.EqInspValue === '' ? '' : String(row.EqInspValue)
        } else {
          if (requireFilled) {
            if (!row.EqInspValue && row.EqInspValue !== '0') {
              this.$message.warning(this.$t('UI.明细第') + (i + 1) + this.$t('UI.行，点检结果值不能为空'))
              return false
            }
            if (result !== 1 && result !== -1) {
              this.$message.warning(this.$t('UI.明细第') + (i + 1) + this.$t('UI.行，点检结果未填写'))
              return false
            }
          }
          row.EqInspValue = row.EqInspValue == null ? '' : String(row.EqInspValue)
        }
      }
      return true
    },
    saveEdit() {
      this.$refs.formData.validate(valid => {
        if (!valid) return
        if (this.edit_loading) return
        const isCreate = !this.formData.EqInspOrderId
        if (isCreate) {
          this.formData.CreatedBy = this.$store.state.UserId
          this.formData.CreatedAt = this.$moment().format('YYYY-MM-DD HH:mm:ss')
          this.formData.EqInspOrderStatus = 100
          // Create 后台按规程重建明细，不落结果；只传头信息
          const payload = {
            OrderNO: this.formData.OrderNO,
            PlanDate: this.formData.PlanDate,
            EqId: this.formData.EqId,
            EqInspSpecId: this.formData.EqInspSpecId,
            Memo: this.formData.Memo || '',
            CreatedBy: this.formData.CreatedBy,
            CreatedAt: this.formData.CreatedAt,
            OperatorId: this.formData.OperatorId || 0,
          }
          this.edit_loading = true
          this.$http.post('/api/MaintMgmt/CreateEqInspOrder', JSON.stringify(payload)).then(res => {
            this.edit_loading = false
            if (res.status == 200) {
              this.$message.success(this.$t('UI.保存成功'))
              this.editVisible = false
              this.searchData.PageIndex = 1
              this.getData()
            } else {
              this.$message.error(this.resMessage(res))
            }
          }).catch(() => { this.edit_loading = false })
          return
        }
        // Update：执行态强制校验结果；新建态可暂存
        if (!this.normalizeDetailForSave(this.orderStatus === '200')) return
        this.edit_loading = true
        this.$http.post('/api/MaintMgmt/UpdateEqInspOrder', JSON.stringify(this.formData)).then(res => {
          this.edit_loading = false
          if (res.status == 200) {
            this.$message.success(this.$t('UI.保存成功'))
            this.editVisible = false
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        }).catch(() => { this.edit_loading = false })
      })
    },
    start(index, row) {
      this.$confirm(this.$t('UI.确定启动点检吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t('UI.确定'),
        cancelButtonText: this.$t('UI.取消'),
        type: 'warning',
      }).then(() => {
        const userId = this.$store.state.UserId
        this.$http.post('/api/MaintMgmt/StartEqInspOrder?id=' + row.EqInspOrderId + '&userId=' + userId).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.操作成功'))
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      }).catch(() => { })
    },
    complete(index, row) {
      this.$confirm(this.$t('UI.确定完成点检吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t('UI.确定'),
        cancelButtonText: this.$t('UI.取消'),
        type: 'warning',
      }).then(() => {
        const userId = this.$store.state.UserId
        this.$http.post('/api/MaintMgmt/CompleteEqInspOrder?id=' + row.EqInspOrderId + '&userId=' + userId).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.操作成功'))
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      }).catch(() => { })
    },
    close(index, row) {
      this.$confirm(this.$t('UI.确定关闭点检吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t('UI.确定'),
        cancelButtonText: this.$t('UI.取消'),
        type: 'warning',
      }).then(() => {
        const userId = this.$store.state.UserId
        this.$http.post('/api/MaintMgmt/CloseEqInspOrder?id=' + row.EqInspOrderId + '&userId=' + userId).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.操作成功'))
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      }).catch(() => { })
    },
    deleteRow(index, row) {
      this.$confirmMsg(() => {
        this.$http.get('/api/MaintMgmt/DeleteEqInspOrderById', { id: row.EqInspOrderId }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.删除成功'))
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      })
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val
      this.searchData.PageIndex = 1
      this.getData()
    },
    handleCurrentChange(val) {
      this.searchData.PageIndex = val
      this.getData()
    },
  },
}
</script>

<style scoped>
.el-radio-group {
  display: flex;
  justify-content: space-between;
}
.el-radio {
  display: flex;
  flex-flow: row;
  margin-right: 0;
}
:deep(.el-radio__label) {
  padding-left: 10px;
}
:deep(.el-radio.el-radio--small) {
  height: 30px;
}
</style>
