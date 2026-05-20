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
                <el-form-item :label="$t('UI.Ctl_Owner_CID_Title')+'：'" prop="EnterpriseId">
                  <el-input v-if="showEdit" v-model="form.EnterpriseId" clearable :disabled="showEdit == false" @change="changeCId">
                  </el-input>
                  <div v-else class="text-show">{{form.EnterpriseId?form.EnterpriseId:"-"}}</div>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item :label="$t('UI.Ctl_Owner_Code_Title')+'：'" prop="EnterpriseCode">
                  <el-input v-if="showEdit" v-model="form.EnterpriseCode" clearable :disabled="showEdit == false">
                  </el-input>
                  <div v-else class="text-show">{{form.EnterpriseCode?form.EnterpriseCode:"-"}}</div>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item :label="$t('UI.Ctl_Owner_Name_Title')+'：'" prop="EnterpriseName">
                  <el-input v-if="showEdit" v-model="form.EnterpriseName" clearable :disabled="showEdit == false"></el-input>
                  <div v-else class="text-show">{{form.EnterpriseName?form.EnterpriseName:"-"}}</div>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item :label="$t('UI.Ctl_Owner_ShortName_Title')+'：'" prop="EnterpriseShortName">
                  <el-input v-if="showEdit" v-model="form.EnterpriseShortName" clearable :disabled="showEdit == false"></el-input>
                  <div v-else class="text-show">{{form.EnterpriseShortName?form.EnterpriseShortName:"-"}}</div>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item :label="$t('UI.Ctl_Owner_Slogan_Title')+'：'" prop="EnterpriseSlogan">
                  <el-input v-if="showEdit" v-model="form.EnterpriseSlogan" clearable :disabled="showEdit == false"></el-input>
                  <div v-else class="text-show">{{form.EnterpriseSlogan?form.EnterpriseSlogan:"-"}}</div>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item :label="$t('UI.Ctl_Memo_Title')+'：'" prop="Memo">
                  <el-input type="textarea" :autosize="{ minRows: 2}" v-if="showEdit" v-model="form.Memo" clearable :disabled="showEdit == false"></el-input>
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
                  <el-button @click="showEdit = true" type="primary" :disabled="DisabledBtn(suffix+'Edit')" class="dialog-footer-sure">{{$t('UI.Ctl_Edit_Title')}}</el-button>
                </div>
                <div class="dialog-footer" style="padding-left:100px" v-if="showEdit">
                  <el-button @click="OwnerSubmit" :loading="edit_loading" class="dialog-footer-sure">{{$t('UI.Nav_Save')}}</el-button>
                  <el-button @click="cancelSave">{{$t('UI.Func_Cancel_Title')}}</el-button>
                </div>
              </el-col>
            </el-row>
          </el-col>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "Owner",
  data() {
    return {
      suffix: 'BAS.PhysicalModel.',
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
        EnterpriseId: "",
        EnterpriseCode: "",
        EnterpriseName: "",
        Memo: "",
        EnterpriseLogo: ""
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
          label: "编码",
          value: "KeyCode"
        },
        {
          label: "名称",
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
        EnterpriseId: [
          { required: true, message: "请输入CID", trigger: "change" }
        ],
        EnterpriseCode: [
          { required: true, message: "请输入编码", trigger: "change" }
        ],
        EnterpriseName: [
          { required: true, message: "请输入名称", trigger: "change" }
        ],
        EnterpriseShortName: [
          { required: true, message: "请输入简称", trigger: "change" }
        ],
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
    changeCId() {
      if (!this.form.EnterpriseCode) {
        this.form.EnterpriseCode = this.form.EnterpriseId
      }
    },
    cancelSave() {
      this.showEdit = false
      this.CompanyAddress = JSON.parse(JSON.stringify(this.CompanyAddressOld))
      this.form = JSON.parse(JSON.stringify(this.formOld))
      this.Company = JSON.parse(JSON.stringify(this.CompanyOld))
      this.ImageUrl = this.ImageUrlOld
    },
    addAddress: function () {
      var doc = this;
      doc.dialogName = this.$t("UI.Func_Add_Title");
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
    imgUploadUrl(file) {
      this.ImageUrl = window.URL.createObjectURL(file.file);
      this.file = file.file;
    },
    handleRemove() {
      var doc = this;
      doc.ImageUrl = "";
      doc.form.EnterpriseLogo = ""
    },
    beforeUpload(file) {
      const ispng = file.type == "image/png";
      const isjpg = file.type == "image/jpg";
      const isjpeg = file.type == "image/jpeg";
      const isicon = file.type == "image/x-icon";
      const isLt2M = file.size / 1024 / 1024 < 2;
      if (!ispng && !isjpg && !isjpeg && !isicon) {
        this.$message.warning("不支持的图片格式");
        return false;
      }
      if (!isLt2M) {
        this.$message.warning("图片大小不能超过2M");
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
    getRowKey(row) {
      return row.id;
    },
    getData() {
      var filters = [];
      let doc = this;
      this.loading = true;
      this.$http
        .get("/api/FactoryModel/GetEnterprise")
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            if (result) {
              doc.form = result;
              if (doc.form.EnterpriseLogo != "") {
                doc.ImageUrl = doc.$getPathByServerPath(doc.form.EnterpriseLogo)
              } else {
                doc.ImageUrl = "";
              }
              doc.ImageUrlOld = doc.ImageUrl
              this.formOld = JSON.parse(JSON.stringify(this.form))
            } else {
              doc.form = {
                EnterpriseId: "",
                EnterpriseCode: "",
                EnterpriseName: "",
                EnterpriseShortName: "",
                EnterpriseSlogan: "",
                Memo: "",
                EnterpriseLogo: ""
              };
              this.formOld = {
                EnterpriseId: "",
                EnterpriseCode: "",
                EnterpriseName: "",
                EnterpriseShortName: "",
                EnterpriseSlogan: "",
                Memo: "",
                EnterpriseLogo: ""
              }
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

    // 保存编辑
    OwnerSubmit() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          var doc = this;
          doc.form.CompanyInfo = doc.Company;
          doc.form.CompanyAddressList = doc.CompanyAddress;
          var url = '/api/FactoryModel/SetEnterprise'
          var data = new FormData()
          doc.deletelist = [];
          let formSite = {
            EnterpriseId: doc.form.EnterpriseId,
            SiteCode: doc.form.EnterpriseCode,
            SiteName: doc.form.EnterpriseName,
            Memo: ""
          }
          if (doc.file) {
            data.append("file", doc.file, doc.file.name);
            if (data.getAll("file").length > 0) {
              this.$uploadAttachment(doc.file, "Enterprise").then(res => {
                doc.form.EnterpriseLogo = res

                doc.$http.post(url, JSON.stringify(doc.form)).then(res => {
                  if (res.status == 200) {
                    doc.$message.success(doc.$t("UI.Msg_System_Success"));
                    doc.getData();
                    doc.saveSite(formSite)
                    doc.file = '';
                    doc.showEdit = false;
                  } else {
                  }

                });
              }).catch(() => {
                this.$message.error("上传失败，请重新上传");
              })
            } else {
              doc.$http.post(url, JSON.stringify(doc.form)).then(res => {
                if (res.status == 200) {
                  doc.$message.success(doc.$t("UI.Msg_System_Success"));
                  doc.getData();
                  doc.saveSite(formSite)
                  doc.showEdit = false;
                } else {
                  doc.$message.error(doc.resMessage(res));
                }
              });
            }
          } else {
            if (!doc.ImageUrl) {
              doc.$http.post(url, JSON.stringify(doc.form)).then(res => {
                if (res.status == 200) {
                  doc.$message.success(doc.$t("UI.Msg_System_Success"));
                  doc.getData();
                  doc.saveSite(formSite)
                  doc.showEdit = false;
                } else {
                  doc.$message.error(doc.resMessage(res));
                }
              });
              // }
            } else {
              doc.$http.post(url, JSON.stringify(doc.form)).then(res => {
                if (res.status == 200) {
                  doc.$message.success(doc.$t("UI.Msg_System_Success"));
                  doc.getData();
                  doc.saveSite(formSite)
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
    saveSite(formSite) {
      if (this.$store.state.currentProductEdition != 4) {
        return
      }
      let doc = this;
      let sortFilter = {
        filterConditions: [{
          FieldName: "EnterpriseId",
          FieldValues: [formSite.EnterpriseId],
          Operator: "Equals"
        }]
      }
      this.$http.post("/api/FactoryModel/GetSiteList", JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection
          if (result.length > 0) {
            formSite.SiteId = result[0].SiteId
            this.$http.post("/api/FactoryModel/UpdateSite", JSON.stringify(formSite)).then(res1 => {
              if (res1.status == 200) {
              } else {
                doc.$message.error(doc.resMessage(res1.message));
              }
            });
          }
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      })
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
  }
};
</script>
<style scoped>
>>> .el-form-item__label {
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
  font-size: 14px;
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
  font-size: 14px;
}
.text-show {
  font-size: 14px;
  color: #333;
  height: 28px;
  line-height: 28px;
}
</style>
