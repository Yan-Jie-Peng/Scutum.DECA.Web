<template>
  <div>
    <div class="container">
      <el-button class="save-btn" @click="save" :loading="edit_loading" v-has="suffix+'save'">{{$t('UI.保存')}}</el-button>
      <div class="crumbs">
        <el-breadcrumb :separator-icon="ArrowRight">
          <el-breadcrumb-item :to="{ path: '/AclWorkManagement' }">{{ $t('UI.工作域权限') }}</el-breadcrumb-item>
          <el-breadcrumb-item>{{ name }}</el-breadcrumb-item>
        </el-breadcrumb>
      </div>
      <div class="tree-container" v-loading="loading">
        <div class="checkbox-container">
          <div class="left-container" style="padding:0">
            <div class="item-container item-container-title">{{ $t('UI.生产中心') }}</div>
          </div>
          <div class="right-container" style="padding:0">
            <div class="item-container item-container-title">{{ $t('UI.仓库') }}</div>
          </div>
        </div>
        <div class="checkbox-container" v-for="(item0,index0) in WorkCenterList" :key="index0">
          <!-- 一级菜单 -->
          <div class="left-container">
            <div class="item-container">
              <el-checkbox v-model="item0.checked" @change="changeChecked(item0)">{{item0.WorkCenterName}}</el-checkbox>
            </div>
          </div>
          <div class="right-container">
            <div class="item-container" v-for="(item1,index1) in item0.children" :key="index1">
              <!-- 二级菜单 -->
              <el-tooltip effect="dark" :content="item1.WarehouseName" placement="top-start">
                <el-checkbox v-model="item1.checked" @change="changeChecked(item1)" :disabled="!item0.checked">
                  {{item1.WarehouseName}}
                </el-checkbox>
              </el-tooltip>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AclWorkManagementSet',
  data() {
    return {
      suffix: 'System:AclWorkManagement:',
      type: "first",
      saveList: [],
      checked: false,
      loading: false,
      showTree: false,
      otherTypePermision: [],
      edit_loading: false,
      defaultCheckList: [],
      defaultCheckListWorkCenter: [],
      defaultCheckListWarehouse: [],
      name: '',
      dataListAll: [],
      dataList0: [],
      dataList1: [],
      defaultProps: {
        children: 'children',
        label: 'label',
      },
      WarehouseList: [],
      WorkCenterList: [],
    }
  },
  created() { },
  mounted() {
    this.name = this.$route.query.name
    this.loading = true
    Promise.all([this.getAllWorkCenter(), this.getAllWarehouse(), this.getCurrentMenu()]).then(([r1, r2]) => {
      this.loading = false
      this.WorkCenterList.forEach(item => {
        let arr = []
        this.WarehouseList.forEach(item1 => {
          if (item.WorkCenterId == item1.WorkCenterId) {
            arr.push(item1)
          }
        })
        item.children = arr
      })
      this.changeDefaultChecked0(this.WorkCenterList)
      this.changeDefaultChecked1(this.WarehouseList)
    })
  },
  computed: {},
  methods: {

    //所有生产中心
    getAllWorkCenter() {
      let sortFilter = {
        // sortConditions: [{ FieldName: "WorkCenterCode", Operator: "ASC" }],
      }
      return new Promise((resolve) => {
        this.$http.post('/api/FactoryModel/GetWorkCenterList', JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection
            this.WorkCenterList = result
            resolve()
          } else {
            let str = this.resMessage(res)
            this.$message.error(str)
          }
        })
      })

    },

    //所有仓库
    getAllWarehouse() {
      let sortFilter = {
        sortConditions: [{ FieldName: "WarehouseCode", Operator: "ASC" }],
      }
      return new Promise((resolve) => {
        this.$http.post('/api/Warehouse/GetList', JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection
            this.WarehouseList = result
            resolve()
          } else {
            let str = this.resMessage(res)
            this.$message.error(str)
          }
        })
      })

    },
    changeDefaultChecked0(arr) {
      arr.forEach(item => {
        if (this.defaultCheckListWorkCenter.indexOf(item.WorkCenterId) > -1) {
          item.checked = true
          item.checkedAll = true
        }

      })

    },
    changeDefaultChecked1(arr) {
      arr.forEach(item => {
        if (this.defaultCheckListWarehouse.indexOf(item.WarehouseId) > -1) {
          item.checked = true
          item.checkedAll = true
        }

      })

    },
    changeChecked(item) {
      if (item.checkedAll) {
        item.checkedAll = false
        if (item.children) {
          this.changeChildFalse(item.children)

        }
      } else {
        item.checkedAll = true
        if (item.children) {
          this.changeChildTrue(item.children)
        }
      }
    },
    changeChildTrue(arr) {
      arr.forEach(item0 => {
        item0.checkedAll = true
        item0.checked = true
        if (item0.children) {
          this.changeChildTrue(item0.children)
        }
      })
    },
    changeChildFalse(arr) {
      arr.forEach(item0 => {
        item0.checkedAll = false
        item0.checked = false
        if (item0.children) {
          this.changeChildFalse(item0.children)
        }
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
            let arr0 = []
            let arr1 = []
            result.forEach(item => {
              if (item.AccessEntryType == 'WorkCenter') {
                arr0.push(item.AccessEntryId)
              } else if (item.AccessEntryType == 'Warehouse') {
                arr.push(item.AccessEntryId)
              } else {
                arr1.push(item)
              }
            })
            this.defaultCheckListWorkCenter = arr0
            this.defaultCheckListWarehouse = arr
            this.otherTypePermision = arr1
            resolve()
          } else {
            let str = this.resMessage(res)
            this.$message.error(str)
          }
        })
      })

    },
    saveCheckedList0(arr) {
      arr.forEach(item => {
        if (item.checked) {
          let obj = {
            AccessEntryId: item.WorkCenterId,
            AccessEntryType: 'WorkCenter',
            RightType: "",
            AccessRight: "",
            VisitorType: this.$route.query.type
            // AccessParams: item.WorkCenterId,
            // IsAllow: true,
          }
          this.saveList.push(obj)
        }

      })
    },
    saveCheckedList1(arr) {
      arr.forEach(item => {
        if (item.checked) {
          let obj = {
            AccessEntryId: item.WarehouseId,
            AccessEntryType: 'Warehouse',
            RightType: "",
            AccessRight: "",
            VisitorType: this.$route.query.type
            // AccessParams: item.WarehouseId,
            // IsAllow: true,
          }
          this.saveList.push(obj)
        }

      })
    },
    //保存
    save() {
      this.saveList = []
      this.saveCheckedList0(this.WorkCenterList)
      this.saveCheckedList1(this.WarehouseList)
      let ACL = this.saveList.concat(this.otherTypePermision)
      // let submitObj = {
      //   VisitorId: this.$route.query.id,
      //   VisitorType: this.$route.query.type,
      //   ACL: this.saveList.concat(this.otherTypePermision),
      // }
      this.edit_loading = true
      this.$http.post('/api/SystemMgmt/SetSystemFunctionPermission?VisitorId=' + this.$route.query.id + "&VisitorType=" + this.$route.query.type + "&entryType=Warehouse", JSON.stringify(ACL)).then(res => {
        this.edit_loading = false
        if (res.status == 200) {
          this.$message.success(this.$t('UI.保存成功'))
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
.container {
  /* position: absolute;
  left: 10px;
  right: 10px;
  height: 100%;
  box-sizing: border-box;
  overflow: auto; */
}
.tree-container {
  position: absolute;
  left: 0;
  top: 52px;
  bottom: 0;
  width: 100%;
  overflow: auto;
  padding: 0 35px;
  box-sizing: border-box;
}
>>> .el-tree-node__label {
  font-size: 12px;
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
.checkbox-container {
  position: relative;
  overflow: auto;
  border-bottom: 1px solid #e5e8ed;
  /* padding: 10px 0; */
}
.left-container {
  position: relative;
  width: 280px;
  float: left;
  height: auto;
  padding: 4px 0;
}
.left-container >>> .el-checkbox__input.is-checked .el-checkbox__inner,
.left-container >>> .el-checkbox__input.is-indeterminate .el-checkbox__inner {
  background-color: #5c576e;
  border-color: #5c576e;
}
.right-container {
  position: relative;
  width: calc(100% - 280px);
  float: right;
  height: auto;
  box-sizing: border-box;
  border-left: 1px solid #e5e8ed;
  padding: 4px 0;
}
.pop-container .item-container {
  padding-right: 20px;
}
.item-container {
  position: relative;
  width: 240px;
  overflow: hidden;
  height: 40px;
  box-sizing: border-box;
  padding-left: 20px;
  float: left;
  line-height: 40px;
}
.right-container .item-container {
  padding-right: 20px;
  padding-left: 36px;
}
.item-container >>> .el-checkbox {
  width: 100%;
  overflow: hidden;
}
.item-container >>> .el-checkbox__label {
  width: calc(100% - 24px);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: inline-block;
  line-height: 12px;
}
.left-container >>> .el-checkbox__label {
  color: #5c576e;
}
.left-container >>> .is-checked .el-checkbox__label {
  color: #5c576e;
  font-weight: bold;
}
.right-container >>> .el-checkbox__label {
  color: #666666;
}
.right-container >>> .is-checked .el-checkbox__label {
  color: var(--color-theme2);
}
.s-icon-gengduo {
  position: absolute;
  right: 0;
  top: 0;
  font-size: 10px;
  line-height: 40px;
  cursor: pointer;
  color: #b5b5b5;
}
.s-icon-gengduo:hover {
  color: #333333;
}
.item-container-title {
  background-color: #f2f5fc !important;
  color: #5d6271;
  font-size: 12px;
  width: 100%;
}
</style>
