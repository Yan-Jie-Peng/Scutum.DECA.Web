<template>
  <div v-dialogDrag>
    <div>
      <SearchToolbar
        :title="$t('UI.字典')"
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
          <div class="t-search-out1">
            <el-input v-model="searchData.DictionaryCode" :placeholder="$t('UI.字典编码')" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.DictionaryName" :placeholder="$t('UI.字典名称')" clearable />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix + 'Add')">
            {{ $t('UI.添加') }}
          </el-button>
        </template>
      </SearchToolbar>

      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table
          :height="$store.state.maxTableHeight"
          :data="tableData"
          border
          ref="multipleTable"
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
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <span>{{ formatCell(row[col.ColumnCode], col) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="150" align="center" header-align="center" fixed="right">
            <template #default="{ row, $index }">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix + 'Edit')">{{ $t('UI.编辑') }}</el-button>
                <el-button text @click="handleDelete($index, row)" class="table-del table-btn" :disabled="DisabledBtn(suffix + 'Delete')">{{ $t('UI.删除') }}</el-button>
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
        />
      </div>
    </div>

    <el-dialog class="dialog-mini" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.字典分类')">
              <el-select v-model="formData.DictionaryIndexId" filterable clearable :placeholder="$t('UI.请选择')" disabled>
                <el-option
                  v-for="item in DictionaryIndexList"
                  :key="item.DictionaryIndexId"
                  :value="item.DictionaryIndexId"
                  :label="item.DictionaryIndexName || item.DictionaryIndexCode"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.字典编码')" prop="DictionaryCode">
              <el-input v-model="formData.DictionaryCode" :placeholder="$t('UI.输入文本')" maxlength="50" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.字典名称')" prop="DictionaryName">
              <el-input v-model="formData.DictionaryName" :placeholder="$t('UI.输入文本')" maxlength="50" />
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
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/dictionary'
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
  name: 'DictionaryList',
  components: { UiColumnSettingDialog },
  props: {
    DictionaryIndexId: {
      required: true
    },
    DictionaryIndexList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'SYS.Dictionary.',
      canEdit: false,
      loading: false,
      edit_loading: false,
      dialogName: '',
      searchData: {
        QuickKeyword: '',
        DictionaryCode: '',
        DictionaryName: '',
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      TotalCount: 0,
      editVisible: false,
      formData: {},
      ruleForm: {
        DictionaryCode: [
          { required: true, message: this.$t('UI.请输入字典编码'), trigger: 'change' }
        ],
        DictionaryName: [
          { required: true, message: this.$t('UI.请输入字典名称'), trigger: 'change' }
        ]
      }
    }
  },
  async mounted() {
    await this.loadColumns()
  },
  watch: {
    DictionaryIndexId: {
      immediate: true,
      handler(val) {
        if (val !== '' && val != null) {
          this.searchData.PageIndex = 1
          this.getData()
        }
      }
    }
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
    refreshSearch() {
      this.searchData.PageIndex = 1
      this.getData()
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = ''
      this.refreshSearch()
    },
    handleQuickBlurSearch() {
      this.searchData.DictionaryCode = ''
      this.searchData.DictionaryName = ''
      this.refreshSearch()
    },
    resetSearch() {
      this.searchData.DictionaryCode = ''
      this.searchData.DictionaryName = ''
      this.refreshSearch()
    },
    getData() {
      if (this.DictionaryIndexId === '' || this.DictionaryIndexId == null) return
      const sortFilter = {
        sortConditions: [
          { FieldName: 'DictionaryCode', Operator: 'ASC' }
        ],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        },
        filterConditions: [
          {
            FieldName: 'DictionaryIndexId',
            FieldValues: [this.DictionaryIndexId],
            Operator: 'Equals'
          }
        ]
      }
      if (!(this.searchData.QuickKeyword && this.searchData.QuickKeyword !== '')) {
        if (this.searchData.DictionaryCode) {
          sortFilter.filterConditions.push({
            FieldName: 'DictionaryCode',
            FieldValues: [this.searchData.DictionaryCode],
            Operator: 'Contains'
          })
        }
        if (this.searchData.DictionaryName) {
          sortFilter.filterConditions.push({
            FieldName: 'DictionaryName',
            FieldValues: [this.searchData.DictionaryName],
            Operator: 'Contains'
          })
        }
      }
      this.loading = true
      // 字典列表接口：后台待实现
      this.$http.post('/api/SystemMgmt/GetDictionaryList', JSON.stringify(sortFilter)).then((res) => {
        this.loading = false
        if (res.status === 200) {
          this.tableData = (res.data && res.data.Collection) || []
          this.TotalCount = (res.data && res.data.TotalCount) || 0
        } else {
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => {
        this.loading = false
      })
    },
    handleAdd() {
      this.canEdit = true
      this.edit_loading = false
      this.dialogName = this.$t('UI.新增')
      this.editVisible = true
      this.formData = {
        DictionaryIndexId: this.DictionaryIndexId,
        DictionaryCode: '',
        DictionaryName: ''
      }
      this.$nextTick(() => {
        this.$refs.form && this.$refs.form.clearValidate()
      })
    },
    handleEdit(index, row) {
      this.canEdit = true
      this.edit_loading = false
      this.dialogName = this.$t('UI.编辑')
      this.editVisible = true
      this.$nextTick(() => {
        this.formData = JSON.parse(JSON.stringify(row))
        this.$refs.form && this.$refs.form.clearValidate()
      })
    },
    handleDelete(index, row) {
      const doc = this
      doc.$confirmMsg(function () {
        // 字典删除接口：后台待实现
        doc.$http.get('/api/SystemMgmt/DeleteDictionaryById', { id: row.DictionaryId }).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t('UI.删除成功'))
            doc.getData()
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      })
    },
    saveEdit() {
      this.$refs.form.validate((valid) => {
        if (!valid) return
        if (this.edit_loading) return
        this.edit_loading = true
        const url = this.formData.DictionaryId
          ? '/api/SystemMgmt/UpdateDictionary'
          : '/api/SystemMgmt/CreateDictionary'
        // 字典新增/更新接口：后台待实现
        this.$http.post(url, JSON.stringify(this.formData)).then((res) => {
          this.edit_loading = false
          if (res.status === 200) {
            this.$message.success(this.$t('UI.保存成功'))
            this.editVisible = false
            if (!this.formData.DictionaryId) {
              this.searchData.PageIndex = 1
            }
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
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
    }
  }
}
</script>

<style scoped>
</style>
