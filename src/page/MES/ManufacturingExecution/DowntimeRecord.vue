<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar
        :title="$t('UI.停线记录')"
        v-model:quickValue="searchData.QuickKeyword"
        :showColumnSetting="true"
        @apply="handleFilterApply"
        @reset="resetSearch"
        @quick-blur="handleQuickBlurSearch"
        @quick-apply="refreshSearch"
        @refresh="refreshSearch"
        @column-setting="openColumnSetting"
      >
        <template #filters>
          <!-- <div class="t-search-out1" style="width:140px">
            <el-select v-model="searchData.IsScheduled" filterable clearable :placeholder="$t('UI.计划内/外')">
              <el-option :value="true" :label="$t('UI.计划内')" />
              <el-option :value="false" :label="$t('UI.计划外')" />
            </el-select>
          </div> -->
          <div class="t-search-out1" style="width:160px">
            <el-select
              v-model="searchData.WorkCenterId"
              filterable
              clearable
              :placeholder="$t('UI.生产中心')"
            >
              <el-option
                v-for="item in areaWorkCenterList"
                :key="item.WorkCenterId"
                :value="item.WorkCenterId"
                :label="item.WorkCenterName"
              />
            </el-select>
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix + 'Add')">
            {{ $t('UI.添加') }}
          </el-button>
        </template>
      </SearchToolbar>

      <el-tabs v-if="AreaList.length > 0" v-model="activeAreaId" @tab-change="onAreaTabChange">
        <el-tab-pane
          v-for="area in AreaList"
          :key="area.AreaId"
          :label="area.AreaName"
          :name="String(area.AreaId)"
        />
      </el-tabs>

      <div class="table-main" :style="{ height: tableHeight + 'px' }">
        <el-table
          :height="tableHeight"
          :data="tableData"
          border
          header-cell-class-name="table-header"
          v-loading="loading"
        >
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
              <template v-if="col.cellType === 'downtimeStatus'">
                <div
                  class="tag-status"
                  :class="row.ClosedBy == null ? 'tag-status-downtime-open' : 'tag-status-gray'"
                >
                  {{ row.ClosedBy == null ? $t('UI.停线中') : $t('UI.已结束') }}
                </div>
              </template>
              <span v-else-if="col.cellType === 'isScheduled'">
                {{ row.IsScheduled ? $t('UI.计划内') : $t('UI.计划外') }}
              </span>
              <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" fixed="right" width="60" header-align="center" align="center">
            <template #default="{ row }">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button
                    text
                    class="main-operation-button"
                    @click="handleView(row)"
                    :disabled="DisabledBtn(suffix + 'View')"
                  >{{ $t('UI.查看') }}</el-button>
                  <el-button
                    text
                    class="main-operation-button"
                    v-show="row.ClosedBy == null"
                    @click="handleClose(row)"
                    :disabled="DisabledBtn(suffix + 'Edit')"
                  >{{ $t('UI.结束停线') }}</el-button>
                  <el-button
                    text
                    class="main-operation-button"
                    @click="handleDelete(row)"
                    :disabled="DisabledBtn(suffix + 'Delete')"
                  >{{ $t('UI.删除') }}</el-button>
                </template>
                <div class="table-set-btn">
                  <el-button icon="el-icon-setting" text style="font-size:16px;" />
                </div>
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="searchData.PageIndex"
          :page-sizes="[20, 30, 40, 50]"
          :page-size="searchData.PageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="TotalCount"
        />
      </div>
    </div>

    <el-dialog
      class="dialog-mini"
      draggable
      :append-to-body="false"
      :title="dialogName"
      v-model="editVisible"
      :close-on-click-modal="false"
    >
      <el-form ref="formRef" :model="formData" label-width="120px" :rules="ruleForm">
        <el-form-item :label="$t('UI.生产中心')" prop="WorkCenterId">
          <el-select
            v-model="formData.WorkCenterId"
            filterable
            clearable
            :placeholder="$t('UI.请选择')"
            :disabled="!isAddMode"
            style="width:100%"
          >
            <el-option
              v-for="item in areaWorkCenterList"
              :key="item.WorkCenterId"
              :value="item.WorkCenterId"
              :label="item.WorkCenterName"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('UI.计划内/外')" prop="IsScheduled">
          <el-radio-group v-model="formData.IsScheduled" :disabled="dialogMode !== 'add'">
            <el-radio :label="true">{{ $t('UI.计划内') }}</el-radio>
            <el-radio :label="false">{{ $t('UI.计划外') }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item :label="$t('UI.开始停线时间')" prop="BeginAt">
          <el-date-picker
            v-model="formData.BeginAt"
            type="datetime"
            format="YYYY-MM-DD HH:mm"
            value-format="YYYY-MM-DD HH:mm"
            :placeholder="$t('UI.请选择')"
            :disabled="!isAddMode"
            style="width:100%"
          />
        </el-form-item>
        <el-form-item v-if="dialogMode === 'view'" :label="$t('UI.开始停线人')">
          <el-input v-model="formData.CreateUserName" disabled />
        </el-form-item>
        <el-form-item :label="$t('UI.停线原因')" prop="DowntimeReason">
          <el-input
            v-model="formData.DowntimeReason"
            type="textarea"
            :autosize="{ minRows: 2, maxRows: 4 }"
            :placeholder="$t('UI.输入文本')"
            :disabled="dialogMode === 'view'"
          />
        </el-form-item>
          <el-form-item :label="$t('UI.结束停线时间')" v-if="dialogMode != 'add'">
            <el-date-picker
            v-model="formData.EndAt"
            type="datetime"
            format="YYYY-MM-DD HH:mm"
            value-format="YYYY-MM-DD HH:mm"
            :placeholder="$t('UI.请选择')"
            :disabled="dialogMode != 'close'"
            style="width:100%"
          />
          </el-form-item>
          <el-form-item v-if="dialogMode === 'view'" :label="$t('UI.结束停线人')">
            <el-input v-model="formData.CloseUserName" disabled />
          </el-form-item>
          <el-form-item :label="$t('UI.备注')">
            <el-input
              v-model="formData.Memo"
              type="textarea"
              :autosize="{ minRows: 2, maxRows: 4 }"
              :placeholder="$t('UI.输入文本')"
              :disabled="dialogMode !== 'add'"
            />
          </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button
            v-if="dialogMode === 'add'"
            type="info"
            class="dialog-footer-sure"
            :loading="edit_loading"
            @click="saveAdd"
          >{{ $t('UI.确定') }}</el-button>
          <el-button
            v-if="dialogMode === 'close'"
            type="info"
            class="dialog-footer-sure"
            :loading="edit_loading"
            @click="saveClose"
          >{{ $t('UI.结束停线') }}</el-button>
          <el-button class="dialog-footer-cancel" @click="editVisible = false">{{ $t('UI.取消') }}</el-button>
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
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/downtimeRcd'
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

export default {
  name: 'DowntimeRecord',
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'WOM.LineStopRecord.',
      loading: false,
      edit_loading: false,
      editVisible: false,
      dialogMode: 'add', // add | view | close
      dialogName: '',
      AreaList: [],
      WorkCenterList: [],
      activeAreaId: '',
      tableData: [],
      TotalCount: 0,
      searchData: {
        QuickKeyword: '',
        WorkCenterId: '',
        IsScheduled: '',
        PageIndex: 1,
        PageSize: 20,
      },
      formData: {},
      ruleForm: {
        WorkCenterId: [{ required: true, message: this.$t('UI.请选择生产中心'), trigger: 'change' }],
        IsScheduled: [{ required: true, message: this.$t('UI.请选择计划内/外'), trigger: 'change' }],
        DowntimeReason: [{ required: true, message: this.$t('UI.请输入停线原因'), trigger: 'blur' }],
      },
    }
  },
  computed: {
    tableHeight() {
      const offset = this.AreaList.length > 0 ? 54 : 0
      return this.$store.state.maxTableHeight - offset
    },
    areaWorkCenterList() {
      if (!this.activeAreaId) return []
      return (this.WorkCenterList || []).filter(
        (a) => String(a.AreaId) === String(this.activeAreaId)
      )
    },
    isAddMode() {
      return this.dialogMode === 'add'
    },
  },
  async mounted() {
    await this.loadColumns()
    await Promise.all([this.initAreaList(), this.initWorkCenterList()])
    if (this.AreaList.length > 0) {
      this.activeAreaId = String(this.AreaList[0].AreaId)
    }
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
    initAreaList() {
      return new Promise((resolve) => {
        const sortFilter = {
          sortConditions: [{ FieldName: 'SortNo', Operator: 'ASC' }],
          filterConditions: [
          { FieldName: 'HasWorkCenter', FieldValues: [true], Operator: 'Equals' },
            {
              FieldName: 'SiteId',
              FieldValues: [this.$store.state.defaultSiteId],
              Operator: 'Equals',
            },
          ],
        }
        this.$http
          .post('/api/FactoryModel/GetAreaList', JSON.stringify(sortFilter))
          .then((res) => {
            if (res.status == 200) {
              this.AreaList = res.data.Collection || []
            }
            resolve()
          })
          .catch(() => resolve())
      })
    },
    initWorkCenterList() {
      return new Promise((resolve) => {
        this.$http
          .post('/api/FactoryModel/GetWorkCenterList', JSON.stringify({}))
          .then((res) => {
            if (res.status == 200) {
              this.WorkCenterList = res.data.Collection || []
            }
            resolve()
          })
          .catch(() => resolve())
      })
    },
    onAreaTabChange() {
      this.searchData.WorkCenterId = ''
      this.searchData.PageIndex = 1
      this.getData()
    },
    refreshSearch() {
      this.searchData.PageIndex = 1
      this.getData()
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = ''
      this.refreshSearch()
    },
    handleQuickBlurSearch() {
      this.searchData.WorkCenterId = ''
      this.searchData.IsScheduled = ''
      this.refreshSearch()
    },
    resetSearch() {
      this.searchData.WorkCenterId = ''
      this.searchData.IsScheduled = ''
      this.refreshSearch()
    },
    getData() {
      if (!this.activeAreaId && this.AreaList.length > 0) return
      const filters = []
      if (this.activeAreaId) {
        filters.push({
          FieldName: 'AreaId',
          FieldValues: [this.activeAreaId],
          Operator: 'Equals',
        })
      }
      if (this.searchData.WorkCenterId) {
        filters.push({
          FieldName: 'WorkCenterId',
          FieldValues: [this.searchData.WorkCenterId],
          Operator: 'Equals',
        })
      }
      if (this.searchData.IsScheduled === true || this.searchData.IsScheduled === false) {
        filters.push({
          FieldName: 'IsScheduled',
          FieldValues: [String(this.searchData.IsScheduled)],
          Operator: 'Equals',
        })
      }
      if (this.searchData.QuickKeyword) {
        filters.push({
          FieldName: 'DowntimeReason',
          FieldValues: [this.searchData.QuickKeyword],
          Operator: 'Contains',
        })
      }
      const sortFilter = {
        sortConditions: [{ FieldName: 'BeginAt', Operator: 'DESC' }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize,
        },
        filterConditions: filters,
      }
      this.loading = true
      this.$http
        .post('/api/OrderMgmt/GetDowntimeRcdList', JSON.stringify(sortFilter))
        .then((res) => {
          this.loading = false
          if (res.status == 200) {
            this.TotalCount = res.data.TotalCount
            this.tableData = res.data.Collection || []
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
        .catch(() => {
          this.loading = false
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
    handleAdd() {
      if (!this.activeAreaId) {
        this.$message.warning(this.$t('UI.请选择区域'))
        return
      }
      if (!this.areaWorkCenterList.length) {
        this.$message.warning(this.$t('UI.没有生产中心'))
        return
      }
      this.dialogMode = 'add'
      this.dialogName = this.$t('UI.添加')
      this.edit_loading = false
      this.editVisible = true
      this.$nextTick(() => {
        this.formData = {
          IsScheduled: true,
          BeginAt:this.$moment().format('YYYY-MM-DD HH:mm'),
          DowntimeReason: '',
          Memo: '',
        }
        this.$refs.formRef && this.$refs.formRef.resetFields()
      })
    },
    handleView(row) {
      this.dialogMode = 'view'
      this.dialogName = this.$t('UI.查看')
      this.edit_loading = false
      this.editVisible = true
      this.$http.get('/api/OrderMgmt/GetDowntimeRcdById', { id: row.Id }).then((res) => {
        if (res.status == 200) {
          this.formData = Object.assign({}, res.data)
        } else {
          this.$message.error(this.resMessage(res))
          this.formData = Object.assign({}, row)
        }
      })
    },
    handleClose(row) {
      this.dialogMode = 'close'
      this.dialogName = this.$t('UI.结束停线')
      this.edit_loading = false
      this.editVisible = true
      this.formData=JSON.parse(JSON.stringify(row))
      this.formData.EndAt=this.$moment().format('YYYY-MM-DD HH:mm')
      this.formData.ClosedBy=this.$store.state.UserId
      this.formData.CloseUserName=this.$store.state.UserName
    },
    handleDelete(row) {
      const doc = this
      doc.$confirmMsg(function () {
        doc.$http.get('/api/OrderMgmt/DeleteDowntimeRcdById', { id: row.Id }).then((res) => {
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.删除成功'))
            doc.getData()
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      })
    },
    saveAdd() {
      this.$refs.formRef.validate((valid) => {
        if (!valid) return
        if (this.edit_loading) return
        this.edit_loading = true
        const payload = {
          WorkCenterId: this.formData.WorkCenterId,
          CreatedBy: this.$store.state.UserId,
          IsScheduled: !!this.formData.IsScheduled,
          DowntimeReason: this.formData.DowntimeReason || '',
          Memo: this.formData.Memo || '',
          BeginAt: this.formData.BeginAt, // 当前后端 Create 忽略此字段，固定 Now
        }
        this.$http
          .post('/api/OrderMgmt/CreateDowntimeRcd', JSON.stringify(payload))
          .then((res) => {
            if (res.status == 200) {
              this.$message.success(this.$t('UI.保存成功'))
              this.editVisible = false
              this.getData()
            } else {
              this.edit_loading = false
              this.$message.error(this.resMessage(res))
            }
          })
          .catch(() => {
            this.edit_loading = false
          })
      })
    },
    saveClose() {
      this.$refs.formRef.validate((valid) => {
        if (!valid) return
        if (this.edit_loading) return
        this.edit_loading = true
        // 后端 Find(entity.WorkCenterId) 按主键查，故传记录 Id
        const payload =this.formData
        this.$http
          .post('/api/OrderMgmt/CloseDowntimeRcd', JSON.stringify(payload))
          .then((res) => {
            if (res.status == 200) {
              this.$message.success(this.$t('UI.保存成功'))
              this.editVisible = false
              this.getData()
            } else {
              this.edit_loading = false
              this.$message.error(this.resMessage(res))
            }
          })
          .catch(() => {
            this.edit_loading = false
          })
      })
    },
  },
}
</script>

<style scoped>
.tag-status-downtime-open {
  background: var(--color-status-red);
}
</style>
