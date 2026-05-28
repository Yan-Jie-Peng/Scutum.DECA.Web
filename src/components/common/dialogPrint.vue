<template>
  <div>
    <!-- 打印弹出框 -->
    <el-dialog :title="$t('UI.选择打印模板')" v-model="innerVisible" class="dialog-mini" :close-on-click-modal="false" :append-to-body="false">
      <el-form>
        <el-form-item :label="$t('UI.打印模板')">
          <el-select v-model="formData.ReportTemplateId" filterable clearable :placeholder="$t('UI.请选择')" @change="changeReportTemplate">
            <el-option v-for="(item, index) in templateList" :key="index" :value="item.ReportTemplateId" :label="item.TemplateName"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" @click="submitPrint(2)" class='dialog-footer-sure' :loading="loading_edit2">{{ $t('UI.直接打印') }}</el-button>
          <el-button @click="submitPrint(1)" class='dialog-footer-sure1' :loading="loading_edit1">{{ $t('UI.打印预览') }}</el-button>
          <el-button @click="innerVisible = false" class='dialog-footer-cancel'>{{ $t('UI.取 消') }}</el-button>
        </span>
      </template>

    </el-dialog>
  </div>
</template>

<script>
import { print, print1 } from "../../assets/js/print"
export default {
  name: '',
  data() {
    return {
      innerVisible: false,
      templateList: [],
      formData: { ReportTemplateId: "" },
      printUrl: "",
      printData: "",
      loading_edit1: false,
      loading_edit2: false,
    }
  },

  props: {
    visible: {
      type: Boolean,
      default: false,
    },

  },
  watch: {
    visible(val, oldVal) {
      if (val === oldVal) {
        return
      }
      if (val) {
        this.templateList = []
        this.getTemplate()
      }
      this.innerVisible = val
    },
    // 如果内部有新值变化，更新外部visible
    innerVisible(val, oldVal) {
      if (val === oldVal) {
        return
      }

      this.$emit('update:visible', val)
    },
  },
  created() { },
  computed: {},
  mounted() { },
  methods: {
    changeReportTemplate() {
      this.printData = ""
      this.printUrl = ""
      if (this.formData.ReportTemplateId) {
        let arr = this.templateList.filter(a => {
          return a.ReportTemplateId == this.formData.ReportTemplateId
        })
        if (arr.length > 0) {
          let ReportSource = arr[0].ReportSource
          let ReportSourceList = this.$store.state.ReportSourceList
          let arr1 = ReportSourceList.filter(a => {
            return a.name == ReportSource
          })
          if (arr1.length > 0) {
            this.printUrl = arr1[0].value
          }
        }
      }
    },
    //获取打印模板
    getTemplate() {
      this.$http.post("/api/ReportTemplate/GetSortedList", "{}").then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          this.templateList = result
        }
      })

    },
    async submitPrint(n) {
      if (!this.formData.ReportTemplateId) {
        this.$message.warning(this.$t('UI.请选择打印模板'))
        return
      }
      if (this.printUrl) {
        if (n == 2) {
          this.loading_edit2 = true
        } else if (n == 1) {
          this.loading_edit1 = true
        }
        await this.getResource(this.printUrl)
        if (n == 2) {
          this.loading_edit2 = false
        } else if (n == 1) {
          this.loading_edit1 = false
        }
      }
      if (this.printData) {
        if (n == 2) {
          print(this.formData.ReportTemplateId, this.printData)
        } else if (n == 1) {
          print1(this.formData.ReportTemplateId, this.printData)
        }
        this.$emit("submitPrint")
        this.innerVisible = false
      } else {
        this.$message.warning(this.$t('UI.请选择正确的打印模板'))
      }

    },
    //获取数据源接口
    async getResource(url) {
      return new Promise(resolve => {
        this.$http.get(url).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            this.printData = result
            resolve()
          }
        })
      })
    }
  },
}
</script>
<style scoped>
.dialog-footer-sure1 {
  background-color: var(--color-theme2) !important;
  color: #fff !important;
}
</style>

