<template>
  <div>
    <!-- 公司信息 -->
    <el-dialog :title="$t('UI.公司信息')" v-model="innerVisible" width="1000px" v-dialogDrag top="1vh">
      <div v-loading="innerLoading">
        <div class="form-container">
          <el-form ref="form2" :model="formData2" label-width="100px" :rules="ruleForm2">
            <el-row :gutter="10">
              <el-col :span="8">
                <el-form-item :label="$t('UI.公司名称')" prop="CompanyName">
                  <el-input v-model="formData2.CompanyName" clearable></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item :label="$t('UI.税号')">
                  <el-input v-model="formData2.TaxId" clearable></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item :label="$t('UI.网址')">
                  <el-input v-model="formData2.Website" clearable></el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="10">
              <el-col :span="8">
                <el-form-item :label="$t('UI.法人')">
                  <el-input v-model="formData2.LegalPerson" clearable></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item :label="$t('UI.开户银行')">
                  <el-input v-model="formData2.BankName" clearable></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item :label="$t('UI.开户账号')">
                  <el-input v-model="formData2.BankAccount" clearable></el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="10">
              <el-col :span="8">
                <el-form-item :label="$t('UI.业务')">
                  <el-input v-model="formData2.BusinessScope" clearable></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item :label="$t('UI.注册资本(元)')">
                  <el-input v-model="formData2.RegisteredCapital" clearable></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item :label="$t('UI.邮政编码')">
                  <el-input v-model="formData2.ZipCode" clearable></el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="10">
              <el-col :span="8">
                <el-form-item :label="$t('UI.注册地址')">
                  <el-input v-model="formData2.RegisteredAddress" clearable></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item :label="$t('UI.电话')">
                  <el-input v-model="formData2.Telephone" clearable></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item :label="$t('UI.邮箱')">
                  <el-input v-model="formData2.Email" clearable></el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="10">
              <el-col :span="16">
                <el-form-item :label="$t('UI.备注')">
                  <el-input type="textarea" :autosize="{ minRows: 4 }" v-model="formData2.Memo" clearable></el-input>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>
        <div style="width:950px;margin:auto">
          <el-divider content-position="left">{{ $t('UI.联系地址') }}</el-divider>
          <el-table :data="tableDataAddress" border class="table" ref="multipleTable" header-cell-class-name="table-header">
            <el-table-column prop="Address" :label="$t('UI.地址')" align="center" show-overflow-tooltip=""></el-table-column>
            <el-table-column prop="ZipCode" :label="$t('UI.邮编')" align="center" show-overflow-tooltip></el-table-column>
            <el-table-column prop="ContactPerson" :label="$t('UI.联系人')" align="center" show-overflow-tooltip></el-table-column>
            <el-table-column prop="Telephone" :label="$t('UI.电话')" align="center" show-overflow-tooltip></el-table-column>
            <el-table-column prop="MobilePhone" :label="$t('UI.手机号')" align="center" show-overflow-tooltip></el-table-column>
            <el-table-column prop="EMail" :label="$t('UI.邮箱')" align="center" show-overflow-tooltip></el-table-column>
            <el-table-column prop="Memo" :label="$t('UI.备注')" align="center" show-overflow-tooltip></el-table-column>
            <el-table-column :label="$t('UI.默认地址')" width="80" align="center">
              <template v-slot="scope">
                <el-switch v-model="scope.row.IsDefault" @change="value => changeDafaultAddress(value, scope.row, scope.$index)"></el-switch>
              </template>
            </el-table-column>
            <el-table-column width="70" align="center">
              <template #header>
                <el-tooltip :content="$t('UI.添加')" placement='right'>
                  <el-button icon='el-icon-plus' circle @click="addAddress"></el-button>
                </el-tooltip>
              </template>
              <template #default="scope">
                <el-button text icon="el-icon-delete" class="text-red" @click="handleDeleteAddress(scope.$index, scope.row)">{{ $t('UI.删除') }}</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer" style="display:flex;justify-content:center;margin-top:10px">
          <el-button @click="innerVisible = false">{{ $t('UI.取 消') }}</el-button>
          <el-button type="primary" @click="saveForm2" :loading="editLoading">{{ $t('UI.确 定') }}</el-button>
        </span>
      </template>
    </el-dialog>

    <!--编辑的时候增加联系地址 -->
    <el-dialog :title="$t('UI.新增地址')" v-model="addressVisible" width="600px" v-dialogDrag>
      <el-form ref="formAddress" :model="formAddress" label-width="70px" :rules="ruleFormAddress">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.地址')" prop="Address">
              <el-input v-model="formAddress.Address" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.地址类型')" prop="AddressType">
              <el-input v-model="formAddress.AddressType" clearable></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.联系人')" prop="ContactPerson">
              <el-input v-model="formAddress.ContactPerson" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.手机号')" prop="MobilePhone">
              <el-input v-model="formAddress.MobilePhone" clearable autocomplete="new-password"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.邮编')" prop="ZipCode">
              <el-input v-model="formAddress.ZipCode" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.电话')" prop="Telephone">
              <el-input v-model="formAddress.Telephone" clearable></el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.邮箱')" prop="EMail">
              <el-input v-model="formAddress.EMail" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.备注')">
              <el-input type="textarea" :autosize="{ minRows: 1 }" v-model="formAddress.Memo" clearable></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="addressVisible = false">{{ $t('UI.取 消') }}</el-button>
          <el-button type="primary" @click="saveEditAddress">{{ $t('UI.确 定') }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  data() {
    return {
      innerLoading: this.loading,
      innerVisible: false,
      addressVisible: false,
      formAddress: {
        Address: '',
        AddressType: '',
        ZipCode: '',
        ContactPerson: '',
        Telephone: '',
        MobilePhone: '',
        EMail: '',
        Memo: '',
        IsDefault: true,
      },
      formData2: {},
      ruleForm2: { CompanyName: [{ required: true, message: this.$t('UI.请填写公司名称'), trigger: 'blur' }] },
      ruleFormAddress: { Address: [{ required: true, message: this.$t('UI.请填写地址'), trigger: 'blur' }], ContactPerson: [{ required: true, message: this.$t('UI.请填写联系人'), trigger: 'blur' }], MobilePhone: [{ required: true, message: this.$t('UI.请填写手机号'), trigger: 'blur' }] },
      tableDataAddress: [],
    }
  },

  components: {},
  props: {
    loading: {
      default: false,
    },
    innerData: '',
    visible: {
      type: Boolean,
      default: false,
    },
    editLoading: {
      type: Boolean,
      default: false,
    },
  },

  watch: {
    visible(val, oldVal) {
      if (val === oldVal) {
        return
      }
      this.innerVisible = val
    },
    // 如果内部有新值变化，更新外部visible
    innerVisible(val, oldVal) {
      if (val === oldVal) {
        return
      }
      if (!val) {
        this.formData2 = { CompanyName: '', TaxId: '', Website: '', LegalPerson: '', BankName: '', BankAccount: '', BusinessScope: '', RegisteredCapital: 0, ZipCode: '', RegisteredAddress: '', Telephone: '', Email: '', LogoImage: '', SloganImage: '', Memo: '' }
        this.tableDataAddress = []
        this.$nextTick(function () {
          this.$refs['form2'].resetFields()
        })
      }
      this.$emit('update:visible', val)
    },
    innerData(val) {
      if (val) {
        this.formData2 = val
        this.tableDataAddress = val.CompanyAddresses ? val.CompanyAddresses : []
      }
    },
    loading(val) {
      this.innerLoading = val
    },
  },
  methods: {
    //保存编辑
    saveForm2() {
      this.$refs['form2'].validate(valid => {
        if (valid) {
          var sortFilter = {
            companyInfoId: this.formData2.CompanyInfoId ? this.formData2.CompanyInfoId : 0,
            companyName: this.formData2.CompanyName,
            taxId: this.formData2.TaxId ? this.formData2.TaxId : '',
            website: this.formData2.Website ? this.formData2.Website : '',
            legalPerson: this.formData2.LegalPerson ? this.formData2.LegalPerson : '',
            bankName: this.formData2.BankName ? this.formData2.BankName : '',
            bankAccount: this.formData2.BankAccount ? this.formData2.BankAccount : '',
            businessScope: this.formData2.BusinessScope ? this.formData2.BusinessScope : '',
            registeredCapital: this.formData2.RegisteredCapital ? this.formData2.RegisteredCapital : 0,
            zipCode: this.formData2.ZipCode ? this.formData2.ZipCode : '',
            registeredAddress: this.formData2.RegisteredAddress ? this.formData2.RegisteredAddress : '',
            telephone: this.formData2.Telephone ? this.formData2.Telephone : '',
            email: this.formData2.Email ? this.formData2.Email : '',
            logoImage: this.formData2.LogoImage ? this.formData2.LogoImage.split('#')[0] : '',
            memo: this.formData2.Memo ? this.formData2.Memo : '',
            companyAddresses: this.tableDataAddress,
          }
          this.$emit('saveCompany', sortFilter)
        }
      })
    },
    //修改默认地址
    changeDafaultAddress(value, row, index) {
      if (value) {
        this.tableDataAddress.forEach(item => {
          item.IsDefault = false
        })
        this.tableDataAddress[index].IsDefault = true
      }
    },
    //删除
    handleDeleteAddress(index) {
      this.tableDataAddress.splice(index, 1)
    },
    //新增地址
    addAddress() {
      this.addressVisible = true

      if (this.tableDataAddress.length == 0) {
        this.formAddress.IsDefault = true
      }
      this.$nextTick(function () {
        this.formAddress = {
          AddressType: '',
          Address: '',
          ZipCode: '',
          ContactPerson: '',
          Telephone: '',
          MobilePhone: '',
          EMail: '',
          Memo: '',
          IsDefault: false,
        }
        this.$refs['formAddress'].resetFields()
      })
    },

    //保存地址信息
    saveEditAddress() {
      this.$refs['formAddress'].validate(valid => {
        if (valid) {
          this.addressVisible = false
          this.tableDataAddress.push(this.formAddress)
        }
      })
    },
  },
}
</script>

<style></style>
