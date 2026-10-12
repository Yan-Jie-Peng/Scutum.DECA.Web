<template>
  <div class="import-routing-page" :class="{ 'is-embedded': embedded }">
    <div v-if="!embedded" class="toolbar">
      <div class="toolbar-right">
        <el-button type="primary" @click="importExcel">
          {{ $t('UI.导入') }}
        </el-button>
        <el-button type="primary" @click="openExportException">
          {{ $t('UI.导出异常清单') }}
        </el-button>
        <el-button type="primary" @click="downloadTemplate">
          {{ $t('UI.下载模板') }}
        </el-button>
        <el-button v-if="hasFailed" type="primary" @click="exportFailed">
          {{ $t('UI.导出失败的记录') }}
        </el-button>
      </div>
    </div>

    <div class="table-main" :style="{ height: tableHeight + 'px' }">
      <el-table
        :data="tableData"
        border
        header-cell-class-name="table-header"
        :height="tableHeight"
      >
        <el-table-column
          v-for="col in columns"
          :key="col.prop"
          :prop="col.prop"
          :label="col.label"
          :width="col.width"
          :min-width="col.minWidth"
        />
        <el-table-column
          :label="$t('UI.上传结果')"
          min-width="180"
          fixed="right"
        >
          <template #default="{ row }">
            <span :class="isSuccess(row) ? 'text-success' : 'text-danger'">
              {{ formatResult(row) }}
            </span>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <dialogImport
      ref="uploadExcel"
      v-model:visible="importVisible"
      :loading="importing"
      @submitImport="submitImport"
    />

    <el-dialog
      class="dialog-mini"
      :title="$t('UI.导出异常清单')"
      v-model="exportVisible"
      :close-on-click-modal="false"
      :append-to-body="false"
    >
      <el-form label-width="80px">
        <el-form-item :label="$t('UI.车间')" required>
          <el-select v-model="exportAreaId" filterable clearable :placeholder="$t('UI.请选择')">
            <el-option
              v-for="item in AreaList"
              :key="item.AreaId"
              :value="item.AreaId"
              :label="item.AreaName"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" class="dialog-footer-sure" :loading="exporting" @click="confirmExportException">{{ $t('UI.确定') }}</el-button>
          <el-button class="dialog-footer-cancel" @click="exportVisible = false">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>

    <div v-if="importing" class="import-loading-mask">
      <div class="import-loading-spinner"></div>
      <div class="import-loading-text">{{ importLoadingText }}</div>
    </div>
  </div>
</template>

<script>
import dialogImport from '@/components/common/dialogImport.vue'

const IMPORT_API = '/api/ProcessMgmt/ImportRoutingRows'
const EXPORT_EXCEPTION_API = '/api/ProcessMgmt/ExportNoRoutingProduct'
const IMPORT_TIMEOUT = 60 * 60 * 1000

