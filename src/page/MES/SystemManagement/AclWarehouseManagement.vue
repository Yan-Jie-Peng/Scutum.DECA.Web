<template>
  <div class="">
    <div class="container">
      <el-tabs v-model="message">
        <el-tab-pane :label="$t('UI.角色列表')" name="first">
          <el-table :data="roleList" style="width: 100%" v-loading="loading">
            <el-table-column>
              <template v-slot="scope">
                <div class="message-title" @click="toSet(scope.row, 'Role')">{{ scope.row.RoleName }}</div>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane :label="$t('UI.用户列表')" name="second">
          <template v-if="message === 'second'">
            <el-table :data="userList" style="width: 100%" v-loading="loading2">
              <el-table-column>
                <template v-slot="scope">
                  <div class="message-title" @click="toSet(scope.row, 'User')">{{ scope.row.UserName }}</div>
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
  name: 'AclWarehouseManagement',
  data() {
    return {
      loading: false,
      loading2: false,
      message: 'first',
      showHeader: false,
      roleList: [],
      userList: [],
      searchData: {
        PageIndex: 1,
        PageSize: 10,
      },
      TotalCount: 0,
    }
  },
  mounted() {
    this.getRole()
    this.getUser()
  },
  methods: {
    getRole() {
      this.loading = true
      var sortFilter = {
        sortConditions: [{ FieldName: "RoleId", Operator: "DESC" }],
      }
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
      if (type == 'Role') {
        bus.$emit('refreshPath', { path: "/aclWarehouseManagementSet", params: { type: type, name: row.RoleName, id: row.RoleId } })
      } else {
        bus.$emit('refreshPath', { path: "/aclWarehouseManagementSet", params: { type: type, name: row.UserName, id: row.UserId } })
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
