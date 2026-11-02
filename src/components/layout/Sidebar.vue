<template>
  <div class="sidebar">
    <el-menu @select="handleSelect" :class="collapse?'sidebar-el-menu':'sidebar-el-menu sidebar-el-menu-collapse'" :default-active="onRoutes" active-text-color="var(--color-theme1)" :collapse="collapse" background-color="#ffffff" text-color="#303133" unique-opened :collapse-transition="false">
      <template v-for="(item, index) in dataList">
        <template v-if="item.children">
          <el-sub-menu :key="index" :index="item.id+''" class="menu-sub menu-depth-0">
            <SubMenu :list="item.children" :showSettingId="showSettingId" :collapse="collapse" :level="0" @setShow="setShow" @handleAdd="handleAdd" @handleEdit="handleEdit" @deleteRow="deleteRow"></SubMenu>
            <!-- <template v-for="(subItem, subIndex) in item.children" :key="subIndex">
              <template v-if="subItem.children"> -->
            <!-- <el-sub-menu :key="subIndex" :index="subItem.id+''">
                  <template #title>
                    <i class="s-iconfont s-icon-xitongguanli parent-down parent-down1" v-if="subItem.label==$t('UI.组态监控')" @click.stop="clickSetting(subItem)"></i>
                    <i class="s-iconfont s-icon-xiala parent-down" v-else></i>
                    <div ref="setting" class="btn-con" v-if="showSettingId==subItem.id">
                      <el-button icon='el-icon-plus' size="small" @click.stop="handleAdd()" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
                      <el-button icon='el-icon-edit-outline' size="small" @click.stop="handleEdit()" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
                      <el-button icon='el-icon-delete' size="small" @click.stop="deleteRow()" :disabled="DisabledBtn(suffix+'Delete')"></el-button>
                    </div>
                    <span>{{ subItem.label }}</span>
                  </template>
                  <el-menu-item v-for="(threeItem, i) in subItem.children" :index="threeItem.path" :key="i">
                    <div :class="!collapse?'threeItem':'threeItem-collapse'">{{ threeItem.label }}</div>
                  </el-menu-item>
                </el-sub-menu> -->
            <!-- </template>
              <el-menu-item v-else :key="subIndex" :index="subItem.path">
                <template #title>{{ subItem.label }}</template>
              </el-menu-item>
            </template> -->
            <template #title>
              <div class="menu-title-inner">
                <i :class="'moduleicon scutumfont' +' '+item.icon" style="font-size:18px"></i>
                <span class="menu-node-title">{{ item.label }}</span>
                <i class="s-iconfont s-icon-xiala parent-down"></i>
              </div>
            </template>
          </el-sub-menu>
        </template>
        <template v-else>
          <el-menu-item :key="item.id+''" :index="item.menuIndex" class="menu-leaf menu-root">
            <i :class="'moduleicon scutumfont' +' '+item.icon"></i>
            <template #title>
              <span class="menu-node-title">{{ item.label }}</span>
            </template>
          </el-menu-item>
        </template>
      </template>
      <div :class="collapse ? 'logo-container-collapse logo-container' : 'logo-container'">
        <div class="logo-text " v-if="!collapse">{{ $t('UI.功能列表') }}</div>
        <i :class="collapse ?'shousuo-collapse shousuo s-iconfont s-icon-23suojin':'s-iconfont s-icon-22jianshaosuojin shousuo'" @click="collapseChage"></i>
      </div>
    </el-menu>
    <el-dialog class="dialog-mini" :append-to-body="true" :title="$t('UI.组态')" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.上级目录')" prop="ParentId">
              <el-tree-select v-model="formData.ParentId" :props="{ value: 'FrameId', label: 'FrameName',children: 'children'}" :data="FrameList" check-strictly filterable clearable node-key="FrameId" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.名称')" prop="FrameName">
              <el-input v-model="formData.FrameName" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.类型')" prop="FrameType">
              <el-select v-model="formData.FrameType" placeholder="" clearable>
                <el-option v-for="(item, index) in FrameTypeList" :key="index" :label="item.Description" :value="item.Key"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import SubMenu from "./SubMenu"
