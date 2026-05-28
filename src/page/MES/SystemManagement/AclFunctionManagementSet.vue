<template>
  <div>
    <div class="container">
      <el-button class="save-btn" @click="save" :loading="edit_loading" v-has="suffix+'save'">{{$t('UI.保存')}}</el-button>
      <div class="crumbs">
        <el-breadcrumb :separator-icon="ArrowRight">
          <el-breadcrumb-item :to="{ path: '/AclFunctionManagement' }">{{ $t('UI.功能权限') }}</el-breadcrumb-item>
          <el-breadcrumb-item>
            {{ name }}
            <span v-if="type == 'User' && user_role != ''">({{ user_role }})</span>
          </el-breadcrumb-item>
        </el-breadcrumb>
      </div>
      <div class="tree-container" v-loading="loading">
        <el-tabs v-model="tabtype">
          <el-tab-pane :label="$t('UI.管理平台')" name="first" :style="{height:(($store.state.maxTableHeight )+'px'),overflow:'auto'}">
            <el-tree ref="tree0" default-expand-all :data="dataList0" show-checkbox node-key="NavItemIdentification" :default-checked-keys="defaultCheckList" :props="defaultProps" @check="clickDeal0" check-strictly>
            </el-tree>
          </el-tab-pane>
          <el-tab-pane :label="$t('UI.移动端')" name="second" :style="{height:(($store.state.maxTableHeight )+'px'),overflow:'auto'}">
            <el-tree ref="tree1" default-expand-all :data="dataList1" show-checkbox node-key="NavItemIdentification" :default-checked-keys="defaultCheckList" :props="defaultProps" @check="clickDeal1" check-strictly>
            </el-tree>
          </el-tab-pane>
        </el-tabs>

      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AclFunctionManagementSet',
  data() {
    return {
      suffix: 'System:AclFunctionManagement:',
      tabList: [],
      tabtype: "first",
      loading: false,
      otherTypePermision: [],
      edit_loading: false,
      type: '',
      user_role: '',
      name: '',
      dataList: [],
      dataList0: [],
      dataList1: [],
      defaultCheckList: [],
      defaultProps: {
        children: 'children',
        label: 'label',
      },
      allList: [
        {
          name: this.$t('UI.用户管理'),
          checkAll: false,
          checkedLists: [],
          lists: [this.$t('UI.删除'), this.$t('UI.编辑'), this.$t('UI.导入')],
          isIndeterminate: false,
        },
        {
          name: this.$t('UI.角色管理'),
          checkAll: false,
          checkedLists: [],
          lists: [this.$t('UI.添加'), this.$t('UI.编辑'), this.$t('UI.导入'), this.$t('UI.删除')],
          isIndeterminate: false,
        },
      ],
    }
  },
  created() { },
  mounted() {
    this.name = this.$route.query.name
    this.type = this.$route.query.type
    // if (this.$route.query.type == 'User') {
    //   this.getUserRole()
    // }
    this.getAllMenus()
    // this.getCurrentMenu()
  },
  computed: {},
  methods: {
    clickDeal0(currentObj, treeStatus) {
      // 用于：父子节点严格互不关联时，父节点勾选变化时通知子节点同步变化，实现单向关联。
      let selected = treeStatus.checkedKeys.indexOf(currentObj.NavItemIdentification) // -1未选中
      // 选中
      if (selected !== -1) {
        // 子节点只要被选中父节点就被选中
        this.selectedParent0(currentObj)
        // 统一处理子节点为相同的勾选状态
        this.uniteChildSame0(currentObj, true)
      } else {
        // 未选中 处理子节点全部未选中
        if (currentObj.children) {
          if (currentObj.children.length !== 0) {
            this.uniteChildSame0(currentObj, false)
          }
        }
      }
    },
    // 统一处理子节点为相同的勾选状态
    uniteChildSame0(treeList, isSelected) {
      this.$refs.tree0.setChecked(treeList.NavItemIdentification, isSelected)
      if (treeList.children) {
        for (let i = 0; i < treeList.children.length; i++) {
          this.uniteChildSame0(treeList.children[i], isSelected)
        }
      }
    },
    // 统一处理父节点为选中
    selectedParent0(currentObj) {
      let currentNode = this.$refs.tree0.getNode(currentObj)
      if (currentNode.parent.key !== undefined) {
        this.$refs.tree0.setChecked(currentNode.parent, true)
        this.selectedParent0(currentNode.parent)
      }
    },
    clickDeal1(currentObj, treeStatus) {
      // 用于：父子节点严格互不关联时，父节点勾选变化时通知子节点同步变化，实现单向关联。
      let selected = treeStatus.checkedKeys.indexOf(currentObj.NavItemIdentification) // -1未选中
      // 选中
      if (selected !== -1) {
        // 子节点只要被选中父节点就被选中
        this.selectedParent1(currentObj)
        // 统一处理子节点为相同的勾选状态
        this.uniteChildSame1(currentObj, true)
      } else {
        // 未选中 处理子节点全部未选中
        if (currentObj.children) {
          if (currentObj.children.length !== 0) {
            this.uniteChildSame1(currentObj, false)
          }
        }
      }
    },
    // 统一处理子节点为相同的勾选状态
    uniteChildSame1(treeList, isSelected) {
      this.$refs.tree1.setChecked(treeList.NavItemIdentification, isSelected)
      if (treeList.children) {
        for (let i = 0; i < treeList.children.length; i++) {
          this.uniteChildSame1(treeList.children[i], isSelected)
        }
      }
    },
    // 统一处理父节点为选中
    selectedParent1(currentObj) {
      let currentNode = this.$refs.tree1.getNode(currentObj)
      if (currentNode.parent.key !== undefined) {
        this.$refs.tree1.setChecked(currentNode.parent, true)
        this.selectedParent1(currentNode.parent)
      }
    },
    //获取用户的角色
    getUserRole() {
      this.$http
        .get('/Api/Member/GetById', {
          id: this.$route.query.id,
        })
        .then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).UserRoles
          } else {
            let str = this.resMessage(res)
            this.$message.error(str)
          }
        })
        .catch(err => { })
    },
    handleCheckAllChange(val, item0) {
      item0.checkedLists = val ? item0.lists : []
      item0.isIndeterminate = false
    },
    handleCheckedListsChange(val, item0) {
      let checkedCount = val.length
      item0.checkAll = checkedCount === item0.lists.length
      item0.isIndeterminate = checkedCount > 0 && checkedCount < item0.lists.length
    },

    //所有功能
    getAllMenus() {
      let sortFilter = {
        Sortings: {
          NavItemSN: 'ASC',
        },
        Filters: [{ fieldName: 'NavItemType', ListValue: ['100', '200'], Operator: 'Or' },
        { FieldName: 'Enable', Operator: 'Equals', Value: true }],
      }
      this.loading = true
      this.$http.post('/api/Acl/GetFuncListByAclMenu?visitorType=' + this.$route.query.type + '&visitorId=' + this.$route.query.id, JSON.stringify(sortFilter)).then(res => {
        this.loading = false
        if (res.status == 200) {
          let result = this.DoneMenu(res)
          let tree = this.getNavTree(result, 0)
          this.dataList = tree
          tree.forEach(item => {
            if (item.NavigationItemType == 'WebPage' || item.NavigationItemType == 'IIOT' || item.NavigationItemType == 'MES') {
              this.dataList0.push(item)
            }
            if (item.NavigationItemType == 'Mobile') {
              this.dataList1.push(item)
            }
          })
          this.getCurrentMenu()
        } else {
          let str = this.resMessage(res)
          this.$message.error(str)
        }
      })
    },
    //获取当前所有者的菜单
    getCurrentMenu() {
      var filter = { visitorType: this.$route.query.type, visitorId: this.$route.query.id }
      this.$http.get('/api/SystemMgmt/GetSystemFunctionPermission', filter).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          let arr = []
          let arr1 = []
          result.forEach(item => {
            if (item.AccessEntryType == 'FunctionItem') {
              arr.push(item.AccessParams)
            } else {
              arr1.push(item)
            }
          })
          this.$nextTick(() => {
            this.defaultCheckList = arr
            this.otherTypePermision = arr1
          })
        } else {
          let str = this.resMessage(res)
          this.$message.error(str)
        }
      })
    },

    DoneMenu: function (res) {
      var data = JSON.parse(res.data)
      var menu = data
        .filter(function (a) {
          //取出一级菜单
          return a.ParentId == 0
        })
        .sort(function up(x, y) {
          return x.NavItemSN - y.NavItemSN
        })
      for (var i = 0; i < menu.length; i++) {
        var father = data
          .filter(function (a) {
            //取出二级菜单
            return a.ParentId == menu[i].NavItemId
          })
          .sort(function up(x, y) {
            return x.NavItemSN - y.NavItemSN
          })
        menu[i]['submenu'] = father
        for (var j = 0; j < father.length; j++) {
          var child = data
            .filter(function (a) {
              //取出三级菜单
              return a.ParentId == father[j].NavItemId
            })
            .sort(function up(x, y) {
              return x.NavItemSN - y.NavItemSN
            })
          father[j]['submenu'] = child
          for (var jj = 0; jj < child.length; jj++) {
            var child1 = data
              .filter(function (a) {
                //取出四级菜单
                return a.ParentId == child[jj].NavItemId
              })
              .sort(function up(x, y) {
                return x.NavItemSN - y.NavItemSN
              })
            child[jj]['submenu'] = child1
            for (var jjj = 0; jjj < child1.length; jjj++) {
              var child2 = data.filter(function (a) {
                //取出四级菜单
                return a.ParentId == child1[jjj].NavItemId
              })
                .sort(function up(x, y) {
                  return x.NavItemSN - y.NavItemSN
                })
              child1[jjj]['submenu'] = child2
            }
          }
        }
      }
      var array = []
      for (var i = 0; i < menu.length; i++) {
        for (var j = 0; j < menu[i].submenu.length; j++) {
          for (var k = 0; k < menu[i].submenu[j].submenu.length; k++) {
            for (var l = 0; l < menu[i].submenu[j].submenu[k].submenu.length; l++) {
              array.push({ NavigationItemType: menu[i].submenu[j].submenu[k].submenu[l].NavigationItemType, note: menu[i].submenu[j].submenu[k].submenu[l].NavItemName, fid: menu[i].submenu[j].submenu[k].submenu[l].ParentId, nid: menu[i].submenu[j].submenu[k].submenu[l].NavItemId, icon: menu[i].submenu[j].submenu[k].submenu[l].Params, path: menu[i].submenu[j].submenu[k].submenu[l].NavItemAddress, NavItemIdentification: menu[i].submenu[j].submenu[k].submenu[l].NavItemIdentification })
            }
            array.push({ NavigationItemType: menu[i].submenu[j].submenu[k].NavigationItemType, note: menu[i].submenu[j].submenu[k].NavItemName, fid: menu[i].submenu[j].submenu[k].ParentId, nid: menu[i].submenu[j].submenu[k].NavItemId, icon: menu[i].submenu[j].submenu[k].Params, path: menu[i].submenu[j].submenu[k].NavItemAddress, NavItemIdentification: menu[i].submenu[j].submenu[k].NavItemIdentification })
          }
          array.push({ NavigationItemType: menu[i].submenu[j].NavigationItemType, note: menu[i].submenu[j].NavItemName, fid: menu[i].submenu[j].ParentId, nid: menu[i].submenu[j].NavItemId, icon: menu[i].submenu[j].Params, path: menu[i].submenu[j].NavItemAddress, NavItemIdentification: menu[i].submenu[j].NavItemIdentification })
        }

        array.push({ NavigationItemType: menu[i].NavigationItemType, note: menu[i].NavItemName, fid: menu[i].ParentId, nid: menu[i].NavItemId, icon: menu[i].Params, path: menu[i].NavItemAddress, NavItemIdentification: menu[i].NavItemIdentification })
      }
      return array
    },
    getNavTree: function (data, fid) {
      //左侧菜单导航Tree
      var doc = this
      var tree = []
      var json = {}

      var children = data.filter(t => t.fid == fid)
      for (var i = 0; i < children.length; i++) {
        json = {}
        json.label = children[i].note
        if (doc.getNavTree(data, children[i].nid).length > 0) {
          json.children = doc.getNavTree(data, children[i].nid)
        }
        json.id = children[i].nid
        json.fid = children[i].fid
        json.icon = children[i].icon
        json.path = children[i].path
        json.NavigationItemType = children[i].NavigationItemType
        json.NavItemIdentification = children[i].NavItemIdentification
        tree.push(json)
      }
      return tree
    },

    //保存
    save() {
      let checkList0 = this.$refs.tree0.getCheckedNodes()
      let halfCheckList0 = this.$refs.tree0.getHalfCheckedNodes()
      let checkList1 = this.$refs.tree1.getCheckedNodes()
      let halfCheckList1 = this.$refs.tree1.getHalfCheckedNodes()
      let arr = []
      checkList0.forEach(item => {
        let obj = {
          AccessEntryId: 0,
          AccessEntryType: 'FunctionItem',
          AccessParams: item.NavItemIdentification,
          IsAllow: true,
        }
        arr.push(obj)
      })
      checkList1.forEach(item => {
        let obj = {
          AccessEntryId: 0,
          AccessEntryType: 'FunctionItem',
          AccessParams: item.NavItemIdentification,
          IsAllow: true,
        }
        arr.push(obj)
      })
      halfCheckList0.forEach(item => {
        let obj = {
          AccessEntryId: 0,
          AccessEntryType: 'FunctionItem',
          AccessParams: item.NavItemIdentification,
          IsAllow: true,
        }
        arr.push(obj)
      })
      halfCheckList1.forEach(item => {
        let obj = {
          AccessEntryId: 0,
          AccessEntryType: 'FunctionItem',
          AccessParams: item.NavItemIdentification,
          IsAllow: true,
        }
        arr.push(obj)
      })
      let submitObj = {
        VisitorId: this.$route.query.id,
        VisitorType: this.$route.query.type,
        Rights: arr.concat(this.otherTypePermision),
      }
      this.edit_loading = true
      this.$http.post('/api/SystemMgmt/SetSystemFunctionPermission', JSON.stringify(submitObj)).then(res => {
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
.check-box-item {
  margin-bottom: 15px;
  width: 150px;
}
>>> .el-tree-node__content {
  line-height: 36px;
  height: 36px;
}
.save-btn {
  position: absolute;
  right: 30px;
  top: 12px;
  z-index: 1;
}
</style>
