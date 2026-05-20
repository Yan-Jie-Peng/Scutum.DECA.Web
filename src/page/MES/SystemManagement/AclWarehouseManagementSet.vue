<template>
  <div>
    <div class="container">
      <el-button class="save-btn" @click="save" :loading="edit_loading" v-has="'1020401000'">{{$t('UI.Nav_Save')}}</el-button>
      <div class="crumbs">
        <el-breadcrumb :separator-icon="ArrowRight">
          <el-breadcrumb-item :to="{ path: '/AclWarehouseManagement' }">仓库权限</el-breadcrumb-item>
          <el-breadcrumb-item>{{ name }}</el-breadcrumb-item>
        </el-breadcrumb>
      </div>
      <div class="tree-container" v-loading="loading">
        <el-table :data="DataList" @selection-change="DataChange" ref="multipleTable" :empty-text="$t('UI.Nav_System_NoRecord')" class="moTable">
          <el-table-column type="selection" width="55"> </el-table-column>
          <el-table-column prop="WorkCenterName" :label="$t('UI.Ctl_WorkCenter_Title')" width="90">
          </el-table-column>
          <el-table-column prop="WarehouseCode" :label="$t('UI.Ctl_Warehouse_Code_Title')" width="90">
          </el-table-column>
          <el-table-column prop="WarehouseName" :label="$t('UI.Ctl_Warehouse_Name_Title')" width="350">
          </el-table-column>
          <el-table-column prop="IsNoticeRole" :label="$t('UI.Ctl_Warehouse_HasPosition_Title')" width="100">
            <template #default="{row}">
              <el-tag v-if="row.HasPosition" class="trueTag">·</el-tag>
              <el-tag v-else class="falseTag">·</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="IsNoticeRole" :label="$t('UI.Ctl_Warehouse_AllowMinusStock_Title')" width="100">
            <template #default="{row}">
              <el-tag v-if="row.AllowMinusStock" class="trueTag">·</el-tag>
              <el-tag v-else class="falseTag">·</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="Memo" :label="$t('UI.Ctl_Memo_Title')">
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AclWarehouseManagementSet',
  data() {
    return {
      DataSelection: [],
      DataList: [],
      type: "first",
      saveList: [],
      checked: false,
      loading: false,
      edit_loading: false,
      defaultCheckList: [],
      otherTypePermision: [],
      name: '',
    }
  },
  created() { },
  mounted() {
    this.name = this.$route.query.name
    Promise.all([this.getAllMenus(), this.getCurrentMenu()]).then(([r1, r2]) => {
      this.$nextTick(function () {
        this.DataList.forEach(item => {
          if (this.defaultCheckList.indexOf(item.WarehouseId) > -1) {
            this.$refs.multipleTable.toggleRowSelection(item)
          }
        })
      })
    })
  },
  computed: {},
  methods: {

    DataChange(val) {
      this.DataSelection = val;
    },

    //所有菜单
    getAllMenus() {
      this.loading = true
      let sortFilter = {
        sortConditions: [{ FieldName: "WarehouseCode", Operator: "ASC" }],
      }
      return new Promise((resolve) => {
        this.$http.post('/api/Warehouse/GetList', JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection
            this.DataList = result
            this.loading = false
            resolve()
          } else {
            let str = this.resMessage(res)
            this.$message.error(str)
          }
        })
      })

    },
    //获取当前所有者的菜单
    getCurrentMenu() {
      var filter = { visitorType: this.$route.query.type, visitorId: this.$route.query.id }
      return new Promise((resolve) => {
        this.$http.get('/api/SystemMgmt/GetSystemFunctionPermission', filter).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            let arr = []
            let arr1 = []
            result.forEach(item => {
              if (item.AccessEntryType == 'Warehouse') {
                arr.push(item.AccessEntryId)
              } else {
                arr1.push(item)
              }
            })
            this.defaultCheckList = arr
            this.otherTypePermision = arr1
            resolve()
          } else {
            let str = this.resMessage(res)
            this.$message.error(str)
          }
        })
      })

    },
    saveCheckedList(arr) {
      arr.forEach(item => {
        let obj = {
          AccessEntryId: item.WarehouseId,
          AccessEntryType: 'Warehouse',
          AccessParams: '',
          IsAllow: true,
        }
        this.saveList.push(obj)
        if (item.children) {
          this.saveCheckedList(item.children)
        }
      })
    },
    //保存
    save() {
      this.saveList = []
      this.saveCheckedList(this.DataSelection)
      let submitObj = {
        VisitorId: this.$route.query.id,
        VisitorType: this.$route.query.type,
        Rights: this.saveList.concat(this.otherTypePermision),
      }
      this.edit_loading = true
      this.$http.post('/api/SystemMgmt/SetSystemFunctionPermission', JSON.stringify(submitObj)).then(res => {
        this.edit_loading = false
        if (res.status == 200) {
          this.$message.success('保存成功')
        } else {
          let str = this.resMessage(res)
          this.$message.error(str)
        }
      })
    },

  },
}
</script>

<style scoped>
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
@media all and (-ms-high-contrast: none), (-ms-high-contrast: active) {
  .container,
  .tree-container {
    position: relative;
    top: 0px;
  }
}
>>> .el-tree-node__content {
  line-height: 36px;
  height: 36px;
}
.crumbs {
  position: relative;
}
.save-btn {
  position: absolute;
  right: 30px;
  top: 12px;
  z-index: 1;
}
</style>
