<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.故障登记')" :showQuick="false" :popoverWidth="520" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #title>
          <div class="view-switch" style="margin-left:12px;">
            <div
              v-for="item in statusFilterTabs"
              :key="item.value"
              :class="['view-switch__item', { 'is-active': isStatusFilterActive(item.value) }]"
              @click="toggleStatusFilter(item.value)"
            >
              {{ item.label }}
              <span v-if="getStatusTabCount(item.value) > 0" class="insp-status-tab-badge">{{ getStatusTabCount(item.value) }}</span>
            </div>
          </div>
        </template>
        <template #filters>
          <div class="t-search-out1">
            <EqSelect v-model="searchData.EqId" :filters="searchEqSelectFilters" />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.EqRepairReqNO" :placeholder="$t('UI.故障登记单号')" clearable />
          </div>
          <div class="t-search-out1">
            <el-date-picker v-model="searchData.DataRange" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" style="width:100%" @change="changeDate" />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
        </template>
      </SearchToolbar>
      <el-tabs
        v-if="DeptList.length > 0"
        v-model="activeDeptTab"
        class="area-tabs"
        @tab-change="onDeptTabChange"
      >
        <el-tab-pane
          v-for="item in DeptList"
          :key="item.DeptId"
          :label="item.DeptName"
          :name="String(item.DeptId)"
        />
      </el-tabs>
      <div class="table-main" :style="{ height: tableHeight + 'px' }">
        <el-table :height="tableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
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
              <template v-if="col.cellType === 'eqRepairReqStatus'">
                <div v-show="statusEq(row.EqRepairReqStatus, '100')" class="tag-status tag-status-orange">{{ $t('UI.待审核') }}</div>
                <div v-show="statusEq(row.EqRepairReqStatus, '200')" class="tag-status tag-status-purple">{{ $t('UI.已审核') }}</div>
                <div v-show="statusEq(row.EqRepairReqStatus, '210')" class="tag-status tag-status-blue">{{ $t('UI.处理中') }}</div>
                <div v-show="statusEq(row.EqRepairReqStatus, '220')" class="tag-status tag-status-cyan">{{ $t('UI.待确认') }}</div>
                <div v-show="statusEq(row.EqRepairReqStatus, '300')" class="tag-status tag-status-gray">{{ $t('UI.已结案') }}</div>
              </template>
              <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" fixed="right" width="80" align="center" header-align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="show($index, row)">{{ $t('UI.查看') }}</el-button>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.编辑') }}</el-button>
                  <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t('UI.删除') }}</el-button>
                  <el-button text class="main-operation-button" v-show="ApproveVisiable(row)" @click="approve($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.审核') }}</el-button>
                  <el-button text class="main-operation-button" v-show="UnApproveVisiable(row)" @click="unapprove($index, row)" :disabled="DisabledBtn(suffix+'UnAudit')">{{ $t('UI.撤审') }}</el-button>
                  <el-button text class="main-operation-button" v-show="StartRepairVisiable(row)" @click="openStartRepair($index, row)" :disabled="DisabledBtn('EQP.EqRepairOrder.Add')">{{ $t('UI.发起维修') }}</el-button>
                  <el-button text class="main-operation-button" v-show="ConfirmVisiable(row)" @click="openConfirm($index, row)" :disabled="DisabledBtn(suffix+'Confirm')">{{ $t('UI.确认维修结果') }}</el-button>
                  <el-button text class="main-operation-button" v-show="ViewOrderVisiable(row)" @click="viewRepairOrder($index, row)">{{ $t('UI.查看维修记录') }}</el-button>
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

    <el-dialog class="dialog-small" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form v-loading="loadingEdit" ref="formData" :model="formData" label-width="120px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.故障登记单号') + ':'" prop="EqRepairReqNO">
              <el-input v-model="formData.EqRepairReqNO" :disabled="!canEdit" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.设备分类') + ':'" prop="EqClassId">
              <el-cascader
                v-model="formData.EqClassId"
                :options="eqClassTree"
                :props="eqClassTreeProps"
                filterable
                clearable
                :placeholder="$t('UI.请选择')"
                :disabled="!canEdit"
                style="width:100%"
                @change="changeEqClass"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.设备') + ':'" prop="EqId">
              <EqSelect
                v-if="canEdit"
                v-model="formData.EqId"
                :name="formData.EqName"
                :filters="eqSelectFilters"
                :disabled="!formData.EqClassId"
                @change="onEqSelectChange"
              />
              <el-input v-else :model-value="formData.EqName" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.故障缺陷') + ':'" prop="EqFailureId">
              <EqFailureSelect
                v-if="canEdit"
                v-model="formData.EqFailureId"
                :name="formData.EqFailureName"
                :eq-class-id="formData.EqClassId"
                @change="onEqFailureSelectChange"
              />
              <el-input v-else :model-value="formData.EqFailureName" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.故障描述') + ':'">
              <el-input type="textarea" :autosize="{ minRows: 2 }" v-model="formData.EqFailureDesc" :disabled="!canEdit" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" :autosize="{ minRows: 2 }" v-model="formData.Memo" :disabled="!canEdit" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs v-model="dialogTab">
        <el-tab-pane :label="$t('UI.图样资料')" name="image">
          <el-row>
            <UploadCardList :disabled="!canEditImage" v-model:fileList="formData.Attachment" />
            <el-col v-if="!(formData.Attachment && formData.Attachment.length) && !canEditImage">{{ $t('UI.暂无拍照信息') }}</el-col>
          </el-row>
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t('UI.确定') }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog class="dialog-mini" :title="$t('UI.发起维修')" v-model="startRepairVisible" :close-on-click-modal="false">
      <el-form ref="startRepairForm" :model="startRepairForm" label-width="120px" :rules="startRepairRules">
        <el-form-item :label="$t('UI.维修单据号') + ':'" prop="EqRepairOrderNO">
          <el-input v-model="startRepairForm.EqRepairOrderNO" />
        </el-form-item>
        <el-form-item :label="$t('UI.设备') + ':'">
          <el-input :model-value="startRepairForm.EqName" disabled />
        </el-form-item>
        <el-form-item :label="$t('UI.故障改善对策') + ':'" prop="Solution">
          <el-input type="textarea" :autosize="{ minRows: 3 }" v-model="startRepairForm.Solution" />
        </el-form-item>
        <el-form-item :label="$t('UI.备注') + ':'">
          <el-input type="textarea" :autosize="{ minRows: 2 }" v-model="startRepairForm.Memo" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="submitStartRepair" :loading="actionLoading" class="dialog-footer-sure">{{ $t('UI.确定') }}</el-button>
          <el-button @click="startRepairVisible = false" class="dialog-footer-cancel">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog class="dialog-small" :title="orderDialogTitle" v-model="orderVisible" :close-on-click-modal="false">
      <el-form v-loading="orderLoading" label-width="120px">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.维修单据号') + ':'">
              <el-input :model-value="orderForm.EqRepairOrderNO" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.设备') + ':'">
              <el-input :model-value="orderForm.EqName" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.维修人') + ':'">
              <el-input :model-value="orderForm.AssignToName" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="orderMode === 'view' && (orderForm.RepairResult === true || orderForm.RepairResult === false)">
            <el-form-item :label="$t('UI.维修结果') + ':'">
              <el-input :model-value="orderForm.RepairResult ? $t('UI.维修成功') : $t('UI.维修失败')" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.故障改善对策') + ':'">
              <el-input type="textarea" :autosize="{ minRows: 2 }" :model-value="orderForm.Solution" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.维修描述') + ':'">
              <el-input type="textarea" :autosize="{ minRows: 2 }" :model-value="orderForm.RootCause" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="orderMode === 'confirm'">
            <el-form-item :label="$t('UI.维修结果') + ':'" required>
              <el-radio-group v-model="orderForm.RepairResult">
                <el-radio :label="true">{{ $t('UI.维修成功') }}</el-radio>
                <el-radio :label="false">{{ $t('UI.维修失败') }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button
            v-if="orderMode === 'confirm'"
            type="info"
            @click="submitConfirm"
            :loading="actionLoading"
            class="dialog-footer-sure"
          >{{ $t('UI.确定') }}</el-button>
          <el-button @click="orderVisible = false" class="dialog-footer-cancel">{{ $t('UI.取消') }}</el-button>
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
import UploadCardList from '@/components/common/UploadCardList.vue'
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/eqRepairReq'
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

const MM = '/api/MaintMgmt'
const STATUS_FILTER_ALL = 'all'
/** 列表投影：100待审核 200已审核 210处理中 220待确认 300已结案 */
const REQ_STATUSES = ['100', '200', '210', '220', '300']

export default {
  name: 'EqRepairReq',
  components: { UiColumnSettingDialog, UploadCardList },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'EQP.EqRepairReq.',
      eqClassList: [],
      eqClassTree: [],
      eqClassTreeProps: EQ_CLASS_TREE_PROPS,
      canEdit: false,
      loading: false,
      edit_loading: false,
      actionLoading: false,
      dialogTab: 'image',
      dialogName: '',
      searchData: {
        EqId: '',
        EqRepairReqNO: '',
        DataRange: null,
        PageIndex: 1,
        PageSize: 20,
      },
      tableData: [],
      ruleForm: {
        EqRepairReqNO: [{ required: true, message: this.$t('UI.请输入故障登记单号'), trigger: 'blur' }],
        EqClassId: [{ required: true, message: this.$t('UI.请选择设备分类'), trigger: 'change' }],
        EqId: [{ required: true, message: this.$t('UI.请选择设备'), trigger: 'change' }],
        EqFailureId: [{ required: true, message: this.$t('UI.请选择故障缺陷'), trigger: 'change' }],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      statusFilter: STATUS_FILTER_ALL,
      statusCountMap: {},
      loadingEdit: false,
      startRepairVisible: false,
      startRepairForm: {},
      startRepairRules: {
        EqRepairOrderNO: [{ required: true, message: this.$t('UI.请输入维修单据号'), trigger: 'blur' }],
        Solution: [{ required: true, message: this.$t('UI.请输入故障改善对策'), trigger: 'blur' }],

      },
      orderVisible: false,
      orderLoading: false,
      orderMode: 'view',
      orderForm: {},
      DeptList: [],
      activeDeptTab: '',
    }
  },
  computed: {
    searchEqSelectFilters() {
      const deptId = this.currentDeptId()
      if (!deptId) return []
      return [{ FieldName: 'DeptId', FieldValues: [deptId], Operator: 'Equals' }]
    },
    eqSelectFilters() {
      const filters = []
      if (this.formData.EqClassId) {
        filters.push({ FieldName: 'EqClassId', FieldValues: [this.formData.EqClassId], Operator: 'Equals' })
      }
      const deptId = this.currentDeptId()
      if (deptId) {
        filters.push({ FieldName: 'DeptId', FieldValues: [deptId], Operator: 'Equals' })
      }
      return filters
    },
    statusFilterTabs() {
      return [
        { value: STATUS_FILTER_ALL, label: this.$t('UI.全部') },
        { value: '100', label: this.$t('UI.待审核') },
        { value: '200', label: this.$t('UI.已审核') },
        { value: '210', label: this.$t('UI.处理中') },
        { value: '220', label: this.$t('UI.待确认') },
        { value: '300', label: this.$t('UI.已结案') },
      ]
    },
    tableHeight() {
      const base = Number(this.$store.state.maxTableHeight) || 500
      const deptOffset = this.DeptList.length > 0 ? 54 : 0
      return Math.max(base - deptOffset, 200)
    },
    orderDialogTitle() {
      return this.orderMode === 'confirm' ? this.$t('UI.确认维修结果') : this.$t('UI.查看维修记录')
    },
    canEditImage() {
      if (!this.canEdit) return false
      if (!this.formData.EqRepairReqId) return true
      return String(this.formData.EqRepairReqStatus) === '100'
    },
  },
  async mounted() {
    await this.loadColumns()
    this.searchData.DataRange = this.getDefaultDateRange()
    this.initEqClassList()
    this.loadDeptList()
  },
  methods: {
    alignToEl,
    freezeToEl,
    widthToMinPx,
    formatCell(val, col) {
      return formatCellValue(val, col, this.$moment)
    },
    statusEq(status, code) {
      return String(status) === String(code)
    },
    isStatusFilterActive(status) {
      return String(this.statusFilter) === String(status)
    },
    getStatusTabCount(status) {
      return Number(this.statusCountMap[String(status)]) || 0
    },
    toggleStatusFilter(status) {
      const key = String(status)
      if (String(this.statusFilter) === key) return
      this.statusFilter = key
      this.refreshSearch()
    },
    currentDeptId() {
      if (!this.activeDeptTab) return 0
      const id = parseInt(this.activeDeptTab, 10)
      return Number.isNaN(id) ? 0 : id
    },
    loadDeptList() {
      this.$http.post('/api/MasterData/GetDepartmentList', JSON.stringify({})).then(res => {
        if (res.status == 200) {
          this.DeptList = (res.data && res.data.Collection) || []
          if (this.DeptList.length > 0) {
            this.activeDeptTab = String(this.DeptList[0].DeptId)
          } else {
            this.activeDeptTab = ''
          }
          this.getData()
        } else {
          this.$message.error(this.resMessage(res))
          this.getData()
        }
      }).catch(() => { this.getData() })
    },
    onDeptTabChange() {
      this.searchData.PageIndex = 1
      this.searchData.EqId = ''
      this.getData()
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
    postMaintAction(action, params) {
      const qs = Object.keys(params)
        .filter(k => params[k] !== undefined && params[k] !== null)
        .map(k => `${k}=${encodeURIComponent(params[k])}`)
        .join('&')
      return this.$http.post(`${MM}/${action}?${qs}`)
    },
    getDefaultDateRange() {
      return [
        this.$moment().add(-15, 'days').format('YYYY-MM-DD'),
        this.$moment().add(15, 'days').format('YYYY-MM-DD'),
      ]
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
      this.formData.EqFailureId = ''
      this.formData.EqFailureCode = ''
      this.formData.EqFailureName = ''
      this.formData.EqFailureDesc = ''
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
    onEqFailureSelectChange(row) {
      if (!row || !row.EqFailureId) {
        this.formData.EqFailureCode = ''
        this.formData.EqFailureName = ''
        return
      }
      this.formData.EqFailureCode = row.EqFailureCode
      this.formData.EqFailureName = row.EqFailureName
    },
    latestOrder(row) {
      const orders = Array.isArray(row && row.EqRepairOrder) ? row.EqRepairOrder : []
      if (!orders.length) return null
      return [...orders].sort((a, b) => (b.EqRepairOrderId || 0) - (a.EqRepairOrderId || 0))[0]
    },
    EditVisiable(row) {
      return this.statusEq(row.EqRepairReqStatus, '100')
    },
    DeleteVisiable(row) {
      return this.statusEq(row.EqRepairReqStatus, '100')
    },
    ApproveVisiable(row) {
      return this.statusEq(row.EqRepairReqStatus, '100')
    },
    UnApproveVisiable(row) {
      return this.statusEq(row.EqRepairReqStatus, '200')
    },
    StartRepairVisiable(row) {
      return this.statusEq(row.EqRepairReqStatus, '200')
    },
    ConfirmVisiable(row) {
      return this.statusEq(row.EqRepairReqStatus, '220')
    },
    ViewOrderVisiable(row) {
      const s = String(row && row.EqRepairReqStatus)
      return s === '210' || s === '220' || s === '300'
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
      this.searchData.EqRepairReqNO = ''
      this.searchData.DataRange = this.getDefaultDateRange()
      this.statusFilter = STATUS_FILTER_ALL
      this.refreshSearch()
    },
    buildBaseFilters() {
      const filters = []
      const deptId = this.currentDeptId()
      if (deptId) {
        filters.push({ FieldName: 'EqDeptId', FieldValues: [deptId], Operator: 'Equals' })
      }
      if (this.searchData.EqId) {
        filters.push({ FieldName: 'EqId', FieldValues: [this.searchData.EqId], Operator: 'Equals' })
      }
      if (this.searchData.EqRepairReqNO) {
        filters.push({ FieldName: 'EqRepairReqNO', FieldValues: [this.searchData.EqRepairReqNO], Operator: 'Contains' })
      }
      if (this.searchData.DataRange && this.searchData.DataRange.length > 0) {
        filters.push({
          FieldName: 'CreatedAt',
          FieldValues: [this.$moment(this.searchData.DataRange[0]).format('YYYY-MM-DD')],
          Operator: 'IsGreaterThanOrEqaulTo',
        })
        filters.push({
          FieldName: 'CreatedAt',
          FieldValues: [this.$moment(this.searchData.DataRange[1]).add(1, 'day').format('YYYY-MM-DD')],
          Operator: 'IsLessThan',
        })
      }
      return filters
    },
    loadStatusCounts() {
      this.$http.post(`${MM}/GetEqRepairReqList`, JSON.stringify({
        filterConditions: this.buildBaseFilters(),
      })).then(res => {
        const map = { '100': 0, '200': 0, '210': 0, '220': 0, '300': 0 }
        if (res.status == 200) {
          const list = (res.data && res.data.Collection) || []
          list.forEach(row => {
            const key = String(row.EqRepairReqStatus)
            if (Object.prototype.hasOwnProperty.call(map, key)) map[key] += 1
          })
        }
        map[STATUS_FILTER_ALL] = REQ_STATUSES.reduce((sum, k) => sum + map[k], 0)
        this.statusCountMap = map
      }).catch(() => {
        this.statusCountMap = { [STATUS_FILTER_ALL]: 0, '100': 0, '200': 0, '210': 0, '220': 0, '300': 0 }
      })
    },
    getData() {
      const sortFilter = {
        sortConditions: [
          { FieldName: 'CreatedAt', Operator: 'DESC' },
          { FieldName: 'EqCode', Operator: 'ASC' },
        ],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize,
        },
        filterConditions: this.buildBaseFilters(),
      }
      if (this.statusFilter !== STATUS_FILTER_ALL) {
        sortFilter.filterConditions.push({
          FieldName: 'EqRepairReqStatus',
          FieldValues: [this.statusFilter],
          Operator: 'Equals',
        })
      }
      this.loading = true
      this.loadStatusCounts()
      this.$http.post(`${MM}/GetEqRepairReqList`, JSON.stringify(sortFilter)).then(res => {
        this.loading = false
        if (res.status == 200) {
          const result = res.data
          this.tableData = result.Collection || []
          this.TotalCount = result.TotalCount
        } else {
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => { this.loading = false })
    },
    prepareAttachments(sourceId) {
      return (this.formData.Attachment || [])
        .filter(f => f && f.ServerPath)
        .map(f => ({
          AttachmentId: f.AttachmentId || 0,
          SourceType: 'EqRepairReq',
          SourceId: sourceId || 0,
          ServerPath: f.ServerPath,
          FileName: f.FileName || '',
          FileType: f.FileType || '',
          ServerFileName: f.ServerFileName || '',
          Memo: f.Memo || '',
        }))
    },
    handleAdd() {
      this.canEdit = true
      this.editVisible = true
      this.dialogTab = 'image'
      this.dialogName = this.$t('UI.新增')
      this.$nextTick(() => {
        this.formData = {
          Memo: '',
          EqFailureDesc: '',
          EqRepairReqStatus: '100',
          EqClassId: '',
          Attachment: [],
        }
        this.$http.get('/api/SystemMgmt/GetOrderNo', { orderType: '1053' }).then(res => {
          if (res.status == 200) {
            this.formData.EqRepairReqNO = res.data
          }
        })
        this.$refs.formData && this.$refs.formData.resetFields()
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
      this.dialogTab = 'image'
      this.loadingEdit = true
      this.$http.get(`${MM}/GetEqRepairReqById`, { id: row.EqRepairReqId }).then(async res => {
        if (res.status != 200) {
          this.loadingEdit = false
          this.$message.error(this.resMessage(res))
          return
        }
        this.formData = res.data
        if (!Array.isArray(this.formData.Attachment)) {
          this.formData.Attachment = []
        }
        if (!this.formData.EqClassId && this.formData.EqId) {
          const eqRes = await getEqById(this.formData.EqId)
          this.loadingEdit = false
          if (eqRes.status == 200) {
            const eq = eqRes.data
            if (eq.EqClassId) this.formData.EqClassId = eq.EqClassId
            if (!this.formData.EqCode) this.formData.EqCode = eq.EqCode
            if (!this.formData.EqName) this.formData.EqName = eq.EqName
          }
        } else {
          this.loadingEdit = false
        }
        if (this.formData.EqFailureId && !this.formData.EqFailureName) {
          const failRes = await this.$http.post(`${MM}/GetEqFailureList`, JSON.stringify({
            filterConditions: [{ FieldName: 'EqFailureId', FieldValues: [this.formData.EqFailureId], Operator: 'Equals' }],
            pageCondition: { PageIndex: 1, PageSize: 1 },
          })).catch(() => null)
          if (failRes && failRes.status == 200) {
            const coll = failRes.data.Collection || []
            if (coll[0]) {
              this.formData.EqFailureCode = coll[0].EqFailureCode
              this.formData.EqFailureName = coll[0].EqFailureName
            }
          }
        }
      }).catch(() => { this.loadingEdit = false })
    },
    buildSavePayload() {
      const userId = this.$store.state.UserId
      const id = this.formData.EqRepairReqId || 0
      return {
        EqRepairReqId: id,
        EqRepairReqNO: this.formData.EqRepairReqNO || '',
        EqId: this.formData.EqId || 0,
        EqFailureId: this.formData.EqFailureId || 0,
        EqFailureDesc: this.formData.EqFailureDesc || '',
        EqRepairReqStatus: this.formData.EqRepairReqStatus || 100,
        Memo: this.formData.Memo || '',
        OpUserId: userId,
        CreatedBy: this.formData.CreatedBy || userId,
        Attachment: this.prepareAttachments(id),
      }
    },
    saveEdit() {
      this.$refs.formData.validate(valid => {
        if (!valid) return
        if (this.edit_loading) return
        const isCreate = !this.formData.EqRepairReqId
        if (isCreate) {
          this.formData.EqRepairReqStatus = 100
        }
        const payload = this.buildSavePayload()
        const url = isCreate ? `${MM}/CreateEqRepairReq` : `${MM}/UpdateEqRepairReq`
        this.edit_loading = true
        this.$http.post(url, JSON.stringify(payload)).then(res => {
          this.edit_loading = false
          if (res.status == 200) {
            this.$message.success(this.$t('UI.保存成功'))
            this.editVisible = false
            if (isCreate) this.searchData.PageIndex = 1
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        }).catch(() => { this.edit_loading = false })
      })
    },
    approve(index, row) {
      this.$confirmCheckMsg(() => {
        this.postMaintAction('ApproveEqRepairReq', { id: row.EqRepairReqId, userId: this.$store.state.UserId }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.审核成功'))
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      })
    },
    unapprove(index, row) {
      this.$confirmUnCheckMsg(() => {
        this.postMaintAction('UnApproveEqRepairReq', { id: row.EqRepairReqId, userId: this.$store.state.UserId }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.撤销审核成功'))
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      })
    },
    deleteRow(index, row) {
      this.$confirmMsg(() => {
        this.$http.get(`${MM}/DeleteEqRepairReqById`, { id: row.EqRepairReqId }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.删除成功'))
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      })
    },
    openStartRepair(index, row) {
      this.startRepairForm = {
        EqRepairReqId: row.EqRepairReqId,
        EqName: row.EqName || '',
        EqRepairOrderNO: '',
        Solution: '',
        Memo: '',
      }
      this.startRepairVisible = true
      this.$http.get('/api/SystemMgmt/GetOrderNo', { orderType: '1054' }).then(res => {
        if (res.status == 200) {
          this.startRepairForm.EqRepairOrderNO = res.data
        }
      })
      this.$nextTick(() => {
        this.$refs.startRepairForm && this.$refs.startRepairForm.clearValidate()
      })
    },
    submitStartRepair() {
      this.$refs.startRepairForm.validate(valid => {
        if (!valid) return
        if (this.actionLoading) return
        const payload = {
          EqRepairOrderNO: this.startRepairForm.EqRepairOrderNO || '',
          Solution: this.startRepairForm.Solution || '',
          Memo: this.startRepairForm.Memo || '',
          CreatedBy: this.$store.state.UserId,
        }
        this.actionLoading = true
        this.$http.post(
          `${MM}/CreateEqRepairOrder?eqRepairReqId=${this.startRepairForm.EqRepairReqId}`,
          JSON.stringify(payload)
        ).then(res => {
          this.actionLoading = false
          if (res.status == 200) {
            this.$message.success(this.$t('UI.保存成功'))
            this.startRepairVisible = false
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        }).catch(() => { this.actionLoading = false })
      })
    },
    loadOrderForRow(row) {
      const latest = this.latestOrder(row)
      if (latest && latest.EqRepairOrderId) {
        return this.$http.get(`${MM}/GetEqRepairOrderById`, { id: latest.EqRepairOrderId })
      }
      return Promise.resolve({ status: 400, data: null })
    },
    openConfirm(index, row) {
      this.orderMode = 'confirm'
      this.orderVisible = true
      this.orderLoading = true
      this.orderForm = { RepairResult: null }
      this.loadOrderForRow(row).then(res => {
        this.orderLoading = false
        if (res.status != 200 || !res.data) {
          this.$message.error(this.resMessage(res) || this.$t('UI.未找到维修单'))
          return
        }
        this.orderForm = {
          ...res.data,
          RepairResult: null,
        }
      }).catch(() => { this.orderLoading = false })
    },
    viewRepairOrder(index, row) {
      this.orderMode = 'view'
      this.orderVisible = true
      this.orderLoading = true
      this.orderForm = {}
      this.loadOrderForRow(row).then(res => {
        this.orderLoading = false
        if (res.status != 200 || !res.data) {
          this.$message.error(this.resMessage(res) || this.$t('UI.未找到维修单'))
          return
        }
        this.orderForm = res.data
      }).catch(() => { this.orderLoading = false })
    },
    submitConfirm() {
      if (this.orderForm.RepairResult !== true && this.orderForm.RepairResult !== false) {
        this.$message.warning(this.$t('UI.请选择维修结果'))
        return
      }
      if (this.actionLoading) return
      this.actionLoading = true
      this.postMaintAction('ConfirmEqRepairOrder', {
        id: this.orderForm.EqRepairOrderId,
        userId: this.$store.state.UserId,
        repairResult: this.orderForm.RepairResult,
      }).then(res => {
        this.actionLoading = false
        if (res.status == 200) {
          this.$message.success(this.$t('UI.操作成功'))
          this.orderVisible = false
          this.getData()
        } else {
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => { this.actionLoading = false })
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
.view-switch__item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.insp-status-tab-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 8px;
  background: #f56c6c;
  color: #fff;
  font-size: 11px;
  line-height: 1;
}
.area-tabs :deep(.el-tabs__header) {
  margin-bottom: 0;
}
.area-tabs :deep(.el-tabs__nav-wrap::after) {
  height: 1px;
}
.el-radio-group {
  display: flex;
  justify-content: flex-start;
  gap: 16px;
}
.el-radio {
  display: flex;
  flex-flow: row;
  margin-right: 0;
}
:deep(.el-radio__label) {
  padding-left: 10px;
}
</style>
