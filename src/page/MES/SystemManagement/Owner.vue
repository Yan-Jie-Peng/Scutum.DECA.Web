<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn "></div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-form ref="form" :model="form" label-width="100px" :rules="ruleForm" style="height:190px">
          <el-col style="width:100%;float:left">
            <el-row :gutter="10">
              <el-col :span="24">
                <el-form-item :label="$t('UI.编码')+'：'" prop="OwnerCode">
                  <el-input v-if="showEdit" v-model="form.OwnerCode" clearable :disabled="showEdit == false">
                  </el-input>
                  <div v-else class="text-show">{{form.OwnerCode?form.OwnerCode:"-"}}</div>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item :label="$t('UI.名称')+'：'" prop="OwnerName">
                  <el-input v-if="showEdit" v-model="form.OwnerName" clearable :disabled="showEdit == false"></el-input>
                  <div v-else class="text-show">{{form.OwnerName?form.OwnerName:"-"}}</div>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item :label="$t('UI.简称')+'：'" prop="OwnerShortName">
                  <el-input v-if="showEdit" v-model="form.OwnerShortName" clearable :disabled="showEdit == false"></el-input>
                  <div v-else class="text-show">{{form.OwnerShortName?form.OwnerShortName:"-"}}</div>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item :label="$t('UI.公司标语')+'：'" prop="OwnerSlogan">
                  <el-input v-if="showEdit" v-model="form.OwnerSlogan" clearable :disabled="showEdit == false"></el-input>
                  <div v-else class="text-show">{{form.OwnerSlogan?form.OwnerSlogan:"-"}}</div>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item :label="$t('UI.备注')+'：'" prop="Memo">
                  <el-input v-if="showEdit" v-model="form.Memo" clearable :disabled="showEdit == false"></el-input>
                  <div v-else class="text-show">{{form.Memo?form.Memo:"-"}}</div>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="Logo：">
                  <template v-if="showEdit == false">
                    <div>
                      <img v-if="ImageUrl" :src="ImageUrl" class="avatar" />
                      <i v-else class="el-icon-picture-outline avatar-uploader-icon"></i>
                    </div>
                  </template>
                  <template v-else>
                    <div class="upload-img">
                      <div v-show="ImageUrl != ''" class="upload-delete">
                        <i class="el-icon-delete" @click="handleRemove()"> </i>
                      </div>
                      <el-upload class="avatar-uploader el-form-item__content" action="" :show-file-list="false" :before-upload="beforeUpload" :on-success="handleSuccess" :http-request="imgUploadUrl">
                        <img v-if="ImageUrl" :src="ImageUrl" class="avatar" />
                        <i v-else class="el-icon-plus avatar-uploader-icon"></i>
                      </el-upload>
                    </div>
                  </template>
                </el-form-item>
              </el-col>
              <el-col :span="24" style="margin-top:20px">
                <div class="dialog-footer" style="padding-left:100px" v-if="showEdit == false">
                  <el-button @click="showEdit = true" type="primary" :disabled="DisabledBtn(suffix+'Edit')" class="dialog-footer-sure">{{$t('UI.编辑')}}</el-button>
                </div>
                <div class="dialog-footer" style="padding-left:100px" v-if="showEdit">
                  <el-button @click="OwnerSubmit" :loading="edit_loading" class="dialog-footer-sure">{{$t('UI.保存')}}</el-button>
                  <el-button @click="cancelSave">{{$t('UI.取消')}}</el-button>
                </div>
              </el-col>

            </el-row>

            <el-form :model="Company" label-width="100px" class="border" v-if="false">
              <el-row :gutter="10">
                <el-col :span="6">
                  <el-form-item :label="$t('UI.税号')">
                    <el-input v-model="Company.TaxId" clearable :disabled="showEdit == false">
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item :label="$t('UI.网站地址')">
                    <el-input v-model="Company.Website" clearable :disabled="showEdit == false"></el-input><span style="color:red"></span>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item :label="$t('UI.法人')">
                    <el-input v-model="Company.LegalPerson" clearable :disabled="showEdit == false"></el-input><span style="color:red"></span>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item :label="$t('UI.开户行')">
                    <el-input v-model="Company.BankName" clearable :disabled="showEdit == false"></el-input><span style="color: red "></span>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="10">
                <el-col :span="6">
                  <el-form-item :label="$t('UI.账号')">
                    <el-input v-model="Company.BankAccount" clearable :disabled="showEdit == false"></el-input><span style="color:red"></span>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item :label="$t('UI.经营范围')">
                    <el-input v-model="Company.BusinessScope" clearable :disabled="showEdit == false"></el-input><span style="color:red"></span>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="注册资金(万元)">
                    <el-input-number v-model="Company.RegisteredCapital" clearable :disabled="showEdit == false" :min="0"></el-input-number><span style="color: red"></span>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item :label="$t('UI.邮编')">
                    <el-input v-model="Company.ZipCode" clearable :disabled="showEdit == false"></el-input><span style="color:red"></span>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="10">
                <el-col :span="6">
                  <el-form-item :label="$t('UI.注册地址')">
                    <el-input v-model="Company.RegisteredAddress" clearable :disabled="showEdit == false"></el-input><span style="color:red"></span>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item :label="$t('UI.电话')">
                    <el-input v-model="Company.Telephone" clearable :disabled="showEdit == false"></el-input><span style="color:red"></span>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item :label="$t('UI.邮箱')">
                    <el-input v-model="Company.Email" clearable :disabled="showEdit == false"></el-input><span style="color:red"></span>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item :label="$t('UI.备注')">
                    <el-input v-model="Company.Memo" type="textarea" autosize :disabled="showEdit == false"></el-input><span style="color:red"></span>
                  </el-form-item>
                </el-col>
              </el-row>
            </el-form>
          </el-col>

        </el-form>
        <div style="margin-top:10px" v-if="false">
          <el-table :data="CompanyAddress" border ref="multipleTable" :row-key="getRowKey" :expand-row-keys="expends" header-cell-class-name="table-header" :height="$store.state.maxTableHeight - 220" v-loading="loading">
            <el-table-column type="expand">
              <template #default="props">
                <div v-if="props.row&&props.row.AddressInfo&&props.row.AddressInfo.length > 0">
                  <div v-for="(item, index) in props.row.AddressInfo" :key="index" class="expandItem">
                    <el-form label-position="left" inline class="demo-table-expand">
                      <el-form-item :label="$t('UI.地址')" style=" height: 23px !important; line-height: 23px !important;">
                        <el-tooltip :content="item.Address" placement="top">
                          <span class="addressSize">{{ item.Address }}</span>
                        </el-tooltip>
                      </el-form-item>
                      <el-form-item :label="$t('UI.邮编')" style=" height: 23px !important; line-height: 23px !important;">
                        <span>{{ item.ZipCode }}</span>
                      </el-form-item>
                      <el-form-item :label="$t('UI.联系人')" style=" height: 23px !important; line-height: 23px !important;">
                        <span class="addressSize">{{ item.ContactPerson }}</span>
                      </el-form-item>
                      <el-form-item :label="$t('UI.性别')" style=" height: 23px !important; line-height: 23px !important;">
                        <span class="addressSize">{{
                        item.ContactPersonSex
                      }}</span>
                      </el-form-item>
                      <el-form-item :label="$t('UI.职位')" style=" height: 23px !important; line-height: 23px !important;">
                        <span class="addressSize">{{
                        item.ContactPersonJobTitle
                      }}</span>
                      </el-form-item>
                      <el-form-item :label="$t('UI.电话')" style=" height: 23px !important; line-height: 23px !important;">
                        <span class="addressSize">{{ item.Telephone }}</span>
                      </el-form-item>
                      <el-form-item :label="$t('UI.手机')" style=" height: 23px !important; line-height: 23px !important;">
                        <span class="addressSize">{{ item.MobilePhone }}</span>
                      </el-form-item>
                      <el-form-item :label="$t('UI.邮箱')" style=" height: 23px !important; line-height: 23px !important;">
                        <span class="addressSize">{{ item.EMail }}</span>
                      </el-form-item>
                    </el-form>
                    <div style="position: absolute;margin: auto;top: 0;  bottom: 0; height: 24px;right:0">
                      <el-tooltip :content="$t('UI.编辑')" placement="left">
                        <el-button :disabled="showEdit == false" circle class="itemBtn" icon="el-icon-edit-outline" @click="
                          handleEditAddressChild(
                            index,
                            item,
                            props.$index,
                            props.row
                          )
                        "></el-button>
                      </el-tooltip>
                      <el-tooltip :content="$t('UI.删除')" placement="right">
                        <el-button :disabled="showEdit == false" circle class="itemBtn" icon="el-icon-delete" @click="handleDeleteChild(index, item, props.row)"></el-button>
                      </el-tooltip>
                    </div>
                  </div>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="AddressType" :label="$t('UI.地址类型')">
            </el-table-column>
            <el-table-column prop="IsDefault" :label="$t('UI.默认')">
              <template #default="{row}">
                <span class=""></span>
                <el-tag class="trueTag" v-if="row.IsDefault">·</el-tag>
                <el-tag class="falseTag" v-else style="">·</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="Memo" :label="$t('UI.备注')"> </el-table-column>
            <el-table-column align="left" width="120">
              <template #header>
                <el-tooltip :content="$t('UI.添加')" placement="right">
                  <el-button :disabled="showEdit == false" circle icon="el-icon-plus" @click="addAddress()"></el-button>
                </el-tooltip>
              </template>
              <template #default="scope">
                <el-tooltip :content="$t('UI.添加')" placement="right">
                  <el-button :disabled="showEdit == false" circle type="success" icon="el-icon-plus" @click="handleAddAddress(scope.$index, scope.row)"></el-button>
                </el-tooltip>
                <el-tooltip :content="$t('UI.编辑')" placement="left">
                  <el-button :disabled="showEdit == false" circle class="itemBtn" icon="el-icon-edit-outline" @click="handleEditAddress(scope.$index, scope.row)"></el-button>
                </el-tooltip>
                <el-tooltip :content="$t('UI.删除')" placement="right">
                  <el-button :disabled="showEdit == false" circle class="itemBtn" icon="el-icon-delete" @click="handleDelete(scope.$index, scope.row)"></el-button>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>
        </div>

      </div>
      <!-- <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
      </div> -->
    </div>
    <el-dialog class="dialog-mini" :append-to-body="false" :title="$t('UI.公司地址')" v-model="dialogAddAddressVisible" top="1vh" :close-on-click-modal="false">
      <el-form ref="formAddress" :model="formAddress" label-width="100px" :rules="ruleFormAddress">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.地址类型')" prop="AddressType">
              <el-input v-model="formAddress.AddressType" clearable> </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.默认')">
              <el-switch v-model="formAddress.IsDefault"> </el-switch>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.描述')">
              <el-input type="textarea" :autosize="{ minRows: 1 }" v-model="formAddress.Memo" clearable></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="addAddressSubmit" :loading="edit_loading" v-if="dialogName != '查看'" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="dialogAddAddressVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-mini" :append-to-body="false" :title="$t('UI.公司地址')" v-model="dialogEditAddressVisible" top="1vh" :close-on-click-modal="false">
      <el-form ref="formAddress" :model="formAddress" label-width="100px" :rules="ruleFormAddress">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.地址类型')" prop="AddressType">
              <el-input v-model="formAddress.AddressType" clearable> </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.默认')">
              <el-switch v-model="formAddress.IsDefault"> </el-switch>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.描述')">
              <el-input type="textarea" :autosize="{ minRows: 1 }" v-model="formAddress.Memo" clearable></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="editAddressSubmit" :loading="edit_loading" v-if="dialogName != '查看'" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="dialogEditAddressVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 地址详情弹出框 -->
    <el-dialog class="dialog-small" :append-to-body="false" :title="$t('UI.地址信息')" v-model="dialogAddAddressVisibleChild" :close-on-click-modal="false">
      <el-form ref="formAddressChild" :model="formAddressChild" label-width="100px" :rules="ruleFormAddressChild">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.地址')" prop="Address">
              <el-input v-model="formAddressChild.Address" clearable>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.邮箱')" prop="EMail">
              <el-input v-model="formAddressChild.EMail" clearable> </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.邮编')" prop="ZipCode">
              <el-input v-model="formAddressChild.ZipCode" clearable>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.联系人')" prop="ContactPerson">
              <el-input v-model="formAddressChild.ContactPerson" clearable>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.性别')" prop="ContactPersonSex">
              <el-input v-model="formAddressChild.ContactPersonSex" clearable>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.职位')" prop="ContactPersonJobTitle">
              <el-input v-model="formAddressChild.ContactPersonJobTitle" clearable>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.电话')" prop="Telephone">
              <el-input v-model="formAddressChild.Telephone" clearable>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.手机')" prop="MobilePhone">
              <el-input v-model="formAddressChild.MobilePhone" clearable>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.描述')">
              <el-input type="textarea" :autosize="{ minRows: 1 }" v-model="formAddressChild.Memo" clearable></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="addAddressSubmitChild" :loading="edit_loading" class="dialog-footer-sure" v-if="dialogName != '查看'">{{ $t("UI.确定") }}</el-button>
          <el-button @click="dialogAddAddressVisibleChild = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: "Owner",
  data() {
    return {
      suffix: 'System:Owner:',
      showEdit: false,
      expends: [],
      addressParentIndex: 0,
      addressChildIndex: 0,
      dialogAddAddressVisibleChild: false,
      formAddressChild: {},
      items: [],
      currentPage: 1,
      total: 0,
      dialogAddAddressVisible: false,
      dialogEditAddressVisible: false,
      form: {
        OwnerCode: "",
        OwnerName: "",
        Memo: "",
        OwnerLogo: ""
      },
      formOld: {},
      CompanyOld: {},
      Company: {
        CompanyName: "",
        CompanyType: 1,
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
      CompanyAddressOld: [],
      formAddress: {},
      disOwner: true,
      ImageList: [],
      ImageUrl: "",
      ImageUrlOld: "",
      Image: {},
      InventoryActionUrl: "",
      file: "",
      optionData0: [
        {
          label: this.$t('UI.编码'),
          value: "KeyCode"
        },
        {
          label: this.$t('UI.名称'),
          value: "KeyName"
        }
      ],
      innerData: "",
      edit_form2_loading: false,
      editCompanyVisible: false,
      HeadPortrait: "",
      SystemMsgSettingId: "",
      UserRoles: [], //编辑的时候，该用户的角色
      edit_loading: false, //防止重复提交
      loading: false,
      dialogName: "",
      roleList: [],
      passwordVisible: false, //重置密码
      formDataPassword: {
        defaultPwd: "",
        defaultPwd2: ""
      },
      activeName: "first",
      searchData: {
        optionValue: "KeyName", //默认显示的下拉
        KeyName: "",
        KeyCode: "",
        IsDelete: "",
        RoleId: "",
        PageIndex: 1,
        PageSize: 20
      },
      roleTableData: [],
      rolePageIndex: 1,
      rolePageSize: 10,
      roleTotalCount: 0,
      multipleSelectionRole: [],
      tableData: [],
      ruleForm: {
        OwnerCode: [
          { required: true, message: this.$t('UI.请输入编码'), trigger: "change" }
        ],
        OwnerName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: "change" }
        ],
        OwnerShortName: [
          { required: true, message: this.$t('UI.请输入简称'), trigger: "change" }
        ],
        OwnerSlogan: [
          { required: true, message: this.$t('UI.请输入公司标语'), trigger: "change" }
        ]
      },
      ruleFormAddress: {
        AddressType: [
          { required: true, message: this.$t('UI.请输入地址类型'), trigger: "change" }
        ]
      },
      ruleFormAddressChild: {
        Address: [{ required: true, message: this.$t('UI.请输入地址'), trigger: "change" }]
      },
      editVisible: false,
      TotalCount: 0,
      formData: {
        KeyCode: "",
        KeyName: "",
        EMail: "",
        Memo: "",
        Password: "",
        IsDelete: 0,
        UserRoles: []
      },
      RoleList: [],
      RoleIDs: [],
      AccountCode: ""
    };
  },
  created() { },
  components: {},
  mounted() {
    this.getData();
    this.AccountCode = this.$store.state.AccountCode;
  },
  methods: {
    cancelSave() {
      this.showEdit = false
      this.CompanyAddress = JSON.parse(JSON.stringify(this.CompanyAddressOld))
      this.form = JSON.parse(JSON.stringify(this.formOld))
      this.Company = JSON.parse(JSON.stringify(this.CompanyOld))
      this.ImageUrl = this.ImageUrlOld
    },
    addAddressSubmitChild() {
      this.$refs["formAddressChild"].validate(valid => {
        if (valid) {
          let doc = this;
          if (
            doc.formAddressChild.Address == undefined ||
            doc.formAddressChild.Address == ""
          ) {
            doc.$message.warning(this.$t('UI.地址不能为空'));
            return;
          }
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
          console.log(doc.CompanyAddress);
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
      doc.dialogName = this.$t("UI.新增");
      doc.formAddress = {
        id: new Date().getTime(),
        CompanyAddressId: 0,
        AddressInfo: [],
        children: [],
        CompanyType: 1,
        AddressType: "",
        IsDefault: false,
        Memo: ""
      };
      doc.dialogAddAddressVisible = true;
      this.$nextTick(function () {
        this.$refs.formAddress.resetFields();
      });

    },
    handleEditAddress(index, row) {
      var doc = this;
      doc.formAddress = JSON.parse(JSON.stringify(row));
      doc.formAddress.index = index;
      doc.dialogEditAddressVisible = true;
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
      this.$nextTick(function () {
        this.$refs.formAddressChild.resetFields();
      });
    },
    imgUploadUrl(file) {
      this.ImageUrl = window.URL.createObjectURL(file.file);
      this.file = file.file;
    },
    handleRemove() {
      var doc = this;
      doc.ImageUrl = "";
      doc.form.OwnerLogo = ""
    },
    beforeUpload(file) {
      const ispng = file.type == "image/png";
      const isjpg = file.type == "image/jpg";
      const isjpeg = file.type == "image/jpeg";
      const isicon = file.type == "image/x-icon";
      const isLt2M = file.size / 1024 / 1024 < 2;
      if (!ispng && !isjpg && !isjpeg && !isicon) {
        this.$message.warning(this.$t('UI.不支持的图片格式'));
        return false;
      }
      if (!isLt2M) {
        this.$message.warning(this.$t('UI.图片大小不能超过2M'));
        return false;
      }
      return true;
    },
    // 文件上传成功时的钩子
    handleSuccess(res, file) {
    },
    handleAvatarSuccess(res, file) {
      this.imageUrl = URL.createObjectURL(file.raw);
    },
    beforeAvatarUpload(file) {
      const isJPG = file.type === "image/jpeg";
      const isLt2M = file.size / 1024 / 1024 < 2;

      if (!isJPG) {
        this.$message.error("上传头像图片只能是 JPG 格式!");
      }
      if (!isLt2M) {
        this.$message.error("上传头像图片大小不能超过 2MB!");
      }
      return isJPG && isLt2M;
    },
    //触发搜索
    toSearch(v1, v2) {
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    InitRole() {
      var doc = this;
      var filters = [];
      this.$http.post("/api/SystemMgmt/GetRoleList", "{}").then(res => {
        if (res.status == 200) {
          doc.RoleList = JSON.parse(res.data).Collection;
        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      });
    },
    getRowKey(row) {
      return row.id;
    },
    getData() {
      var filters = [];
      let doc = this;
      this.loading = true;
      this.$http
        .get("/api/Owner/GetOwner")
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            if (result) {
              doc.form = result;
              if (doc.form.OwnerLogo != "") {
                doc.ImageUrl = doc.$getPathByServerPath(doc.form.OwnerLogo)
              } else {
                doc.ImageUrl = "";
              }
              doc.ImageUrlOld = doc.ImageUrl
              this.formOld = JSON.parse(JSON.stringify(this.form))
              // doc.GetCompany(doc.form.OwnerId);
              // doc.GetCompanyAddress(doc.form.OwnerId);
            } else {
              doc.form = {
                OwnerCode: "",
                OwnerName: "",
                OwnerShortName: "",
                OwnerSlogan: "",
                Memo: "",
                OwnerLogo: ""
              };
              this.formOld = {
                OwnerCode: "",
                OwnerName: "",
                OwnerShortName: "",
                OwnerSlogan: "",
                Memo: "",
                OwnerLogo: ""
              }
              doc.Company = {
                CompanyName: "",
                CompanyType: 1,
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
              doc.CompanyOld = {
                CompanyName: "",
                CompanyType: 1,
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
            }
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
          this.loading = false;
        });
    },
    GetCompany(OwnerId) {
      var doc = this;
      var url = "/api/Company/GetList";
      var filter = [];
      filter.push({
        FieldName: "CompanyId",
        Value: OwnerId,
        Operator: "Equals"
      });
      filter.push({ FieldName: "CompanyType", Value: 1, Operator: "Equals" });
      this.$http.post(url, JSON.stringify(filter)).then(res => {
        if (res.status == 200) {
          var result = JSON.parse(res.data);
          if (result.length == 1) {
            doc.Company = result[0];
            doc.CompanyOld = JSON.parse(JSON.stringify(doc.Company))
          }
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    GetCompanyAddress(OwnerId) {
      var doc = this;
      var url = "/api/Company/GetAddressList";
      var filter = [];
      filter.push({
        FieldName: "CompanyId",
        Value: OwnerId,
        Operator: "Equals"
      });
      filter.push({ FieldName: "CompanyType", Value: 1, Operator: "Equals" });
      this.$http.post(url, JSON.stringify(filter)).then(res => {
        if (res.status == 200) {
          let arr = [];
          doc.CompanyAddress = JSON.parse(res.data);
          doc.CompanyAddress.forEach(item => {
            item.id = item.CompanyAddressId;
            // doc.$set(item, "id", item.CompanyAddressId);
            arr.push(item.CompanyAddressId);
          });
          doc.CompanyAddressOld = JSON.parse(JSON.stringify(doc.CompanyAddress))
          doc.expends = arr;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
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
      this.dialogName = this.$t('UI.编辑');
      this.editVisible = true;
      this.MemberId = row.MemberId;
      this.$nextTick(function () {
        doc.formData = JSON.parse(JSON.stringify(row));
        doc.GetCompany(row.CustomerId);
        doc.GetCompanyAddress(row.CustomerId);
        this.formData.IsDelete = row.IsDelete ? 1 : 0;
        this.$refs.form.resetFields();
        this.$refs.multipleTable.clearSelection();
      });
    },
    //查看
    handleLook(row) {
      this.activeName = "first";
      this.RoleIDs = [];
      this.dialogName = this.$t('UI.查看');
      this.editVisible = true;
      this.SystemMsgSettingId = row.SystemMsgSettingId;
      this.$nextTick(function () {
        this.formData = JSON.parse(JSON.stringify(row));
        this.getSystemMsgSetting(row.SystemMsgSettingId);
      });
    },

    //获取该用户详情
    getSystemMsgSetting(SystemMsgSettingId) {
      this.$http
        .get("/Api/SystemMsgSetting/GetById", {
          id: SystemMsgSettingId
        })
        .then(res => {
          if (res.status == 200) {
            this.formData = JSON.parse(res.data);
            this.formData.SystemMsgAssignRoles.forEach(item => {
              this.RoleIDs.push(item.RoleId);
            });
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(err => { });
    },
    addAddressSubmit() {
      this.$refs["formAddress"].validate(valid => {
        if (valid) {
          var doc = this;
          if (doc.formAddress.IsDefault == true) {
            for (var i = 0; i < doc.CompanyAddress.length; i++) {
              doc.CompanyAddress[i].IsDefault = false;
            }
          }
          doc.CompanyAddress.push(doc.formAddress);
          doc.dialogAddAddressVisible = false;
        }
      });
    },
    editAddressSubmit() {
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
    // 保存编辑
    OwnerSubmit() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          var doc = this;
          doc.form.CompanyInfo = doc.Company;
          doc.form.CompanyAddressList = doc.CompanyAddress;
          var url = '/api/Owner/Save'
          var data = new FormData()
          doc.deletelist = [];
          if (doc.file) {
            data.append("file", doc.file, doc.file.name);
            if (data.getAll("file").length > 0) {
              this.$uploadAttachment(doc.file, "owner").then(res => {
                doc.form.OwnerLogo = res

                doc.$http.post(url, JSON.stringify(doc.form)).then(res => {
                  if (res.status == 200) {
                    doc.$message.success(doc.$t("UI.保存成功"));
                    doc.getData();
                    doc.file = '';
                    doc.showEdit = false;
                  } else {
                    var deletelist = [];
                    // data.getAll("files").forEach(item => {
                    //   deletelist.push(item.name);
                    // });
                    // doc.$httpCloud.post(url, JSON.stringify(deletelist)).then(res => {

                    // });
                  }

                });
              }).catch(() => {
                this.$message.error(this.$t('UI.上传失败，请重新上传'));
              })
            } else {
              doc.$http.post(url, JSON.stringify(doc.form)).then(res => {
                if (res.status == 200) {
                  doc.$message.success(doc.$t("UI.保存成功"));
                  doc.getData();
                  doc.showEdit = false;
                } else {
                  doc.$message.error(doc.resMessage(res));
                }
              });
            }
          } else {
            if (!doc.ImageUrl) {
              // if (doc.form.OwnerLogo) {
              //   doc.deletelist.push(doc.form.OwnerLogo);
              // }
              // if (doc.deletelist.length > 0) {
              //   doc.$httpCloud
              //     .post(urlDelete, JSON.stringify(doc.deletelist))
              //     .then(res => {
              //       if (res.status == 200) {
              //         doc.form.OwnerLogo = '';
              //         doc.$http.post(url, JSON.stringify(doc.form)).then(res => {
              //           if (res.status == 200) {
              //             doc.$message.success(doc.$t("UI.保存成功"));
              //             doc.getData();
              //             doc.showEdit = false;
              //           } else {
              //             doc.$message.error(doc.resMessage(res));
              //           }
              //         });
              //       }
              //     });
              // } else {
              doc.$http.post(url, JSON.stringify(doc.form)).then(res => {
                if (res.status == 200) {
                  doc.$message.success(doc.$t("UI.保存成功"));
                  doc.getData();
                  doc.showEdit = false;
                } else {
                  doc.$message.error(doc.resMessage(res));
                }
              });
              // }
            } else {
              doc.$http.post(url, JSON.stringify(doc.form)).then(res => {
                if (res.status == 200) {
                  doc.$message.success(doc.$t("UI.保存成功"));
                  doc.getData();
                  doc.showEdit = false;
                } else {
                  doc.$message.error(doc.resMessage(res));
                }
              });
            }
          }
        }
      });
    },

    guid() {
      return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (
        c
      ) {
        var r = (Math.random() * 16) | 0,
          v = c == "x" ? r : (r & 0x3) | 0x8;
        return v.toString(16);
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
    }
  }
};
</script>
<style scoped>
>>> .el-form-item__label {
  font-size: 12px !important;
  justify-content: flex-start !important;
}
.trueTag {
  border: 0px;
  background-color: transparent;
  font-size: 50px;
  height: 10px;
  line-height: 10px;
  vertical-align: middle;
}
.falseTag {
  border: 0px;
  background-color: transparent;
  color: #f7f3f3;
  font-size: 50px;
  height: 10px;
  line-height: 10px;
  vertical-align: middle;
}
>>> .el-transfer-panel:first-child {
  margin-left: 50px !important;
}
>>> .avatar-uploader .el-upload {
  border: 1px dashed #d9d9d9 !important;
  border-radius: 4px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  height: 128px;
}
.avatar-uploader {
  height: 128px;
}
.el-upload--text {
  width: 128px;
}

.avatar-uploader .el-upload:hover {
  border-color: #409eff;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 128px;
  height: 128px;
  line-height: 128px;
  text-align: center;
}
.el-icon-picture-outline.avatar-uploader-icon {
  font-size: 160px;
}
.avatar {
  height: 128px;
  width: 128px;
  display: block;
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
.upload-img {
  width: 128px;
  position: relative;
}
.upload-img:hover .upload-delete {
  display: inline-flex;
}
.upload-img .upload-delete {
  display: none;
  background: rgba(0, 0, 0, 0.5);
  z-index: 10;
  width: 128px;
  height: 128px;
  top: 0px;
  left: 1px;
  position: absolute;
  border-radius: 6px;
  text-align: center;
  align-content: center;
}
.upload-img .upload-delete i {
  font-size: 25px;
  cursor: pointer;
  color: #fff;
  margin: auto;
  height: 25px;
}
.addressSize {
  font-size: 12px;
}
.text-show {
  font-size: 12px;
  color: #333;
  height: 28px;
  line-height: 28px;
}
</style>
