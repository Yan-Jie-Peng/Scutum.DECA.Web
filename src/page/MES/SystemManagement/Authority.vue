<template>
  <div class="">
    <el-container class="container" v-loading="loading">
      <el-aside width="400px">
        <SearchToolbar :title="$t('UI.用户管理')" :show-quick="false" :show-query="false" :show-refresh="false"></SearchToolbar>
        <el-tabs v-model="message">
          <el-tab-pane :label="$t('UI.角色列表')" name="first">
            <RoleList @toSet="toSet0" @reloadData="reloadData2" ref="list2" :clickItem="clickItem" :VisitorType="VisitorType"></RoleList>
            <!-- <div class="t-search-box">
              <div class="t-search-input-box t-search-input-box-2-btn ">
                <el-button @click="handleAddR" :disabled="DisabledBtn(suffix+'Add')">{{ $t("UI.添加") }}</el-button>
                <el-row class="t-search-container">
                  <div class="t-search-out2">
                    <newOptionInput v-model="searchDataR.optionValue" @search="toSearchR" :optionData="optionData0R" ref="newOptionInput1R"></newOptionInput>
                  </div>
                  <div class="t-refresh-out" @click="refreshSearchR">
                    <i class="s-icon-shuaxin s-iconfont"></i>
                  </div>
                </el-row>
              </div>
            </div>
            <el-table class="side-table" border highlight-current-row :max-height="$store.state.maxTableHeight" :data="roleList" style="width: 100%;margin-top:10px" v-loading="loading1">
              <el-table-column align="center">
                <template v-slot="scope">
                  <div class="message-title" :current="clickItem.RoleId==scope.row.RoleId&&VisitorType=='Role'" @click="toSet(scope.row, 'Role','click')">{{ scope.row.RoleName }}</div>
                </template>
              </el-table-column>
            </el-table> -->
          </el-tab-pane>
          <el-tab-pane :label="$t('UI.用户列表')" name="second">
            <template v-if="message === 'second'">
              <UserList @toSet="toSet0" @reloadData="reloadData0" ref="list1" :clickItem="clickItem" :VisitorType="VisitorType"></UserList>
              <!-- <div class="t-search-box">
                <div class="t-search-input-box t-search-input-box-2-btn ">
                  <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t("UI.添加") }}</el-button>
                  <el-row class="t-search-container">
                    <div class="t-search-out2">
                      <newOptionInput v-model="searchData.optionValue" @search="toSearch" :optionData="optionData0" ref="newOptionInput1"></newOptionInput>
                    </div>
                    <div class="t-refresh-out" @click="refreshSearch">
                      <i class="s-icon-shuaxin s-iconfont"></i>
                    </div>
                  </el-row>
                </div>
              </div>
              <div :style="{ height: $store.state.maxTableHeight - 55 + 'px' }">
                <el-table class="side-table" border highlight-current-row :max-height="$store.state.maxTableHeight - 55" :data="userList" style="width: 100%;margin-top:10px" v-loading="loading2">
                  <el-table-column align="center">
                    <template v-slot="scope">
                      <div class="message-title" :current="clickItem.UserId==scope.row.UserId&&VisitorType=='User'" @click="toSet(scope.row, 'User','click')">{{scope.row.UserCode}} {{ scope.row.UserName }}</div>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
              <div class="pagination">
                <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-size="searchData.PageSize" layout="total, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
              </div> -->
            </template>
          </el-tab-pane>
        </el-tabs>
      </el-aside>
      <el-main style="padding:0;padding-left:15px">
        <SearchToolbar title="" :show-quick="false" :show-query="false" :show-refresh="false">
          <template #title>
            <el-breadcrumb :separator-icon="ArrowRight" style="line-height:28px">
              <el-breadcrumb-item>{{ $t('UI.权限配置') }}</el-breadcrumb-item>
              <el-breadcrumb-item v-if="VisitorType">{{ VisitorTypeName }}</el-breadcrumb-item>
              <el-breadcrumb-item v-if="VisitorType">{{VisitorName }}</el-breadcrumb-item>
            </el-breadcrumb>
          </template>
          <template #actions>
            <el-button v-if="clickItem.RoleName||clickItem.UserName" @click="saveEdit" :loading="loadingEdit" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.保存') }}</el-button>
            <!-- <el-button type="primary" @click="toInitialize" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.初始化') }}</el-button> -->
          </template>
        </SearchToolbar>
        <!-- <div style="height:40px;line-height:40px;position: relative">
          <el-breadcrumb :separator-icon="ArrowRight" style="line-height:40px">
            <el-breadcrumb-item>{{ $t('UI.权限配置') }}</el-breadcrumb-item>
            <el-breadcrumb-item v-if="VisitorType">{{ VisitorTypeName }}</el-breadcrumb-item>
            <el-breadcrumb-item v-if="VisitorType">{{VisitorName }}</el-breadcrumb-item>
          </el-breadcrumb>
          <el-button style="position:absolute;right:90px;top:6px" v-if="clickItem.RoleName||clickItem.UserName" @click="saveEdit" :loading="loadingEdit" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.保存') }}</el-button>
          <el-button type="primary" @click="toInitialize" style="position:absolute;right:0;top:6px" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.初始化') }}</el-button>
        </div> -->
        <div style="margin-top: 10px;">
          <!-- highlight-current-row  -->
          <el-checkbox-group v-model="checkList">
            <el-table :height="$store.state.maxTableHeight + 48" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading3" :span-method="objectSpanMethod">
              <el-table-column :label="$t('UI.系统模块')" min-width="25%">
                <template #default="{row,$index}">{{ row.SystemModuleName }}</template>
              </el-table-column>
              <el-table-column :label="$t('UI.系统功能')" min-width="25%">
                <template #default="{row,$index}">{{ row.SystemFunctionName }}</template>
              </el-table-column>
              <el-table-column :label="$t('UI.权限配置')">
                <template #header>
                  {{ $t('UI.全选/全不选') }} <el-tooltip :content="!switchBool?$t('UI.全选'):$t('UI.取消全选')" placement="top"><el-switch v-model="switchBool" @change="changeSwitch" v-if="clickItem.RoleName||clickItem.UserName"></el-switch></el-tooltip>
                </template>
                <template #default="{row,$index}">
                  <el-checkbox :label="item.SystemRightId" v-for="(item,index) in row.SystemRight" :key="item.SystemRightId">{{item.SystemRightName}}</el-checkbox>
                </template>
              </el-table-column>
            </el-table>
          </el-checkbox-group>
        </div>
      </el-main>

    </el-container>
  </div>
