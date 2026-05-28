<template>
  <div class="">
    <div class="container">
      <el-tabs v-model="message">
        <el-tab-pane :label="$t('UI.角色列表')" name="first">
          <div class="t-search-box">
            <div class="t-search-input-box t-search-input-box-2-btn ">
              <!-- 查询条件 -->
              <el-row class="t-search-container">
                <div class="t-search-out2">
                  <newOptionInput v-model="searchDataR.optionValue" ref="newOptionInput1R" @search="toSearchR" :optionData="optionData0R"></newOptionInput>
                </div>
                <div class="t-refresh-out" @click="refreshSearchR">{{ $t('UI.查询') }}</div>
              </el-row>
            </div>
          </div>
          <el-table :height="$store.state.maxTableHeight" :data="roleList" style="width: 100%" v-loading="loading">
            <el-table-column>
              <template v-slot="scope">
                <div class="message-title" @click="toSet(scope.row, 'Role')">{{ scope.row.RoleName }}</div>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane :label="$t('UI.用户列表')" name="second">
          <template v-if="message === 'second'">
            <div class="t-search-box">
              <div class="t-search-input-box t-search-input-box-2-btn ">
                <!-- 查询条件 -->
                <el-row class="t-search-container">
                  <div class="t-search-out2">
                    <newOptionInput v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
                  </div>
                  <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
                </el-row>
              </div>
            </div>
            <el-table :height="$store.state.maxTableHeight - 55" :data="userList" style="width: 100%" v-loading="loading2">
              <el-table-column>
                <template v-slot="scope">
                  <div class="message-title" @click="toSet(scope.row, 'User')">{{scope.row.UserCode}} {{ scope.row.UserName }}</div>
                </template>
              </el-table-column>
            </el-table>
            <div class="pagination">
              <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[10, 20, 40, 100]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
            </div>
          </template>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script>
import bus from '../../../assets/js/bus'
export default {
  name: 'aclFunctionManagement',
  data() {
    return {
      loading: false,
      loading2: false,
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
    }
  },
  mounted() {
    this.getRole()
    this.getUser()
  },
  methods: {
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
      this.loading = true
      this.$http.post('/api/SystemMgmt/GetRoleList', sortFilter).then(res => {
        this.loading = false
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
    toSet(row, type) {
      // this.$store.commit('DUE_KEEP_ALIVE', ['aclFunctionManagementSet']) //清除路由缓存
      if (type == 'Role') {
        bus.$emit('refreshPath', { path: "/AclFunctionManagementSet", params: { type: type, name: row.RoleName, id: row.RoleId } })
      } else {
        bus.$emit('refreshPath', { path: "/AclFunctionManagementSet", params: { type: type, name: row.UserName, id: row.UserId } })
      }
    },
  },
}
</script>

<style scoped>
.message-title {
  cursor: pointer;
}
>>> .el-tabs--top {
  max-height: 100%;
  overflow: auto;
}
>>> .el-table__header {
  display: none;
}
</style>
