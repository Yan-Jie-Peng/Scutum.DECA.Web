<template>
  <div v-dialogDrag style="height:100%">
    <div class="">
      <SearchToolbar title="" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchData.RoleName" :placeholder="$t('UI.Ctl_Role_Name_Title')" clearable />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{
            $t("UI.Func_Create_Title")
          }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight - 56 - 28 + 'px' }">
        <el-table :height="$store.state.maxTableHeight - 56 - 28" :data="tableData" border class="table" ref="multipleTable" header-cell-class-name="table-header" v-loading="loading" @row-click="rowClick" :row-style="rowStyle">
          <!-- <el-table-column label="" width="55" align="center">
            <template v-slot="scope">{{ scope.$index + 1 }}</template>
          </el-table-column> -->
          <el-table-column prop="RoleName" :label="$t('UI.Ctl_Role_Name_Title')"></el-table-column>
          <el-table-column :label="$t('UI.Ctl_Operation_Title')" width="100" align="center">
            <template #default="scope">
              <div class="table-set-btn">
                <el-button text class="table-btn" @click="handleEdit(scope.$index, scope.row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.Ctl_Device_EditGroup_Title") }}</el-button>
                <el-button text class="table-del table-btn" @click="handleDelete(scope.$index, scope.row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.Ctl_Delete_Title") }}</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <!-- sizes, -->
      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total,  prev, pager, next, jumper" :total="TotalCount"></el-pagination>
      </div>
    </div>
    <!-- 编辑弹出框 -->

    <el-dialog :title="$t('UI.Ctl_Role_Title')" v-model="editVisible" :append-to-body="false" :close-on-click-modal="false" top="10vh" class="dialog-small">
      <el-form ref="form" :model="formData" label-width="70px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Role_Name_Title')" prop="RoleName">
              <el-input v-model="formData.RoleName" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Memo_Title')">
              <el-input type="textarea" :autosize="{ minRows: 1 }" v-model="formData.Memo" clearable></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs v-model="activeName">
        <el-tab-pane :label="$t('UI.Ctl_Role_Users_Title')" name="first">
          <el-container style="min-height: 120px;max-height:400px;overflow: auto; border: 1px solid #eee;">
            <!-- <el-aside style="border-right:1px solid #eee;width:200px">
              <div style="margin-top: 15px">
                <el-divider content-position="center">{{$t('UI.Ctl_Department_Title')}}</el-divider>
                <ul class="aside-ul" style="height:290px;margin-top:10px">
                  <li :class="
                    ChoosedDepartmentId==item.DepartmentId
                      ? 'aside-li aside-li-checked'
                      : 'aside-li '
                  " v-for="(item, index) in DepartmentList" :key="index" @click="selectDepartment(item)">
                    {{ item.DepartmentName }}
                  </li>
                </ul>
              </div>
            </el-aside> -->
            <el-aside style="width:100% ">
              <el-divider content-position="center">{{$t('UI.Ctl_User_Title')}}</el-divider>
              <div class="item-out" v-loading="loadingUser" v-if="DepartmentUsersList.length>0">
                <div class="item-container" v-for="(item,index) in DepartmentUsersList" :key="index">
                  <el-checkbox v-model="item.checked" @change="changeChecked(item)">
                    {{item.UserName}}
                  </el-checkbox>
                </div>
              </div>
              <div class="item-out" v-loading="loadingUser" v-else>
                <span style="display: block;  text-align: center;width: 100%;">{{$t('UI.Ctl_Role_NoDepartmentUser_Title')}}</span>
              </div>
            </el-aside>
            <!-- <el-aside style="border-right:1px solid #eee;width:50%">
              <div style="margin-top: 15px">
                <el-input placeholder="搜索姓名" v-model="searchValue" class="aside-input-search" @keyup.enter="searchUser">
                  <template #prefix>
                    <i class="el-input__icon el-icon-search"></i>
                  </template>
                  <template #suffix>
                    <span class="aside-sousuo" @click="searchUser">搜索</span>
                  </template>
                </el-input>
              </div>
              <ul class="aside-ul" style="height:290px;margin-top:10px">
                <li :class="
                    hasCheckList(item)
                      ? 'aside-li aside-li-checked'
                      : 'aside-li '
                  " v-for="(item, index) in userTableData" :key="index" @click="selectUser(item)">
                  {{ item.UserName }}
                </li>
              </ul>
              <div class="pagination">
                <el-pagination small :current-page="userPageIndex" :page-size="userPageSize" layout="prev, pager, next" :total="userTotalCount" @current-change="handleCurrentChangeUser"></el-pagination>
              </div>
            </el-aside>
            <el-main style="width:50%">
              <div style="fontSize:10px;color:#333333">
                已选：{{ checkList.length }}名用户
              </div>
              <div class="main-ul-out">
                <ul class="main-checked-ul">
                  <li class="main-checked-li" v-for="(item, index) in checkList" :key="index">
                    <div class="main-checked-name">{{ item.UserName }}</div>
                    <div class="main-checked-code">{{ item.UserCode }}</div>
                    <i class="el-icon-close" :style="{ right: checkList.length < 7 ? '20px' : '3px' }" @click="deleteUser(item, index)"></i>
                  </li>
                </ul>
              </div>
            </el-main> -->
          </el-container>
        </el-tab-pane>
      </el-tabs>

      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" class="dialog-footer-sure" :loading="edit_loading">{{
            $t("UI.Func_Save_Title")
          }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: "Role",
  data() {
    return {
      suffix: 'SYS.Authority.',
      loadingERPSync: false,
      loadingUser: false,
      checkList: [],
      searchValue: "",
      edit_loading: false, //防止重复提交
      loading: false,
      dialogName: "",
      activeName: "first",
      userPageIndex: 1,
      userPageSize: 10,
      userTotalCount: 0,
      multipleSelectionUser: [],
      userTableData: [],
      searchData: {
        QuickKeyword: "",
        RoleName: "",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      ruleForm: {
        RoleName: [{ required: true, message: this.$t('UI.Msg_Role_Name'), trigger: "blur" }]
      },
      editVisible: false,
      TotalCount: 5,
      formData: {
        RoleName: "",
        Memo: ""
      },
      DepartmentList: [],
      ChoosedDepartmentId: "",
      DepartmentUsersList: []
    };
  },
  props: ["clickItem", "VisitorType"],
  computed: {},
  created() { },
  mounted() {
    this.getData();
    // this.getDepartment()
  },
  methods: {
    rowStyle(row, rowIndex) {
      if (this.clickItem.RoleId == row.row.RoleId && this.VisitorType == "Role") {
        return 'background:rgb(122 116 172 / 30%)!important'
      }
    },
    rowClick(row, column, event) {
      this.$emit("toSet", row, 'Role', 'click')
    },
    K3ERPSync() {
      let doc = this
      this.$confirmERPSync(function () {
        doc.loadingERPSync = true
        doc.$http.get("/api/K3ERPSync/RoleSync").then(res => {
          doc.loadingERPSync = false
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            if (result.length == 0) {
              doc.$message.success("已全部同步完成")
            } else {
              doc.$message.success(doc.$t('UI.Msg_System_SyncSucess'))
              doc.getData()
            }
          } else {
            doc.$message.error(doc.resMessage(res))
            doc.getData()
          }
        }).catch(err => {
          doc.loadingERPSync = false
          doc.getData()
        })
      })
    },
    changeChecked(item) {
      if (item.checked) {
        let arr = this.checkList.filter(a => {
          return a.UserId == item.UserId
        })
        if (arr.length == 0) {
          this.checkList.push({
            UserId: item.UserId,
            UserName: item.UserName
          })
        }
      } else {
        this.checkList.forEach((item0, index0) => {
          if (item.UserId == item0.UserId) {
            this.checkList.splice(index0, 1)
          }
        })
      }
    },
    getDepartment() {
      this.$http
        .post("/api/Department/GetList", JSON.stringify({}))
        .then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection;
            this.DepartmentList = result
            let obj = {
              DepartmentId: 0,
              DepartmentName: this.$t('UI.Ctl_Role_All_Title')
            }
            this.DepartmentList.unshift(obj)
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
        });
    },
    getKey(row) {
      return row.UserId;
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
      this.searchData.RoleName = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.RoleName = "";
      this.refreshSearch();
    },
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "RoleId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (this.searchData.RoleName && this.searchData.RoleName != "") {
          filters.push({
            FieldName: "RoleName",
            FieldValues: [this.searchData.RoleName],
            Operator: "Contains"
          });
        }
        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/SystemMgmt/GetRoleList", JSON.stringify(sortFilter))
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
          .catch(() => {
            this.loading = false;
          });
      }
    },
    //添加角色
    handleAdd() {
      // if (this.DepartmentList.length > 0) {
      //   this.ChoosedDepartmentId = this.DepartmentList[0].DepartmentId
      //   this.getDepartmentUsers(this.DepartmentList[0].DepartmentId)
      // } else {
      //   this.ChoosedDepartmentId = ""
      // }
      this.getDepartmentUsers()
      this.edit_loading = false
      this.editVisible = true;
      this.searchValue = "";
      this.checkList = [];
      this.DepartmentUsersList = []
      this.$nextTick(function () {
        this.$refs["form"].resetFields();
        this.formData = {
          Memo: ""
        };
        this.$refs.multipleTable.clearSelection();
      });
    },
    // 触发搜索按钮
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    // 删除操作
    handleDelete(index, row) {
      // 二次确认删除
      this.$confirm(this.$t('UI.Msg_System_Continue'), this.$t("UI.Msg_System_Notes"), {
        confirmButtonText: this.$t("UI.Func_Continue_Title"),
        cancelButtonText: this.$t("UI.Func_Cancel_Title"),
        type: "warning"
      })
        .then(() => {
          this.$http
            .get("/api/SystemMgmt/DeleteRoleById", {
              id: row.RoleId
            })
            .then(res => {
              if (res.status == 200) {
                this.$message.success(this.$t("UI.Msg_System_DeleteSucess"));
                this.getData();
              } else {
                let str = this.resMessage(res);
                this.$message.error(str);
              }
            })
            .catch(err => { });
        })
        .catch(() => { });
    },

    // 编辑操作
    handleEdit(index, row) {
      let doc = this
      this.edit_loading = false
      this.formData = JSON.parse(JSON.stringify(row));
      this.searchValue = "";
      this.checkList = [];
      this.DepartmentUsersList = []
      // if (this.DepartmentList.length > 0) {
      //   this.ChoosedDepartmentId = this.DepartmentList[0].DepartmentId
      if (row.RoleId) {
        Promise.all([this.getRoleUsers(row.RoleId), this.getDepartmentUsers()]).then(([r1, r2]) => {
          if (r1.status == 200 && r2.status == 200) {
            doc.DepartmentUsersList.forEach(item1 => {
              doc.checkList.forEach(item2 => {
                if (item1.UserId == item2.UserId) {
                  item1.checked = true
                }
              })
            })
          }
        })
      }
      // }
      this.editVisible = true;
    },
    //查询角色下的用户
    getRoleUsers(RoleId) {
      let doc = this
      return new Promise((resolve) => {
        doc.$http
          .get("/api/SystemMgmt/GetRoleById", {
            id: RoleId
          })
          .then(res => {
            if (res.status == 200) {
              let result = JSON.parse(res.data)
              doc.checkList = result.UserRole;
              resolve(res)
            } else {
              let str = doc.resMessage(res);
              doc.$message.error(str);
            }
          })
          .catch(err => { });
      })

    },

    searchUser() {
      this.userPageIndex = 1;
      this.getUserData();
    },
    //左侧选中
    hasCheckList(item) {
      let arr = this.DepartmentList.filter(item0 => {
        return item0.DepartmentId == item.DepartmentId;
      });
      if (arr.length == 0) {
        return false;
      } else {
        return true;
      }
    },
    //选择部门  
    selectDepartment(item) {
      let doc = this
      this.ChoosedDepartmentId = item ? item.DepartmentId : ""
      this.getDepartmentUsers(this.ChoosedDepartmentId).then(res => {
        if (res.status == 200) {
          doc.DepartmentUsersList.forEach(item1 => {
            doc.checkList.forEach(item2 => {
              if (item1.UserId == item2.UserId) {
                item1.checked = true
              }
            })
          })
        }
      })
    },
    //获取部门下的用户
    getDepartmentUsers(id) {
      this.loadingUser = true
      let doc = this
      var sortFilter = {
        filterConditions: [{ FieldName: "IsEnable", FieldValues: [1], Operator: "Equals" }, { FieldName: "IsDelete", FieldValues: [0], Operator: "Equals" }]
      }
      return new Promise(resolve => {
        let url1 = id ? doc.$http.get("/api/Department/GetById", { id: id }) : doc.$http.post("/api/SystemMgmt/GetUserList", JSON.stringify(sortFilter))
        url1.then(res => {
          doc.loadingUser = false
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            doc.DepartmentUsersList = id ? result.DepartmentUsers : result.Collection
            resolve(res)
          } else {
            let str = doc.resMessage(res);
            doc.$message.error(str);
          }
        })
          .catch(err => { });
      })

    },
    //删除用户
    deleteUser(item, index) {
      this.checkList.splice(index, 1);
    },
    toggleSelection(rows) {
      if (rows) {
        rows.forEach(row => {
          this.userTableData.forEach(item => {
            if (item.UserId == row.UserId) {
              this.$refs.multipleTable.toggleRowSelection(item);
            }
          });
        });
      } else {
        this.$refs.multipleTable.clearSelection();
      }
    },
    // 保存编辑
    saveEdit() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          let UserRole = [];
          this.checkList.forEach(item => {
            UserRole.push({
              UserId: item.UserId
            });
          });
          this.formData.UserRole = UserRole;
          let URL = this.formData.RoleId
            ? "/api/SystemMgmt/UpdateRole"
            : "/api/SystemMgmt/CreateRole";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(URL, JSON.stringify(this.formData)).then(res => {
            if (res.status == 200) {
              this.editVisible = false;
              this.$message.success(this.$t("UI.Msg_System_Success"));
              this.getData();
              this.edit_loading = false;
            } else {
              let str = this.resMessage(res);
              this.$message.error(str);
            }
          }).catch(() => {
            this.edit_loading = false;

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
      this.getData();
    },

    //弹出框用户列表分页导航
    handleCurrentChangeUser(val) {
      this.userPageIndex = val;
      this.getUserData();
    },
    // 多选操作
    handleSelectionChangeUser(val) {
      this.multipleSelectionUser = val;
    }
  }
};
</script>

<style scoped>
.item-out {
  padding: 0 10px;
}
.item-container {
  position: relative;
  float: left;
  width: 90px;
  overflow: hidden;
  height: 40px;
  box-sizing: border-box;
  float: left;
  line-height: 40px;
  display: flex;
  align-items: center;
}
.item-container >>> .el-checkbox {
  width: 100%;
  overflow: hidden;
  margin-right: 4px;
}
.item-container >>> .el-checkbox__label {
  width: calc(100% - 24px);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: inline-block;
  line-height: 20px;
}
.aside-li {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
>>> .el-divider__text {
  font-size: 16px;
}
</style>