</template>

<script>
import UserList from "./UserList"
import RoleList from "./Role"
export default {
  name: 'aclMenuManagement',
  data() {
    return {
      suffix: 'SYS.Authority.',
      switchBool: false,
      lang: localStorage.lang == 'en' ? 'en' : 'zh-CN',
      VisitorType: "",
      VisitorTypeName: "",
      VisitorName: "",
      clickItem: {},
      loading: false,
      loading2: false,
      loading1: false,
      loading3: false,
      message: 'first',
      showHeader: false,
      roleList: [],
      userList: [],
      searchData: {
        optionValue: "UserCode",
        PageIndex: 1,
        PageSize: 20,
      },
      searchDataR: {
        optionValue: "RoleName",
      },
      optionData0: [
        {
          label: this.$t('UI.工号'),
          value: "UserCode"
        },
        {
          label: this.$t('UI.姓名'),
          value: "UserName"
        }
      ],
      optionData0R: [
        {
          label: this.$t('UI.角色名称'),
          value: "RoleName"
        }
      ],
      TotalCount: 0,
      tableData: [

      ],
      rowSpanArr: [],
      VisitorId: "",
      loadingEdit: false,
      checkList: [],
      allRightList: []
    }
  },
  components: { UserList, RoleList },
  mounted() {
    this.getRole()
    this.getUser()
    // this.getSystemModule()
    // this.getSystemFunction()
    this.InitData()
  },
  methods: {
    reloadData2() {
      this.$refs.list2.getData()
    },
    reloadData0() {
      this.$refs.list1.getData()
    },
    changeSwitch() {
      this.$nextTick(function () {
        if (this.switchBool) {
          this.checkList = this.allRightList
        } else {
          this.checkList = []
        }
      })
    },
    InitData() {
      Promise.all([this.getSystemModule(), this.getSystemFunction()])
        .then(([re1, re2]) => {
          let arrFunctions = []
          console.log(re1)
          console.log(re2)
          re1.forEach(item1 => {
            arrFunctions = arrFunctions.concat(item1.SystemFunction)
            item1.SystemFunction.forEach(item2 => {
              item2.SystemRight = item2.SystemRight.sort((a, b) => {
                return a.SystemRightId - b.SystemRightId
              })
              // let obj = re2.find(a => {
              //   return a.SystemFunctionId == item2.SystemFunctionId
              // })
              // if (obj) {
              //   item2.SystemRight = obj.SystemRight.sort((a, b) => {
              //     return a.SystemRightId - b.SystemRightId
              //   })
              // }
            })
          })
          let arr = []
          re1.forEach(item1 => {
            item1.SystemFunction.sort((a, b) => {
              return a.SystemFunctionId - b.SystemFunctionId
            })
            item1.SystemFunction.forEach(item2 => {
              item2.SystemModuleId = item1.SystemModuleId
              item2.SystemModuleCode = item1.SystemModuleCode
              item2.SystemModuleName = item1.SystemModuleName
              arr.push(item2)
            })
          })
          this.tableData = arr
          this.handleTableData()
          console.log(arrFunctions)
          let arr0 = []
          arrFunctions.forEach(a => {
            a.SystemRight.forEach(b => {
              if (arr0.indexOf(b.SystemRightId) == -1) {
                arr0.push(b.SystemRightId)
              }
            })
          })
          this.allRightList = arr0
        }
        ).catch(e => {
        })
    },

    getSystemModule() {
      this.loading = true
      return new Promise(resolve => {
        this.$http.post("/api/SystemMgmt/GetSystemModules", "{}").then(res => {
          this.loading = false
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection
            resolve(result)
            return

          } else {
            let str = this.resMessage(res)
            this.$message.error(str)
          }
        })
      })
    },
    getSystemFunction() {
      return new Promise(resolve => {
        resolve()
        return
        this.$http.post("/api/SystemMgmt/GetSystemFunctions", "{}").then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection
            resolve(result)
          } else {
            let str = this.resMessage(res)
            this.$message.error(str)
          }
        })
      })
    },
    getNavigation() {
      return new Promise(resolve => {

        var sortFilter = {
        };
        var filters = []
        // filters.push({
        //   FieldName: "IsVisible",
        //   FieldValues: [false],
        //   Operator: "Equals"
        // });
        sortFilter.filterConditions = filters;
        sortFilter.filterConditions.push({ FieldName: "SystemClient", FieldValues: ["Web"], Operator: "Equals" });
        this.$http.post('/api/SystemMgmt/GetNavItemList', JSON.stringify(sortFilter)).then(res => {
          this.loading = false
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection
            resolve(result)
          } else {
            let str = this.resMessage(res)
            this.$message.error(str)
          }
        })
      })
    },
    toInitialize() {
      this.$confirm(this.$t('UI.确定初始化权限吗？'), this.$t("UI.提示"), {
        confirmButtonText: this.$t("UI.继续"),
        cancelButtonText: this.$t("UI.取消"),
        type: 'warning'
      }).then(() => {
        this.$http.get("/api/SystemMgmt/InitPermission?language=" + this.lang).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t('UI.操作成功'))
            this.message = "first"
            this.InitData()
            this.VisitorType = ""
            this.VisitorTypeName = ""
            this.VisitorName = ""
            this.clickItem = {}
            this.checkList = []
            this.switchBool = false
          } else {
            let str = this.resMessage(res)
            this.$message.error(str)
          }
        })
      }).catch(() => {
      });
    },
    toSearch(v1, v2) {
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.getUser();
    },
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getUser();
    },
    toSearchR(v1, v2) {
      this.optionData0R.forEach(item => {
        this.searchDataR[item.value] = "";
      });
      this.searchDataR[v1] = v2;
      this.getRole();
    },
    refreshSearchR() {
      this.getRole();
    },
    getRole() {
      var sortFilter = {
        sortConditions: [{ FieldName: "RoleId", Operator: "DESC" }],
      }
      var filters = []
      if (this.searchDataR.RoleName && this.searchDataR.RoleName != '') {
        filters.push({ FieldName: 'RoleName', FieldValues: [this.searchDataR.RoleName], Operator: 'Contains' })
      }
      sortFilter.filterConditions = filters
      this.loading1 = true
      this.$http.post('/api/SystemMgmt/GetRoleList', sortFilter).then(res => {
        this.loading1 = false
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection
          this.roleList = result
        } else {
          let str = this.resMessage(res)
          this.$message.error(str)
        }
      })
    },
    getUser() {
      var sortFilter = {
        sortConditions: [{ FieldName: "UserId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        },
        filterConditions: [{ FieldName: "IsEnable", FieldValues: [1], Operator: "Equals" }, { FieldName: "IsDelete", FieldValues: [0], Operator: "Equals" }]
      }
      if (this.searchData.UserCode && this.searchData.UserCode != '') {
        sortFilter.filterConditions.push({ FieldName: 'UserCode', FieldValues: [this.searchData.UserCode], Operator: 'Contains' })
      }
      if (this.searchData.UserName && this.searchData.UserName != '') {
        sortFilter.filterConditions.push({ FieldName: 'UserName', FieldValues: [this.searchData.UserName], Operator: 'Contains' })
      }
      this.loading2 = true
      this.$http.post('/api/SystemMgmt/GetUserList', JSON.stringify(sortFilter)).then(res => {
        this.loading2 = false
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          this.TotalCount = result.TotalCount
          this.userList = result.Collection
        } else {
          let str = this.resMessage(res)
          this.$message.error(str)
        }
      })
    },

    handleSizeChange(val) {
      this.searchData.PageSize = val
      this.searchData.PageIndex = 1
      this.getUser()
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val
      this.getUser()
    },
    toSet0(row, type, isClick) {
      this.VisitorType = type
      this.clickItem = row
      let VisitorId;
      if (type == 'Role') {
        VisitorId = row.RoleId
      } else {
        VisitorId = row.UserId
      }
      this.VisitorId = VisitorId
      this.loading3 = true
      this.$http.get("/api/SystemMgmt/GetSystemFunctionPermission?visitorType=" + this.VisitorType + "&visitorId=" + VisitorId).then(res => {
        this.loading3 = false
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          if (type == 'Role') {
            this.VisitorTypeName = this.$t('UI.角色')
            this.VisitorName = this.clickItem.RoleName
          } else {
            this.VisitorTypeName = this.$t('UI.用户')
            this.VisitorName = this.clickItem.UserName
          }
          if (isClick == 'click') {
            this.switchBool = false
          }
          let arr = []
          result.forEach(a => {
            arr.push(a.AccessRightId)
          })
          this.checkList = arr
        }
      })
    },
    saveEdit() {
      this.loadingEdit = true
      let arr = []
      this.checkList.forEach(a => {
        let obj = {
          VisitorType: this.VisitorType,
          VisitorId: this.VisitorId,
          AccessRightId: a
        }
        arr.push(obj)
      })
      this.$http.post("/api/SystemMgmt/SetSystemFunctionPermission?visitorType=" + this.VisitorType + "&visitorId=" + this.VisitorId, JSON.stringify(arr)).then(res => {
        this.loadingEdit = false
        if (res.status == 200) {
          this.$message.success(this.$t('UI.保存成功'))
          this.toSet0(this.clickItem, this.VisitorType)
        } else {
          let str = this.resMessage(res)
          this.$message.error(str)
        }
      })
    },
    handleTableData() {
      let rowSpanArr = [], position = 0;
      for (let [index, item] of this.tableData.entries()) {
        if (index === 0) {
          rowSpanArr.push(1);
          position = 0;
        } else {
          // 此处判断SystemModuleName相同时进行合并，需要替换自己的属性名
          if (item.SystemModuleName === this.tableData[index - 1].SystemModuleName) {
            rowSpanArr[position] += 1; //名称相同，合并到同一个数组中
            rowSpanArr.push(0);
          } else {
            rowSpanArr.push(1);
            position = index;
          }
        }
      }
      this.rowSpanArr = rowSpanArr;
    },
    objectSpanMethod({ row, column, rowIndex, columnIndex }) {
      if (columnIndex === 0) {
        if (this.rowSpanArr.length > rowIndex) {
          const rowSpan = this.rowSpanArr[rowIndex];
          return {
            rowspan: rowSpan, //行
            colspan: 1 //列
          };
        }
      }
    },

    //添加
    handleAdd() {
      this.hasSearch = false;
      this.isEdit = true;
      this.editVisible = true;
      this.activeName = "first";
      this.dialogName = this.$t("UI.新增");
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
    },
    //添加角色
    handleAddR() {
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
  },
}
</script>

<style scoped>
.message-title {
  cursor: pointer;
}
.message-title[current="true"] {
  color: var(--el-color-primary);
  font-weight: bold;
}
>>> .el-tabs--top {
  max-height: 100%;
  overflow: auto;
}
>>> .side-table .el-table__header {
  display: none;
}
.el-breadcrumb:before {
  content: "";
  width: 4px;
  height: 16px;
  top: 6px;
  left: 0;
  background: var(--color-theme1);
  position: absolute;
  border-radius: 4px;
}
.el-breadcrumb {
  font-weight: bold;
  color: #000000;
  padding-left: 15px;
}
</style>