export default {
  name: 'importRouting',
  components: { dialogImport },
  props: {
    embedded: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['imported'],
  data() {
    return {
      tableData: [],
      importVisible: false,
      importing: false,
      importElapsedSeconds: 0,
      importStartAt: 0,
      importTimer: null,
      tableHeight: 400,
      exportVisible: false,
      exporting: false,
      exportAreaId: null,
      AreaList: [],
    }
  },
  computed: {
    columns() {
      return [
        { prop: 'SortNo', label: this.$t('UI.序号'), width: 60 },
        { prop: 'AreaCode', label: this.$t('UI.区域'), width: 120 },
        { prop: 'PorductCode', label: this.$t('UI.产品编码'), minWidth: 140 },
        { prop: 'ProductName', label: this.$t('UI.产品名称'), minWidth: 200 },
        { prop: 'ProcessName', label: this.$t('UI.工序'), minWidth: 100 },
        { prop: 'WorkCenters', label: this.$t('UI.适用机台（工作中心编码，多个以英文逗号隔开）'), minWidth: 150 },
        { prop: 'Molds', label: this.$t('UI.模具（模具编码，多个以英文逗号隔开）'), minWidth: 150 },
        { prop: 'CavityCount', label: this.$t('UI.穴数'), width: 70 },
        { prop: 'BeforeDuration', label: this.$t('UI.生产前准备时间(秒)'), width: 140 },
        { prop: 'AutoDurationBy', label: this.$t('UI.单件机器加工时间（秒）'), width: 140 },
        { prop: 'ManualDurationBy', label: this.$t('UI.单件人工参与时间（秒）'), width: 140 },
        { prop: 'AfterDuration', label: this.$t('UI.生产后处理时间（秒）'), width: 150 },
      ]
    },
    exceptionColumns() {
      return [
        { prop: 'SortNo', label: this.$t('UI.序号') },
        { prop: 'AreaCode', label: this.$t('UI.区域') },
        { prop: 'ProductCode', label: this.$t('UI.产品编码') },
        { prop: 'ProductName', label: this.$t('UI.产品名称') },
        { prop: 'ProcessName', label: this.$t('UI.工序') },
        { prop: 'WorkCenters', label: this.$t('UI.适用机台（工作中心编码，多个以英文逗号隔开）') },
        { prop: 'Molds', label: this.$t('UI.模具（模具编码，多个以英文逗号隔开）') },
        { prop: 'CavityCount', label: this.$t('UI.穴数') },
        { prop: 'BeforeDuration', label: this.$t('UI.生产前准备时间(秒)') },
        { prop: 'AutoDurationBy', label: this.$t('UI.单件机器运行时间（秒）') },
        { prop: 'ManualDurationBy', label: this.$t('UI.单件人工参与时间（秒）') },
        { prop: 'AfterDuration', label: this.$t('UI.生产后处理时间（秒）') },
        { prop: 'Memo', label: this.$t('UI.备注') },
      ]
    },
    hasFailed() {
      return this.tableData.some(row => !this.isSuccess(row))
    },
    failedRows() {
      return this.tableData.filter(row => !this.isSuccess(row))
    },
    importLoadingText() {
      return `${this.$t('UI.导入中')}... ${this.importElapsedSeconds}s`
    },
  },
  mounted() {
    this.setTableHeight()
    window.addEventListener('resize', this.setTableHeight)
    this.loadAreaList()
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.setTableHeight)
    this.stopImportTimer()
  },
  methods: {
    setTableHeight() {
      if (this.embedded) {
        const maxH = (this.$store.state && this.$store.state.maxTableHeight) || 480
        this.tableHeight = Math.max(280, maxH + 50)
      } else {
        this.tableHeight = window.innerHeight - 80
      }
    },
    importExcel() {
      this.importVisible = true
    },
    startImportTimer() {
      this.stopImportTimer()
      this.importStartAt = Date.now()
      this.importElapsedSeconds = 0
      this.importTimer = setInterval(() => {
        this.importElapsedSeconds = Math.floor((Date.now() - this.importStartAt) / 1000)
      }, 200)
    },
    stopImportTimer() {
      if (this.importTimer) {
        clearInterval(this.importTimer)
        this.importTimer = null
      }
    },
    toNumber(value) {
      if (value === '' || value === null || value === undefined) {
        return null
      }
      const num = Number(value)
      return Number.isNaN(num) ? null : num
    },
    mapExcelRowToDto(row, rowIndex) {
      return {
        RowIndex: rowIndex,
        SortNo: this.toNumber(row.SortNo),
        AreaCode: row.AreaCode || '',
        ProductCode: row.PorductCode || row.ProductCode || '',
        ProductName: row.ProductName || '',
        ProcessName: row.ProcessName || '',
        WorkCenters: row.WorkCenters || '',
        Molds: row.Molds || '',
        CavityCount: this.toNumber(row.CavityCount),
        BeforeDuration: this.toNumber(row.BeforeDuration),
        AutoDurationBy: this.toNumber(row.AutoDurationBy),
        ManualDurationBy: this.toNumber(row.ManualDurationBy),
        AfterDuration: this.toNumber(row.AfterDuration),
      }
    },
    mapToTableRow(dto, result) {
      return {
        SortNo: dto.SortNo,
        AreaCode: dto.AreaCode,
        PorductCode: dto.ProductCode,
        ProductName: dto.ProductName,
        ProcessName: dto.ProcessName,
        WorkCenters: dto.WorkCenters,
        Molds: dto.Molds,
        CavityCount: dto.CavityCount,
        BeforeDuration: dto.BeforeDuration,
        AutoDurationBy: dto.AutoDurationBy,
        ManualDurationBy: dto.ManualDurationBy,
        AfterDuration: dto.AfterDuration,
        Success: result ? result.Success : false,
        Errors: result && result.Errors ? result.Errors : [],
        Warnings: result && result.Warnings ? result.Warnings : [],
      }
    },
    submitImport(excelData) {
      if (!excelData || excelData.length === 0) {
        this.$message.warning(this.$t('UI.暂无数据'))
        return
      }
      const userId = this.$store.state.UserId
      if (!userId) {
        this.$message.warning(this.$t('UI.失败'))
        return
      }

      const rows = []
      for (let i = 1; i < excelData.length; i++) {
        rows.push(this.mapExcelRowToDto(excelData[i], i))
      }
      if (rows.length === 0) {
        this.$message.warning(this.$t('UI.暂无数据'))
        return
      }

      const request = {
        UserId: userId,
        DefaultRoutingType: null,
        DefaultRoutingScope: null,
        Rows: rows,
      }

      this.importVisible = false
      this.importing = true
      this.startImportTimer()
      this.$http.post(IMPORT_API, JSON.stringify(request), null, IMPORT_TIMEOUT).then(res => {
        if (res.status === 200) {
          const items = (res.data && res.data.Items) || []
          this.tableData = rows.map((row, index) => this.mapToTableRow(row, items[index]))
          this.$emit('imported', this.tableData)
        } else {
          this.$message.error(this.resMessage(res))
          this.$refs.uploadExcel.clearFiles()
        }
      }).catch(() => {
        this.$refs.uploadExcel.clearFiles()
      }).finally(() => {
        this.importing = false
        this.stopImportTimer()
      })
    },
    isSuccess(row) {
      return row.Success === true
    },
    formatResult(row) {
      if (this.isSuccess(row)) {
        return this.$t('UI.成功')
      }
      const errors = row.Errors || []
      if (errors.length > 0) {
        return this.$t('UI.失败') + '：' + errors.join('；')
      }
      return this.$t('UI.失败')
    },
    downloadTemplate() {
      const aoa = [
        this.columns.map(col => col.prop),
        this.columns.map(col => col.label),
      ]
      const sheet = this.XLSX.utils.aoa_to_sheet(aoa)
      this.openDownloadDialog(this.sheet2blob(sheet), 'DECA产品工艺表.xlsx')
    },
    loadAreaList() {
      this.$http.post('/api/FactoryModel/GetAreaList', JSON.stringify({
        filterConditions: [{ FieldName: 'HasWorkCenter', FieldValues: [true], Operator: 'Equals' }],
        sortConditions: [{ FieldName: 'SortNo', Operator: 'ASC' }],
      })).then(res => {
        if (res.status === 200) {
          this.AreaList = (res.data && res.data.Collection) || []
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
    openExportException() {
      this.exportAreaId = null
      this.exportVisible = true
      if (!this.AreaList.length) {
        this.loadAreaList()
      }
    },
    confirmExportException() {
      if (!this.exportAreaId) {
        this.$message.warning(this.$t('UI.请选择车间'))
        return
      }
      if (this.exporting) return
      this.exporting = true
      const url = EXPORT_EXCEPTION_API + '?areaId=' + this.exportAreaId
      this.$http.post(url, JSON.stringify({})).then(res => {
        if (res.status !== 200) {
          this.$message.error(this.resMessage(res))
          return
        }
        const data = res.data
        const list = Array.isArray(data)
          ? data
          : (data && (data.Collection || data.Items || data.Rows)) || []
        if (!list.length) {
          this.$message.warning(this.$t('UI.没有数据可导出'))
          return
        }
        const aoa = [
          this.exceptionColumns.map(col => col.prop),
          this.exceptionColumns.map(col => col.label),
        ]
        list.forEach((row, index) => {
          aoa.push(this.exceptionColumns.map(col => {
            if (col.prop === 'SortNo') {
              return index + 1
            }
            if (col.prop === 'ProductCode') {
              return row.ProductCode ?? row.PorductCode ?? ''
            }
            if (col.prop === 'Memo') {
              return row.Memo ?? row.Remark ?? row.Remarks ?? ''
            }
            return row[col.prop] ?? ''
          }))
        })
        const sheet = this.XLSX.utils.aoa_to_sheet(aoa)
        const name = '异常清单_' + this.$moment().format('YYYYMMDDHHmmss') + '.xlsx'
        this.openDownloadDialog(this.sheet2blob(sheet), name)
        this.exportVisible = false
        this.$message.success(this.$t('UI.导出成功'))
      }).catch(() => {
        this.$message.error(this.$t('UI.失败'))
      }).finally(() => {
        this.exporting = false
      })
    },
    exportFailed() {
      if (!this.failedRows.length) {
        return
      }
      const resultProp = 'UploadResult'
      const resultLabel = this.$t('UI.上传结果')
      const aoa = [
        [...this.columns.map(col => col.prop), resultProp],
        [...this.columns.map(col => col.label), resultLabel],
      ]
      this.failedRows.forEach(row => {
        aoa.push([
          ...this.columns.map(col => row[col.prop] ?? ''),
          this.formatResult(row),
        ])
      })
      const sheet = this.XLSX.utils.aoa_to_sheet(aoa)
      const name = '工艺路线导入失败记录_' + this.$moment().format('YYYYMMDDHHmmss') + '.xlsx'
      this.openDownloadDialog(this.sheet2blob(sheet), name)
    },
  },
}
</script>

<style scoped>
.import-routing-page {
  position: relative;
  padding: 16px;
  height: 100vh;
  box-sizing: border-box;
  background: #fff;
}
.import-routing-page.is-embedded {
  height: auto;
  min-height: 0;
  padding: 0px 0 0;
}
.toolbar {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-bottom: 12px;
}
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}
.text-success {
  color: #67c23a;
}
.text-danger {
  color: #f56c6c;
}
.import-loading-mask {
  position: absolute;
  inset: 0;
  z-index: 2000;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.9);
}
.import-loading-spinner {
  width: 42px;
  height: 42px;
  border: 2px solid #409eff;
  border-top-color: transparent;
  border-radius: 50%;
  animation: import-loading-rotate 0.8s linear infinite;
}
.import-loading-text {
  margin-top: 12px;
  font-size: 14px;
  color: #409eff;
}
@keyframes import-loading-rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
