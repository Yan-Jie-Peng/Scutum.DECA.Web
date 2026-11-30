<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.维修单')" :showQuick="false" :popoverWidth="520" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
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
            <el-input v-model="searchData.EqRepairOrderNO" :placeholder="$t('UI.维修单据号')" clearable />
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
              <template v-if="col.cellType === 'eqRepairOrderStatus'">
                <div v-show="statusEq(row.EqRepairOrderStatus, '100')" class="tag-status tag-status-orange">{{ $t('UI.待审核') }}</div>
                <div v-show="statusEq(row.EqRepairOrderStatus, '150')" class="tag-status tag-status-purple">{{ $t('UI.已审核') }}</div>
                <div v-show="statusEq(row.EqRepairOrderStatus, '200')" class="tag-status tag-status-blue">{{ $t('UI.维修中') }}</div>
                <div v-show="statusEq(row.EqRepairOrderStatus, '300')" class="tag-status tag-status-cyan">{{ $t('UI.待确认') }}</div>
                <div v-show="statusEq(row.EqRepairOrderStatus, '400')" class="tag-status tag-status-green">{{ $t('UI.已完成') }}</div>
              </template>
              <template v-else-if="col.cellType === 'eqRepairResult' || col.ColumnCode === 'RepairResult'">
                <span v-if="row.RepairResult === true">{{ $t('UI.维修成功') }}</span>
                <span v-else-if="row.RepairResult === false">{{ $t('UI.维修失败') }}</span>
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
                  <el-button text class="main-operation-button" v-show="StartVisiable(row)" @click="start($index, row)" :disabled="DisabledBtn(suffix+'Start')">{{ $t('UI.开始维修') }}</el-button>
                  <el-button text class="main-operation-button" v-show="CompleteVisiable(row)" @click="openComplete($index, row)" :disabled="DisabledBtn(suffix+'Complete')">{{ $t('UI.结束维修') }}</el-button>
                  <el-button text class="main-operation-button" v-show="ConfirmVisiable(row)" @click="openConfirm($index, row)" :disabled="DisabledBtn(suffix+'Confirm')">{{ $t('UI.确认维修结果') }}</el-button>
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
          <el-col :span="12">
            <el-form-item :label="$t('UI.维修单据号') + ':'" prop="EqRepairOrderNO">
              <el-input v-model="formData.EqRepairOrderNO" :disabled="!canEditHeader" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.故障登记') + ':'" prop="EqRepairReqId">
              <EqRepairReqSelect
                v-if="canEditHeader && !formData.EqRepairOrderId"
                v-model="formData.EqRepairReqId"
                :name="formData.EqRepairReqNO"
                :placeholder="'UI.故障登记'"
                @change="onRepairReqChange"
              />
              <el-input v-else v-model="formData.EqRepairReqNO" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.设备') + ':'">
              <el-input :model-value="formData.EqName" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="formData.AssignToName || formData.AssignTo">
            <el-form-item :label="$t('UI.维修人') + ':'">
              <el-input :model-value="formData.AssignToName" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.故障改善对策') + ':'" prop="Solution">
              <el-input type="textarea" :autosize="{ minRows: 2 }" v-model="formData.Solution" :disabled="!canEditHeader" />
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="formData.EqRepairOrderId">
            <el-form-item :label="$t('UI.维修描述') + ':'">
              <el-input type="textarea" :autosize="{ minRows: 2 }" v-model="formData.RootCause" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="formData.RepairResult === true || formData.RepairResult === false">
            <el-form-item :label="$t('UI.维修结果') + ':'">
              <el-input :model-value="formData.RepairResult ? $t('UI.维修成功') : $t('UI.维修失败')" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" :autosize="{ minRows: 2 }" v-model="formData.Memo" :disabled="!canEditHeader" />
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
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEditHeader" class="dialog-footer-sure">{{ $t('UI.确定') }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog class="dialog-mini" :title="$t('UI.结束维修')" v-model="completeVisible" :close-on-click-modal="false">
      <el-form label-width="100px">
        <el-form-item :label="$t('UI.维修描述') + ':'">
          <el-input type="textarea" :autosize="{ minRows: 3 }" v-model="completeForm.RootCause" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="submitComplete" :loading="actionLoading" class="dialog-footer-sure">{{ $t('UI.确定') }}</el-button>
          <el-button @click="completeVisible = false" class="dialog-footer-cancel">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog class="dialog-small" :title="$t('UI.确认维修结果')" v-model="confirmVisible" :close-on-click-modal="false">
      <el-form v-loading="confirmLoading" label-width="120px">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.维修单据号') + ':'">
              <el-input :model-value="confirmForm.EqRepairOrderNO" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.设备') + ':'">
              <el-input :model-value="confirmForm.EqName" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.维修人') + ':'">
              <el-input :model-value="confirmForm.AssignToName" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.故障改善对策') + ':'">
              <el-input type="textarea" :autosize="{ minRows: 2 }" :model-value="confirmForm.Solution" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.维修描述') + ':'">
              <el-input type="textarea" :autosize="{ minRows: 2 }" :model-value="confirmForm.RootCause" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.维修结果') + ':'" required>
              <el-radio-group v-model="confirmForm.RepairResult">
                <el-radio :label="true">{{ $t('UI.维修成功') }}</el-radio>
                <el-radio :label="false">{{ $t('UI.维修失败') }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="submitConfirm" :loading="actionLoading" class="dialog-footer-sure">{{ $t('UI.确定') }}</el-button>
          <el-button @click="confirmVisible = false" class="dialog-footer-cancel">{{ $t('UI.取消') }}</el-button>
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
import UiColumnSettingDialog from '@/components/common/UiColumnSettingDialog.vue'
import UploadCardList from '@/components/common/UploadCardList.vue'
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/eqRepairOrder'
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
/** 100待审核 150已审核 200维修中 300待确认 400已完成 */
const ORDER_STATUSES = ['100', '150', '200', '300', '400']

export default {
  name: 'EqRepairOrder',
  components: { UiColumnSettingDialog, UploadCardList },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'EQP.EqRepairOrder.',
      dialogTab: 'image',
      canEdit: false,
      loading: false,
      edit_loading: false,
      actionLoading: false,
      dialogName: '',
      searchData: {
        EqId: '',
        EqRepairOrderNO: '',
        DataRange: null,
        PageIndex: 1,
        PageSize: 20,
      },
      tableData: [],
      ruleForm: {
        EqRepairOrderNO: [{ required: true, message: this.$t('UI.请输入维修单据号'), trigger: 'change' }],
        EqRepairReqId: [{ required: true, message: this.$t('UI.请选择故障登记单号'), trigger: 'change' }],
        Solution: [{ required: true, message: this.$t('UI.请输入故障改善对策'), trigger: 'blur' }],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      statusFilter: STATUS_FILTER_ALL,
      statusCountMap: {},
      loadingEdit: false,
      completeVisible: false,
      completeForm: { EqRepairOrderId: 0, RootCause: '' },
      confirmVisible: false,
      confirmLoading: false,
      confirmForm: {},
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
    statusFilterTabs() {
      return [
        { value: STATUS_FILTER_ALL, label: this.$t('UI.全部') },
        { value: '100', label: this.$t('UI.待审核') },
        { value: '150', label: this.$t('UI.已审核') },
        { value: '200', label: this.$t('UI.维修中') },
        { value: '300', label: this.$t('UI.待确认') },
        { value: '400', label: this.$t('UI.已完成') },
      ]
    },
    tableHeight() {
      const base = Number(this.$store.state.maxTableHeight) || 500
      const deptOffset = this.DeptList.length > 0 ? 54 : 0
      return Math.max(base - deptOffset, 200)
    },
    canEditHeader() {
      if (!this.canEdit) return false
      if (!this.formData.EqRepairOrderId) return true
      return this.statusEq(this.formData.EqRepairOrderStatus, '100')
    },
    canEditImage() {
      return this.canEditHeader
    },
  },
  async mounted() {
    await this.loadColumns()
    this.searchData.DataRange = this.getDefaultDateRange()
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
    onRepairReqChange(row) {
      if (!row || !row.EqRepairReqId) {
        this.formData.EqRepairReqNO = ''
        this.formData.EqId = ''
        this.formData.EqCode = ''
        this.formData.EqName = ''
        return
      }
      this.formData.EqRepairReqNO = row.EqRepairReqNO
      this.formData.EqId = row.EqId
      this.formData.EqCode = row.EqCode
      this.formData.EqName = row.EqName
    },
    EditVisiable(row) {
      return this.statusEq(row.EqRepairOrderStatus, '100')
    },
    DeleteVisiable(row) {
      return this.statusEq(row.EqRepairOrderStatus, '100')
    },
    ApproveVisiable(row) {
      return this.statusEq(row.EqRepairOrderStatus, '100')
    },
    UnApproveVisiable(row) {
      return this.statusEq(row.EqRepairOrderStatus, '150')
    },
    StartVisiable(row) {
      return this.statusEq(row.EqRepairOrderStatus, '150')
    },
    CompleteVisiable(row) {
      return this.statusEq(row.EqRepairOrderStatus, '200')
    },
    ConfirmVisiable(row) {
      return this.statusEq(row.EqRepairOrderStatus, '300')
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
      this.searchData.EqRepairOrderNO = ''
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
      if (this.searchData.EqRepairOrderNO) {
        filters.push({ FieldName: 'EqRepairOrderNO', FieldValues: [this.searchData.EqRepairOrderNO], Operator: 'Contains' })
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
      this.$http.post(`${MM}/GetEqRepairOrderList`, JSON.stringify({
        filterConditions: this.buildBaseFilters(),
      })).then(res => {
        const map = { '100': 0, '150': 0, '200': 0, '300': 0, '400': 0 }
        if (res.status == 200) {
          const list = (res.data && res.data.Collection) || []
          list.forEach(row => {
            const key = String(row.EqRepairOrderStatus)
            if (Object.prototype.hasOwnProperty.call(map, key)) map[key] += 1
          })
        }
        map[STATUS_FILTER_ALL] = ORDER_STATUSES.reduce((sum, k) => sum + map[k], 0)
        this.statusCountMap = map
      }).catch(() => {
        this.statusCountMap = { [STATUS_FILTER_ALL]: 0, '100': 0, '150': 0, '200': 0, '300': 0, '400': 0 }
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
          FieldName: 'EqRepairOrderStatus',
          FieldValues: [this.statusFilter],
          Operator: 'Equals',
        })
      }
      this.loading = true
      this.loadStatusCounts()
      this.$http.post(`${MM}/GetEqRepairOrderList`, JSON.stringify(sortFilter)).then(res => {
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
    prepareAttachments(sourceId) {
      return (this.formData.Attachment || [])
        .filter(f => f && f.ServerPath)
        .map(f => ({
          AttachmentId: f.AttachmentId || 0,
          SourceType: 'EqRepairOrder',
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
          Solution: '',
          EqRepairOrderStatus: '100',
          Attachment: [],
        }
        this.$http.get('/api/SystemMgmt/GetOrderNo', { orderType: '1054' }).then(res => {
          if (res.status == 200) {
            this.formData.EqRepairOrderNO = res.data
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
      this.$http.get(`${MM}/GetEqRepairOrderById`, { id: row.EqRepairOrderId }).then(res => {
        this.loadingEdit = false
        if (res.status != 200) {
          this.$message.error(this.resMessage(res))
          return
        }
        this.formData = res.data || {}
        if (!Array.isArray(this.formData.Attachment)) {
          this.formData.Attachment = []
        }
      }).catch(() => { this.loadingEdit = false })
    },
    buildSavePayload() {
      const id = this.formData.EqRepairOrderId || 0
      return {
        EqRepairOrderId: id,
        EqRepairOrderNO: this.formData.EqRepairOrderNO || '',
        EqRepairReqId: this.formData.EqRepairReqId || 0,
        Solution: this.formData.Solution || '',
        Memo: this.formData.Memo || '',
        CreatedBy: this.formData.CreatedBy || this.$store.state.UserId,
        EqRepairOrderStatus: this.formData.EqRepairOrderStatus || 100,
        Attachment: this.prepareAttachments(id),
      }
    },
    saveEdit() {
      this.$refs.formData.validate(valid => {
        if (!valid) return
        if (this.edit_loading) return
        const isCreate = !this.formData.EqRepairOrderId
        const payload = this.buildSavePayload()
        this.edit_loading = true
        if (isCreate) {
          const reqId = payload.EqRepairReqId
          if (!reqId) {
            this.edit_loading = false
            this.$message.warning(this.$t('UI.请选择故障登记单号'))
            return
          }
          this.$http.post(`${MM}/CreateEqRepairOrder?eqRepairReqId=${reqId}`, JSON.stringify(payload)).then(res => {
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
        } else {
          this.$http.post(`${MM}/UpdateEqRepairOrder`, JSON.stringify(payload)).then(res => {
            this.edit_loading = false
            if (res.status == 200) {
              this.$message.success(this.$t('UI.保存成功'))
              this.editVisible = false
              this.getData()
            } else {
              this.$message.error(this.resMessage(res))
            }
          }).catch(() => { this.edit_loading = false })
        }
      })
    },
    deleteRow(index, row) {
      this.$confirmMsg(() => {
        this.$http.get(`${MM}/DeleteEqRepairOrderById`, { id: row.EqRepairOrderId }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.删除成功'))
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      })
    },
    approve(index, row) {
      this.$confirmCheckMsg(() => {
        this.postMaintAction('ApproveEqRepairOrder', { id: row.EqRepairOrderId, userId: this.$store.state.UserId }).then(res => {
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
        this.postMaintAction('UnApproveEqRepairOrder', { id: row.EqRepairOrderId, userId: this.$store.state.UserId }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.撤销审核成功'))
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      })
    },
    start(index, row) {
      this.$confirm(this.$t('UI.确定开始维修吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t('UI.确定'),
        cancelButtonText: this.$t('UI.取消'),
        type: 'warning',
      }).then(() => {
        this.postMaintAction('StartEqRepairOrder', {
          id: row.EqRepairOrderId,
          userId: this.$store.state.UserId,
        }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.操作成功'))
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      }).catch(() => { })
    },
    openComplete(index, row) {
      this.completeForm = {
        EqRepairOrderId: row.EqRepairOrderId,
        RootCause: row.RootCause || '',
      }
      this.completeVisible = true
    },
    submitComplete() {
      if (this.actionLoading) return
      this.actionLoading = true
      this.postMaintAction('CompleteEqRepairOrder', {
        id: this.completeForm.EqRepairOrderId,
        userId: this.$store.state.UserId,
        rootCause: this.completeForm.RootCause || '',
      }).then(res => {
        this.actionLoading = false
        if (res.status == 200) {
          this.$message.success(this.$t('UI.操作成功'))
          this.completeVisible = false
          this.getData()
        } else {
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => { this.actionLoading = false })
    },
    openConfirm(index, row) {
      this.confirmVisible = true
      this.confirmLoading = true
      this.confirmForm = { RepairResult: null }
      this.$http.get(`${MM}/GetEqRepairOrderById`, { id: row.EqRepairOrderId }).then(res => {
        this.confirmLoading = false
        if (res.status != 200) {
          this.$message.error(this.resMessage(res))
          return
        }
        this.confirmForm = {
          ...(res.data || {}),
          RepairResult: null,
        }
      }).catch(() => { this.confirmLoading = false })
    },
    submitConfirm() {
      if (this.confirmForm.RepairResult !== true && this.confirmForm.RepairResult !== false) {
        this.$message.warning(this.$t('UI.请选择维修结果'))
        return
      }
      if (this.actionLoading) return
      this.actionLoading = true
      this.postMaintAction('ConfirmEqRepairOrder', {
        id: this.confirmForm.EqRepairOrderId,
        userId: this.$store.state.UserId,
        repairResult: this.confirmForm.RepairResult,
      }).then(res => {
        this.actionLoading = false
        if (res.status == 200) {
          this.$message.success(this.$t('UI.操作成功'))
          this.confirmVisible = false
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
