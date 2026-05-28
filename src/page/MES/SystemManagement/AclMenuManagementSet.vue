<template>
  <div>
    <div class="container">
      <el-button class="save-btn" @click="save" :loading="edit_loading" v-has="suffix+'save'">{{$t('UI.保存')}}</el-button>
      <div class="crumbs">
        <el-breadcrumb :separator-icon="ArrowRight">
          <el-breadcrumb-item :to="{ path: '/Authority' }">{{ $t('UI.菜单权限') }}</el-breadcrumb-item>
          <el-breadcrumb-item>{{ name }}</el-breadcrumb-item>
        </el-breadcrumb>
      </div>
      <div class="tree-container" v-loading="loading">
        <el-tabs v-model="type">
          <el-tab-pane :label="$t('UI.管理平台')" name="first" :style="{height:(($store.state.maxTableHeight )+'px'),overflow:'auto'}">
            <div class="checkbox-container" v-for="(item0,index0) in dataList0" :key="index0">
              <!-- 一级菜单 -->
              <div class="left-container">
                <div class="item-container">
                  <el-checkbox v-model="item0.checked" @change="changeChecked(item0)">{{item0.label}}</el-checkbox>
                </div>
              </div>
              <div class="right-container">
                <div class="item-container" v-for="(item1,index1) in item0.children" :key="index1">
                  <!-- 二级菜单 -->
                  <el-tooltip effect="dark" :content="item1.label" placement="top-start">
                    <el-checkbox v-model="item1.checked" @change="changeChecked(item1,item0)">
                      {{item1.label}}
                    </el-checkbox>
                  </el-tooltip>

                  <el-popover placement="top" :width="400" trigger="hover">
                    <template #reference>
                      <i class="s-icon-gengduo s-iconfont" v-show="item1.children"></i>
                    </template>
                    <div class="pop-container">
                      <div class="item-container" v-for="(item2,index2) in item1.children" :key="index2">
                        <!-- 三级菜单 -->
                        <el-tooltip effect="dark" :content="item2.label" placement="top-start">
                          <el-checkbox v-model="item2.checked" @change="changeChecked(item2,item1,item0)">{{item2.label}}</el-checkbox>
                        </el-tooltip>
                        <el-popover placement="top" :width="400" trigger="hover">
                          <template #reference>
                            <i class="s-icon-gengduo s-iconfont" v-show="item2.children"></i>
                          </template>
                          <div class="pop-container">
                            <div class="item-container" v-for="(item3,index3) in item2.children" :key="index3">
                              <!-- 四级菜单 -->
                              <el-checkbox v-model="item3.checked" @change="changeChecked(item3,item2,item1,item0)">{{item3.label}}</el-checkbox>
                              <!-- <el-popover placement="top" :width="400" trigger="hover">
                            <template #reference>
                              <i class="s-icon-gengduo s-iconfont" v-show="item3.children"></i>
                            </template>
                          </el-popover> -->
                            </div>
                          </div>
                        </el-popover>
                      </div>
                    </div>
                  </el-popover>
                </div>
              </div>
            </div>
          </el-tab-pane>
          <el-tab-pane :label="$t('UI.移动端')" name="second" :style="{height:(($store.state.maxTableHeight )+'px'),overflow:'auto'}">
            <div class="checkbox-container" v-for="(item0,index0) in dataList1" :key="index0">
              <!-- 一级菜单 -->
              <div class="left-container">
                <div class="item-container">
                  <el-checkbox v-model="item0.checked" @change="changeChecked(item0)">{{item0.label}}</el-checkbox>
                </div>
              </div>
              <div class="right-container">
                <div class="item-container" v-for="(item1,index1) in item0.children" :key="index1">
                  <!-- 二级菜单 -->
                  <el-tooltip effect="dark" :content="item1.label" placement="top-start">
                    <el-checkbox v-model="item1.checked" @change="changeChecked(item1,item0)">
                      {{item1.label}}
                    </el-checkbox>
                  </el-tooltip>

                  <el-popover placement="top" :width="400" trigger="hover">
                    <template #reference>
                      <i class="s-icon-gengduo s-iconfont" v-show="item1.children"></i>
                    </template>
                    <div class="pop-container">
                      <div class="item-container" v-for="(item2,index2) in item1.children" :key="index2">
                        <!-- 三级菜单 -->
                        <el-tooltip effect="dark" :content="item2.label" placement="top-start">
                          <el-checkbox v-model="item2.checked" @change="changeChecked(item2,item1,item0)">{{item2.label}}</el-checkbox>
                        </el-tooltip>
                        <el-popover placement="top" :width="400" trigger="hover">
                          <template #reference>
                            <i class="s-icon-gengduo s-iconfont" v-show="item2.children"></i>
                          </template>
                          <div class="pop-container">
                            <div class="item-container" v-for="(item3,index3) in item2.children" :key="index3">
                              <!-- 四级菜单 -->
                              <el-checkbox v-model="item3.checked" @change="changeChecked(item3,item2,item1,item0)">{{item3.label}}</el-checkbox>
                              <!-- <el-popover placement="top" :width="400" trigger="hover">
                            <template #reference>
                              <i class="s-icon-gengduo s-iconfont" v-show="item3.children"></i>
                            </template>
                          </el-popover> -->
                            </div>
                          </div>
                        </el-popover>
                      </div>
                    </div>
                  </el-popover>
                </div>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>

      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AclMenuManagementSet',
  data() {
    return {
      suffix: 'System:AclMenuManagement:',
      type: "first",
      saveList: [],
      checked: false,
      loading: false,
      showTree: false,
      otherTypePermision: [],
      edit_loading: false,
      defaultCheckList: [],
      name: '',
      dataListAll: [],
      dataList0: [],
      dataList1: [],
      defaultProps: {
        children: 'children',
        label: 'label',
      },
    }
  },
  created() { },
  mounted() {
    this.name = this.$route.query.name
    Promise.all([this.getAllMenus(), this.getCurrentMenu()]).then(([r1, r2]) => {
      this.changeDefaultChecked(this.dataList0)
      this.changeDefaultChecked(this.dataList1)
    })
  },
  computed: {},
  methods: {
    changeDefaultChecked(arr) {
      arr.forEach(item => {
        if (this.defaultCheckList.indexOf(item.id) > -1) {
          item.checked = true
          item.checkedAll = true
        }
        if (item.children) {
          this.changeDefaultChecked(item.children)
        }
      })

    },
    changeChecked(item, itemParent, itemParentP, itemParentPP) {
      if (item.checked) {
        if (itemParent) {
          itemParent.checked = true
        }
        if (itemParentP) {
          itemParentP.checked = true
        }
        if (itemParentPP) {
          itemParentPP.checked = true
        }
      }
      if (item.checked && item.children) {
        this.changeChildTrue(item.children)
      }
      if (!item.checked && item.children) {
        this.changeChildFalse(item.children)
      }
      if (!item.checked) {
        this.setParentCancelChecked(itemParent).then(r => {
          this.setParentCancelChecked(itemParentP).then(r => {
            this.setParentCancelChecked(itemParentPP).then(r => {
            })
          })

        })
      }
      // if (!item.checked && item.children) {
      //   let arr = this.getSelectedNodeIds(item.children)
      //   if (arr.length > 0) {
      //     this.$nextTick(function () {
      //       item.checked = true
      //     })
      //   }
      // }
    },
    setParentCancelChecked(itemParent) {
      return new Promise((resolve, reject) => {
        if (itemParent) {
          let children = itemParent.children
          let checkedChild = children.filter(a => {
            return a.checked
          })
          if (checkedChild.length == 0) {
            itemParent.checked = false
            resolve()
          } else {
            reject()
          }
        }
      })

    },

    getSelectedNodeIds(data) {
      let reList = []
      getItemIds(data)
      function getItemIds(itemNode) {
        itemNode.forEach(a => {
          if (a.checked) {
            reList.push(a)
          }
          if (a.children) {
            getItemIds(a.children)
          }
        })
      }
      return reList
    },


    childChecked(children) {
      let bool = true
      let haschild = false
      children.forEach(item => {
        if (item.checked) {
          bool = false
        }
        if (item.children && item.children.length > 0) {
          haschild = true
        }
      })
      if (!bool || !haschild) {
        return false
      } else {
        children.forEach(item => {
          if (item.children) {
            this.childChecked(item.children)
          }
        })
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
    //所有菜单
    getAllMenus() {
      this.loading = true
      let sortFilter = {
        sortConditions: [{ FieldName: 'NavItemSN', Operator: 'ASC' }],
        filterConditions: [{ FieldName: 'NavItemType', FieldValues: ['100', '200'], Operator: 'Or' },
        { FieldName: 'IsVisible', Operator: 'Equals', FieldValues: [true] }],
      }
      return new Promise((resolve) => {
        this.$http.post('/api/SystemMgmt/GetNavItemList', JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            let result = this.DoneMenu(res)
            let tree = this.getNavTree(result, 0)
            this.dataListAll = tree
            this.dataList0 = []
            this.dataList1 = []
            tree.forEach(item => {
              if (item.SystemClient == "Web") {
                this.dataList0.push(item)
              }
              if (item.SystemClient == "App") {
                this.dataList1.push(item)
              }
            })
            this.loading = false
            this.$nextTick(function () {
              this.showTree = true
            })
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
              if (item.AccessEntryType == 'NavigationItem') {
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
        if (item.checked) {
          let obj = {
            AccessEntryId: item.id,
            AccessEntryType: 'NavigationItem',
            RightType: "",
            AccessRight: "",
            VisitorType: this.$route.query.type
            // AccessParams: item.NavItemIdentification,
            // IsAllow: true,
          }
          this.saveList.push(obj)
        }
        if (item.children) {
          this.saveCheckedList(item.children)
        }
      })
    },
    //保存
    save() {
      this.saveList = []
      this.saveCheckedList(this.dataList0)
      this.saveCheckedList(this.dataList1)
      let ACL = this.saveList.concat(this.otherTypePermision)
      // let submitObj = {
      //   VisitorId: this.$route.query.id,
      //   VisitorType: this.$route.query.type,
      //   Rights: this.saveList.concat(this.otherTypePermision),
      // }
      this.edit_loading = true
      this.$http.post('/api/SystemMgmt/SetSystemFunctionPermission?VisitorId=' + this.$route.query.id + "&VisitorType=" + this.$route.query.type + "&entryType=NavigationItem", JSON.stringify(ACL)).then(res => {
        this.edit_loading = false
        if (res.status == 200) {
          this.$message.success(this.$t('UI.保存成功'))
        } else {
          let str = this.resMessage(res)
          this.$message.error(str)
        }
      })
    },
    DoneMenu: function (res) {
      var data = JSON.parse(res.data).Collection
      // data = data.filter(function(a) {
      //   return a.Enable == 1 && a.Visible == 1
      // })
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
        }
      }
      var array = []
      for (var i = 0; i < menu.length; i++) {
        for (var j = 0; j < menu[i].submenu.length; j++) {
          for (var k = 0; k < menu[i].submenu[j].submenu.length; k++) {
            array.push({ SystemClient: menu[i].submenu[j].submenu[k].SystemClient, note: menu[i].submenu[j].submenu[k].NavItemName, fid: menu[i].submenu[j].submenu[k].ParentId, nid: menu[i].submenu[j].submenu[k].NavItemId, icon: menu[i].submenu[j].submenu[k].NavItemIcon, path: menu[i].submenu[j].submenu[k].NavItemAddress })
          }
          array.push({ SystemClient: menu[i].submenu[j].SystemClient, note: menu[i].submenu[j].NavItemName, fid: menu[i].submenu[j].ParentId, nid: menu[i].submenu[j].NavItemId, icon: menu[i].submenu[j].NavItemIcon, path: menu[i].submenu[j].NavItemAddress, })
        }

        array.push({ SystemClient: menu[i].SystemClient, note: menu[i].NavItemName, fid: menu[i].ParentId, nid: menu[i].NavItemId, icon: menu[i].NavItemIcon, path: menu[i].NavItemAddress, })
      }
      return array
    },

    getNavTree: function (data, fid) {
      //左侧菜单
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
        json.SystemClient = children[i].SystemClient
        tree.push(json)
      }
      return tree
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
  width: 180px;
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
  width: calc(100% - 180px);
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
  width: 140px;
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
</style>
