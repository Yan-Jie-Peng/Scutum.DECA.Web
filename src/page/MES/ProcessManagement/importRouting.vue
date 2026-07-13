<template>
  <div class="import-routing-page">
    <div class="toolbar">
      <div class="toolbar-right">
        <el-button type="primary" @click="importExcel">
          {{ $t('UI.导入') }}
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

    <div v-if="importing" class="import-loading-mask">
      <div class="import-loading-spinner"></div>
      <div class="import-loading-text">{{ importLoadingText }}</div>
    </div>
  </div>
</template>

<script>
import dialogImport from '@/components/common/dialogImport.vue'

const IMPORT_API = '/api/ProcessMgmt/ImportRoutingRows'
const IMPORT_TIMEOUT = 60 * 60 * 1000

const COLUMNS = [
  { prop: 'SortNo', label: '序号', width: 60 },
  { prop: 'AreaCode', label: '区域', width: 120 },
  { prop: 'PorductCode', label: '产品编码', minWidth: 140 },
  { prop: 'ProductName', label: '产品名称', minWidth: 200 },
  { prop: 'ProcessName', label: '工序', minWidth: 100 },
  { prop: 'WorkCenters', label: '适用机台（工作中心编码，多个以英文逗号隔开）', minWidth: 150 },
  { prop: 'Molds', label: '模具（模具编码，多个以英文逗号隔开）', minWidth: 150 },
  { prop: 'CavityCount', label: '穴数', width: 70 },
  { prop: 'BeforeDuration', label: '生产前准备时间(秒)', width: 140 },
  { prop: 'AutoDurationBy', label: '单件机器加工时间（秒）', width: 140 },
  { prop: 'ManualDurationBy', label: '单件人工参与时间（秒）', width: 140 },
  { prop: 'AfterDuration', label: '生产后处理时间（秒）', width: 150 },
]

export default {
  name: 'importRouting',
  components: { dialogImport },
  data() {
    return {
      columns: COLUMNS,
      tableData: [],
      importVisible: false,
      importing: false,
      importElapsedSeconds: 0,
      importStartAt: 0,
      importTimer: null,
      tableHeight: window.innerHeight - 80,
    }
  },
  computed: {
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
    window.addEventListener('resize', this.setTableHeight)
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.setTableHeight)
    this.stopImportTimer()
  },
  methods: {
    setTableHeight() {
      this.tableHeight = window.innerHeight - 80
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
        COLUMNS.map(col => col.prop),
        COLUMNS.map(col => col.label),
      ]
      const sheet = this.XLSX.utils.aoa_to_sheet(aoa)
      this.openDownloadDialog(this.sheet2blob(sheet), 'DECA产品工艺表.xlsx')
    },
    exportFailed() {
      if (!this.failedRows.length) {
        return
      }
      const resultProp = 'UploadResult'
      const resultLabel = this.$t('UI.上传结果')
      const aoa = [
        [...COLUMNS.map(col => col.prop), resultProp],
        [...COLUMNS.map(col => col.label), resultLabel],
      ]
      this.failedRows.forEach(row => {
        aoa.push([
          ...COLUMNS.map(col => row[col.prop] ?? ''),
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
