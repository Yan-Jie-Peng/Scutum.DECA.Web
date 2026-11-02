<template>
  <div v-dialogDrag>
    <div>
      <SearchToolbar
        :title="$t('UI.菜单管理')"
        v-model:quickValue="searchData.QuickKeyword"
        :show-query="false"
        :show-quick="true"
        :quick-placeholder="'UI.菜单名称'"
        @quick-apply="refreshSearch"
        @quick-blur="refreshSearch"
        @refresh="refreshSearch"
      >
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 54 + 'px' }">
        <el-table :height="$store.state.maxTableHeight + 54" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading" row-key="NavItemId" lazy :load="load" :indent="29" @expand-change="defaultExpandedKeys" :tree-props="{
          children: 'children',
          hasChildren: 'hasChildren'
        }">
          <el-table-column prop="NavItemName" :label="$t('UI.菜单名称')" align="left" min-width="220"></el-table-column>
          <el-table-column prop="NavItemType" :label="$t('UI.菜单等级')" align="center" width="100">
            <template #default="{ row }">{{ getGrade(row) }}</template>
          </el-table-column>
          <el-table-column prop="NavItemSN" :label="$t('UI.显示顺序')" align="center" width="100"></el-table-column>
          <el-table-column :label="$t('UI.系统模块')" align="left" min-width="120" show-overflow-tooltip>
            <template #default="{ row }">{{ getModuleName(row.SystemModuleId) }}</template>
          </el-table-column>
          <el-table-column :label="$t('UI.系统功能')" align="left" min-width="140" show-overflow-tooltip>
            <template #default="{ row }">{{ getFunctionName(row.SystemFunctionId) }}</template>
          </el-table-column>
          <el-table-column prop="NavItemAddress" :label="$t('UI.路由地址')" align="left" min-width="240" show-overflow-tooltip></el-table-column>
          <el-table-column prop="IsVisible" :label="$t('UI.是否显示')" align="center" width="100">
            <template #default="{ row }">
              <el-switch v-model="row.IsVisible" :loading="row.loadingSwitch" @change="changeVisible(row)" :disabled="DisabledBtn(suffix+'Edit')"></el-switch>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="150" align="center" header-align="center" fixed="right">
            <template #default="{ row }">
              <div class="table-set-btn">
                <el-button text class="table-btn" @click="handleEdit(row.NavItemId)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.编辑') }}</el-button>
                <el-button text class="table-del table-btn" @click="handleDelete(row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t('UI.删除') }}</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <el-dialog class="dialog-small" :append-to-body="true" :title="$t('UI.菜单')" v-model="editVisible" width="720px" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.上级菜单')" prop="ParentId">
              <el-tree-select v-model="formData.ParentId" :props="{ value: 'NavItemId', label: 'NavItemName', children: 'children', isLeaf: 'isLeaf' }" :data="tableData1" check-strictly filterable :render-after-expand="false" lazy :load="loadSelect" node-key="NavItemId" :default-expanded-keys="expandedkeys" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.菜单名称')" prop="NavItemName">
              <el-input v-model="formData.NavItemName" clearable></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.菜单等级')" prop="NavItemType">
              <el-select v-model="formData.NavItemType" clearable style="width: 100%">
                <el-option v-for="(item, index) in NavItemTypeList" :key="index" :label="item.DictionaryValue" :value="item.DictionaryKey"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.显示顺序')" prop="NavItemSN">
              <el-input-number :min="0" v-model="formData.NavItemSN" style="width: 100%"></el-input-number>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.路由地址')" prop="NavItemAddress">
              <el-input v-model="formData.NavItemAddress" clearable :placeholder="$t('UI.路由地址说明')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.系统模块')" prop="SystemModuleId">
              <el-select v-model="formData.SystemModuleId" filterable clearable style="width: 100%" @change="onModuleChange">
                <el-option v-for="item in moduleList" :key="item.SystemModuleId" :label="item.SystemModuleName" :value="item.SystemModuleId"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.系统功能')" prop="SystemFunctionId">
              <el-select v-model="formData.SystemFunctionId" filterable clearable style="width: 100%">
                <el-option v-for="item in formFunctionList" :key="item.SystemFunctionId" :label="item.SystemFunctionName" :value="item.SystemFunctionId"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.系统版本')" prop="SystemEdition">
              <el-select v-model="formData.SystemEdition" clearable style="width: 100%">
                <el-option v-for="item in editionList" :key="item.value" :label="item.label" :value="item.value"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.图标')" prop="NavItemIcon">
              <el-input v-model="formData.NavItemIcon" clearable></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.显示')" prop="IsVisible">
              <el-switch v-model="formData.IsVisible"></el-switch>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" class="dialog-footer-sure" :loading="edit_loading">{{ $t('UI.确定') }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import bus from '../../../assets/js/bus'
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
        SystemModuleId: null,
        SystemFunctionId: null,
        SystemEdition: null,
        NavItemType: '',
        NavItemSN: '',
        NavItemAddress: '',
        NavItemIcon: '',
        NavItemParams: "",
        IsVisible: true,
      },
      moduleList: [],
      functionList: [],
      editionList: [
        { value: 1, label: 'ESS' },
        { value: 2, label: 'STD' },
        { value: 3, label: 'PRO' },
      ],
      ruleForm: {
        ParentId: [{ required: true, message: this.$t('UI.请填写上级菜单'), trigger: 'change' }],
        NavItemName: [{ required: true, message: this.$t('UI.请填写菜单名称'), trigger: 'change' }],
        SystemClient: [{ required: true, message: this.$t('UI.请选择系统客户端'), trigger: 'change' }],
        SystemModuleId: [{ required: true, message: this.$t('UI.请选择系统模块'), trigger: 'change' }],
        NavItemType: [{ required: true, message: this.$t('UI.请选择等级'), trigger: 'change' }],
        NavItemSN: [{ required: true, message: this.$t('UI.请填写显示顺序'), trigger: 'change' }],
        NavItemAddress: [{
          validator: (rule, value, callback) => {
            if (String(this.formData.NavItemType) !== '200') {
              callback()
              return
            }
            const text = value == null ? '' : String(value).trim()
            if (!text) {
              callback(new Error(this.$t('UI.路由地址说明')))
              return
            }
            callback()
          },
          trigger: 'blur',
        }],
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
        QuickKeyword: "",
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
  computed: {
    formFunctionList() {
      const moduleId = this.formData.SystemModuleId
      if (moduleId == null || moduleId === '') return this.functionList
      return this.functionList.filter(item => item.SystemModuleId == moduleId)
    },
  },
  mounted() {
    this.loadModuleOptions()
    this.getData()
  },
  methods: {
    loadModuleOptions() {
      this.$http.post('/api/SystemMgmt/GetSystemModules', '{}').then(res => {
        if (res.status == 200) {
          this.moduleList = (res.data && res.data.Collection) || res.data || []
        }
      })
      this.$http.post('/api/SystemMgmt/GetSystemFunctions', '{}').then(res => {
        if (res.status == 200) {
          this.functionList = (res.data && res.data.Collection) || res.data || []
        }
      })
    },
    getModuleName(id) {
      if (id == null || id === '' || Number(id) === 0) return ''
      const hit = this.moduleList.find(item => item.SystemModuleId == id)
      return hit ? hit.SystemModuleName : ''
    },
    getFunctionName(id) {
      if (id == null || id === '' || Number(id) === 0) return ''
      const hit = this.functionList.find(item => item.SystemFunctionId == id)
      return hit ? hit.SystemFunctionName : ''
    },
    onModuleChange() {
      const stillValid = this.formFunctionList.some(item => item.SystemFunctionId == this.formData.SystemFunctionId)
      if (!stillValid) this.formData.SystemFunctionId = null
    },
    defaultEdition() {
      const current = Number(this.$store.state.currentProductEdition)
      return [1, 2, 3].includes(current) ? current : 1
    },
    changeVisible(row) {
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
          this.refreshSideNav()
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
          .filter((a) => a.ParentId == tree.NavItemId && this.matchesKeyword(a))
          .sort(function up(x, y) {
            return x.NavItemSN - y.NavItemSN
          })
        for (var j = 0; j < father.length; j++) {
          var child = this.allMenu
            .filter((a) => a.ParentId == father[j].NavItemId && this.matchesKeyword(a))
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
      this.treeMap = new Map()
      this.getData()
    },
    matchesKeyword(item) {
      const kw = (this.searchData.QuickKeyword || '').trim().toLowerCase()
      if (!kw || !item) return true
      const name = String(item.NavItemName || '').toLowerCase()
      const address = String(item.NavItemAddress || '').toLowerCase()
      if (name.includes(kw) || address.includes(kw)) return true
      return (this.allMenu || []).some(child => child.ParentId == item.NavItemId && this.matchesKeyword(child))
    },
    refreshSideNav() {
      const store = this.$store.state
      const userCode = store.UserCode || ''
      const isAdmin = userCode.indexOf(store.accountCodeAdmin) > -1
      const url = isAdmin
        ? '/api/SystemMgmt/GetNavItemList'
        : '/api/SystemMgmt/GetNavItemListByUserId?id=' + store.UserId + '&systemclient=Web'
      const sortFilter = {
        filterConditions: [
          { FieldName: 'SystemClient', FieldValues: ['Web'], Operator: 'Equals' },
          { FieldName: 'NavItemType', FieldValues: ['100', '200'], Operator: 'Or' },
          { FieldName: 'IsVisible', FieldValues: [true], Operator: 'Equals' },
        ],
        sortConditions: [{ FieldName: 'NavItemSN', Operator: 'ASC' }],
      }
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status != 200) return
        const list = isAdmin ? ((res.data && res.data.Collection) || []) : (res.data || [])
        this.$store.commit('setNav', JSON.stringify(list))
        bus.$emit('update-nav')
      })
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
      var data = res.data.Collection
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
      var menu = JSON.parse(JSON.stringify(first.filter(item => this.matchesKeyword(item))))
      for (var i = 0; i < menu.length; i++) {
        var father = data
          .filter(function (a) {
            //取出二级菜单
            return a.ParentId == menu[i].NavItemId
          })
          .sort(function up(x, y) {
            return x.NavItemSN - y.NavItemSN
          })
        if (father.length > 0 && father.some(item => this.matchesKeyword(item))) {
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
          SystemClient: this.SystemClient || 'Web',
          SystemModuleId: null,
          SystemFunctionId: null,
          SystemEdition: this.defaultEdition(),
          NavItemType: '200',
          NavItemSN: 0,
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
          this.formData.SystemClient = this.SystemClient || 'Web'
          this.formData.NavItemType = Number(this.formData.NavItemType)
          this.formData.NavItemSN = parseInt(this.formData.NavItemSN, 10) || 0
          this.formData.SystemModuleId = Number(this.formData.SystemModuleId) || 0
          this.formData.SystemFunctionId = this.formData.SystemFunctionId ? Number(this.formData.SystemFunctionId) : null
          this.formData.SystemEdition = Number(this.formData.SystemEdition) || 0
          this.formData.NavItemAddress = this.formData.NavItemAddress == null ? '' : String(this.formData.NavItemAddress).trim()
          delete this.formData.SystemModule
          this.$http.post(URL, JSON.stringify(this.formData)).then(res => {
            this.edit_loading = false
            if (res.status == 200) {
              this.editVisible = false
              this.$message.success(this.$t('UI.保存成功'))
              this.getData()
              this.refreshSideNav()
            } else {
              let str = this.resMessage(res)
              this.$message.error(str)
            }
          }).catch(() => {
            this.edit_loading = false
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
            let result = res.data
            this.formData = result
            this.formData.NavItemType = result.NavItemType != null ? String(result.NavItemType) : ''
            this.formData.SystemClient = this.SystemClient || result.SystemClient || 'Web'
            this.formData.SystemModuleId = result.SystemModuleId ? Number(result.SystemModuleId) : null
            this.formData.SystemFunctionId = result.SystemFunctionId ? Number(result.SystemFunctionId) : null
            this.formData.SystemEdition = result.SystemEdition ? Number(result.SystemEdition) : null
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
              doc.$message.success(doc.$t('UI.删除成功'))
              doc.getData()
              doc.refreshSideNav()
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
