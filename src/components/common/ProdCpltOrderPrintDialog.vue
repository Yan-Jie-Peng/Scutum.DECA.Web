<template>
  <el-dialog
    class="dialog-small"
    :title="$t('UI.打印')"
    v-model="innerVisible"
    :close-on-click-modal="false"
    :append-to-body="true"
    width="720px"
    @closed="onClosed"
  >
    <el-form label-width="100px" v-loading="loading">
      <el-form-item :label="$t('UI.打印模板')">
        <el-select
          v-model="printTemplateId"
          filterable
          clearable
          :placeholder="$t('UI.请选择打印模板')"
          style="width: 100%"
          :disabled="!templateList.length"
          @change="onTemplateChange"
        >
          <el-option
            v-for="item in templateList"
            :key="item.PrintTemplateId"
            :value="item.PrintTemplateId"
            :label="item.PrintTemplateName"
          />
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('UI.打印预览')">
        <div class="pdf-preview-wrap">
          <iframe
            v-if="pdfUrl"
            ref="pdfFrame"
            class="pdf-preview-frame"
            :src="pdfUrl"
            title="label-preview"
          />
          <div v-else class="pdf-preview-empty">{{ previewHint }}</div>
        </div>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button
        type="info"
        class="dialog-footer-sure"
        :loading="printing"
        :disabled="!canPrint"
        @click="doPrint"
      >{{ $t('UI.打印') }}</el-button>
      <el-button class="dialog-footer-cancel" @click="innerVisible = false">{{ $t('UI.取消') }}</el-button>
    </template>
  </el-dialog>
</template>

<script>
const ORDER_TYPE_PROD_CPLT = 1011

export default {
  name: 'ProdCpltOrderPrintDialog',
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
    prodCpltOrderId: {
      type: Number,
      default: 0,
    },
  },
  emits: ['update:modelValue'],
  data() {
    return {
      loading: false,
      printing: false,
      templateList: [],
      printTemplateId: null,
      pdfUrl: '',
      pdfReady: false,
    }
  },
  computed: {
    innerVisible: {
      get() {
        return this.modelValue
      },
      set(val) {
        this.$emit('update:modelValue', val)
      },
    },
    canPrint() {
      return !!this.printTemplateId && this.pdfReady && !this.loading && !this.printing
    },
    previewHint() {
      if (!this.templateList.length) {
        return this.$t('UI.暂无完工入库单打印模板')
      }
      if (!this.printTemplateId) {
        return this.$t('UI.请选择打印模板')
      }
      return this.$t('UI.正在加载预览')
    },
  },
  watch: {
    modelValue(val) {
      if (val) {
        this.openDialog()
      }
    },
  },
  methods: {
    openDialog() {
      this.resetPreview()
      this.printTemplateId = null
      this.templateList = []
      this.loadTemplates()
    },
    resetPreview() {
      this.pdfReady = false
      if (this.pdfUrl) {
        URL.revokeObjectURL(this.pdfUrl)
        this.pdfUrl = ''
      }
    },
    onClosed() {
      this.resetPreview()
      this.printTemplateId = null
      this.templateList = []
      this.loading = false
      this.printing = false
    },
    loadTemplates() {
      this.loading = true
      const query = {
        sortConditions: [{ FieldName: 'PrintTemplateName', Operator: 'ASC' }],
        pageCondition: { PageIndex: 1, PageSize: 200 },
        filterConditions: [
          { FieldName: 'DataSourceName', FieldValues: ['ProdCpltOrder'], Operator: 'Equals' },
        ],
      }
      this.$http.post('/api/Reporting/GetPrintTemplateList', JSON.stringify(query)).then((res) => {
        this.loading = false
        if (res.status != 200) {
          this.$message.error(this.resMessage(res))
          return
        }
        const collection = (res.data && res.data.Collection) || []
        this.templateList = collection
        if (!collection.length) {
          this.$message.warning(this.$t('UI.暂无完工入库单打印模板'))
          return
        }
        if (collection.length === 1) {
          this.printTemplateId = collection[0].PrintTemplateId
          this.renderPdf()
        }
      }).catch(() => {
        this.loading = false
      })
    },
    onTemplateChange() {
      if (!this.printTemplateId) {
        this.resetPreview()
        return
      }
      this.renderPdf()
    },
    renderPdf() {
      if (!this.printTemplateId || !this.prodCpltOrderId) {
        return
      }
      this.loading = true
      this.pdfReady = false
      const payload = {
        PrintTemplateId: this.printTemplateId,
        OrderType: ORDER_TYPE_PROD_CPLT,
        OrderId: this.prodCpltOrderId,
        LabelCount: 1,
        CurrentUserName: this.$store.state.UserName || '',
      }
      this.$http.post('/api/Reporting/RenderLabel', JSON.stringify(payload)).then((res) => {
        this.loading = false
        if (res.status != 200) {
          this.resetPreview()
          this.$message.error(this.resMessage(res))
          return
        }
        const base64 = res.data || ''
        if (!base64) {
          this.resetPreview()
          this.$message.error(this.$t('UI.标签预览生成失败'))
          return
        }
        try {
          const binary = atob(base64)
          const bytes = new Uint8Array(binary.length)
          for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i)
          }
          const blob = new Blob([bytes], { type: 'application/pdf' })
          if (this.pdfUrl) {
            URL.revokeObjectURL(this.pdfUrl)
          }
          this.pdfUrl = URL.createObjectURL(blob)
          this.pdfReady = true
        } catch (e) {
          this.resetPreview()
          this.$message.error(this.$t('UI.标签预览生成失败'))
        }
      }).catch(() => {
        this.loading = false
        this.resetPreview()
      })
    },
    doPrint() {
      if (!this.canPrint) {
        return
      }
      const frame = this.$refs.pdfFrame
      if (!frame || !frame.contentWindow) {
        this.$message.error(this.$t('UI.打印失败'))
        return
      }
      try {
        frame.contentWindow.focus()
        frame.contentWindow.print()
      } catch (e) {
        this.$message.error(this.$t('UI.打印失败'))
        return
      }
      this.createPrintHistory()
    },
    createPrintHistory() {
      this.printing = true
      const payload = {
        PrintTemplateId: this.printTemplateId,
        OrderType: ORDER_TYPE_PROD_CPLT,
        OrderId: this.prodCpltOrderId,
        PageCount: 1,
        DynamicFields: null,
      }
      this.$http.post('/api/Reporting/CreatePrintHistory', JSON.stringify(payload)).then((res) => {
        this.printing = false
        if (res.status != 200) {
          this.$message.warning(this.resMessage(res) || this.$t('UI.打印历史记录失败'))
          return
        }
        this.$message.success(this.$t('UI.已发起打印'))
      }).catch(() => {
        this.printing = false
        this.$message.warning(this.$t('UI.打印历史记录失败'))
      })
    },
  },
}
</script>

<style scoped>
.pdf-preview-wrap {
  width: 100%;
  height: 420px;
  border: 1px solid #dcdfe6;
  background: #f5f7fa;
  overflow: hidden;
}
.pdf-preview-frame {
  width: 100%;
  height: 100%;
  border: 0;
  background: #fff;
}
.pdf-preview-empty {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #909399;
  font-size: 14px;
}
</style>