import bus from '../../assets/js/bus'
import hex_md5 from "md5";
import SM4 from "../../assets/js/sm4.js"
export default {
  data() {
    return {
      collapse: false,
      dataList: [],
      showSettingId: "",
      FrameTypeList: [{ Key: 1010, Description: this.$t('UI.目录') }, { Key: 1020, Description: this.$t('UI.菜单') }],
      formData: {},
      ruleForm: {
        FrameName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: "change" }
        ],
        FrameType: [
          { required: true, message: this.$t('UI.请选择类型'), trigger: "change" }
        ],
      },
      editVisible: false,
      edit_loading: false,
      FrameList: [],
    }
  },
  computed: {
    onRoutes() {
      // return this.$route.path.replace('/', '')
      return this.$route.fullPath.split('&')[0]
    },
  },
  created() {
    // 通过 Event Bus 进行组件间通信，来折叠侧边栏
    bus.$on('collapse', msg => {
      this.collapse = msg
      bus.$emit('collapse-content', msg)
    })
    bus.$on('update-nav', res => {
      // this.getFrame().then(() => {
      //   this.getData()
      // }).catch(() => {
      this.getData()
      // })
    })
  },
  components: { SubMenu },
  mounted() {
    if (!this.$store.state.baseURL) {
      this.$store.commit("loginOut")
      this.$router.push('/login')
    }

    if (!this.$route.params.login) {
      this.getLogin().then(r => {
        this.getData()
      })
    }
    // this.getFrame().then(() => {
    //   this.getData()
    // }).catch(() => {
    this.getData()
    // })



    // document.addEventListener('click', this.handleClickOutside);
    // window.addEventListener('load', e => this.loadHandler(e))
  },

  methods: {
    handleClickOutside(event) {
      if (this.$refs.setting && !this.$refs.setting.contains(event.target)) {
        this.showSettingId = "";
      }
    },
    setShow(id) {
      this.showSettingId = id
    },
    handleEdit(subItem) {
      var doc = this;
      this.editVisible = true;
      this.edit_loading = false
      this.$nextTick(function () {
        this.$http.get("/api/Scada/GetFrameById", {
          id: subItem.FrameId
        }).then(res => {
          this.loading = false
          if (res.status == 200) {
            doc.formData = res.data;
            doc.formData.ParentId = doc.formData.ParentId ? doc.formData.ParentId : ""
          }
        })
      });
    },
    deleteRow(subItem) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/Scada/DeleteFrameById";
        doc.$http.get(url, { id: subItem.FrameId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getFrame().then(() => {
              doc.getData()
            });
            if (doc.$route.fullPath.split('=').length > 1 && subItem.FrameId == doc.$route.fullPath.split('=')[1]) {
              bus.$emit("close_current_tags")
            }
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = doc.formData.FrameId
            ? "/api/Scada/UpdateFrame"
            : "/api/Scada/CreateFrame";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          let formData = JSON.parse(JSON.stringify(doc.formData))
          formData.ParentId = formData.ParentId ? formData.ParentId : 0
          this.$http.post(url1, JSON.stringify(formData)).then(res => {
            doc.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              this.getData()
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
    handleAdd(subItem) {
      this.editVisible = true;
      this.edit_loading = false
      this.$nextTick(function () {
        this.$refs["formData"].resetFields();
        this.formData = {
          ParentId: subItem.FrameId ? subItem.FrameId : "",
          Content: "{}",
          FrameAddress: "",
          Memo: "",
        };
      });
    },
    getFrame() {
      var doc = this;
      var url = "/api/Scada/GetFrameList";
      var sortFilter = {
        sortConditions: [{ FieldName: "FrameId", Operator: "ASC" }],
      }
      var filter = [];
      sortFilter.Filters = filter;
      return new Promise((resolve, reject) => {
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == "200") {
            let result = res.data.Collection;
            this.FrameList = this.GetTree(result, 0)
            resolve(result)
          } else {
            reject()
          }
        }).catch(() => {
          reject()
        })
      })
    },
    GetTree: function (data, parentId) {//循环获取父节点
      if (data) {
        var doc = this;
        var tree = [];
        var json = {};
        var children = data.filter(function (a) { return a.ParentId == parentId });
        for (var i in children) {
          json = {};
          json.FrameId = children[i].FrameId;
          json.FrameName = children[i].FrameName;
          json.ParentId = children[i].ParentId;
          json.children = doc.GetTree(data, children[i].FrameId);
          tree.push(json);
        }
        return tree;
      }
    },

    //重新获取菜单和功能权限
    getLogin() {
      return new Promise(resolve => {
        let UserCode = localStorage.getItem('UserCode')
        let password = SM4.sm4JsDecrypt(localStorage.getItem('password'))
        if (UserCode && password) {
          this.$loginUser(UserCode, password, false).then(res => {
            resolve()
          }).catch(res => {
            this.$store.commit("loginOut")
            this.$router.push('/login')
            if (res && Array.isArray(res)) {
              if (res[1]) {
                let str = this.resMessage(res[1]);
                this.$message.error(str);
              }
            } else if (res) {
              let str = this.resMessage(res);
              this.$message.error(str);
            }
          })
        } else {
          this.$message.error(this.$t('UI.登录失效，请重新登录'));
          this.$store.commit("loginOut")
          this.$router.push('/login')
        }
      })

    },//获取产线的设备类型（虚拟）
    getProductionLineTypeName() {
      // var url = '/api/SystemSetting/GetValueByName';
      // this.$http.get(url, { 'name': 'ProductionLineClassCode' }).then(res => {
      //   if (res.status == 200) {
      //     var result = res.data;
      //     this.$store.commit("setProductionLineClass", result);
      //   }
      // })
      // var url2 = '/api/SystemSetting/GetValueByName';
      // this.$http.get(url2, { 'name': 'ProductionLineTypeName' }).then(res => {
      //   if (res.status == 200) {
      //     var result = res.data;
      //     this.$store.commit("setProductionLineTypeName", result);
      //   }
      // })
    },
    // 侧边栏折叠
    collapseChage() {
      this.collapse = !this.collapse
      bus.$emit('collapse', this.collapse)
    },
    toHome() {
      this.$router.push({ path: '/dashboard' })
    },
    getMenuItemIndex(path, id) {
      const text = path == null ? '' : String(path).trim()
      if (/^https?:\/\//i.test(text)) {
        return '/ExternalSite/' + id
      }
      if (text) {
        return text
      }
      return 'nav-' + id
    },
    handleSelect(key, keyPath) {
      if (!key || String(key).startsWith('nav-')) {
        return
      }
      if (this.$route.path.split('/')[1] != key) {
        if (key.split('=')[1]) {
          this.$router.push({ path: key, query: { id: key.split('=')[1] } })
        } else {
          this.$router.push({ path: key })
        }
      }
    },
    getData() {
      let doc = this
      let res = this.$store.state.navigation
      //  this.$store.state.ProductMode

      let data;
      if (res) {
        data = JSON.parse(res)
      } else {
        return
      }
      data = data.filter(function (a) {
        let a1 = a.IsVisible == 1 && a.SystemClient == "Web"
        return a1
      });
      let result = this.DoneMenu(data)

      let tree = this.getNavTree(result, 0)
      this.dataList = tree
      // this.dataList.forEach(item => {
      //   if (!item.children) {
      //     return
      //   }
      //   item.children.forEach(itemc => {
      //     if (itemc.label == this.$t('UI.组态监控')) {
      //       let json = []
      //       itemc.children.forEach(itemcc => {
      //         if (itemcc.label == this.$t('UI.监控绘制')) {
      //           this.FrameList.forEach(item1 => {
      //             let obj = {
      //               label: item1.FrameName,
      //               id: "S" + item1.FrameId,
      //               path: itemcc.path + "?id=" + item1.FrameId,
      //               isScada: true,
      //               FrameId: item1.FrameId,
      //               children: this.getFrameNavPath(item1.children, itemcc.path)
      //             }
      //             json.push(obj)
      //           })
      //         } else {
      //           json.push(itemcc)
      //         }
      //       })
      //       itemc.children = json
      //     }
      //   })
      // })
    },
    getFrameNavPath(list, path) {
      if (list && list.length > 0) {
        list.forEach(item => {
          item.label = item.FrameName
          item.id = "S" + item.FrameId
          item.path = path + "?id=" + item.FrameId
          item.isScada = true
          item.children = this.getFrameNavPath(item.children, path)
        })
        return list
      } else {
        return []
      }
    },
    DoneMenu: function (res) {
      var data = res
      data = data.filter(function (a) {
        return a.IsVisible == 1
      })
      var menu = data
        .filter(function (a) {
          //取出一级菜单
          return a.ParentId == 0
        })
        .sort(function up(x, y) {
          if (x.NavItemSN !== y.NavItemSN) return x.NavItemSN - y.NavItemSN
          return x.NavItemId - y.NavItemId
        })
      for (var i = 0; i < menu.length; i++) {
        var father = data
          .filter(function (a) {
            //取出二级菜单
            return a.ParentId == menu[i].NavItemId
          })
          .sort(function up(x, y) {
            if (x.NavItemSN !== y.NavItemSN) return x.NavItemSN - y.NavItemSN
            return x.NavItemId - y.NavItemId
          })
        menu[i]['submenu'] = father
        for (var j = 0; j < father.length; j++) {
          var child = data
            .filter(function (a) {
              //取出三级菜单
              return a.ParentId == father[j].NavItemId
            })
            .sort(function up(x, y) {
              if (x.NavItemSN !== y.NavItemSN) return x.NavItemSN - y.NavItemSN
              return x.NavItemId - y.NavItemId
            })
          father[j]['submenu'] = child
        }
      }
      var array = []
      for (let i = 0; i < menu.length; i++) {
        for (let j = 0; j < menu[i].submenu.length; j++) {
          for (var k = 0; k < menu[i].submenu[j].submenu.length; k++) {
            array.push({ note: menu[i].submenu[j].submenu[k].NavItemName, fid: menu[i].submenu[j].submenu[k].ParentId, nid: menu[i].submenu[j].submenu[k].NavItemId, icon: menu[i].submenu[j].submenu[k].NavItemIcon, path: menu[i].submenu[j].submenu[k].NavItemAddress })
          }
          array.push({ note: menu[i].submenu[j].NavItemName, fid: menu[i].submenu[j].ParentId, nid: menu[i].submenu[j].NavItemId, icon: menu[i].submenu[j].NavItemIcon, path: menu[i].submenu[j].NavItemAddress })
        }

        array.push({ note: menu[i].NavItemName, fid: menu[i].ParentId, nid: menu[i].NavItemId, icon: menu[i].NavItemIcon, path: menu[i].NavItemAddress })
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
        json.icon = children[i].icon
        json.path = children[i].path
        json.menuIndex = this.getMenuItemIndex(children[i].path, children[i].nid)
        tree.push(json)
      }
      return tree
    },
  },
}
</script>
<style>
.el-menu--vertical .el-menu {
  box-shadow: none !important;
  -webkit-box-shadow: none !important;
}
</style>
<style scoped>
.sidebar {
  display: block;
  position: absolute;
  left: 0;
  top: var(--header-height);
  bottom: 0;
  overflow: hidden;
  z-index: 1;
  border-right: 1px solid var(--layout-divider-color);
}
.logo-container {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 50px;
  line-height: 50px;
  transition: all 0.3s ease-in-out;
  z-index: 2;
}
.logo-container:after {
  position: absolute;
  left: var(--menu-inset);
  right: var(--menu-inset);
  content: "";
  height: 1px;
  bottom: 0;
  background-color: #ebeef5;
}
.logo-container-collapse {
  width: 64px;
  transition: all 0.3s ease-in-out;
}
.logo-text {
  position: relative;
  float: left;
  margin-left: 24px;
  box-sizing: border-box;
  color: #303133;
  height: 100%;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.3s 0.1s ease-in-out;
  opacity: 1;
}
.shousuo {
  font-size: 19px;
  color: #909399;
  cursor: pointer;
  position: absolute;
  right: 16px;
  left: auto;
  top: 50%;
  transform: translateY(-50%);
}
.shousuo-collapse {
  left: 0;
  right: 0;
  margin: auto;
  text-align: center;
  transform: none;
  top: auto;
}
.sidebar::-webkit-scrollbar {
  width: 0;
}
.sidebar-el-menu {
  padding-top: 50px;
  --el-menu-item-height: 40px;
  --el-menu-sub-item-height: 40px;
  --el-menu-border-color: transparent;
  --el-menu-bg-color: #ffffff;
}
.sidebar-el-menu:not(.el-menu--collapse) {
  padding-top: 50px;
  width: var(--sidebar-width);
  box-sizing: border-box;
}
.el-menu--collapse {
  width: 63px !important;
}
.sidebar > ul {
  height: 100%;
  overflow: auto;
  overflow-x: hidden;
}
.el-menu {
  border-right: none !important;
}
>>> .el-sub-menu {
  position: relative;
  border-bottom: none !important;
}
>>> .el-sub-menu__title {
  position: relative;
  display: block !important;
  font-size: 14px;
  height: var(--menu-item-height);
  line-height: var(--menu-item-height);
  margin: 2px var(--menu-inset);
  padding-right: 12px !important;
  border-radius: var(--menu-radius);
  border: 1px solid transparent;
  border-bottom: none !important;
  box-sizing: border-box;
  transition: background-color 0.2s, border-color 0.2s, color 0.2s;
}
>>> .menu-title-inner {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  min-width: 0;
  height: 100%;
  padding-right: 18px;
  box-sizing: border-box;
}
>>> .menu-depth-0 > .el-sub-menu__title {
  padding-left: var(--menu-indent-base) !important;
}
>>> .menu-depth-1 > .el-sub-menu__title {
  padding-left: calc(var(--menu-indent-base) + var(--menu-indent-step)) !important;
}
>>> .menu-depth-2 > .el-sub-menu__title {
  padding-left: calc(var(--menu-indent-base) + var(--menu-indent-step) * 2) !important;
}
>>> .menu-depth-3 > .el-sub-menu__title {
  padding-left: calc(var(--menu-indent-base) + var(--menu-indent-step) * 3) !important;
}
>>> .sidebar-el-menu .el-menu-item {
  border-bottom: none !important;
}
>>> .el-sub-menu__title:hover {
  background-color: var(--color-nav-active-bg) !important;
  color: var(--color-theme1) !important;
}
>>> .el-sub-menu__title:hover .parent-down,
>>> .el-sub-menu__title:hover .moduleicon {
  color: var(--color-theme1) !important;
}
>>> .el-sub-menu.is-active > .el-sub-menu__title {
  background-color: var(--color-nav-active-bg) !important;
  border: 1px solid transparent !important;
  color: var(--color-theme1) !important;
}
>>> .el-sub-menu.is-active:not(:has(.el-sub-menu.is-active)) > .el-sub-menu__title {
  border: 2px solid var(--color-theme1) !important;
}
>>> .el-sub-menu.is-active > .el-sub-menu__title .moduleicon,
>>> .el-sub-menu.is-active > .el-sub-menu__title .parent-down {
  color: var(--color-theme1) !important;
}
.moduleicon {
  flex-shrink: 0;
  margin-right: 10px !important;
  color: #909399;
  font-size: 18px;
}
>>> .el-sub-menu__icon-arrow {
  display: none;
}
.parent-down1 {
  width: 16px;
  text-align: center;
}
>>> .parent-down {
  position: absolute;
  right: 0;
  top: 50%;
  width: 16px;
  text-align: center;
  font-size: 12px !important;
  color: #909399 !important;
  transform: translateY(-50%);
  transition: transform 0.2s;
}
>>> .is-opened > .el-sub-menu__title .parent-down {
  transform: translateY(-50%) rotateZ(180deg);
}
>>> .el-menu-item {
  position: relative;
  font-size: 14px;
  height: var(--menu-item-height);
  line-height: var(--menu-item-height);
  margin: 0 var(--menu-inset);
  padding-right: 12px !important;
  border-radius: 6px;
  box-sizing: border-box;
}
>>> .el-menu-item.menu-leaf:not(.is-active) {
  background-color: transparent !important;
}
>>> .el-menu-item.menu-leaf:not(.is-active):hover {
  background-color: var(--color-nav-active-bg) !important;
}
>>> .menu-root.el-menu-item {
  display: flex;
  align-items: center;
  margin: 2px var(--menu-inset);
  padding-left: var(--menu-indent-base) !important;
  border: none;
  border-radius: var(--menu-radius);
}
>>> .menu-root.el-menu-item::before {
  display: none;
}
>>> .menu-root.el-menu-item.is-active {
  border: none;
}
>>> .menu-root .moduleicon {
  font-size: 18px;
}
>>> .el-menu--collapse .menu-root.el-menu-item {
  justify-content: center;
  margin: 2px 4px;
  padding-left: 22px !important;
  padding-right: 0 !important;
}
>>> .el-menu--collapse .menu-root .moduleicon {
  margin-right: 0 !important;
}
>>> .menu-depth-1.el-menu-item {
  padding-left: calc(var(--menu-indent-base) + var(--menu-indent-step) + var(--menu-dot-size) + var(--menu-dot-text-gap)) !important;
}
>>> .menu-depth-2.el-menu-item {
  padding-left: calc(var(--menu-indent-base) + var(--menu-indent-step) * 2 + var(--menu-dot-size) + var(--menu-dot-text-gap)) !important;
}
>>> .menu-depth-3.el-menu-item {
  padding-left: calc(var(--menu-indent-base) + var(--menu-indent-step) * 3 + var(--menu-dot-size) + var(--menu-dot-text-gap)) !important;
}
>>> .el-menu-item::before {
  content: "";
  position: absolute;
  top: 50%;
  width: var(--menu-dot-size);
  height: var(--menu-dot-size);
  border-radius: 50%;
  background-color: var(--menu-dot-color);
  transform: translateY(-50%);
}
>>> .menu-depth-1.el-menu-item::before {
  left: calc(var(--menu-indent-base) + var(--menu-indent-step));
}
>>> .menu-depth-2.el-menu-item::before {
  left: calc(var(--menu-indent-base) + var(--menu-indent-step) * 2);
}
>>> .menu-depth-3.el-menu-item::before {
  left: calc(var(--menu-indent-base) + var(--menu-indent-step) * 3);
}
>>> .el-menu-item.is-active::before {
  background-color: var(--menu-dot-active);
}
>>> .el-menu-item:hover {
  color: var(--color-theme1) !important;
  background-color: var(--color-nav-active-bg) !important;
}
>>> .el-menu-item.is-active {
  color: var(--color-theme1) !important;
  background-color: var(--color-nav-active-bg) !important;
  font-weight: 500;
}
>>> .menu-leaf-label,
>>> .menu-node-title {
  flex: 1;
  min-width: 0;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
>>> .el-sub-menu.is-opened > .el-menu--inline {
  margin-bottom: 6px;
  padding-bottom: 0;
}
>>> .menu-depth-0.el-sub-menu.is-opened {
  margin-bottom: 4px;
}
>>> .el-menu--inline {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 4px 0;
  padding-left: 0 !important;
  background-color: transparent !important;
  border: none !important;
  box-shadow: none !important;
}
>>> .el-menu--inline::before,
>>> .el-menu--inline::after {
  display: none !important;
}
>>> .el-sub-menu::after {
  display: none !important;
}
>>> .el-sub-menu.is-opened > .el-sub-menu__title {
  border-bottom: none !important;
}
>>> .el-menu--collapse .el-sub-menu__title {
  text-align: center;
  padding-left: 22px !important;
  padding-right: 0 !important;
  margin: 2px 4px;
}
>>> .el-menu--collapse .el-sub-menu__title i {
  margin-right: 0;
}
>>> .el-menu--collapse .el-sub-menu__title:hover i,
>>> .el-menu--collapse .el-sub-menu.is-active .moduleicon {
  color: var(--color-theme1) !important;
}
>>> .el-menu--collapse .el-menu-item::before {
  display: none;
}
.el-popper .el-menu-item {
  font-size: 14px !important;
  padding-left: 30px !important;
}
.el-popper .el-menu-item:hover {
  background-color: var(--color-nav-active-bg) !important;
  color: var(--color-theme1) !important;
}
.btn-con {
  position: absolute;
  right: 44px;
  top: 6px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #ffffff;
  padding: 5px 10px;
  border: 1px solid #e4e7ed;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  box-sizing: border-box;
  z-index: 2;
}
.btn-con .el-button--small {
  padding: 2px;
  width: 18px;
  height: 18px !important;
  min-height: unset;
}
>>> .btn-con .el-icon {
  margin-right: 0 !important;
  font-size: 10px !important;
}
</style>
