<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.保养单')" :showQuick="false" :popoverWidth="520" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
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
          <div class="t-search-out1" style="width:180px">
            <el-cascader
              v-model="searchData.EqClassId"
              :options="eqClassTree"
              :props="eqClassTreeProps"
              filterable
              clearable
              :placeholder="$t('UI.设备分类')"
              style="width:100%"
            />
          </div>
          <div class="t-search-out1">
            <EqSelect v-model="searchData.EqId" :filters="searchEqSelectFilters" />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.OrderNO" :placeholder="$t('UI.单据号')" clearable />
          </div>
          <div class="t-search-out1">
            <el-date-picker v-model="searchData.DataRange" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" style="width:100%" @change="changeDate" />
          </div>
        </template>
        <template #actions>
          <el-button
            class="add-action-btn"
            :loading="batchAuditLoading"
            :disabled="DisabledBtn(suffix+'Audit')"
            @click="batchAudit"
          >{{ $t('UI.批量审核') }}</el-button>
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
        <el-table
          :height="tableHeight"
          :data="tableData"
          border
          ref="multipleTable"
          header-cell-class-name="table-header"
          v-loading="loading"
          row-key="EqMaintOrderId"
          @selection-change="handleSelectionChange"
        >
          <el-table-column
            type="selection"
            width="45"
            align="center"
            :selectable="(row) => AuditVisiable(row)"
          />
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
              <template v-if="col.cellType === 'eqMaintOrderStatus'">
                <div v-show="statusEq(row.EqMaintOrderStatus, '100')" class="tag-status tag-status-orange">{{ $t('UI.等待') }}</div>
                <div v-show="statusEq(row.EqMaintOrderStatus, '200')" class="tag-status tag-status-purple">{{ $t('UI.作业中') }}</div>
                <div v-show="statusEq(row.EqMaintOrderStatus, '300')" class="tag-status tag-status-blue">{{ $t('UI.待审核') }}</div>
                <div v-show="statusEq(row.EqMaintOrderStatus, '400')" class="tag-status tag-status-green">{{ $t('UI.已审核') }}</div>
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
                  <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t('UI.删除') }}</el-button>
                  <el-button text class="main-operation-button" v-show="SubmitVisiable(row)" @click="submitFromList($index, row)" :disabled="DisabledBtn(suffix+'Submit')">{{ $t('UI.提交') }}</el-button>
                  <el-button text class="main-operation-button" v-show="UnSubmitVisiable(row)" @click="unSubmit($index, row)" :disabled="DisabledBtn(suffix+'UnSubmit')">{{ $t('UI.撤销') }}</el-button>
                  <el-button text class="main-operation-button" v-show="AuditVisiable(row)" @click="audit($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.审核') }}</el-button>
                  <el-button text class="main-operation-button" v-show="UnAuditVisiable(row)" @click="unAudit($index, row)" :disabled="DisabledBtn(suffix+'UnAudit')">{{ $t('UI.撤审') }}</el-button>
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
              <el-input v-model="formData.OrderNO" :disabled="!canEditHeader || !!formData.EqMaintOrderId" />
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
                :disabled="!canEditHeader || !!formData.EqMaintOrderId"
                style="width:100%"
                @change="changeEqClass"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.维保规格书') + ':'" prop="EqMaintSpecId">
              <el-select
                v-if="canEditHeader && !formData.EqMaintOrderId"
                v-model="formData.EqMaintSpecId"
                filterable
                clearable
                :disabled="!formData.EqClassId"
                :placeholder="$t('UI.请选择')"
                style="width:100%"
                @change="onEqMaintSpecChange"
              >
                <el-option v-for="item in EqMaintSpecList" :key="item.EqMaintSpecId" :value="item.EqMaintSpecId" :label="formatEqMaintSpecOption(item)"></el-option>
              </el-select>
              <el-input v-else :model-value="eqMaintSpecDisplay" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.设备') + ':'" prop="EqId">
              <EqSelect
                v-if="canEditHeader && !formData.EqMaintOrderId"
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
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" :autosize="{ minRows: 2 }" v-model="formData.Memo" :disabled="!canEditHeader" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs v-model="dialogTab">
        <el-tab-pane :label="$t('UI.保养项目')" name="detail">
          <el-table v-loading="loadingEdit" :data="formData.EqMaintOrderDetail" class="table" header-cell-class-name="table-header" :max-height="350" border>
            <el-table-column prop="EqMaintItemSn" :label="$t('UI.序号')" width="70" />
            <el-table-column prop="EqMaintItemName" :label="$t('UI.保养项目')" min-width="120" />
            <el-table-column prop="MaintStandard" :label="$t('UI.维护标准')" min-width="120" show-overflow-tooltip />
            <el-table-column prop="EstHours" :label="$t('UI.预估时间')" width="90" />
            <el-table-column prop="ToolMaterialDesc" :label="$t('UI.工具物料描述')" min-width="120" show-overflow-tooltip />
            <!-- 新建时结果不落库，仅展示规程参数 -->
            <el-table-column v-if="showResultColumns" prop="IsDone" :label="$t('UI.保养结果')" width="200" align="center">
              <template #default="scope">
                <el-radio-group v-model="scope.row.IsDone" size="small" :disabled="!canEditResult">
                  <el-radio :label="true" ><span style="color:green">{{ $t('UI.已完成') }}</span></el-radio>
                  <el-radio :label="false"><span style="color:red">{{ $t('UI.未完成') }}</span></el-radio>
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
        <el-tab-pane :label="$t('UI.图样资料')" name="image">
          <el-row>
            <UploadCardList :disabled="!canEditImage" v-model:fileList="formData.Attachment" />
            <el-col v-if="!(formData.Attachment && formData.Attachment.length) && !canEditImage">{{ $t('UI.暂无拍照信息') }}</el-col>
          </el-row>
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t('UI.暂存') }}</el-button>
          <el-button type="primary" @click="submitEdit" :loading="edit_loading" v-if="canEdit && formData.EqMaintOrderId && canSubmitStatus(formData.EqMaintOrderStatus)" :disabled="DisabledBtn(suffix+'Submit')">{{ $t('UI.提交') }}</el-button>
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
import UploadCardList from '@/components/common/UploadCardList.vue'
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/eqMaintOrder'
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

