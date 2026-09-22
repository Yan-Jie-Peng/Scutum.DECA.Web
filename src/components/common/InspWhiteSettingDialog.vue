<template>
  <el-dialog
    class="dialog-small"
    :title="$t('UI.免检设置')"
    v-model="visible"
    :close-on-click-modal="false"
    width="720px"
    @closed="onClosed"
  >
    <div class="white-setting-toolbar">
      <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix + 'Add')">{{ $t('UI.添加') }}</el-button>
    </div>
    <el-table :data="tableData" border v-loading="loading" header-cell-class-name="table-header" max-height="420">
      <el-table-column prop="ProductStartWith" :label="$t('UI.产品编码起始字符')" min-width="160" show-overflow-tooltip />
      <el-table-column prop="MinQty" :label="$t('UI.最小工单量')" width="120" align="center" />
      <el-table-column prop="Memo" :label="$t('UI.备注')" min-width="140" show-overflow-tooltip />
      <el-table-column :label="$t('UI.操作')" width="140" fixed="right" align="center">
        <template #default="{ row, $index }">
          <el-button text class="table-btn" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix + 'Edit')">{{ $t('UI.编辑') }}</el-button>
          <el-button text class="table-del table-btn" @click="deleteRow(row)" :disabled="DisabledBtn(suffix + 'Delete')">{{ $t('UI.删除') }}</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      class="dialog-mini"
      append-to-body
      :title="editDialogTitle"
      v-model="editVisible"
      :close-on-click-modal="false"
    >
      <el-form ref="form" :model="formData" label-width="140px" :rules="ruleForm">
        <el-form-item :label="$t('UI.产品编码起始字符')" prop="ProductStartWith">
          <el-input v-model="formData.ProductStartWith" maxlength="50" :placeholder="$t('UI.请输入产品编码起始字符')" />
        </el-form-item>
        <el-form-item :label="$t('UI.最小工单量')" prop="MinQty">
          <el-input-number v-model="formData.MinQty" :min="0.0001" :controls="false" style="width:100%" :placeholder="$t('UI.请输入最小工单量')" />
        </el-form-item>
        <el-form-item :label="$t('UI.备注')">
          <el-input v-model="formData.Memo" type="textarea" :rows="2" maxlength="200" :placeholder="$t('UI.输入文本')" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" :loading="editLoading" @click="saveEdit" class="dialog-footer-sure">{{ $t('UI.确定') }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>
  </el-dialog>
</template>

<script>
const STAGE_IPQC = 2000
const INSP_TYPE_FIRST = 1000

export default {
  name: 'InspWhiteSettingDialog',
  props: {
    suffix: { type: String, default: 'QCM.IPQCOrder.' },
  },
  data() {
    return {
      visible: false,
      loading: false,
      editVisible: false,
      editLoading: false,
      editDialogTitle: '',
      tableData: [],
      formData: {},
      ruleForm: {
        ProductStartWith: [
          { required: true, message: this.$t('UI.请输入产品编码起始字符'), trigger: 'blur' },
        ],
        MinQty: [
          { required: true, message: this.$t('UI.请输入最小工单量'), trigger: 'change' },
          {
            validator: (rule, value, callback) => {
              if (value == null || value === '' || Number(value) <= 0) {
                callback(new Error(this.$t('UI.请输入最小工单量')))
              } else callback()
            },
            trigger: 'change',
          },
        ],
      },
    }
  },
  methods: {
    open() {
      this.visible = true
      this.getData()
    },
    onClosed() {
      this.editVisible = false
      this.tableData = []
    },
    getData() {
      const sortFilter = {
        filterConditions: [
          { FieldName: 'ControlPlanStage', FieldValues: [STAGE_IPQC], Operator: 'Equals' },
          { FieldName: 'InspType', FieldValues: [INSP_TYPE_FIRST], Operator: 'Equals' },
        ],
        sortConditions: [{ FieldName: 'ProductStartWith', Operator: 'ASC' }],
      }
      this.loading = true
      this.$http.post('/api/QualityMgmt/GetInspWhiteSettingList', JSON.stringify(sortFilter)).then((res) => {
        this.loading = false
        if (res.status === 200) {
          const data = res.data || {}
          const list = Array.isArray(data) ? data : (data.Collection || [])
          this.tableData = list.slice().sort((a, b) => {
            const la = String(a.ProductStartWith || '').length
            const lb = String(b.ProductStartWith || '').length
            if (lb !== la) return lb - la
            return String(a.ProductStartWith || '').localeCompare(String(b.ProductStartWith || ''))
          })
        } else {
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => { this.loading = false })
    },
    handleAdd() {
      this.editDialogTitle = this.$t('UI.新增')
      this.formData = {
        ProductStartWith: '',
        MinQty: null,
        Memo: '',
      }
      this.editVisible = true
      this.editLoading = false
      this.$nextTick(() => {
        this.$refs.form && this.$refs.form.clearValidate()
      })
    },
    handleEdit(index, row) {
      this.editDialogTitle = this.$t('UI.编辑')
      this.formData = {
        InspWhiteSettingId: row.InspWhiteSettingId,
        ProductStartWith: row.ProductStartWith || '',
        MinQty: row.MinQty != null ? Number(row.MinQty) : null,
        Memo: row.Memo || '',
      }
      this.editVisible = true
      this.editLoading = false
      this.$nextTick(() => {
        this.$refs.form && this.$refs.form.clearValidate()
      })
    },
    saveEdit() {
      this.$refs.form.validate((valid) => {
        if (!valid) return
        const payload = {
          InspWhiteSettingId: this.formData.InspWhiteSettingId || 0,
          ControlPlanStage: STAGE_IPQC,
          InspType: INSP_TYPE_FIRST,
          ProductStartWith: String(this.formData.ProductStartWith || '').trim(),
          MinQty: Number(this.formData.MinQty),
          Memo: this.formData.Memo || '',
        }
        if (!payload.ProductStartWith) {
          this.$message.warning(this.$t('UI.请输入产品编码起始字符'))
          return
        }
        const url = payload.InspWhiteSettingId
          ? '/api/QualityMgmt/UpdateInspWhiteSetting'
          : '/api/QualityMgmt/CreateInspWhiteSetting'
        if (this.editLoading) return
        this.editLoading = true
        this.$http.post(url, JSON.stringify(payload)).then((res) => {
          this.editLoading = false
          if (res.status === 200) {
            this.$message.success(this.$t('UI.保存成功'))
            this.editVisible = false
            this.getData()
          } else {
            this.$message.error(this.resMessage(res))
          }
        }).catch(() => { this.editLoading = false })
      })
    },
    deleteRow(row) {
      const doc = this
      doc.$confirmMsg(function () {
        doc.$http.get('/api/QualityMgmt/DeleteInspWhiteSettingById', { id: row.InspWhiteSettingId }).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t('UI.删除成功'))
            doc.getData()
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      })
    },
  },
}
</script>

<style scoped>
.white-setting-toolbar {
  margin-bottom: 12px;
}
</style>
