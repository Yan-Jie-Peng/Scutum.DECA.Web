<template>
  <div v-dialogDrag style="height:100%">
    <SearchToolbar title="" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
      <template #filters>
        <div class="t-search-out1">
          <el-input v-model="searchData.UserCode" :placeholder="$t('UI.Ctl_User_Code_Title')" clearable />
        </div>
        <div class="t-search-out1">
          <el-input v-model="searchData.UserName" :placeholder="$t('UI.Ctl_User_Name_Title')" clearable />
        </div>
      </template>
      <template #actions>
        <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{
          $t("UI.Func_Create_Title")
        }}</el-button>
      </template>
    </SearchToolbar>
    <div class="table-main" :style="{ height: $store.state.maxTableHeight - 56 - 28 + 'px' }">
      <el-table :height="$store.state.maxTableHeight - 56 - 28" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading" @row-click="rowClick" :row-style="rowStyle">
        <!-- <el-table-column label="" width="55">
          <template #default="{$index}">{{ $index + 1 }}</template>
        </el-table-column> -->
        <!-- <el-table-column prop="UserCode" :label="$t('UI.Ctl_User_Code_Title')">
        </el-table-column> -->
        <el-table-column prop="UserName" :label="$t('UI.Ctl_User_Name_Title')">
          <template #default="{row}">
            {{ row.UserCode }} {{ row.UserName }}
          </template>
        </el-table-column>
        <!-- <el-table-column prop="MobilePhone" :label="$t('UI.Ctl_User_MobilePhone_Title')"></el-table-column> -->
        <el-table-column prop="IsEnable" :label="$t('UI.Ctl_User_IsUsed_Title')" width="80">
          <template #default="{row}">
            <el-tag v-if="row.IsEnable" type="success">{{
              $t("UI.Ctl_Used_Title")
            }}</el-tag>
            <el-tag v-else type="danger">{{ $t("UI.Ctl_UnUsed_Title") }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="$t('UI.Ctl_Operation_Title')" width="90" align="center">
          <template #default="{row,$index}">
            <el-tooltip placement="left" effect="light">
              <template #content>
                <el-button text class="main-operation-button" @click="handleLook(row)">
                  查看</el-button>
                <el-button text class="main-operation-button" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                  {{$t('UI.Ctl_Edit_Title')}}</el-button>
                <el-button text class="main-operation-button" @click="handleDelete($index, row)" :disabled="DisabledBtn(suffix+'Delete')">
                  {{$t('UI.Ctl_Delete_Title')}}</el-button>
                <el-button text class="main-operation-button" @click="handleReset($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                  {{$t('UI.Ctl_ResetPassword_Title')}}</el-button>
                <el-button text class="main-operation-button" @click="handleStop($index, row)" v-if="row.IsEnable" :disabled="DisabledBtn(suffix+'Edit')">
                  {{$t('UI.Ctl_UnUsed_Title')}}</el-button>
                <el-button text class="main-operation-button" @click="handleStop($index, row)" :disabled="DisabledBtn(suffix+'Edit')" v-if="!row.IsEnable">
                  {{$t('UI.Ctl_Used_Title')}}</el-button>
              </template>
              <div class="table-set-btn">
                <el-button icon="el-icon-setting" type="text" style="fontSize:16px;"></el-button>
              </div>
            </el-tooltip>
          </template>

        </el-table-column>
      </el-table>
    </div>
    <!-- sizes, -->
    <div class="pagination">
      <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total,  prev, pager, next, jumper" :total="TotalCount"></el-pagination>
    </div>

    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-small" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false" top="30vh">
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="12">
            <!-- <el-form-item label="账号(手机)" prop="MobilePhone">
              <el-input v-model="formData.MobilePhone" clearable :readonly="
                  dialogName == $t('UI.Func_ViewDetails_Title') ||
                    dialogName == $t('UI.Func_Update_Title') ||
                    formData.passwordMD5
                ">
                <template #append>
                  <el-popover v-if="!formData.passwordMD5" placement="top-start" width="280" trigger="hover">
                    <div>输入手机号检查是否是注塑云会员。</div>
                    <div>
                      是会员则无需设置密码，使用注塑云会员名称、邮箱、密码和备注。
                    </div>
                    <div>不是会员则填写名称、邮箱、密码和备注。</div>
                    <template #reference>
                      <el-button icon="el-icon-search" @click="searchByMobile"></el-button>
                    </template>
                  </el-popover>
                  <el-popover v-if="formData.passwordMD5" placement="top-start" width="50" trigger="hover">
                    <div>清空</div>
                    <template #reference>
                      <el-button icon="el-icon-circle-close" @click="clearMobile"></el-button>
                    </template>
                  </el-popover>
                </template>
              </el-input>
            </el-form-item> -->
            <el-form-item :label="$t('UI.Ctl_User_Code_Title') + ':'" prop="UserCode">
              <el-input v-model="formData.UserCode" clearable :disabled="dialogName == $t('UI.Func_ViewDetails_Title')">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.Ctl_User_Name_Title') + ':'" prop="UserName">
              <el-input v-model="formData.UserName" clearable :disabled="dialogName == $t('UI.Func_ViewDetails_Title')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.Ctl_User_MobilePhone_Title') + ':'" prop="MobilePhone">
              <el-input v-model="formData.MobilePhone" clearable :disabled="dialogName == $t('UI.Func_ViewDetails_Title')">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.Ctl_User_EMail_Title') + ':'" prop="EMail">
              <el-input v-model="formData.EMail" clearable :disabled="
                  dialogName == $t('UI.Func_ViewDetails_Title') ||
                    formData.passwordMD5
                "></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.Ctl_User_Telephone_Title') + ':'" prop="Telephone">
              <el-input v-model="formData.Telephone" clearable :disabled="dialogName == $t('UI.Func_ViewDetails_Title')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10" v-if="!formData.UserId && !formData.passwordMD5">
          <el-col :span="12">
            <el-form-item :label="$t('UI.Nav_System_Pwd') + ':'" prop="Password">
              <el-input type="password" v-model="formData.Password" clearable :show-password="true" autocomplete="new-password"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.Nav_System_PwdAg') + ':'" prop="PasswordRepeat">
              <el-input type="password" v-model="formData.PasswordRepeat" clearable :show-password="true" autocomplete="new-password"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Memo_Title') + ':'">
              <el-input type="textarea" :autosize="{ minRows: 1 }" v-model="formData.Memo" clearable :disabled="
                  dialogName == $t('UI.Func_ViewDetails_Title') ||
                    formData.passwordMD5
                "></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="saveEdit" class="dialog-footer-sure" :loading="edit_loading" v-if="dialogName != $t('UI.Func_ViewDetails_Title')">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button plain @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 重置密码弹出框 -->
    <el-dialog :title="$t('UI.Ctl_ResetPassword_Title')" v-model="passwordVisible" class="dialog-mini" top="34vh">
      <el-form ref="formPassword" :model="formDataPassword" label-width="120px" :rules="ruleFormReset">
        <el-form-item :label="$t('UI.Nav_System_NewPwd') + ':'" prop="defaultPwd">
          <el-input type="password" v-model="formDataPassword.defaultPwd" clearable show-password></el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.Nav_System_NewPwdAg') + ':'" prop="defaultPwd2">
          <el-input type="password" v-model="formDataPassword.defaultPwd2" clearable show-password></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="savePassword" class="dialog-footer-sure">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button @click="passwordVisible = false" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import hex_md5 from "md5";
import { regularMobile } from "../../../assets/js/validate";
export default {
  name: "userManagement",
  data() {
    return {
      suffix: 'SYS.Authority.',
      loadingERPSync: false,
      MobilePhone: "",
      innerData: "",
      edit_form2_loading: false,
      editCompanyVisible: false,
      HeadPortrait: "",
      UserId: "",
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
        QuickKeyword: "",
        MobilePhone: "",
        UserCode: "",
        UserName: "",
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
        UserName: [
          { required: true, message: "请填写姓名", trigger: "change" }
        ],
        UserCode: [
          { required: true, message: "请填写账号", trigger: "change" }
        ],
        Password: [
          { required: true, message: "请填写密码", trigger: "change" }
        ],
        PasswordRepeat: [
          { required: true, message: "请重复密码", trigger: "change" }
        ]
      },
      ruleFormReset: {
        defaultPwd: [
          { required: true, message: "请填写密码", trigger: "change" }
        ],
        defaultPwd2: [
          { required: true, message: "请填写重复密码", trigger: "change" }
        ]
      },
      editVisible: false,
      TotalCount: 0,
      formData: {
        UserCode: "",
        UserName: "",
        MobilePhone: "",
        EMail: "",
        Memo: "",
        Password: "",
        IsDelete: 0,
        UserRoles: []
      },
      hasSearch: false,
      memberInfo: ""
    };
  },
  props: ["type", "$store.state.maxTableHeight", "clickItem", "VisitorType"],
  created() { },
  mounted() {
    this.getData();
    this.getRoleList();
    this.getRoleListPagination();
  },
  methods: {
    rowStyle(row, rowIndex) {
      if (this.clickItem.UserId == row.row.UserId && this.VisitorType == "User") {
        return 'background:rgb(122 116 172 / 30%)!important'
      }
    },
    rowClick(row, column, event) {
      this.$emit("toSet", row, 'User', 'click')
    },
    K3ERPSync() {
      let doc = this
      this.$confirmERPSync(function () {
        doc.loadingERPSync = true
        doc.$http.get("/api/K3ERPSync/UserSync").then(res => {
          doc.loadingERPSync = false
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            if (result.length == 0) {
              doc.$message.success("已全部同步完成")
            } else {
              doc.$message.success(doc.$t('UI.Msg_System_SyncSucess'))
              doc.$emit("reloadData")
            }
          } else {
            doc.$message.error(doc.resMessage(res))
            doc.$emit("reloadData")
          }
        }).catch(err => {
          doc.loadingERPSync = false
          doc.$emit("reloadData")
        })
      })
    },
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = "";
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.searchData.UserCode = "";
      this.searchData.UserName = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.UserCode = "";
      this.searchData.UserName = "";
      this.refreshSearch();
    },
    //根据手机号查询在member里面是否已经存在该手机号的用户
    searchByMobile() {
      let doc = this;
      return new Promise(function (resolve, reject) {
        if (doc.formData.MobilePhone.trim() == "") {
          doc.$message.warning(doc.$t("UI.Msg_MobilePhone"));
          return;
        }
        var url = "/api/Member/GetByMobilePhone";
        doc.$httpCloud
          .get(url, { mobilePhone: doc.formData.MobilePhone })
          .then(res => {
            doc.hasSearch = true;
            if (res.status == 200) {
              let result = JSON.parse(res.data);
              doc.memberInfo = result;
              doc.formData.UserName = result.UserName ? result.UserName : "";
              doc.formData.EMail = result.EMail ? result.EMail : "";
              doc.formData.Memo = result.Memo ? result.Memo : "";
              doc.formData.passwordMD5 = result.Password;
              doc.$message.warning(
                "该手机号已存在会员账号，将引用会员账号的密码和名称、邮箱、备注"
              );
            } else {
              doc.$message.warning(doc.$t("UI.Msg_MobilePhone_None"));
              doc.formData.UserName = "";
              doc.formData.EMail = "";
              doc.formData.Memo = "";
              doc.formData.Password = "";
              doc.formData.PasswordRepeat = "";
              doc.formData.passwordMD5 = null;
            }
          });
      });
    },
    //清空手机号
    clearMobile() {
      this.hasSearch = false;
      this.formData.MobilePhone = "";
      this.formData.UserName = "";
      this.formData.EMail = "";
      this.formData.Memo = "";
      this.formData.Telephone = "";
      this.formData.Password = "";
      this.formData.PasswordRepeat = "";
      this.formData.passwordMD5 = null;
    },
    getRowKey(row) {
      return row.RoleId;
    },
    //获取角色列表-不翻頁
    getRoleList() {
      this.$http.post("/api/SystemMgmt/GetRoleList", "{}").then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection;
          this.roleList = result;
          let arr = [];
          result.forEach(item => {
            arr.push({
              Memo: item.Memo,
              RoleId: item.RoleId,
              RoleName: item.RoleName
            });
          });
          this.roleList = arr;
        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      });
    },
    //获取角色列表-翻頁
    getRoleListPagination() {
      var sortFilter = {
        pageCondition: {
          PageIndex: this.rolePageIndex,
          PageSize: this.rolePageSize
        }
      };
      this.$http
        .post("/api/SystemMgmt/GetRoleList", JSON.stringify(sortFilter))
        .then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.roleTotalCount = result.TotalCount;
            let arr = [];
            result.Collection.forEach(item => {
              arr.push({
                Memo: item.Memo,
                RoleId: item.RoleId,
                RoleName: item.RoleName
              });
            });
            this.roleTableData = arr;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        });
    },

    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "IsEnable", Operator: "ASC" }, { FieldName: "UserId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (this.searchData.UserCode && this.searchData.UserCode != "") {
          filters.push({
            FieldName: "UserCode",
            FieldValues: [this.searchData.UserCode],
            Operator: "Contains"
          });
        }
        if (this.searchData.UserName && this.searchData.UserName != "") {
          filters.push({
            FieldName: "UserName",
            FieldValues: [this.searchData.UserName],
            Operator: "Contains"
          });
        }
        // if (this.searchData.IsDelete != '') {
        //   filters.push({ FieldName: 'IsDelete', FieldValues: [this.searchData.IsDelete.toString()], Operator: 'Equals' })
        // }
        if (this.type != undefined && this.type != null) {
          filters.push({
            FieldName: "IsEnable",
            FieldValues: [this.type],
            Operator: "Equals"
          });
        }
        filters.push({
          FieldName: "IsDelete",
          FieldValues: [false],
          Operator: "Equals"
        });
        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/SystemMgmt/GetUserList", JSON.stringify(sortFilter))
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
      }
    },
    // 删除操作
    handleDelete(index, row) {
      if (row.UserCode == "admin") {
        this.$message.warning(this.$t("UI.Msg_System_AdminSucess"));
        return;
      }
      let self = this;
      // 二次确认删除
      this.$confirmMsg(function () {
        //ims端删除
        let p1 = function () {
          return new Promise(function (resolve, reject) {
            self.$http.get("/api/SystemMgmt/DeleteUserById", { id: row.UserId }).then(res => {
              resolve(res);
            });
          });
        };

        Promise.all([p1()])
          .then(([e1]) => {
            if (e1.status == 200) {
              self.$message.success(self.$t("UI.Msg_System_DeleteSucess"));
              self.getData();
            } else if (e1.status != 200) {
              let str = self.resMessage(e1.message);
              self.$message.error(str);
            }
          })
          .catch(error => {
            console.log(error)
            self.$message.error(error);
          });
      })
    },
    //重置密码
    handleReset(index, row) {
      this.passwordVisible = true;
      this.UserId = row.UserId;
      this.MobilePhone = row.MobilePhone;
      this.formDataPassword.defaultPwd = "";
      this.formDataPassword.defaultPwd2 = "";
    },
    //保存重置新密码
    savePassword() {
      let self = this;
      this.$refs["formPassword"].validate(validate => {
        if (validate) {
          if (
            this.formDataPassword.defaultPwd !=
            this.formDataPassword.defaultPwd2
          ) {
            this.$message.warning(this.$t("UI.Msg_User_TwoDiffPassword"));
            return;
          }
          //ims端
          let p1 = function () {
            return new Promise(function (resolve, reject) {
              self.$http
                .get("/api/SystemMgmt/ResetPassword", {
                  id: self.UserId,
                  defaultPwd: hex_md5(self.formDataPassword.defaultPwd)
                })
                .then(res => {
                  resolve(res);
                });
            });
          };
          Promise.all([p1()])
            .then(([e1]) => {
              if (e1.status == 200) {
                this.$message.success(this.$t("UI.Msg_System_Success"));
                this.passwordVisible = false;
              } else if (e1.status != 200) {
                let str = self.resMessage(e1.message);
                this.$message.error(str);
              }
            })
            .catch(error => {
              this.$message.error(error);
            });
        }
      });
    },
    //停用
    handleStop(index, row) {
      if (row.UserCode == "admin") {
        this.$message.warning(this.$t("UI.Msg_System_AdminSucess"));
        return;
      }
      let text = row.IsEnable
        ? this.$t("UI.Ctl_UnUsed")
        : this.$t("UI.Ctl_IsUsed");
      let msg = row.IsEnable
        ? this.$t("UI.Msg_System_DisUsedSucess")
        : this.$t("UI.Msg_System_ResetUsedSucess");
      let url = row.IsEnable ? "/api/SystemMgmt/DisableUser" : "/api/SystemMgmt/EnableUser";
      this.$confirm(text + "？", "提示", {
        confirmButtonText: this.$t("UI.Func_Confirm_Title"),
        cancelButtonText: this.$t("UI.Func_Cancel_Title"),
        type: "warning"
      })
        .then(() => {
          let self = this;
          //ims端
          let p1 = function () {
            return new Promise(function (resolve, reject) {
              self.$http.get(url, { id: row.UserId }).then(res => {
                resolve(res);
              });
            });
          };
          Promise.all([p1()])
            .then(([e1]) => {
              if (e1.status == 200) {
                this.$message.success(msg);
                this.$emit("reloadData")
              } else if (e1.status != 200) {
                let str = self.resMessage(e1.message);
                this.$message.error(str);
              }
            })
            .catch(error => {
              this.$message.error(error);
            });
        })
        .catch(() => { });
    },
    // 编辑操作
    handleEdit(index, row) {
      this.activeName = "first";
      this.UserRoles = [];
      this.dialogName = this.$t("UI.Func_Update_Title");
      this.editVisible = true;
      this.UserId = row.UserId;
      this.$nextTick(function () {
        this.edit_loading = false;
        this.formData = JSON.parse(JSON.stringify(row));
        this.formData.IsDelete = row.IsDelete ? 1 : 0;
        this.$refs.form.resetFields();
        this.$refs.multipleTable.clearSelection();
        this.getUserRole(row.UserId);
      });
    },

    //查看
    handleLook(row) {
      this.activeName = "first";
      this.UserRoles = [];
      this.dialogName = this.$t("UI.Func_ViewDetails_Title");
      this.editVisible = true;
      this.UserId = row.UserId;
      this.$nextTick(function () {
        this.formData = JSON.parse(JSON.stringify(row));
        this.formData.IsDelete = row.IsDelete ? 1 : 0;
        this.$refs.form.resetFields();
        this.$refs.multipleTable.clearSelection();
        this.getUserRole(row.UserId);
      });
    },

    //获取该用户详情
    getUserRole(UserId) {
      this.$http
        .get("/api/SystemMgmt/GetUserById", {
          id: UserId
        })
        .then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.UserRoles = result.UserRoles;
            this.toggleSelection(result.UserRoles);
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(err => { });
    },
    //切换勾选项
    toggleSelection(rows) {
      this.roleTableData.forEach(item => {
        delete item.checked;
      });
      if (rows) {
        rows.forEach(row => {
          this.roleTableData.forEach(item1 => {
            if (item1.RoleId == row.RoleId) {
              item1.checked = true;
            }
          });
          this.roleList.forEach(item1 => {
            if (item1.RoleId == row.RoleId) {
              this.$refs.multipleTable.toggleRowSelection(item1, true);
            }
          });
        });
      } else {
        this.$refs.multipleTable.clearSelection();
      }
    },
    // 保存编辑
    saveEdit() {
      let doc = this;
      this.$refs["form"].validate(valid => {
        if (valid) {
          // if (!regularMobile(this.formData.MobilePhone)) {
          //   this.$message.warning("手机号码格式不正确");
          //   return;
          // }

          let UserRoles = [];

          this.multipleSelectionRole.forEach(item => {
            UserRoles.push({
              RoleId: item.RoleId
            });
          });
          this.formData.UserRoles = UserRoles;
          // this.formData.UserCode = this.formData.MobilePhone;
          let URL = this.formData.UserId
            ? "/api/SystemMgmt/UpdateUser"
            : "/api/SystemMgmt/CreateUser";

          // let formCloud = {
          //   TenantId: parseInt(this.$store.state.TenantId),
          //   MobilePhone: this.formData.MobilePhone,
          //   UserName: this.formData.UserName,
          //   eMail: this.formData.EMail ? this.formData.EMail : "",
          //   Memo: this.formData.Memo ? this.formData.Memo : "",
          //   HeadPortrait: "",
          //   memberTitle: "",
          //   NickName: ""
          // };

          // let URLCloud = "/api/Member/CreateUser";
          let formObj = { ...this.formData };
          // let formCloudObj = { ...formCloud };
          if (!this.formData.UserId) {
            //新增
            formObj.IsEnable = true;
          }
          //新增
          if (!this.formData.UserId) {
            // if (this.formData.passwordMD5) {
            //   //该手机号在member里面已经存在账号
            //   this.formData.Password = this.formData.passwordMD5;
            //   this.edit_loading = true;
            //   this.fun1(URL, formObj).then(res2 => {
            //     this.edit_loading = false;
            //     if (res2.status == 200) {
            //       doc.TenantMember();
            //       doc.$message.success(doc.$t("UI.Msg_System_Success"));
            //       doc.editVisible = false;
            //       doc.getData();
            //       doc.fun3(); //更新member
            //     } else {
            //       doc.$message.error(doc.resMessage(res2.message));
            //     }
            //   });
            // } else if (this.hasSearch) {
            //已经查询过了，但是还未存在该账号
            if (
              this.formData.UserName == undefined ||
              this.formData.UserName.trim() == ""
            ) {
              doc.$message.warning(doc.$t("UI.Msg_User_Name"));
              return;
            }
            if (
              this.formData.Password == undefined ||
              this.formData.Password.trim() == ""
            ) {
              doc.$message.warning(doc.$t("UI.Msg_User_Password"));
              return;
            }
            if (this.formData.Password != this.formData.PasswordRepeat) {
              doc.$message.warning(doc.$t("UI.Msg_User_TwoDiffPassword"));
              return;
            }
            formObj.Password = hex_md5(formObj.Password);
            formObj.PasswordRepeat = formObj.Password;
            // formCloudObj.Password = formObj.Password;

            this.edit_loading = true;
            // this.fun2(URLCloud, formCloudObj).then(res1 => {
            //   if (res1.status == 200) {
            this.fun1(URL, formObj).then(res2 => {
              this.edit_loading = false;
              if (res2.status == 200) {
                doc.$message.success(doc.$t("UI.Msg_System_Success"));
                doc.editVisible = false;
                doc.getData();
              } else {
                doc.$message.error(doc.resMessage(res2.message));
              }
            });
            //     } else {
            //       this.edit_loading = false;
            //       doc.$message.error(doc.resMessage(res1.message));
            //     }
            //   });
            // } else {
            //   //未查询过该手机号,先进行查询
            //   this.searchByMobileSubmit().then(res => {
            //     if (res.status == 200) {
            //       //member里面已存在该账号
            //       let result = JSON.parse(res.data);
            //       doc.memberInfo = result;
            //       doc.TenantMember();
            //       formObj.UserName = result.UserName ? result.UserName : "";
            //       formObj.Password = result.Password;
            //       formObj.Memo = result.Memo ? result.Memo : "";
            //       formObj.Email = result.Email ? result.Email : "";
            //       this.edit_loading = true;
            //       this.fun1(URL, formObj).then(res2 => {
            //         this.edit_loading = false;
            //         if (res2.status == 200) {
            //           doc.$message.success(doc.$t("UI.Msg_System_Success"));
            //           doc.editVisible = false;
            //           doc.getData();
            //         } else {
            //           doc.$message.error(doc.resMessage(res2.message));
            //         }
            //       });
            //     } else {
            //       //member里面未存在该手机号
            //       if (
            //         this.formData.UserName == undefined ||
            //         this.formData.UserName.trim() == ""
            //       ) {
            //         doc.$message.warning(doc.$t("UI.Msg_User_Name"));
            //         return;
            //       }
            //       if (
            //         doc.formData.Password == undefined ||
            //         doc.formData.Password.trim() == ""
            //       ) {
            //         doc.$message.warning(doc.$t("UI.Msg_User_Password"));
            //         return;
            //       }
            //       if (doc.formData.Password != doc.formData.PasswordRepeat) {
            //         doc.$message.warning(doc.$t("UI.Msg_User_TwoDiffPassword"));
            //         return;
            //       }
            // formObj.Password = hex_md5(formObj.Password);
            // formObj.PasswordRepeat = formObj.Password;
            //       formCloudObj.Password = formObj.Password;
            //       this.edit_loading = true;
            //       //formCloudObj.RegistrationDateTime = moment(Date.now()).format('YYYY-MM-DD HH:mm:ss')
            //       this.fun2(URLCloud, formCloudObj).then(res1 => {
            //         if (res1.status == 200) {
            //           this.fun1(URL, formObj).then(res2 => {
            //             this.edit_loading = false;
            //             if (res2.status == 200) {
            //               doc.$message.success(doc.$t("UI.Msg_System_Success"));
            //               doc.editVisible = false;
            //               doc.getData();
            //             } else {
            //               doc.$message.error(doc.resMessage(res2.message));
            //             }
            //           });
            //         } else {
            //           doc.edit_loading = false;
            //           doc.$message.error(doc.resMessage(res1.message));
            //         }
            //       });
            //     }
            //   });
            // }
          } else {
            // //编辑
            // URLCloud = "/api/Member/UpdateUser";
            // this.edit_loading = true;
            // this.fun2(URLCloud, formCloudObj).then(res1 => {
            //   if (res1.status == 200) {
            this.fun1(URL, formObj).then(res2 => {
              this.edit_loading = false;
              if (res2.status == 200) {
                doc.$message.success(doc.$t("UI.Msg_System_Success"));
                doc.editVisible = false;
                doc.getData();
              } else {
                doc.$message.error(doc.resMessage(res2.message));
              }
            });
            //   } else {
            //     this.edit_loading = false;
            //     doc.$message.error(doc.resMessage(res1.message));
            //   }
            // });
          }
        }
      });
    },
    //ims增加用户
    fun1(URL, formObj) {
      formObj.Telephone = formObj.Telephone ? formObj.Telephone : "";
      let doc = this;
      return new Promise(function (resolve) {
        doc.$http.post(URL, JSON.stringify(formObj)).then(res => {
          resolve(res);
        });
      });
    },
    //cloud增加用户
    fun2(urlCloud, formCloudObj) {
      let doc = this;
      return new Promise(function (resolve) {
        doc.$httpCloud
          .post(urlCloud, JSON.stringify(formCloudObj))
          .then(res => {
            resolve(res);
          });
      });
    },
    // //更新cloud用户信息
    fun3() {
      let doc = this;
      let urlCloudUpdate = "/api/Member/Update";
      let obj = { ...doc.memberInfo };
      obj.UserName = doc.formData.UserName;
      doc.$$httpCloud.post(urlCloudUpdate, JSON.stringify(obj)).then(() => { });
    },
    //该账户在member里面已经有了，给账号建立tenant关系
    TenantMember() {
      console.log(this.$store.state.TenantId);
      let url = "/api/DfTenantMember/Create";
      let obj = {
        dfTenantId: parseInt(this.$store.state.TenantId),
        memberId: this.memberInfo.MemberId,
        isEnable: 1
      };
      this.$httpCloud.post(url, JSON.stringify(obj)).then(res => {
        if (res.status == 200) {
        } else {
          this.$message.error(this.resMessage(res));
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
    //弹出框角色列表分页导航
    handleCurrentChangeRole(val) {
      this.rolePageIndex = val;
      this.getRoleListPagination();
    },
    // 多选操作
    handleSelectionChangeRole(val) {
      this.multipleSelectionRole = val;
    },

    //添加
    handleAdd() {
      this.hasSearch = false;
      this.isEdit = true;
      this.editVisible = true;
      this.activeName = "first";
      this.dialogName = this.$t("UI.Func_Add_Title");
      this.edit_loading = false;
      this.$forceUpdate();
      this.UserRoles = [];
      this.$nextTick(function () {
        this.formData = {
          MobilePhone: "",
          EMail: "",
          Memo: "",
          Password: "",
          UserRoles: []
        };
        this.$refs.form.resetFields();
        this.$refs.multipleTable.clearSelection();
      });
    }
  }
};
</script>
<style scoped>
>>> .el-tabs__content {
  height: calc(100% - 55px);
}
>>> .el-tab-pane {
  height: 100%;
}
>>> .el-tabs__nav-wrap {
  width: 100%;
}
.table-main {
  height: calc(100% - 62px - 28px);
}
</style>
