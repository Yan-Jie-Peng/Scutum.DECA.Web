<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.维修单')" :showQuick="false" :popoverWidth="520" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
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
              <template v-if="col.cellType === 'eqRepairOrderStatus'">
                <div v-show="String(row.EqRepairOrderStatus)=='100'" class="tag-status tag-status-orange">{{ $t('UI.新建') }}</div>
                <div v-show="String(row.EqRepairOrderStatus)=='200'" class="tag-status tag-status-purple">{{ $t('UI.执行') }}</div>
                <div v-show="String(row.EqRepairOrderStatus)=='300'" class="tag-status tag-status-blue">{{ $t('UI.已完成') }}</div>
                <div v-show="String(row.EqRepairOrderStatus)=='400'" class="tag-status tag-status-gray">{{ $t('UI.已关闭') }}</div>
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
                  <el-button text class="main-operation-button" v-show="StartVisiable(row)" @click="start($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.启动') }}</el-button>
                  <el-button text class="main-operation-button" v-show="CompleteVisiable(row)" @click="complete($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.完成') }}</el-button>
                  <el-button text class="main-operation-button" v-show="CloseVisiable(row)" @click="closeOrder($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.关闭') }}</el-button>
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

    <el-dialog class="dialog-medium" :title="dialogName" v-model="editVisible" :close-on-click-modal="false" top="5vh">
      <el-form v-loading="loadingEdit" ref="formData" :model="formData" label-width="120px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item :label="$t('UI.维修单据号') + ':'" prop="EqRepairOrderNO">
              <el-input v-model="formData.EqRepairOrderNO" :disabled="!canEdit" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.维修申请') + ':'" prop="EqRepairReqId">
              <EqRepairReqSelect
                v-if="canEdit"
                v-model="formData.EqRepairReqId"
                :name="formData.EqRepairReqNO"
                @change="onRepairReqChange"
              />
              <el-input v-else v-model="formData.EqRepairReqNO" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.设备') + ':'">
              <el-input :model-value="formData.EqName" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.维修人') + ':'" prop="AssignTo">
              <UserSelect
                v-model="formData.AssignTo"
                :name="formData.AssignToName"
                :disabled="!canEdit"
              />
            </el-form-item>
          </el-col>
          <el-col :span="16">
            <el-form-item :label="$t('UI.根本原因') + ':'" prop="RootCause">
              <el-input type="input"  v-model="formData.RootCause" :disabled="!canEdit" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.维修结果') + ':'" prop="Solution">
              <el-input type="input"  v-model="formData.Solution" :disabled="!canEdit" />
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
import UiColumnSettingDialog from '@/components/common/UiColumnSettingDialog.vue'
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

export default {
  name: 'EqRepairOrder',
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'EQP.EqRepairOrder.',
      canEdit: false,
      loading: false,
      edit_loading: false,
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
        EqRepairReqId: [{ required: true, message: this.$t('UI.请选择维修申请单号'), trigger: 'change' }],
        AssignTo: [{ required: true, message: this.$t('UI.请选择维修人'), trigger: 'change' }],
        EqRepairOrderContent: [{ required: true, message: this.$t('UI.请输入维修说明'), trigger: 'change' }],
        RootCause: [{ required: true, message: this.$t('UI.请输入根本原因'), trigger: 'change' }],
        Solution: [{ required: true, message: this.$t('UI.请输入维修结果'), trigger: 'change' }],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      CheckListList: ['100', '200', '300'],
      loadingEdit: false,
    }
  },
  async mounted() {
    await this.loadColumns()
    this.searchData.DataRange = this.getDefaultDateRange()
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
      this.formData.EqFailureId = row.EqFailureId
     
    },
    EditVisiable(row) {
      const s = String(row.EqRepairOrderStatus)
      return s === '100' 
    },
    StartVisiable(row) {
      return String(row.EqRepairOrderStatus) === '100'
    },
    CompleteVisiable(row) {
      return String(row.EqRepairOrderStatus) === '200'
    },
    CloseVisiable(row) {
      return String(row.EqRepairOrderStatus) === '300'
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
      this.CheckListList = ['100', '200', '300']
      this.refreshSearch()
    },
    getData() {
      const sortFilter = {
        sortConditions: [{ FieldName: 'EqRepairOrderId', Operator: 'DESC' }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize,
        },
      }
      const filters = []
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
      if (this.CheckListList.length > 0) {
        filters.push({ FieldName: 'EqRepairOrderStatus', FieldValues: this.CheckListList, Operator: 'Or' })
      }
      sortFilter.filterConditions = filters
      this.loading = true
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
    handleAdd() {
      this.canEdit = true
      this.editVisible = true
      this.dialogName = this.$t('UI.新增')
      this.$nextTick(() => {
        this.formData = {
          Memo: '',
          EqRepairOrderContent: '',
          EqRepairOrderStatus: '100',
        }
        this.$http.get('/api/SystemMgmt/GetOrderNo', { orderType: '1054' }).then(res => {
          if (res.status == 200) {
            this.formData.EqRepairOrderNO = res.data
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
      this.$http.get(`${MM}/GetEqRepairOrderById`, { id: row.EqRepairOrderId }).then(res => {
        this.loadingEdit = false
        if (res.status != 200) {
          this.$message.error(this.resMessage(res))
          return
        }
        this.formData = res.data
      
      }).catch(() => { this.loadingEdit = false })
    },
    buildSavePayload() {
      const userId = this.$store.state.UserId
      const payload = JSON.parse(JSON.stringify(this.formData))
      payload.OpUserId = userId
      payload.EqId = payload.EqId || 0
      
      return payload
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
          payload.CreatedBy = this.$store.state.UserId
          payload.CreatedAt = this.$moment().format('YYYY-MM-DD HH:mm:ss')
          if (!reqId) {
            this.edit_loading = false
            this.$message.warning(this.$t('UI.请选择维修申请单号'))
            return
          }
          payload.EqRepairOrderStatus = 100
          this.$http.post(`${MM}/CreateEqRepairOrderFromReq?eqRepairReqId=${reqId}`, JSON.stringify(payload)).then(res => {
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
    start(index, row) {
      this.$confirm(this.$t('UI.确定启动维修吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t('UI.确定'),
        cancelButtonText: this.$t('UI.取消'),
        type: 'warning',
      }).then(() => {
        this.postMaintAction('StartEqRepairOrder', { id: row.EqRepairOrderId, userId: this.$store.state.UserId }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.操作成功'))
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      }).catch(() => {})
    },
    complete(index, row) {
      this.$confirm(this.$t('UI.确定完成维修吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t('UI.确定'),
        cancelButtonText: this.$t('UI.取消'),
        type: 'warning',
      }).then(() => {
        this.postMaintAction('CompleteEqRepairOrder', { id: row.EqRepairOrderId, userId: this.$store.state.UserId }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.操作成功'))
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      }).catch(() => {})
    },
    closeOrder(index, row) {
      this.$confirmCloseMsg(() => {
        this.postMaintAction('CloseEqRepairOrder', { id: row.EqRepairOrderId, userId: this.$store.state.UserId }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.操作成功'))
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