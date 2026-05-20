<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-3-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">添加</el-button>

          <el-row class="t-search-container">
            <div class="t-search-out2">
              <newOptionInput v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">
              查询
            </div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.Ctl_NO_Title')" min-width="20%">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="CustomerCode" :label="$t('UI.Ctl_Customer_Code_Title')">
          </el-table-column>
          <el-table-column prop="CustomerName" :label="$t('UI.Ctl_Customer_Name_Title')">
          </el-table-column>
          <el-table-column prop="CustomerShortName" :label="$t('UI.Ctl_Customer_ShortName_Title')">
          </el-table-column>
          <el-table-column :label="$t('UI.Ctl_Operation_Title')" width="150" fixed="right" align="center">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.Ctl_Edit_Title") }}</el-button>
                <el-button text @click="deleteRow($index, row)" class="table-del table-btn" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.Ctl_Delete_Title") }}</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
      </div>
    </div>

    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-mini" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Customer_Code_Title') + ':'" prop="CustomerCode">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formData.CustomerCode">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Customer_Name_Title') + ':'" prop="CustomerName">
              <el-input v-model="formData.CustomerName" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Customer_ShortName_Title') + ':'" prop="CustomerShortName">
              <el-input v-model="formData.CustomerShortName" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Memo_Title') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :readonly="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div class="title" v-if="false"><span>公司信息</span></div>
      <el-form ref="form" :model="Company" label-width="100px" v-if="false">
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_TaxID_Title') + ':'" prop="TaxId">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="Company.TaxId">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_Website_Title') + ':'" prop="Website">
              <el-input v-model="Company.Website" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_LegalPerson_Title') + ':'" prop="LegalPerson">
              <el-input v-model="Company.LegalPerson" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_BankName_Title') + ':'" prop="BankName">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="Company.BankName">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_BankAccount_Title') + ':'" prop="BankAccount">
              <el-input v-model="Company.BankAccount" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_BusinessScope_Title') + ':'" prop="BusinessScope">
              <el-input v-model="Company.BusinessScope" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_RegisteredCapital_Title') + '(万元)'" prop="RegisteredCapital">
              <el-input-number v-model="Company.RegisteredCapital" :placeholder="$t('UI.Ctl_InputText_Title')" :min='0'></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_ZipCode_Title') + ':'" prop="ZipCode">
              <el-input v-model="Company.ZipCode" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_RegisteredAddress_Title') + ':'" prop="RegisteredAddress">
              <el-input v-model="Company.RegisteredAddress" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_Telephone_Title') + ':'" prop="Telephone">
              <el-input v-model="Company.Telephone" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_Email_Title') + ':'" prop="Email">
              <el-input v-model="Company.Email" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_Memo_Title') + ':'">
              <el-input type="textarea" autosize v-model="Company.Memo" :readonly="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs v-model="activeName" v-if="false">
        <el-tab-pane label="地址信息" name="first">
          <el-table :data="CompanyAddress" :row-key="getRowKey" :expand-row-keys="expends" border class="table" ref="multipleTable" header-cell-class-name="table-header" v-if="editVisible">
            <el-table-column type="index"></el-table-column>
            <el-table-column type="expand">
              <template #default="props">
                <div v-if="props.row&&props.row.AddressInfo&&props.row.AddressInfo.length > 0">
                  <div v-for="(item, index) in props.row.AddressInfo" :key="index" class="expandItem">
                    <el-form label-position="left" inline class="demo-table-expand">
                      <el-form-item class="el-form-items" label="地址" style=" height: 23px !important; line-height: 23px !important;">
                        <el-tooltip :content="item.Address" placement="top">
                          <span class="addressSize">{{ item.Address }}</span>
                        </el-tooltip>
                      </el-form-item>
                      <el-form-item class="el-form-items" label="邮编" style=" height: 23px !important; line-height: 23px !important;">
                        <span>{{ item.ZipCode }}</span>
                      </el-form-item>
                      <el-form-item class="el-form-items" label="联系人" style=" height: 23px !important; line-height: 23px !important;">
                        <span class="addressSize">{{
                          item.ContactPerson
                        }}</span>
                      </el-form-item>
                      <el-form-item class="el-form-items" label="性别" style=" height: 23px !important; line-height: 23px !important;">
                        <span class="addressSize">{{
                          item.ContactPersonSex
                        }}</span>
                      </el-form-item>
                      <el-form-item class="el-form-items" label="职位" style=" height: 23px !important; line-height: 23px !important;">
                        <span class="addressSize">{{
                          item.ContactPersonJobTitle
                        }}</span>
                      </el-form-item>
                      <el-form-item class="el-form-items" label="电话" style=" height: 23px !important; line-height: 23px !important;">
                        <span class="addressSize">{{ item.Telephone }}</span>
                      </el-form-item>
                      <el-form-item class="el-form-items" label="手机" style=" height: 23px !important; line-height: 23px !important;">
                        <span class="addressSize">{{ item.MobilePhone }}</span>
                      </el-form-item>
                      <el-form-item class="el-form-items" label="邮箱" style=" height: 23px !important; line-height: 23px !important;">
                        <span class="addressSize">{{ item.EMail }}</span>
                      </el-form-item>
                    </el-form>
                    <div style="position: absolute;margin: auto;top: 0;  bottom: 0; height: 24px;right:0">
                      <el-tooltip :content="$t('UI.Ctl_Edit_Title')" placement="left">
                        <el-button :disabled="showEdit == false" class="itemBtn" circle icon="el-icon-edit-outline" @click="
                            handleEditAddressChild(
                              index,
                              item,
                              props.$index,
                              props.row
                            )
                          "></el-button>
                      </el-tooltip>
                      <el-tooltip :content="$t('UI.Func_Delete_Title')" placement="right">
                        <el-button :disabled="showEdit == false" class="itemBtn" circle icon="el-icon-delete" @click="handleDeleteChild(index, item, props.row)"></el-button>

                      </el-tooltip>
                    </div>
                  </div>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="AddressType" :label="$t('UI.Ctl_AddressType')" align="center">
            </el-table-column>
            <el-table-column prop="IsDefault" :label="$t('UI.Ctl_IsDefault')" width="150px">
              <template #default="scope">
                <el-switch v-model="scope.row.IsDefault" disabled> </el-switch>
              </template>
            </el-table-column>
            <el-table-column prop="Memo" label="备注"> </el-table-column>
            <el-table-column align="center" width="160">
              <template #header>
                <el-tooltip content="添加" placement="right">
                  <el-button circle icon="el-icon-plus" @click="addAddress()"></el-button>
                </el-tooltip>
              </template>
              <template #default="scope">
                <el-tooltip :content="$t('UI.Func_Create_Title')" placement="right">
                  <el-button circle class="itemBtn" icon="el-icon-plus" @click="handleAddAddress(scope.$index, scope.row)">
                  </el-button>
                </el-tooltip>
                <el-tooltip :content="$t('UI.Ctl_Edit_Title')" placement="right">
                  <el-button circle class="itemBtn" icon="el-icon-edit-outline" @click="handleEditAddress(scope.$index, scope.row)"></el-button>
                </el-tooltip>
                <el-tooltip :content="$t('UI.Func_Delete_Title')" placement="right">
                  <el-button circle class="itemBtn" icon="el-icon-delete" @click="handleDelete(scope.$index, scope.row)"></el-button>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading0" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <el-dialog class="dialog-mini" :append-to-body="false" :title="dialogNameAddress" v-model="dialogAddAddressVisible" :close-on-click-modal="false">
      <el-form ref="formAddress" :model="formAddress" label-width="100px" :rules="ruleFormAddress">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item label="地址类型" prop="AddressType">
              <el-input v-model="formAddress.AddressType" clearable> </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item label="默认">
              <el-switch v-model="formAddress.IsDefault"> </el-switch>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item label="描述">
              <el-input type="textarea" :autosize="{ minRows: 1 }" v-model="formAddress.Memo" clearable></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="addAddressSubmit" :loading="edit_loading1" v-if="dialogName != '查看'" class="dialog-footer-sure">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button @click="dialogAddAddressVisible = false">{{
            $t("UI.Func_Cancel_Title")
          }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-mini" :append-to-body="false" :title="dialogNameAddress" v-model="dialogEditAddressVisible" :close-on-click-modal="false">
      <el-form ref="formAddress" :model="formAddress" label-width="100px" :rules="ruleFormAddress">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item label="地址类型" prop="AddressType">
              <el-input v-model="formAddress.AddressType" clearable> </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item label="默认">
              <el-switch v-model="formAddress.IsDefault"> </el-switch>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item label="描述">
              <el-input type="textarea" :autosize="{ minRows: 1 }" v-model="formAddress.Memo" clearable></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="editAddressSubmit" :loading="edit_loading1" v-if="dialogName != '查看'" class="dialog-footer-sure">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button @click="dialogEditAddressVisible = false">{{
            $t("UI.Func_Cancel_Title")
          }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 地址详情弹出框 -->
    <el-dialog class="dialog-small" :append-to-body="false" :title="dialogNameAddressChild" v-model="dialogAddAddressVisibleChild" :close-on-click-modal="false">
      <el-form ref="formAddressChild" :model="formAddressChild" label-width="100px" :rules="ruleFormAddressChild">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item label="地址" prop="Address">
              <el-input v-model="formAddressChild.Address" clearable>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮箱" prop="EMail">
              <el-input v-model="formAddressChild.EMail" clearable> </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item label="邮编" prop="ZipCode">
              <el-input v-model="formAddressChild.ZipCode" clearable>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系人" prop="ContactPerson">
              <el-input v-model="formAddressChild.ContactPerson" clearable>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item label="性别" prop="ContactPersonSex">
              <el-input v-model="formAddressChild.ContactPersonSex" clearable>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="职位" prop="ContactPersonJobTitle">
              <el-input v-model="formAddressChild.ContactPersonJobTitle" clearable>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item label="电话" prop="Telephone">
              <el-input v-model="formAddressChild.Telephone" clearable>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机" prop="MobilePhone">
              <el-input v-model="formAddressChild.MobilePhone" clearable>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item label="描述">
              <el-input type="textarea" :autosize="{ minRows: 1 }" v-model="formAddressChild.Memo" clearable></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="addAddressSubmitChild" :loading="edit_loading2" v-if="dialogName != '查看'" class="dialog-footer-sure">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button @click="dialogAddAddressVisibleChild = false">{{
            $t("UI.Func_Cancel_Title")
          }}</el-button>
        </span>
      </template>
    </el-dialog>
    <dialogImport ref="uploadExcel" v-model:visible="importVisible" @submitImport="submitImport"></dialogImport>
    <dialogPrint v-model:visible="printVisible"></dialogPrint>
  </div>
</template>
<script>
import dialogImport from "../../../components/common/dialogImport.vue";
import dialogPrint from "../../../components/common/dialogPrint.vue";
export default {
  name: "Customer",
  data() {
    return {
      suffix: 'BAS.Customer.',
      loadingERPSync: false,
      printVisible: false,
      InventoryList: [],
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [
        {
          label: "编码",
          value: "CustomerCode"
        },
        {
          label: "名称",
          value: "CustomerName"
        }
      ],
      ProductList: [],
      MemberId: "",
      edit_loading0: false,
      edit_loading1: false,
      edit_loading2: false,
      edit_loading: false, //防止重复提交
      dialogName: "客户",
      dialogNameAddress: "公司地址",
      dialogNameAddressChild: "地址信息",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "CustomerCode",
        PageIndex: 1,
        PageSize: 20
      },
      DetailItems: [],
      rolePageIndex: 1,
      rolePageSize: 5,
      childTotalCount: 0,
      tableData: [],
      ruleForm: {
        CustomerCode: [
          { required: true, message: "请输入编码", trigger: "change" }
        ],
        CustomerName: [
          { required: true, message: "请输入名称", trigger: "change" }
        ],
        CustomerShortName: [
          { required: true, message: "请输入简称", trigger: "change" }
        ]
      },
      ruleFormAddress: {
        AddressType: [
          { required: true, message: "请输入地址类型", trigger: "change" }
        ]
      },
      ruleFormAddressChild: {
        Address: [{ required: true, message: "请输入地址", trigger: "change" }]
      },
      editVisible: false,
      dialogAddAddressVisible: false,
      dialogEditAddressVisible: false,
      dialogAddAddressVisibleChild: false,
      TotalCount: 0,
      formData: {},
      Company: {
        CompanyName: "",
        TaxId: "",
        Website: "",
        LegalPerson: "",
        BankName: "",
        BankAccount: "",
        BusinessScope: "",
        RegisteredCapital: 0,
        ZipCode: "",
        RegisteredAddress: "",
        Telephone: "",
        Email: "",
        Memo: ""
      },
      CompanyAddress: [],
      formAddress: {},
      expends: [],
      formAddressChild: {}
    };
  },
  created() { },
  components: { dialogImport, dialogPrint },
  mounted() {
    this.getData();
  },
  methods: {
    ERPSync() {
      let doc = this
      this.$confirmERPSync(function () {
        doc.loadingERPSync = true
        doc.$http.get("/api/ERPSync/CustomerSync").then(res => {
          doc.loadingERPSync = false
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.Msg_System_SyncSucess'))
            doc.getData()
          } else {
            doc.getData()
            doc.$message.error(doc.resMessage(res))
          }
        }).catch(err => {
          doc.loadingERPSync = false
          doc.getData()
        })
      })
    },
    changeDate() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    addAddressSubmitChild() {
      this.$refs["formAddressChild"].validate(valid => {
        if (valid) {
          let doc = this;
          if (
            doc.formAddressChild.Address == undefined ||
            doc.formAddressChild.Address == ""
          ) {
            doc.$message.warning("地址不能为空");
            return;
          }
          if (this.edit_loading2) {
            return
          }
          this.edit_loading2 = true
          this.dialogAddAddressVisibleChild = false;
          if (this.formAddressChild.edit) {
            for (let n in doc.formAddressChild) {
              doc.CompanyAddress[doc.addressParentIndex].AddressInfo[
                this.addressChildIndex
              ][n] = doc.formAddressChild[n];
            }
          } else {
            doc.CompanyAddress[doc.addressParentIndex].AddressInfo.push(
              doc.formAddressChild
            );
          }

          if (
            this.expends.indexOf(
              doc.CompanyAddress[doc.addressParentIndex].id
            ) < 0
          ) {
            this.expends.push(doc.CompanyAddress[doc.addressParentIndex].id);
          }
          this.$forceUpdate();
        }
      });
    },
    //编辑地址子表
    handleEditAddressChild(index, item, rowIndex, row) {
      this.dialogAddAddressVisibleChild = true;
      this.edit_loading2 = false
      this.addressParentIndex = rowIndex;
      this.addressChildIndex = index;
      this.formAddressChild = JSON.parse(JSON.stringify(item));
      this.formAddressChild.edit = true;
      // this.$set(this.formAddressChild, "edit", true);
    },
    //删除地址子表
    handleDeleteChild(index, item, row) {
      row.AddressInfo.splice(index, 1);
    },
    addAddress: function () {
      var doc = this;
      this.formAddress = {
        id: new Date().getTime(),
        CompanyAddressId: 0,
        AddressInfo: [],
        children: [],
        CompanyType: 2,
        AddressType: "",
        IsDefault: false,
        Memo: ""
      };
      doc.dialogAddAddressVisible = true;
      this.edit_loading1 = false
      this.$nextTick(() => {
        this.$refs.formAddress.resetFields();
      });
    },
    handleEditAddress: function (index, row) {
      this.formAddress = JSON.parse(JSON.stringify(row));
      this.formAddress.index = index;
      this.dialogEditAddressVisible = true;

      this.edit_loading1 = false
    },
    editAddressSubmit: function () {
      this.$refs["formAddress"].validate(valid => {
        if (valid) {
          var doc = this;
          if (doc.formAddress.IsDefault == true) {
            for (var i = 0; i < this.CompanyAddress.length; i++) {
              if (i != doc.formAddress.index) {
                this.CompanyAddress[i].IsDefault = false;
              }
            }
          }
          doc.dialogEditAddressVisible = false;
          for (let n in doc.formAddress) {
            doc.CompanyAddress[doc.formAddress.index][n] = doc.formAddress[n];
          }
        }
      });
    },
    addAddressSubmit() {
      this.$refs["formAddress"].validate(valid => {
        if (valid) {
          if (this.edit_loading1) {
            return
          }
          this.edit_loading1 = true
          var doc = this;
          if (doc.formAddress.IsDefault == true) {
            for (var i = 0; i < this.CompanyAddress.length; i++) {
              this.CompanyAddress[i].IsDefault = false;
            }
          }
          doc.CompanyAddress.push(doc.formAddress);
          doc.dialogAddAddressVisible = false;
        }
      });
    },
    changeSelect0(value, label) {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    //搜索
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    //重置
    resetSearch() {
      this.searchData.optionValue = "CustomerCode";
      this.$refs.newOptionInput1.deleteInput();
      this.searchData.WorkGroupId = "";
      this.searchData.CustomerName = "";
      this.searchData.DataRange = [];
    },
    toSearch(v1, v2) {
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    getRowKey(row) {
      return row.id;
    },
    getData() {
      //查询条件
      let v1 = this.searchData.optionValue;
      let v2 = this.$refs.newOptionInput1.inputSearch;
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      var sortFilter = {
        sortConditions: [{ FieldName: "CustomerId", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.CustomerName && this.searchData.CustomerName != "") {
        filters.push({
          FieldName: "CustomerName",
          FieldValues: [this.searchData.CustomerName],
          Operator: "Contains"
        });
      }
      if (this.searchData.CustomerCode && this.searchData.CustomerCode != "") {
        filters.push({
          FieldName: "CustomerCode",
          FieldValues: [this.searchData.CustomerCode],
          Operator: "Contains"
        });
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/Customer/GetList", JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.TotalCount = result.TotalCount;
            this.tableData = result.Collection;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
          this.loading = false;
        });
    },
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/Customer/DeleteById";
        doc.$http.get(url, { id: row.CustomerId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    // 触发搜索按钮
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    //新增地址子表
    handleAddAddress(index, row) {
      this.formAddressChild = {
        id: new Date().getTime(),
        Address: "",
        EMail: "",
        ZipCode: "",
        ContactPerson: "",
        ContactPersonSex: "",
        ContactPersonJobTitle: "",
        Telephone: "",
        MobilePhone: "",
        Memo: ""
      };
      this.addressParentIndex = index;
      this.dialogAddAddressVisibleChild = true;
      this.edit_loading2 = false
      this.$nextTick(() => {
        this.$refs.formAddressChild.resetFields();
      });
    },
    // 删除操作

    handleDelete(index, r) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.CompanyAddress.splice(index, 1);
      });
    },
    // 编辑操作
    handleEdit(index, row) {
      var doc = this;
      this.canEdit = true;
      this.activeName = "first";
      this.DetailItems = [];
      this.dialogName = this.$t('UI.Func_Update_Title');
      this.editVisible = true;
      this.edit_loading0 = false
      this.MemberId = row.MemberId;
      this.$nextTick(function () {
        doc.formData = JSON.parse(JSON.stringify(row));
        // doc.GetCompany(row.CustomerId);
        // doc.GetCompanyAddress(row.CustomerId);
        // this.formData.IsDelete = row.IsDelete ? 1 : 0;
        this.$refs.formData.resetFields();
        // this.$refs.multipleTable.clearSelection();
      });
    },
    GetCompany(OwnerId) {
      var doc = this;
      var url = "/api/Company/GetList";
      var sortFilter = {};
      var filters = [];
      filters.push({
        FieldName: "CompanyId",
        FieldValues: [OwnerId],
        Operator: "Equals"
      });
      filters.push({ FieldName: "CompanyType", FieldValues: [2], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = JSON.parse(res.data).Collection;
          if (result.length == 1) {
            doc.Company = result[0];
          }
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    GetCompanyAddress(OwnerId) {
      var doc = this;
      var url = "/api/Company/GetAddressList";
      var sortFilter = {};
      var filters = [];
      filters.push({
        FieldName: "CompanyId",
        FieldValues: [OwnerId],
        Operator: "Equals"
      });
      filters.push({ FieldName: "CompanyType", FieldValues: [2], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          let arr = [];
          doc.CompanyAddress = JSON.parse(res.data).Collection;
          doc.CompanyAddress.forEach(item => {
            item.id = item.CompanyAddressId;
            arr.push(item.CompanyAddressId);
          });
          doc.expends = arr;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          // doc.formData.CompanyInfo = doc.Company;
          // doc.formData.CompanyAddressList = doc.CompanyAddress;
          let url1 = doc.formData.CustomerId
            ? "/api/Customer/Update"
            : "/api/Customer/Create";
          if (doc.edit_loading0) {
            return
          }
          doc.edit_loading0 = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.editVisible = false;
              if (!doc.formData.CustomerId) {
                doc.searchData.PageIndex = 1;
              }
              doc.getData();
            } else {
              doc.edit_loading0 = false
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.searchData.PageIndex = val;
      this.getData();
    },
    //添加
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading0 = false
      this.activeName = "first";
      this.dialogName = this.$t('UI.Func_Add_Title');
      this.$forceUpdate();

      this.$nextTick(function () {
        this.formData = {
          Memo: ""
        };
        this.Company = {
          CompanyType: 2,
          CompanyName: "",
          TaxId: "",
          Website: "",
          LegalPerson: "",
          BankName: "",
          BankAccount: "",
          BusinessScope: "",
          RegisteredCapital: 0,
          ZipCode: "",
          RegisteredAddress: "",
          Telephone: "",
          Email: "",
          Memo: ""
        };
        this.CompanyAddress = [];
        this.$refs.formData.resetFields();
        this.$refs.multipleTable.clearSelection();
      });
    },
    exportTemplate() {
      var link = document.createElement("a");
      link.href = this.$store.state.downloadUrl + "/Customer.xlsx";
      link.style = "visibility:hidden";
      link.download =
        "客户" + this.$moment(Date.now()).format("YYYYMMDDHHmmss") + ".xls";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    submitImport(excelData) {
      var doc = this;
      var newExcelData = [];
      for (var i = 1; i < excelData.length; i++) {
        newExcelData.push(excelData[i]);
      }
      var url = "/api/Customer/CreateList";
      this.$http.post(url, JSON.stringify(newExcelData)).then(res => {
        if (res.status == 200) {
          doc.$message.success("导入成功");
          doc.importVisible = false;
          doc.getData();
        } else {
          doc.$message.error(doc.resMessage(res));
          doc.$refs.uploadExcel.clearFiles();
        }
      });
    },
    //导入
    importExcel() {
      this.importVisible = true;
    },
    //导出
    exportExcel() {
      var doc = this;
      var url = "/api/Customer/GetList";
      var sortFilter = {};
      var filters = [];
      if (this.searchData.CustomerName && this.searchData.CustomerName != "") {
        filters.push({
          FieldName: "CustomerName",
          FieldValues: [this.searchData.CustomerName],
          Operator: "Contains"
        });
      }
      if (this.searchData.CustomerCode && this.searchData.CustomerCode != "") {
        filters.push({
          FieldName: "CustomerCode",
          FieldValues: [this.searchData.CustomerCode],
          Operator: "Contains"
        });
      }
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = JSON.parse(res.data).Collection;
          var aoa = [
            ['CustomerCode', 'CustomerName', 'CustomerShortName', 'Memo'],
            ['客户编码', '客户名称', '客户简称', '备注'],
          ];

          for (var i = 0; i < result.length; i++) {
            let arr = [result[i].CustomerCode, result[i].CustomerName, result[i].CustomerShortName, result[i].Memo]
            aoa.push(arr)
          }
          var sheet = this.XLSX.utils.aoa_to_sheet(aoa);
          let excelNmae = "客户" + this.$moment(Date.now()).format("YYYYMMDDHHmmss") + '.xlsx'
          this.openDownloadDialog(this.sheet2blob(sheet), excelNmae);
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    toPrint() {
      this.printVisible = true
    },
  }
};
</script>
<style scoped>
.labelno >>> .el-form-item__content {
  margin-left: 0px !important;
}
.demo-table-expand .el-form-item {
  margin-right: 0;
  width: calc((100% - 120px) / 4);
  float: left;
  display: flex;
  padding: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.demo-table-expand .el-form-item .el-form-item__content {
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 12px;
}

.expandItem {
  position: relative;
  overflow: auto;
  padding: 6px 0;
}

.expandItem:after {
  position: absolute;
  content: "";
  bottom: 0;
  left: 0;
  right: 0;
  height: 1px;
  background-color: #dcdcdc;
}

.expandItem:last-child:after {
  display: none;
}
.demo-table-expand {
  font-size: 0;
}

.demo-table-expand label {
  width: 50px;
  color: #99a9bf;
  float: left !important;
  height: 32px !important;
  line-height: 32px !important;
}

.el-form-items {
  margin-right: 0;
  margin-bottom: 0;
  width: calc((100% - 120px) / 4);
  float: left;
  display: flex;
  padding: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.el-form-items,
.addressSize {
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 12px;
}
.expandItem {
  position: relative;
  overflow: auto;
}
.expandItem:after {
  position: absolute;
  content: "";
  bottom: 0;
  left: 0;
  right: 0;
  height: 1px;
  background-color: #dcdcdc;
}
.expandItem:last-child:after {
  display: none;
}
</style>
