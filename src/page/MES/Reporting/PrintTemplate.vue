<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.打印模板')" :popoverWidth="480" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchData.PrintTemplateName" :placeholder="$t('UI.模板名称')" clearable />
          </div>
          <div class="t-search-out1">
            <el-select v-model="searchData.DataSourceName" :placeholder="$t('UI.数据源')" filterable clearable style="width: 100%">
              <el-option v-for="item in dataSourceList" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix + 'Add')">{{ $t('UI.添加') }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border header-cell-class-name="table-header" v-loading="loading">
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
              <span v-if="col.cellType === 'fileName'">{{ formatFileName(row) }}</span>
              <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="200" align="center" header-align="center" fixed="right">
            <template #default="scope">
              <div class="table-set-btn">
                <el-button text class="table-btn" @click="handleEdit(scope.row)" :disabled="DisabledBtn(suffix + 'Edit')">{{ $t('UI.编辑') }}</el-button>
                <el-button text class="table-btn" @click="handleDownload(scope.row)" :disabled="!scope.row.ServerPath || DisabledBtn(suffix + 'View')">{{ $t('UI.下载') }}</el-button>
                <el-button text class="table-del table-btn" @click="handleDelete(scope.row)" :disabled="DisabledBtn(suffix + 'Delete')">{{ $t('UI.删除') }}</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
      </div>
    </div>

    <el-dialog class="dialog-medium" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="110px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.模板名称') + ':'" prop="PrintTemplateName">
              <el-input v-model="formData.PrintTemplateName" autocomplete="off" :placeholder="$t('UI.请输入文本')" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.数据源') + ':'" prop="DataSourceName">
              <el-select v-model="formData.DataSourceName" :placeholder="$t('UI.请选择')" filterable style="width: 100%">
                <el-option v-for="item in dataSourceList" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input v-model="formData.Memo" type="textarea" autosize autocomplete="off" :placeholder="$t('UI.输入备注')" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.模板文件') + ':'">
              <div>
                <div v-if="currentFileName" style="margin-bottom: 8px; color: #606266;">{{ currentFileName }}</div>
                <el-upload ref="upload" action="" accept=".repx" :auto-upload="false" :limit="1" :file-list="fileList" :on-change="onFileChange" :on-remove="onFileRemove" :on-exceed="onFileExceed">
                  <el-button>{{ $t('UI.模板文件') }}</el-button>
                </el-upload>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-table :data="formData.TemplateCustomField" border header-cell-class-name="table-header" style="margin-top: 8px;">
        <el-table-column :label="$t('UI.字段名')" min-width="180">
          <template #default="{ row }">
            <el-input v-model="row.FieldName" :placeholder="$t('UI.请输入文本')" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('UI.默认值')" min-width="180">
          <template #default="{ row }">
            <el-input v-model="row.DefaultValue" :placeholder="$t('UI.请输入文本')" />
          </template>
        </el-table-column>
        <el-table-column align="center" width="100">
          <template #header>
            <el-tooltip :content="$t('UI.添加')" placement="right">
              <el-button circle icon="el-icon-plus" @click="addField"></el-button>
            </el-tooltip>
          </template>
          <template #default="scope">
            <el-tooltip :content="$t('UI.删除')" placement="right">
              <el-button circle class="itemBtn" icon="el-icon-delete" @click="removeField(scope.$index)"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="saveEdit" :loading="edit_loading" class="dialog-footer-sure">{{ $t('UI.确定') }}</el-button>
          <el-button plain @click="editVisible = false" class="dialog-footer-cancel">{{ $t('UI.取消') }}</el-button>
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
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/printTemplate'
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
  name: 'PrintTemplate',
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'REP.PrintTemplate.',
      loading: false,
      edit_loading: false,
      editVisible: false,
      dialogName: '',
      dataSourceList: [],
      tableData: [],
      TotalCount: 0,
      fileList: [],
      pendingFile: null,
      currentFileName: '',
      searchData: {
        PrintTemplateName: '',
        DataSourceName: '',
        PageIndex: 1,
        PageSize: 20,
      },
      formData: this.emptyForm(),
      ruleForm: {
        PrintTemplateName: [{ required: true, message: this.$t('UI.请填写模板名称'), trigger: 'change' }],
        DataSourceName: [{ required: true, message: this.$t('UI.请选择数据源'), trigger: 'change' }],
      },
    }
  },
  async mounted() {
    await this.loadColumns()
    this.loadDataSource()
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
    emptyForm() {
      return {
        PrintTemplateId: 0,
        PrintTemplateName: '',
        DataSourceName: '',
        Memo: '',
        ServerPath: '',
        TemplateCustomField: [],
      }
    },
    formatFileName(row) {
      if (!row) return ''
      return (row.FileName || '') + (row.FileType || '')
    },
    templateFileToBlob(templateFile) {
      if (!templateFile) return null
      if (templateFile instanceof ArrayBuffer) {
        return new Blob([templateFile], { type: 'application/octet-stream' })
      }
      if (Array.isArray(templateFile)) {
        if (!templateFile.length) return null
        return new Blob([new Uint8Array(templateFile)], { type: 'application/octet-stream' })
      }
      if (typeof templateFile === 'string') {
        if (!templateFile) return null
        const binaryString = window.atob(templateFile)
        const bytes = new Uint8Array(binaryString.length)
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i)
        }
        return new Blob([bytes], { type: 'application/octet-stream' })
      }
      return null
    },
    handleDownload(row) {
      if (!row || !row.PrintTemplateId) {
        this.$message.warning(this.$t('UI.暂无模板文件'))
        return
      }
      if (!row.ServerPath && !row.FileName) {
        this.$message.warning(this.$t('UI.暂无模板文件'))
        return
      }
      const fileName = this.formatFileName(row) || ((row.PrintTemplateName || 'template') + '.repx')
      this.loading = true
      this.$http.get('/api/Reporting/GetPrintTemplateById', { id: row.PrintTemplateId }).then((res) => {
        this.loading = false
        if (res.status != 200 || !res.data) {
          this.$message.error(this.resMessage(res) || this.$t('UI.暂无模板文件'))
          return
        }
        const blob = this.templateFileToBlob(res.data.TemplateFile)
        if (!blob || !blob.size) {
          this.$message.warning(this.$t('UI.暂无模板文件'))
          return
        }
        this.openDownloadDialog(blob, fileName)
      }).catch(() => {
        this.loading = false
        this.$message.error(this.$t('UI.暂无模板文件'))
      })
    },
    loadDataSource() {
      this.$http.post('/api/Reporting/GetDataSourceList', '{}').then((res) => {
        if (res.status == 200 && res.data) {
          this.dataSourceList = Object.keys(res.data).map((key) => ({
            label: res.data[key],
            value: res.data[key],
          }))
        } else {
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => { })
    },
    refreshSearch() {
      this.searchData.PageIndex = 1
      this.getData()
    },
    handleFilterApply() {
      this.refreshSearch()
    },
    resetSearch() {
      this.searchData.PrintTemplateName = ''
      this.searchData.DataSourceName = ''
      this.refreshSearch()
    },
    getData() {
      const filters = []
      if (this.searchData.PrintTemplateName) {
        filters.push({ FieldName: 'PrintTemplateName', FieldValues: [this.searchData.PrintTemplateName], Operator: 'Contains' })
      }
      if (this.searchData.DataSourceName) {
        filters.push({ FieldName: 'DataSourceName', FieldValues: [this.searchData.DataSourceName], Operator: 'Equals' })
      }
      const sortFilter = {
        sortConditions: [{ FieldName: 'PrintTemplateName', Operator: 'ASC' }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize,
        },
        filterConditions: filters,
      }
      this.loading = true
      this.$http.post('/api/Reporting/GetPrintTemplateList', JSON.stringify(sortFilter)).then((res) => {
        this.loading = false
        if (res.status == 200) {
          this.TotalCount = res.data.TotalCount
          this.tableData = res.data.Collection || []
        } else {
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => {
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
      this.dialogName = this.$t('UI.新增')
      this.formData = this.emptyForm()
      this.fileList = []
      this.pendingFile = null
      this.currentFileName = ''
      this.edit_loading = false
      this.editVisible = true
      this.$nextTick(() => {
        this.$refs.form && this.$refs.form.resetFields()
      })
    },
    handleEdit(row) {
      this.dialogName = this.$t('UI.编辑')
      this.formData = {
        PrintTemplateId: row.PrintTemplateId,
        PrintTemplateName: row.PrintTemplateName,
        DataSourceName: row.DataSourceName,
        Memo: row.Memo || '',
        ServerPath: row.ServerPath || '',
        TemplateCustomField: (row.TemplateCustomField || []).map((item) => ({
          Id: item.Id,
          PrintTemplateId: item.PrintTemplateId,
          FieldName: item.FieldName,
          DefaultValue: item.DefaultValue || '',
        })),
      }
      this.fileList = []
      this.pendingFile = null
      this.currentFileName = this.formatFileName(row)
      this.edit_loading = false
      this.editVisible = true
      this.$nextTick(() => {
        this.$refs.form && this.$refs.form.resetFields()
      })
    },
    addField() {
      this.formData.TemplateCustomField.push({
        FieldName: '',
        DefaultValue: '',
      })
    },
    removeField(index) {
      this.formData.TemplateCustomField.splice(index, 1)
    },
    acceptRepx(file) {
      const name = (file && file.name ? file.name : '').toLowerCase()
      if (name.endsWith('.repx')) return true
      this.$message.warning(this.$t('UI.仅支持repx文件'))
      return false
    },
    onFileChange(file, fileList) {
      if (!this.acceptRepx(file)) {
        this.fileList = []
        this.pendingFile = null
        return
      }
      this.pendingFile = file.raw
      this.fileList = fileList.slice(-1)
    },
    onFileRemove() {
      this.pendingFile = null
      this.fileList = []
    },
    onFileExceed(files) {
      const raw = files[0]
      if (!raw || !this.acceptRepx(raw)) return
      this.pendingFile = raw
      this.fileList = [{ name: raw.name, status: 'ready', uid: Date.now() }]
    },
    buildCustomFields() {
      const rows = this.formData.TemplateCustomField || []
      const names = []
      for (let i = 0; i < rows.length; i++) {
        const name = (rows[i].FieldName || '').trim()
        const value = rows[i].DefaultValue || ''
        if (!name && !String(value).trim()) continue
        if (!name) {
          this.$message.warning(this.$t('UI.请填写字段名'))
          return null
        }
        if (names.indexOf(name) >= 0) {
          this.$message.warning(this.$t('UI.字段名不能重复'))
          return null
        }
        names.push(name)
      }
      return rows
        .map((item) => ({
          Id: item.Id || 0,
          PrintTemplateId: item.PrintTemplateId || this.formData.PrintTemplateId || 0,
          FieldName: (item.FieldName || '').trim(),
          DefaultValue: item.DefaultValue || '',
        }))
        .filter((item) => item.FieldName)
    },
    saveEdit() {
      this.$refs.form.validate((valid) => {
        if (!valid) return
        const fields = this.buildCustomFields()
        if (!fields) return
        const payload = {
          PrintTemplateId: this.formData.PrintTemplateId || 0,
          PrintTemplateName: (this.formData.PrintTemplateName || '').trim(),
          DataSourceName: this.formData.DataSourceName,
          Memo: this.formData.Memo || '',
          ServerPath: this.formData.ServerPath || '',
          TemplateCustomField: fields,
        }
        const isEdit = payload.PrintTemplateId > 0
        const url = isEdit ? '/api/Reporting/UpdatePrintTemplate' : '/api/Reporting/CreatePrintTemplate'
        this.edit_loading = true
        this.$http.post(url, JSON.stringify(payload)).then((res) => {
          if (res.status != 200) {
            this.edit_loading = false
            this.$message.error(this.resMessage(res))
            return
          }
          if (!this.pendingFile) {
            this.edit_loading = false
            this.$message.success(this.$t('UI.保存成功'))
            this.editVisible = false
            this.getData()
            return
          }
          const upload = (id) => {
            if (!id) {
              this.edit_loading = false
              this.$message.warning(this.$t('UI.未找到新建的打印模板'))
              this.editVisible = false
              this.getData()
              return
            }
            this.uploadTemplateFile(id).then(() => {
              this.edit_loading = false
              this.$message.success(this.$t('UI.保存成功'))
              this.editVisible = false
              this.getData()
            }).catch((err) => {
              this.edit_loading = false
              this.$message.warning(err && err.status ? this.resMessage(err) : this.$t('UI.模板文件上传失败'))
              this.editVisible = false
              this.getData()
            })
          }
          if (isEdit) {
            upload(payload.PrintTemplateId)
            return
          }
          this.findTemplateIdByName(payload.PrintTemplateName).then(upload).catch(() => {
            this.edit_loading = false
            this.$message.warning(this.$t('UI.未找到新建的打印模板'))
            this.editVisible = false
            this.getData()
          })
        }).catch(() => {
          this.edit_loading = false
        })
      })
    },
    findTemplateIdByName(name) {
      const query = {
        sortConditions: [{ FieldName: 'PrintTemplateId', Operator: 'DESC' }],
        pageCondition: { PageIndex: 1, PageSize: 1 },
        filterConditions: [{ FieldName: 'PrintTemplateName', FieldValues: [name], Operator: 'Equals' }],
      }
      return this.$http.post('/api/Reporting/GetPrintTemplateList', JSON.stringify(query)).then((res) => {
        if (res.status == 200 && res.data && res.data.Collection && res.data.Collection.length) {
          return res.data.Collection[0].PrintTemplateId
        }
        return 0
      })
    },
    uploadTemplateFile(id) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => {
          const text = String(reader.result || '')
          const comma = text.indexOf(',')
          const base64 = comma >= 0 ? text.slice(comma + 1) : text
          this.$http.post('/api/Reporting/UpdateReportTemplateFile?id=' + id, JSON.stringify(base64)).then((res) => {
            if (res.status == 200) resolve()
            else reject(res)
          }).catch(reject)
        }
        reader.onerror = () => reject()
        reader.readAsDataURL(this.pendingFile)
      })
    },
    handleDelete(row) {
      this.$confirm(this.$t('UI.此操作将永久删除该记录，是否继续?'), this.$t('UI.提示'), {
        confirmButtonText: this.$t('UI.继续'),
        cancelButtonText: this.$t('UI.取消'),
        type: 'warning',
      }).then(() => {
        this.$http.get('/api/Reporting/DeletePrintTemplate', { id: row.PrintTemplateId }).then((res) => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.删除成功'))
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        }).catch((error) => {
          this.$message.error(error)
        })
      }).catch(() => { })
    },
  },
}
</script>