export default {
  name: 'EqMaintOrder',
  components: { UiColumnSettingDialog, UploadCardList },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'EQP.EqMaintOrder.',
      eqClassList: [],
      eqClassTree: [],
      eqClassTreeProps: EQ_CLASS_TREE_PROPS,
      EqMaintSpecList: [],
      canEdit: false,
      loading: false,
      edit_loading: false,
      dialogTab: 'detail',
      dialogName: '',
      searchData: {
        EqClassId: null,
        EqId: '',
        OrderNO: '',
        DataRange: null,
        PageIndex: 1,
        PageSize: 20,
      },
      tableData: [],
      ruleForm: {
        EqClassId: [{ required: true, message: this.$t('UI.请选择设备分类'), trigger: 'change' }],
        OrderNO: [{ required: true, message: this.$t('UI.请输入保养单号'), trigger: 'change' }],
        PlanDate: [{ required: true, message: this.$t('UI.请选择保养单日期'), trigger: 'change' }],
        EqId: [{ required: true, message: this.$t('UI.请选择设备'), trigger: 'change' }],
        EqMaintSpecId: [{ required: true, message: this.$t('UI.请选择保养规程'), trigger: 'change' }],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      statusFilter: STATUS_FILTER_ALL,
      statusCountMap: {},
      loadingEdit: false,
      DeptList: [],
      activeDeptTab: '',
      multipleSelection: [],
      batchAuditLoading: false,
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
        { value: '100', label: this.$t('UI.等待') },
        { value: '200', label: this.$t('UI.作业中') },
        { value: '300', label: this.$t('UI.待审核') },
        { value: '400', label: this.$t('UI.已审核') },
      ]
    },
    orderStatus() {
      return String(this.formData.EqMaintOrderStatus || '100')
    },
    tableHeight() {
      const base = Number(this.$store.state.maxTableHeight) || 500
      const deptOffset = this.DeptList.length > 0 ? 54 : 0
      return Math.max(base - deptOffset, 200)
    },
    canEditHeader() {
      return this.canEdit && this.isWorkableStatus(this.orderStatus)
    },
    canEditResult() {
      return this.canEdit && !!this.formData.EqMaintOrderId && this.isWorkableStatus(this.orderStatus)
    },
    canEditImage() {
      return this.canEdit && this.isWorkableStatus(this.orderStatus)
    },
    /** 新建时结果列不展示，只展示规程参数 */
    showResultColumns() {
      return !!this.formData.EqMaintOrderId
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
    eqMaintSpecDisplay() {
      const item = (this.EqMaintSpecList || []).find(s => s.EqMaintSpecId == this.formData.EqMaintSpecId)
      if (item) return this.formatEqMaintSpecOption(item)
      const name = this.formData.EqMaintSpecName || ''
      const ver = this.formData.EqMaintSpecVersion || ''
      return ver ? `${name} (${ver})` : name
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
    isWorkableStatus(status) {
      const s = String(status)
      return s === '100' || s === '200'
    },
    canSubmitStatus(status) {
      return this.isWorkableStatus(status)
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
    buildBaseFilters() {
      const filters = []
      const deptId = this.currentDeptId()
      if (deptId) {
        filters.push({ FieldName: 'EqDeptId', FieldValues: [deptId], Operator: 'Equals' })
      }
      if (this.searchData.EqClassId) {
        filters.push({ FieldName: 'EqClassId', FieldValues: [this.searchData.EqClassId], Operator: 'Equals' })
      }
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
      return filters
    },
    loadStatusCounts() {
      const sortFilter = {
        filterConditions: this.buildBaseFilters(),
      }
      this.$http.post(`${MM}/GetEqMaintOrderList`, JSON.stringify(sortFilter)).then(res => {
        const map = { '100': 0, '200': 0, '300': 0, '400': 0 }
        if (res.status == 200) {
          const list = (res.data && res.data.Collection) || []
          list.forEach(row => {
            const key = String(row.EqMaintOrderStatus)
            if (Object.prototype.hasOwnProperty.call(map, key)) map[key] += 1
          })
        }
        map[STATUS_FILTER_ALL] = map['100'] + map['200'] + map['300'] + map['400']
        this.statusCountMap = map
      }).catch(() => {
        this.statusCountMap = { [STATUS_FILTER_ALL]: 0, '100': 0, '200': 0, '300': 0, '400': 0 }
      })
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
      this.clearTableSelection()
      this.getData()
    },
    handleSelectionChange(val) {
      this.multipleSelection = val || []
    },
    clearTableSelection() {
      this.multipleSelection = []
      if (this.$refs.multipleTable) this.$refs.multipleTable.clearSelection()
    },
    batchAudit() {
      const targets = (this.multipleSelection || []).filter((r) => this.AuditVisiable(r))
      if (!targets.length) {
        this.$message.warning(this.$t('UI.请选择需要审核的订单'))
        return
      }
      this.$confirm(
        this.$t('UI.确定批量审核吗？'),
        this.$t('UI.提示'),
        {
          confirmButtonText: this.$t('UI.继续'),
          cancelButtonText: this.$t('UI.取消'),
          type: 'warning',
        }
      ).then(async () => {
        this.batchAuditLoading = true
        let ok = 0
        let fail = 0
        try {
          for (const row of targets) {
            try {
              const res = await this.$http.post(
                `${MM}/ReviewEqMaintOrder?id=` + row.EqMaintOrderId + '&userId=' + this.$store.state.UserId
              )
              if (res.status == 200) ok++
              else {
                fail++
                this.$message.error(this.resMessage(res))
              }
            } catch (_e) {
              fail++
            }
          }
          if (ok) {
            this.$message.success(this.$t('UI.审核成功') + '：' + ok + (fail ? '，失败：' + fail : ''))
          } else if (fail) {
            this.$message.error(this.$t('UI.操作失败'))
          }
          this.clearTableSelection()
          this.getData()
        } finally {
          this.batchAuditLoading = false
        }
      }).catch(() => { })
    },
    applyStartedFields(payload) {
      const data = { ...payload }
      data.StartedBy = this.$store.state.UserId
      if (!data.StartedAt) {
        data.StartedAt = this.$moment().format('YYYY-MM-DD HH:mm:ss')
      }
      delete data.OperatorId
      delete data.OperatorName
      delete data.CompletedAt
      delete data.ClosedAt
      return data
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
    formatEqMaintSpecOption(item) {
      return [item.EqMaintSpecCode, item.EqMaintSpecName, item.EqMaintSpecVersion].filter(Boolean).join('-')
    },
    getEqMaintSpecList() {
      if (!this.formData.EqClassId) {
        this.EqMaintSpecList = []
        return
      }
      const sortFilter = {
        filterConditions: [
          { FieldName: 'EqMaintSpecStatus', FieldValues: ['300'], Operator: 'Equals' },
          { FieldName: 'EqClassId', FieldValues: [this.formData.EqClassId], Operator: 'Equals' },
        ],
      }
      this.$http.post(`${MM}/GetEqMaintSpecList`, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          this.EqMaintSpecList = res.data.Collection || []
          if (this.EqMaintSpecList.length === 1 && !this.formData.EqMaintSpecId) {
            this.formData.EqMaintSpecId = this.EqMaintSpecList[0].EqMaintSpecId
            this.onEqMaintSpecChange(this.formData.EqMaintSpecId)
          }
        } else {
          this.EqMaintSpecList = []
        }
      }).catch(() => { this.EqMaintSpecList = [] })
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
      this.formData.EqMaintSpecId = ''
      this.formData.EqMaintSpecName = ''
      this.formData.EqMaintSpecVersion = ''
      this.formData.EqMaintOrderDetail = []
      this.EqMaintSpecList = []
      this.getEqMaintSpecList()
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
    onEqMaintSpecChange(specId) {
      if (!specId) {
        this.formData.EqMaintSpecName = ''
        this.formData.EqMaintSpecVersion = ''
        this.formData.EqMaintOrderDetail = []
        return
      }
      const item = (this.EqMaintSpecList || []).find(s => s.EqMaintSpecId == specId)
      if (item) {
        this.formData.EqMaintSpecName = item.EqMaintSpecName
        this.formData.EqMaintSpecVersion = item.EqMaintSpecVersion
      }
      this.selectEqMaintSpec(specId)
    },
    selectEqMaintSpec(specId) {
      if (!specId) {
        this.formData.EqMaintOrderDetail = []
        return
      }
      this.$http.get(`${MM}/GetEqMaintSpecById`, { id: specId }).then(res => {
        if (res.status == 200) {
          const spec = res.data
          this.formData.EqMaintSpecName = spec.EqMaintSpecName
          this.formData.EqMaintSpecVersion = spec.EqMaintSpecVersion
          this.formData.EqMaintOrderDetail = (spec.EqMaintItem || []).map(item => ({
            EqMaintOrderDetailId: 0,
            EqMaintOrderId: 0,
            EqMaintItemId: item.EqMaintItemId,
            EqMaintItemSn: item.EqMaintItemSn,
            EqMaintItemName: item.EqMaintItemName,
            MaintStandard: item.MaintStandard,
            EstHours: item.EstHours,
            ToolMaterialDesc: item.ToolMaterialDesc,
            IsDone: false,
            Remark: '',
          }))
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
    mergeSpecFieldsToDetail(specItems) {
      const list = Array.isArray(this.formData.EqMaintOrderDetail) ? this.formData.EqMaintOrderDetail : []
      list.forEach(detail => {
        const spec = (specItems || []).find(s => s.EqMaintItemId == detail.EqMaintItemId)
        if (!spec) return
        detail.EqMaintItemSn = spec.EqMaintItemSn
        detail.EqMaintItemName = spec.EqMaintItemName
        detail.MaintStandard = spec.MaintStandard
        detail.EstHours = spec.EstHours
        detail.ToolMaterialDesc = spec.ToolMaterialDesc
      })
    },
    EditVisiable(row) {
      return this.isWorkableStatus(row.EqMaintOrderStatus)
    },
    DeleteVisiable(row) {
      return this.isWorkableStatus(row.EqMaintOrderStatus)
    },
    SubmitVisiable(row) {
      return this.canSubmitStatus(row.EqMaintOrderStatus)
    },
    UnSubmitVisiable(row) {
      return this.statusEq(row.EqMaintOrderStatus, '300')
    },
    AuditVisiable(row) {
      return this.statusEq(row.EqMaintOrderStatus, '300')
    },
    UnAuditVisiable(row) {
      return this.statusEq(row.EqMaintOrderStatus, '400')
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
      this.searchData.EqClassId = null
      this.searchData.EqId = ''
      this.searchData.OrderNO = ''
      this.searchData.DataRange = this.getDefaultDateRange()
      this.statusFilter = STATUS_FILTER_ALL
      this.refreshSearch()
    },
    getData() {
      const sortFilter = {
        sortConditions: [
          { FieldName: 'PlanDate', Operator: 'DESC' },
          { FieldName: 'EqCode', Operator: 'ASC' },
        ],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize,
        },
      }
      const filters = this.buildBaseFilters()
      if (this.statusFilter && this.statusFilter !== STATUS_FILTER_ALL) {
        filters.push({ FieldName: 'EqMaintOrderStatus', FieldValues: [this.statusFilter], Operator: 'Equals' })
      }
      sortFilter.filterConditions = filters
      this.loading = true
      this.loadStatusCounts()
      this.$http.post(`${MM}/GetEqMaintOrderList`, JSON.stringify(sortFilter)).then(res => {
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
          SourceType: 'EqMaintOrder',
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
      this.dialogTab = 'detail'
      this.dialogName = this.$t('UI.新增')
      this.$nextTick(() => {
        this.formData = {
          Memo: '',
          EqMaintOrderDetail: [],
          Attachment: [],
          PlanDate: this.$moment().format('YYYY-MM-DD'),
          EqMaintOrderStatus: '100',
          EqClassId: '',
        }
        this.$http.get('/api/SystemMgmt/GetOrderNo', { orderType: '1052' }).then(res => {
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
      this.dialogTab = 'detail'
      this.loadingEdit = true
      const id = row.EqMaintOrderId
      this.$http.get(`${MM}/GetEqMaintOrderById`, { id }).then(async res => {
        this.loadingEdit = false
        if (res.status != 200) {
          this.$message.error(this.resMessage(res))
          return
        }
        this.formData = res.data
        if (!Array.isArray(this.formData.EqMaintOrderDetail)) {
          this.formData.EqMaintOrderDetail = []
        }
        if (!Array.isArray(this.formData.Attachment)) {
          this.formData.Attachment = []
        }
        this.formData.EqMaintOrderDetail.forEach(d => {
          if (d.Remark == null) d.Remark = ''
        })
        if (!this.formData.EqClassId && this.formData.EqId) {
          const eqRes = await getEqById(this.formData.EqId)
          if (eqRes.status == 200) {
            const eq = eqRes.data
            if (eq.EqClassId) this.formData.EqClassId = eq.EqClassId
            if (!this.formData.EqCode) this.formData.EqCode = eq.EqCode
            if (!this.formData.EqName) this.formData.EqName = eq.EqName
          }
        }
        if (this.formData.EqMaintSpecId) {
          const specRes = await this.$http.get(`${MM}/GetEqMaintSpecById`, { id: this.formData.EqMaintSpecId })
          if (specRes.status == 200) {
            this.formData.EqMaintSpecVersion = specRes.data.EqMaintSpecVersion
            this.mergeSpecFieldsToDetail(specRes.data.EqMaintItem)
          }
        }
        this.getEqMaintSpecList()
      }).catch(() => { this.loadingEdit = false })
    },
    buildSavePayload() {
      const payload = JSON.parse(JSON.stringify(this.formData))
      if (Array.isArray(payload.EqMaintOrderDetail)) {
        payload.EqMaintOrderDetail = payload.EqMaintOrderDetail.map(d => ({
          EqMaintOrderDetailId: d.EqMaintOrderDetailId || 0,
          EqMaintOrderId: d.EqMaintOrderId || payload.EqMaintOrderId || 0,
          EqMaintItemId: d.EqMaintItemId || 0,
          EqMaintItemSn: d.EqMaintItemSn,
          EqMaintItemName: d.EqMaintItemName,
          IsDone: !!d.IsDone,
          Remark: d.Remark || '',
        }))
      }
      payload.Attachment = this.prepareAttachments(payload.EqMaintOrderId || 0)
      return payload
    },
    validateMaintDetailsRequired(details) {
      const list = details || []
      for (let i = 0; i < list.length; i++) {
        if (!list[i].IsDone) {
          this.$message.warning(this.$t('UI.明细第') + (i + 1) + this.$t('UI.行') + '，' + this.$t('UI.保养结果') + this.$t('UI.未完成'))
          return false
        }
      }
      return true
    },
    doCreateOrder() {
      const payload = {
        OrderNO: this.formData.OrderNO,
        PlanDate: this.formData.PlanDate,
        EqId: this.formData.EqId,
        EqMaintSpecId: this.formData.EqMaintSpecId,
        Memo: this.formData.Memo || '',
        CreatedBy: this.$store.state.UserId,
        CreatedAt: this.$moment().format('YYYY-MM-DD HH:mm:ss'),
        Attachment: this.prepareAttachments(0),
      }
      this.edit_loading = true
      return this.$http.post(`${MM}/CreateEqMaintOrder`, JSON.stringify(payload)).then(res => {
        this.edit_loading = false
        if (res.status == 200) {
          this.$message.success(this.$t('UI.暂存成功'))
          this.editVisible = false
          this.searchData.PageIndex = 1
          this.getData()
          return true
        }
        this.$message.error(this.resMessage(res))
        return false
      }).catch(() => { this.edit_loading = false; return false })
    },
    doUpdateOrder() {
      const payload = this.applyStartedFields(this.buildSavePayload())
      this.edit_loading = true
      return this.$http.post(`${MM}/UpdateEqMaintOrder`, JSON.stringify(payload)).then(res => {
        this.edit_loading = false
        if (res.status == 200) return true
        this.$message.error(this.resMessage(res))
        return false
      }).catch(() => { this.edit_loading = false; return false })
    },
    doSubmitOrder(entity) {
      const payload = this.applyStartedFields({
        ...this.buildSavePayloadFromEntity(entity),
        Attachment: this.prepareAttachmentsFromEntity(entity),
      })
      this.edit_loading = true
      return this.$http.post(`${MM}/SubmitEqMaintOrder`, JSON.stringify(payload)).then(res => {
        this.edit_loading = false
        if (res.status == 200) return true
        this.$message.error(this.resMessage(res))
        return false
      }).catch(() => { this.edit_loading = false; return false })
    },
    buildSavePayloadFromEntity(entity) {
      const payload = JSON.parse(JSON.stringify(entity))
      if (Array.isArray(payload.EqMaintOrderDetail)) {
        payload.EqMaintOrderDetail = payload.EqMaintOrderDetail.map(d => ({
          EqMaintOrderDetailId: d.EqMaintOrderDetailId || 0,
          EqMaintOrderId: d.EqMaintOrderId || payload.EqMaintOrderId || 0,
          EqMaintItemId: d.EqMaintItemId || 0,
          EqMaintItemSn: d.EqMaintItemSn,
          EqMaintItemName: d.EqMaintItemName,
          IsDone: !!d.IsDone,
          Remark: d.Remark || '',
        }))
      }
      return payload
    },
    prepareAttachmentsFromEntity(entity) {
      return (entity.Attachment || [])
        .filter(f => f && f.ServerPath)
        .map(f => ({
          AttachmentId: f.AttachmentId || 0,
          SourceType: 'EqMaintOrder',
          SourceId: entity.EqMaintOrderId || 0,
          ServerPath: f.ServerPath,
          FileName: f.FileName || '',
          FileType: f.FileType || '',
          ServerFileName: f.ServerFileName || '',
          Memo: f.Memo || '',
        }))
    },
    saveEdit() {
      this.$refs.formData.validate(valid => {
        if (!valid) return
        if (this.edit_loading) return
        if (!this.formData.EqMaintOrderId) {
          this.doCreateOrder()
          return
        }
        this.doUpdateOrder().then(ok => {
          if (!ok) return
          this.$message.success(this.$t('UI.暂存成功'))
          this.editVisible = false
          this.getData()
        })
      })
    },
    submitEdit() {
      this.$refs.formData.validate(valid => {
        if (!valid) return
        if (this.edit_loading) return
        if (!this.formData.EqMaintOrderId) {
          this.$message.warning(this.$t('UI.请先暂存'))
          return
        }
        if (!this.canSubmitStatus(this.formData.EqMaintOrderStatus)) {
          this.$message.warning(this.$t('UI.当前状态不可提交'))
          return
        }
        if (!this.validateMaintDetailsRequired(this.formData.EqMaintOrderDetail)) return
        this.$confirm(this.$t('UI.确定提交吗？'), this.$t('UI.提示'), {
          confirmButtonText: this.$t('UI.确定'),
          cancelButtonText: this.$t('UI.取消'),
          type: 'warning',
        }).then(async () => {
          const ok = await this.doSubmitOrder(this.formData)
          if (!ok) return
          this.$message.success(this.$t('UI.操作成功'))
          this.editVisible = false
          this.getData()
        }).catch(() => { })
      })
    },
    submitFromList(index, row) {
      this.$confirm(this.$t('UI.确定提交吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t('UI.确定'),
        cancelButtonText: this.$t('UI.取消'),
        type: 'warning',
      }).then(() => {
        this.$http.get(`${MM}/GetEqMaintOrderById`, { id: row.EqMaintOrderId }).then(async res => {
          if (res.status != 200) {
            this.$message.error(this.resMessage(res))
            return
          }
          const data = res.data || {}
          const details = Array.isArray(data.EqMaintOrderDetail) ? data.EqMaintOrderDetail : []
          if (!this.validateMaintDetailsRequired(details)) return
          const ok = await this.doSubmitOrder({ ...data, EqMaintOrderDetail: details })
          if (!ok) return
          this.$message.success(this.$t('UI.操作成功'))
          this.getData()
        })
      }).catch(() => { })
    },
    unSubmit(index, row) {
      this.$confirm(this.$t('UI.确定撤销吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t('UI.确定'),
        cancelButtonText: this.$t('UI.取消'),
        type: 'warning',
      }).then(() => {
        this.$http.post(`${MM}/UnSubmitEqMaintOrder?id=` + row.EqMaintOrderId + '&userId=' + this.$store.state.UserId).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.操作成功'))
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      }).catch(() => { })
    },
    audit(index, row) {
      this.$confirm(this.$t('UI.确定审核吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t('UI.确定'),
        cancelButtonText: this.$t('UI.取消'),
        type: 'warning',
      }).then(() => {
        this.$http.post(`${MM}/ReviewEqMaintOrder?id=` + row.EqMaintOrderId + '&userId=' + this.$store.state.UserId).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.操作成功'))
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      }).catch(() => { })
    },
    unAudit(index, row) {
      this.$confirm(this.$t('UI.确定撤审吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t('UI.确定'),
        cancelButtonText: this.$t('UI.取消'),
        type: 'warning',
      }).then(() => {
        this.$http.post(`${MM}/UnReviewEqMaintOrder?id=` + row.EqMaintOrderId + '&userId=' + this.$store.state.UserId).then(res => {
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
        this.$http.get(`${MM}/DeleteEqMaintOrderById`, { id: row.EqMaintOrderId }).then(res => {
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