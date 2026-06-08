<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.人员')" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchData.EmplCode" :placeholder="$t('UI.人员编码')" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.EmplName" :placeholder="$t('UI.人员姓名')" clearable />
          </div>
          <div class="t-search-out1">
            <el-select v-model="searchData.EmpStatus" filterable clearable :placeholder="$t('UI.人员状态')">
              <el-option v-for="(item, index) in EmpStatusList" :key="index" :value="item.EnumValue" :label="item.DisplayName"></el-option>
            </el-select>
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="80">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="EmplCode" :label="$t('UI.人员编码')">
          </el-table-column>
          <el-table-column prop="EmplName" :label="$t('UI.人员姓名')">
          </el-table-column>
          <el-table-column prop="EmpStatus" :label="$t('UI.人员状态')">
            <template #default="{row}">{{ getEmpStatusText(row.EmpStatus) }}</template>
          </el-table-column>
          <el-table-column prop="EmpContractType" :label="$t('UI.合同类型')">
            <template #default="{row}">{{ getEmpContractTypeText(row.EmpContractType) }}</template>
          </el-table-column>
          <el-table-column prop="EmpUserId" :label="$t('UI.关联用户')">
            <template #default="{row}">{{ getUserName(row.EmpUserId) }}</template>
          </el-table-column>
          <el-table-column prop="TerminatedAt" :label="$t('UI.离职时间')" :formatter="DateTimeFormat">
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" fixed="right" align="center" width="150">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.编辑") }}</el-button>
                <el-button text class="table-del table-btn" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.删除") }}</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
      </div>
    </div>

    <el-dialog class="dialog-mini" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.人员编码') + ':'" prop="EmplCode">
              <el-input v-model="formData.EmplCode" :placeholder="$t('UI.输入文本')" maxlength="25"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.人员姓名') + ':'" prop="EmplName">
              <el-input v-model="formData.EmplName" :placeholder="$t('UI.输入文本')" maxlength="50"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.人员状态') + ':'" prop="EmpStatus">
              <el-select v-model="formData.EmpStatus" filterable :placeholder="$t('UI.请选择')" @change="changeEmpStatus">
                <el-option v-for="(item, index) in EmpStatusList" :key="index" :value="item.EnumValue" :label="item.DisplayName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.合同类型') + ':'" prop="EmpContractType">
              <el-select v-model="formData.EmpContractType" filterable :placeholder="$t('UI.请选择')">
                <el-option v-for="(item, index) in EmpContractTypeList" :key="index" :value="item.EnumValue" :label="item.DisplayName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.关联用户') + ':'" prop="EmpUserId">
              <el-select v-model="formData.EmpUserId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="item in UserList" :key="item.UserId" :value="item.UserId" :label="item.UserName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="formData.EmpStatus === 3">
            <el-form-item :label="$t('UI.离职时间') + ':'" prop="TerminatedAt">
              <el-date-picker v-model="formData.TerminatedAt" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('UI.请选择')">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'" prop="Memo">
              <el-input type="textarea" autosize v-model="formData.Memo" maxlength="500"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'Employee',
  data() {
    return {
      suffix: 'BAS.Employee.',
      canEdit: false,
      loading: false,
      edit_loading: false,
      dialogName: this.$t('UI.人员'),
      searchData: {
        QuickKeyword: '',
        EmplCode: '',
        EmplName: '',
        EmpStatus: '',
        PageIndex: 1,
        PageSize: 20,
      },
      tableData: [],
      UserList: [],
      EmpStatusList: [],
      EmpContractTypeList: [],
      ruleForm: {
        EmplCode: [
          { required: true, message: this.$t('UI.请输入人员编码'), trigger: 'change' }
        ],
        EmplName: [
          { required: true, message: this.$t('UI.请输入人员姓名'), trigger: 'change' }
        ],
        EmpStatus: [
          { required: true, message: this.$t('UI.请选择人员状态'), trigger: 'change' }
        ],
        EmpContractType: [
          { required: true, message: this.$t('UI.请选择合同类型'), trigger: 'change' }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
    }
  },
  mounted() {
    this.getEmpStatusList()
    this.getEmpContractTypeList()
    this.getUserList()
    this.getData()
  },
  methods: {
    getEmpStatusText(status) {
      var arr = this.EmpStatusList.filter(a => a.EnumValue == status)
      if (arr.length > 0) {
        return arr[0].DisplayName
      }
      return ''
    },
    getEmpContractTypeText(type) {
      var arr = this.EmpContractTypeList.filter(a => a.EnumValue == type)
      if (arr.length > 0) {
        return arr[0].DisplayName
      }
      return ''
    },
    getEmpStatusList() {
      this.$http
        .post('/api/MasterData/GetEmpStatusList', JSON.stringify({}))
        .then(res => {
          if (res.status == 200) {
            this.EmpStatusList = JSON.parse(res.data)
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
        .catch(() => {})
    },
    getEmpContractTypeList() {
      this.$http
        .post('/api/MasterData/GetEmpContractTypeList', JSON.stringify({}))
        .then(res => {
          if (res.status == 200) {
            this.EmpContractTypeList = JSON.parse(res.data)
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
        .catch(() => {})
    },
    getUserName(userId) {
      if (!userId) {
        return ''
      }
      var item = this.UserList.find(a => a.UserId === userId)
      return item ? item.UserName : ''
    },
    changeEmpStatus(val) {
      if (val === 3) {
        if (!this.formData.TerminatedAt) {
          this.formData.TerminatedAt = this.$moment().format('YYYY-MM-DD HH:mm:ss')
        }
      } else {
        this.formData.TerminatedAt = null
      }
    },
    getUserList() {
      var sortFilter = {
        filterConditions: [
          { FieldName: 'IsEnable', FieldValues: [1], Operator: 'Equals' },
          { FieldName: 'IsDelete', FieldValues: [0], Operator: 'Equals' },
        ]
      }
      this.$http.post('/api/SystemMgmt/GetUserList', JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          this.UserList = JSON.parse(res.data).Collection
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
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
      this.searchData.EmplCode = ''
      this.searchData.EmplName = ''
      this.searchData.EmpStatus = ''
      this.refreshSearch()
    },
    resetSearch() {
      this.searchData.EmplCode = ''
      this.searchData.EmplName = ''
      this.searchData.EmpStatus = ''
      this.refreshSearch()
    },
    getData() {
      var sortFilter = {
        // sortConditions: [{ FieldName: 'EmplCode', Operator: 'ASC' }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      }
      var filters = []
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== '') {

      } else {
        if (this.searchData.EmplName && this.searchData.EmplName !== '') {
          filters.push({
            FieldName: 'EmplName',
            FieldValues: [this.searchData.EmplName],
            Operator: 'Contains'
          })
        }
        if (this.searchData.EmplCode && this.searchData.EmplCode !== '') {
          filters.push({
            FieldName: 'EmplCode',
            FieldValues: [this.searchData.EmplCode],
            Operator: 'Contains'
          })
        }
        if (this.searchData.EmpStatus !== '' && this.searchData.EmpStatus !== null && this.searchData.EmpStatus !== undefined) {
          filters.push({
            FieldName: 'EmpStatus',
            FieldValues: [this.searchData.EmpStatus],
            Operator: 'Equals'
          })
        }
      }
      sortFilter.filterConditions = filters
      this.loading = true
      this.$http.post('/api/MasterData/GetEmployeeList', JSON.stringify(sortFilter)).then(res => {
        this.loading = false
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          this.TotalCount = result.TotalCount
          this.tableData = result.Collection
        } else {
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => {
        this.loading = false
      })
    },
    deleteRow(index, row) {
      var doc = this
      doc.$confirmMsg(function () {
        doc.$http.get('/api/MasterData/DeleteEmployeeById', { id: row.EmplId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.删除成功'))
            doc.getData()
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      })
    },
    handleEdit(index, row) {
      var doc = this
      this.canEdit = true
      this.dialogName = this.$t('UI.编辑')
      this.edit_loading = false
      this.editVisible = true
      doc.$http.get('/api/MasterData/GetEmployeeById', { id: row.EmplId }).then(res => {
        if (res.status == 200) {
          doc.formData = JSON.parse(res.data)
          if (doc.formData.Memo === null || doc.formData.Memo === undefined) {
            doc.formData.Memo = ''
          }
        } else {
          doc.$message.error(doc.resMessage(res))
        }
      })
    },
    saveEdit() {
      this.$refs.formData.validate(valid => {
        if (valid) {
          let doc = this
          if (doc.edit_loading) {
            return
          }
          if (doc.formData.EmpStatus !== 3) {
            doc.formData.TerminatedAt = null
          }
          if (doc.formData.Memo === null || doc.formData.Memo === undefined) {
            doc.formData.Memo = ''
          }
          let url = doc.formData.EmplId ? '/api/MasterData/UpdateEmployee' : '/api/MasterData/CreateEmployee'
          doc.edit_loading = true
          doc.$http.post(url, JSON.stringify(doc.formData)).then(res => {
            doc.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t('UI.保存成功'))
              doc.editVisible = false
              if (!doc.formData.EmplId) {
                doc.searchData.PageIndex = 1
              }
              doc.getData()
            } else {
              doc.$message.error(doc.resMessage(res))
            }
          })
        }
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
      this.$nextTick(() => {
        this.formData = {
          EmpStatus: 1,
          EmpContractType: 1,
          Memo: '',
        }
        this.$refs.formData.resetFields()
        this.formData.EmpStatus = 1
        this.formData.EmpContractType = 1
        this.formData.Memo = ''
      })
    },
  },
}
</script>

<style scoped>
</style>
