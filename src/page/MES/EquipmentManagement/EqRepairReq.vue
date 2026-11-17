<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.维修申请')" :showQuick="false" :popoverWidth="520" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #filters>
          <div style="margin-right:10px;display:flex;align-items:center;">
            <el-checkbox-group v-model="CheckListList" style="display:inline-block;margin-left:10px;margin-right:10px" class="chart-check">
              <el-checkbox label="100" class="checkItem-status checkItem-status-orange">{{ $t('UI.新建') }}</el-checkbox>
              <el-checkbox label="200" class="checkItem-status checkItem-status-purple">{{ $t('UI.已审核') }}</el-checkbox>
              <el-checkbox label="300" class="checkItem-status checkItem-status-blue">{{ $t('UI.维修中') }}</el-checkbox>
              <el-checkbox label="400" class="checkItem-status checkItem-status-gray">{{ $t('UI.关闭') }}</el-checkbox>
            </el-checkbox-group>
          </div>
          <div class="t-search-out1">
            <EqSelect v-model="searchData.EqId" />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.EqRepairReqNO" :placeholder="$t('UI.申请单号')" clearable />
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
              <template v-if="col.cellType === 'eqRepairReqStatus'">
                <div v-show="resolveRepairReqStatus(row)==='100'" class="tag-status tag-status-orange">{{ $t('UI.新建') }}</div>
                <div v-show="resolveRepairReqStatus(row)==='200'" class="tag-status tag-status-purple">{{ $t('UI.已审核') }}</div>
                <div v-show="resolveRepairReqStatus(row)==='300'" class="tag-status tag-status-blue">{{ $t('UI.维修中') }}</div>
                <div v-show="resolveRepairReqStatus(row)==='400'" class="tag-status tag-status-gray">{{ $t('UI.关闭') }}</div>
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
                  <el-button text class="main-operation-button" v-show="ApproveVisiable(row)" @click="approve($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.审核') }}</el-button>
                  <el-button text class="main-operation-button" v-show="UnApproveVisiable(row)" @click="unapprove($index, row)" :disabled="DisabledBtn(suffix+'UnAudit')">{{ $t('UI.撤审') }}</el-button>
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

    <el-dialog class="dialog-mini" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form v-loading="loadingEdit" ref="formData" :model="formData" label-width="120px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.申请单号') + ':'" prop="EqRepairReqNO">
              <el-input v-model="formData.EqRepairReqNO"  :disabled="!canEdit"/>
            </el-form-item>
          </el-col>
          <el-col :span="24" >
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

export default {
  name: 'EqRepairReq',
  components: { UiColumnSettingDialog },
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
        EqRepairReqNO: [{ required: true, message: this.$t('UI.请输入申请单号'), trigger: 'blur' }],
        EqClassId: [{ required: true, message: this.$t('UI.请选择设备分类'), trigger: 'change' }],
        EqId: [{ required: true, message: this.$t('UI.请选择设备'), trigger: 'change' }],
        EqFailureId: [{ required: true, message: this.$t('UI.请选择故障缺陷'), trigger: 'change' }],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      CheckListList: ['100', '200', '300', '400'],
      loadingEdit: false,
    }
  },
  computed: {
    eqSelectFilters() {
      if (!this.formData.EqClassId) return []
      return [{ FieldName: 'EqClassId', FieldValues: [this.formData.EqClassId], Operator: 'Equals' }]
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
    postMaintAction(action, params) {
      const qs = Object.keys(params).map(k => `${k}=${encodeURIComponent(params[k])}`).join('&')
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
    /** 维修中/关闭不读申请单自身，由关联最新维修单状态推导 */
    resolveRepairReqStatus(row) {
      const orders = Array.isArray(row && row.EqRepairOrder) ? row.EqRepairOrder : []
      if (orders.length) {
        const latest = [...orders].sort((a, b) => (b.EqRepairOrderId || 0) - (a.EqRepairOrderId || 0))[0]
        const os = String(latest.EqRepairOrderStatus)
        // 维修单维修中(300) → 申请单维修中；维修单完成(400) → 申请单关闭
        if (os === '300') return '300'
        if (os === '400') return '400'
        // 已有维修单但未到维修中 → 已审核
        return '200'
      }
      const s = String(row && row.EqRepairReqStatus)
      // 兼容旧库关闭=300
      if (s === '300') return '400'
      return s || '100'
    },
    EditVisiable(row) {
      return this.resolveRepairReqStatus(row) === '100'
    },
    DeleteVisiable(row) {
      return this.resolveRepairReqStatus(row) === '100'
    },
    ApproveVisiable(row) {
      return this.resolveRepairReqStatus(row) === '100'
    },
    UnApproveVisiable(row) {
      return this.resolveRepairReqStatus(row) === '200'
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
      this.CheckListList = ['100', '200', '300', '400']
      this.refreshSearch()
    },
    getData() {
      const sortFilter = {
        sortConditions: [{ FieldName: 'EqRepairReqId', Operator: 'DESC' }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize,
        },
      }
      const filters = []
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
      // 库内状态仅有 100/200/300；维修中/关闭由维修单推导，查询时放宽再前端过滤
      const wanted = this.CheckListList || []
      if (wanted.length > 0) {
        const dbStatuses = new Set()
        if (wanted.includes('100')) dbStatuses.add('100')
        if (wanted.includes('200') || wanted.includes('300') || wanted.includes('400')) {
          dbStatuses.add('200')
          dbStatuses.add('300')
        }
        filters.push({ FieldName: 'EqRepairReqStatus', FieldValues: [...dbStatuses], Operator: 'Or' })
      }
      sortFilter.filterConditions = filters
      this.loading = true
      this.$http.post(`${MM}/GetEqRepairReqList`, JSON.stringify(sortFilter)).then(res => {
        this.loading = false
        if (res.status == 200) {
          const result = res.data
          let list = result.Collection || []
          if (wanted.length > 0) {
            list = list.filter(row => wanted.includes(this.resolveRepairReqStatus(row)))
          }
          this.tableData = list
          this.TotalCount = result.TotalCount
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
          EqFailureDesc: '',
          EqRepairReqStatus: '100',
          EqClassId: '',
        }
        this.$http.get('/api/SystemMgmt/GetOrderNo', { orderType: '1053' }).then(res => {
          if (res.status == 200) {
            this.formData.EqRepairReqNO = res.data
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
      this.$http.get(`${MM}/GetEqRepairReqById`, { id: row.EqRepairReqId }).then(async res => {

        if (res.status != 200) {
          this.$message.error(this.resMessage(res))
          return
        }
        this.formData = res.data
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
      return {
        EqRepairReqId: this.formData.EqRepairReqId || 0,
        EqRepairReqNO: this.formData.EqRepairReqNO || '',
        EqId: this.formData.EqId || 0,
        EqFailureId: this.formData.EqFailureId || 0,
        EqFailureDesc: this.formData.EqFailureDesc || '',
        EqRepairReqStatus: this.formData.EqRepairReqStatus || 100,
        Memo: this.formData.Memo || '',
        OpUserId: userId,
        CreatedBy: this.formData.CreatedBy || userId,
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