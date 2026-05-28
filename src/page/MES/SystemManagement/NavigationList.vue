<template>
  <div v-dialogDrag style="height:100%">
    <div class="table-main" :style="{height:$store.state.maxTableHeight + 52 - 10 +'px'}" style="margin-top:0">
      <el-table :height="$store.state.maxTableHeight + 52 - 10" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading" row-key="NavItemId" lazy :load="load" :indent="29" @expand-change="defaultExpandedKeys" :tree-props="{
        children: 'children',
        hasChildren: 'hasChildren'
    }">
        <el-table-column prop="NavItemName" :label="$t('UI.菜单名称')" align="left"></el-table-column>
        <el-table-column prop="IsVisible" :label="$t('UI.是否显示')" align="center">
          <template v-slot="scope">
            <el-switch v-model="scope.row.IsVisible" :loading="scope.row.loadingSwitch" @change="changeVisible(scope.row,scope.$index)" :disabled="DisabledBtn(suffix+'Edit')"></el-switch>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script>
import { jsonToString } from '../../../assets/js/JsonToString'
export default {
  name: 'navigation',
  data() {
    return {
      suffix: 'SYS.Navigation.',
      defaultCheckList: [0],
      editType: '', //1 编辑的左侧。2编辑的右侧列表里的数据
      editDisabled: true,
      clickId: 0,
      clickName: this.$t('UI.菜单根目录'),
      loading: '',
      edit_loading: false,
      SystemClientList: [
        {
          DictionaryKey: 'Web',
          DictionaryValue: 'Web',
        },
        {
          DictionaryKey: 'App',
          DictionaryValue: 'App',
        },
        // {
        //   DictionaryKey: 'Hmi',
        //   DictionaryValue: 'Hmi',
        // },
        // {
        //   DictionaryKey: 'TV',
        //   DictionaryValue: 'TV',
        // },
      ],
      NavItemTypeList: [{
        DictionaryKey: '100',
        DictionaryValue: this.$t('UI.目录'),
      }, {
        DictionaryKey: '200',
        DictionaryValue: this.$t('UI.菜单'),
      }],
      formData: {
        ParentName: this.$t('UI.菜单根目录'),
        ParentId: 0,
        NavItemName: '',
        SystemClient: '',
        SystemModule: '',
        NavItemType: '',
        NavItemSN: '',
        NavItemAddress: '',
        NavItemIcon: '',
        NavItemParams: "",
        IsVisible: true,
      },
      ruleForm: {
        ParentId: [{ required: true, message: this.$t('UI.请填写上级菜单'), trigger: 'change' }],
        NavItemName: [{ required: true, message: this.$t('UI.请填写菜单名称'), trigger: 'change' }],
        SystemClient: [{ required: true, message: this.$t('UI.请选择系统客户端'), trigger: 'change' }],
        SystemModule: [{ required: true, message: this.$t('UI.请填写系统模块'), trigger: 'change' }],
        NavItemType: [{ required: true, message: this.$t('UI.请选择等级'), trigger: 'change' }],
        NavItemSN: [{ required: true, message: this.$t('UI.请填写显示顺序'), trigger: 'change' }],
      },
      editVisible: false,
      activeName: 'first',
      tableData: [],
      tableData1: [],
      ParentSelectAll: [],
      ParentSelectWeb: [],
      ParentSelect: [],
      ParentSelectMobile: [],
      defaultProps: {
        children: 'children',
        label: 'label',
      },
      optionData0: [
        {
          label: this.$t('UI.菜单名称'),
          value: "NavItemName"
        }
      ],
      searchData: {
        optionValue: "NavItemName",
      },
      allMenu: [],
      expandedkeys: [],
      defaultExpandedKeysList: [],
      treeMap: new Map(),
      lang: localStorage.lang == 'en' ? 'en' : 'zh-CN',
    }
  },
  props: ["SystemClient"],
  created() { },
  computed: {},
  mounted() {
    this.getData()
    // let obj = { FieldName: 'ParentId', Operator: 'Equals', Value: 0 }
    // this.getData(obj)
  },
  methods: {
    changeVisible(row, index) {
      let URL = '/api/SystemMgmt/UpdateNavItem'
      if (row.loadingSwitch) {
        return
      }
      row.loadingSwitch = true
      let formData = JSON.parse(JSON.stringify(row))
      this.$http.post(URL, JSON.stringify(formData)).then(res => {
        row.loadingSwitch = false
        if (res.status == 200) {
          this.$message.success(this.$t('UI.修改成功'))
          this.getData1()
        } else {
          let str = this.resMessage(res)
          this.$message.error(str)
        }
      }).catch(() => {
        row.loadingSwitch = false
      })
    },
    defaultExpandedKeys(expandedRows, expanded) {
      const number = this.defaultExpandedKeysList.indexOf(expandedRows)
      if (expanded) {
        const exists = this.defaultExpandedKeysList.some((item) => item.NavItemId === expandedRows.NavItemId)
        if (!exists) {
          this.defaultExpandedKeysList.push(expandedRows)
        }
      } else {
        this.defaultExpandedKeysList.splice(number, 1)
      }
    },
    expandableListView(list) {
      if (this.defaultExpandedKeysList.length > 0) {
        this.defaultExpandedKeysList.forEach(element => {
          // 注意： 这里必须使用表格绑定的Array中的列去展开，否则会没效果
          list.forEach(deptElement => {
            if (element.NavItemId === deptElement.NavItemId) {
              const treeObj = this.treeMap.get(element.NavItemId)
              this.load({ NavItemId: element.NavItemId }, treeObj.treeNode, treeObj.resolve)
              setTimeout(() => {
                this.$refs.multipleTable.toggleRowExpansion(deptElement, true)
              })
            }
          })
        })
      }
    },
    load(tree, treeNode, resolve) {
      if (!this.treeMap.has(tree.NavItemId)) {
        this.treeMap.set(tree.NavItemId, {
          treeNode,
          resolve
        })
      }
      setTimeout(() => {
        var father = this.allMenu
          .filter(function (a) {
            //取出二级菜单
            return a.ParentId == tree.NavItemId
          })
          .sort(function up(x, y) {
            return x.NavItemSN - y.NavItemSN
          })
        for (var j = 0; j < father.length; j++) {
          var child = this.allMenu
            .filter(function (a) {
              //取出三级菜单
              return a.ParentId == father[j].NavItemId
            })
            .sort(function up(x, y) {
              return x.NavItemSN - y.NavItemSN
            })
          if (child.length > 0) {
            father[j]['hasChildren'] = true
          }
        }

        resolve(father)
      }, 500)
    },
    loadSelect(node, resolve) {
      if (node && node.level == 0) {
        resolve([{ NavItemId: 0, NavItemName: this.$t('UI.菜单根目录'), isLeaf: false }])
      } else {
        var father = this.allMenu
          .filter(function (a) {
            //取出二级菜单
            return a.ParentId == node.data.NavItemId
          })
          .sort(function up(x, y) {
            return x.NavItemSN - y.NavItemSN
          })
        for (var j = 0; j < father.length; j++) {
          var child = this.allMenu
            .filter(function (a) {
              //取出三级菜单
              return a.ParentId == father[j].NavItemId
            })
            .sort(function up(x, y) {
              return x.NavItemSN - y.NavItemSN
            })
          if (child.length > 0) {
            father[j]['isLeaf'] = false
          } else {
            father[j]['isLeaf'] = true
          }
        }
        resolve(father)
      }
    },
    getGrade(row) {
      let arr = this.NavItemTypeList.filter(a => { return a.DictionaryKey == row.NavItemType })
      if (arr.length == 1) {
        return arr[0].DictionaryValue
      }
    },
    refreshSearch() {
      this.getData();
    },
    //触发搜索
    toSearch(v1, v2) {
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.getData();
    },
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "SystemClient", Operator: "ASC" }],
      };
      var filters = []
      this.loading = true
      this.tableData = []
      this.tableData1 = []
      if (this.SystemClient) {
        filters.push({
          FieldName: "SystemClient",
          FieldValues: [this.SystemClient],
          Operator: "Equals"
        });
      }
      sortFilter.filterConditions = filters;
      this.$http.post('/api/SystemMgmt/GetNavItemList', JSON.stringify(sortFilter)).then(res => {
        this.loading = false
        if (res.status == 200) {
          let result = this.DoneMenu(res)
          this.tableData = result.menu
          this.tableData1 = result.menu1
          this.$nextTick(function () {
            this.expandableListView(this.allMenu)//刷新页面的时候默认展开原来展开的
          })
        } else {
          let str = this.resMessage(res)
          this.$message.error(str)
        }
      })
    },
    //没有loading的
    getData1() {
      var sortFilter = {
        sortConditions: [{ FieldName: "SystemClient", Operator: "ASC" }],
      };
      var filters = []
      if (this.SystemClient) {
        filters.push({
          FieldName: "SystemClient",
          FieldValues: [this.SystemClient],
          Operator: "Equals"
        });
      }
      sortFilter.filterConditions = filters;
      this.$http.post('/api/SystemMgmt/GetNavItemList', JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          let result = this.DoneMenu(res)
          this.tableData = result.menu
          this.tableData1 = result.menu1
          this.$nextTick(function () {
            this.expandableListView(this.allMenu)//刷新页面的时候默认展开原来展开的
          })
        } else {
          let str = this.resMessage(res)
          this.$message.error(str)
        }
      })
    },
    DoneMenu: function (res) {
      var data = JSON.parse(res.data).Collection
      this.allMenu = data
      var first1 = data
        .filter(function (a) {
          //取出一级菜单
          return a.ParentId == 0 && a.SystemClient == "Web"
        }).sort(function up(x, y) {
          return x.NavItemSN - y.NavItemSN
        })
      var first2 = data
        .filter(function (a) {
          //取出一级菜单
          return a.ParentId == 0 && a.SystemClient == "App"
        }).sort(function up(x, y) {
          return x.NavItemSN - y.NavItemSN
        })

      var first = first1.concat(first2)
      // var first = data
      //   .filter(function (a) {
      //     //取出一级菜单
      //     return a.ParentId == 0
      //   })
      //   .sort(function up(x, y) {
      //     return x.NavItemSN - y.NavItemSN
      //   })
      var menu = JSON.parse(JSON.stringify(first))
      for (var i = 0; i < menu.length; i++) {
        var father = data
          .filter(function (a) {
            //取出二级菜单
            return a.ParentId == menu[i].NavItemId
          })
          .sort(function up(x, y) {
            return x.NavItemSN - y.NavItemSN
          })
        if (father.length > 0) {
          menu[i]['hasChildren'] = true
        }
      }
      let obj = { NavItemId: 0, NavItemName: this.$t('UI.菜单根目录'), children: JSON.parse(JSON.stringify(first)), isLeaf: false }
      var menu1 = [obj]
      return { menu, menu1 }
      // var array = []
      // for (var i = 0; i < menu.length; i++) {
      //   for (var j = 0; j < menu[i].submenu.length; j++) {
      //     for (var k = 0; k < menu[i].submenu[j].submenu.length; k++) {
      //       array.push({ note: menu[i].submenu[j].submenu[k].NavItemName, fid: menu[i].submenu[j].submenu[k].ParentId, nid: menu[i].submenu[j].submenu[k].NavItemId })
      //     }
      //     array.push({ note: menu[i].submenu[j].NavItemName, fid: menu[i].submenu[j].ParentId, nid: menu[i].submenu[j].NavItemId })
      //   }
      //   array.push({ note: menu[i].NavItemName, fid: menu[i].ParentId, nid: menu[i].NavItemId })
      // }
      // return array
    },
    //添加
    handleAdd() {
      this.editVisible = false
      this.editVisible = true
      this.edit_loading = false
      this.$nextTick(function () {
        this.$refs['form'].resetFields()
        this.formData = {
          NavItemId: 0,
          ParentName: '',
          ParentId: 0,
          SystemClient: '',
          SystemModule: '',
          NavItemType: '',
          NavItemAddress: '',
          NavItemIcon: '',
          NavItemParams: '',
          IsVisible: true,
        }
      })
    },
    saveEdit() {
      this.$refs['form'].validate(valid => {
        if (valid) {
          let URL = this.formData.NavItemId ? '/api/SystemMgmt/UpdateNavItem' : '/api/SystemMgmt/CreateNavItem'
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.formData.NavItemSN = parseInt(this.formData.NavItemSN)
          this.$http.post(URL, JSON.stringify(this.formData)).then(res => {
            if (res.status == 200) {
              this.editVisible = false
              this.$message.success(this.$t('UI.保存成功'))
              this.getData()
            } else {
              this.edit_loading = false
              let str = this.resMessage(res)
              this.$message.error(str)
            }
          }).catch(() => {
            this.editVisible = false

          })
        }
      })
    },
    //编辑
    handleEdit(NavItemId, type) {
      this.edit_loading = false
      this.editType = type
      this.editVisible = true
      this.$nextTick(function () {
        this.$refs['form'].resetFields()
      })
      this.$http
        .get('/api/SystemMgmt/GetNavItemById', {
          id: NavItemId,
        })
        .then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            this.formData = result
            this.expandedkeys = []
            this.showselectnode(this.formData.ParentId)
          } else {
            let str = this.resMessage(res)
            this.$message.error(str)
          }
        })
        .catch(err => { })
    },
    showselectnode(id) {
      let arr = this.allMenu.filter(a => { return a.NavItemId == id })
      if (arr.length > 0) {
        if (arr[0].ParentId == 0) {
          this.expandedkeys.push(0)
        } else {
          this.expandedkeys.push(arr[0].ParentId)
          this.showselectnode(arr[0].ParentId)
        }
      }
    },
    //删除
    handleDelete(row) {
      var doc = this;
      // 二次确认删除
      doc.$confirmMsg(function () {
        doc.$http
          .get('/api/SystemMgmt/DeleteNavItemById', {
            id: row.NavItemId,
          })
          .then(res => {
            if (res.status == 200) {
              doc.$message.success(this.$t('UI.删除成功'))
              doc.getData()
            } else {
              let str = doc.resMessage(res)
              doc.$message.error(str)
            }
          })
      })
      // .catch(() => { })
    },
  },
}
</script>

<style scoped>
.container {
  position: relative;
  height: 100%;
  box-sizing: border-box;
}
.right-container {
  transform: translateX(-18px);
  z-index: 1;
  background: #ffffff;
  border-left: 1px solid #ebeef5;
}
.el-aside {
  padding-right: 10px;
  background-color: #ffffff !important;
}
.left-tree {
  width: 280px;
}
.left-tree >>> .el-tree-node__label {
  font-size: 12px;
}
>>> .el-tree-node__content {
  line-height: 36px;
  height: 36px;
}
.action-btn {
  position: absolute;
  right: 20px;
  top: 0;
  height: 41px;
  padding-top: 5px;
  box-sizing: border-box;
}
>>> .el-tree--highlight-current
  .el-tree-node.is-current
  > .el-tree-node__content {
  background: #1d2025 !important;
  color: #ffffff !important;
}
>>> .el-tree .is-checked:first-child,
>>> .el-tree .is-checked > div:first-of-type {
  background: #1d2025 !important;
  color: #ffffff !important;
}
>>> .el-input-number {
  width: 100%;
}
>>> .el-table__expand-icon > .el-icon {
  font-size: 14px;
}
</style>
