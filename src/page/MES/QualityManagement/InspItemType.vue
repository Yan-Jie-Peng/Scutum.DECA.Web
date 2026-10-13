<template>
  <div v-dialogDrag>
    <div :class="{ container: !embedded }">
      <SearchToolbar
        :title="embedded ? '' : $t('UI.项目类型')"
        v-model:quickValue="searchData.QuickKeyword"
        :showColumnSetting="!embedded"
        @apply="handleFilterApply"
        @reset="resetSearch"
        @quick-blur="handleQuickBlurSearch"
        @quick-apply="refreshSearch"
        @refresh="refreshSearch"
        @column-setting="openColumnSetting"
      >
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchData.InspItemTypeName" :placeholder="$t('UI.名称')" clearable />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
        </template>
      </SearchToolbar>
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
              <span>{{ formatCell(row[col.ColumnCode], col) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="150" fixed="right" align="center" header-align="center">
            <template #default="{ row, $index }">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.编辑') }}</el-button>
                <el-button text @click="deleteRow($index, row)" class="table-del table-btn" :disabled="DisabledBtn(suffix+'Delete')">{{ $t('UI.删除') }}</el-button>
              </div>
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
        ></el-pagination>
      </div>
    </div>

    <el-dialog class="dialog-mini" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.名称')" prop="InspItemTypeName">
              <el-input v-model="formData.InspItemTypeName" autocomplete="off" :placeholder="$t('UI.请输入名称')"></el-input>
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
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/inspItemType'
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
  name: 'InspItemType',
  components: { UiColumnSettingDialog },
  props: {
    /** 嵌套在其它弹窗内时使用固定高度，避免撑满整页 */
    embedded: { type: Boolean, default: false },
  },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'QCM.InspItemType.',
      canEdit: false,
      loading: false,
      edit_loading: false,
      dialogName: this.$t('UI.项目类型'),
      searchData: {
        QuickKeyword: '',
        InspItemTypeName: '',
        PageIndex: 1,
        PageSize: 20,
      },
      tableData: [],
      ruleForm: {
        InspItemTypeName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: 'change' },
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
    }
  },
  computed: {
    tableHeight() {
      return this.embedded ? 400 : this.$store.state.maxTableHeight
    },
  },
  async mounted() {
    await this.loadColumns()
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
      this.columns = sortForTable(this.allColumns.filter((c) => c.IsVisible !== false))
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
    refreshSearch() {
      this.searchData.PageIndex = 1
      this.getData()
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = ''
      this.refreshSearch()
    },
    handleQuickBlurSearch() {
      this.searchData.InspItemTypeName = ''
      this.refreshSearch()
    },
    resetSearch() {
      this.searchData.InspItemTypeName = ''
      this.refreshSearch()
    },
    getData() {
      const sortFilter = {
        sortConditions: [
          { FieldName: 'InspItemTypeName', Operator: 'ASC' },
        ],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize,
        },
      }
      const filters = []
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== '') {
        filters.push({
          FieldName: 'InspItemTypeName',
          FieldValues: [this.searchData.QuickKeyword],
          Operator: 'Contains',
        })
      } else if (this.searchData.InspItemTypeName && this.searchData.InspItemTypeName !== '') {
        filters.push({
          FieldName: 'InspItemTypeName',
          FieldValues: [this.searchData.InspItemTypeName],
          Operator: 'Contains',
        })
      }
      sortFilter.filterConditions = filters
      this.loading = true
      this.$http
        .post('/api/QualityMgmt/GetInspItemTypeList', JSON.stringify(sortFilter))
        .then((res) => {
          this.loading = false
          if (res.status === 200) {
            const result = res.data || {}
            this.TotalCount = result.TotalCount || 0
            this.tableData = result.Collection || []
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
        .catch(() => {
          this.loading = false
        })
    },
    deleteRow(index, row) {
      const doc = this
      doc.$confirmMsg(function () {
        doc.$http.get('/api/QualityMgmt/DeleteInspItemTypeById', { id: row.InspItemTypeId }).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t('UI.删除成功'))
            doc.getData()
            doc.$emit('updateList')
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      })
    },
    handleEdit(index, row) {
      this.canEdit = true
      this.dialogName = this.$t('UI.编辑')
      this.editVisible = true
      this.edit_loading = false
      this.$nextTick(() => {
        this.formData = JSON.parse(JSON.stringify(row))
      })
    },
    saveEdit() {
      const doc = this
      this.$refs.form.validate((valid) => {
        if (!valid) return
        const url = doc.formData.InspItemTypeId
          ? '/api/QualityMgmt/UpdateInspItemType'
          : '/api/QualityMgmt/CreateInspItemType'
        if (this.edit_loading) return
        this.edit_loading = true
        doc.$http.post(url, JSON.stringify(doc.formData)).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t('UI.保存成功'))
            doc.editVisible = false
            doc.edit_loading = false
            if (!doc.formData.InspItemTypeId) {
              doc.searchData.PageIndex = 1
            }
            doc.getData()
            doc.$emit('updateList')
          } else {
            this.edit_loading = false
            doc.$message.error(doc.resMessage(res))
          }
        }).catch(() => {
          this.edit_loading = false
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
    handleAdd() {
      this.canEdit = true
      this.editVisible = true
      this.edit_loading = false
      this.dialogName = this.$t('UI.新增')
      this.formData = {
        InspItemTypeName: '',
      }
      this.$nextTick(() => {
        this.$refs.form && this.$refs.form.clearValidate()
      })
    },
  },
}
</script>

<style scoped>
</style>
