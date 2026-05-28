<template>
  <div class="sidebar">
    <el-menu @select="handleSelect" :class="collapse?'sidebar-el-menu':'sidebar-el-menu sidebar-el-menu-collapse'" :default-active="onRoutes" active-text-color="var(--color-theme1)" :collapse="collapse" background-color="#ffffff" text-color="#575d6c" unique-opened :collapse-transition="false">
      <template v-for="(item, index) in dataList">
        <template v-if="item.children">
          <el-sub-menu :key="item.id+''" :index="item.id+''">
            <template v-for="(subItem, subIndex) in item.children">
              <template v-if="subItem.children">
                <el-sub-menu :key="subItem.id+''" :index="subItem.id+''">
                  <template #title>
                    <i class="s-iconfont s-icon-xiala parent-down"></i>
                    <span>{{ subItem.label }}</span>
                  </template>
                  <el-menu-item v-for="(threeItem, i) in subItem.children" :index="threeItem.path" :key="i">
                    <div :class="!collapse?'threeItem':'threeItem-collapse'">{{ threeItem.label }}</div>
                  </el-menu-item>
                </el-sub-menu>
              </template>
              <el-menu-item v-else :key="subItem.path" :index="subItem.path">
                <template #title>{{ subItem.label }}</template>
              </el-menu-item>
            </template>
            <template #title>
              <i class="s-iconfont s-icon-xiala parent-down"></i>
              <i :class="'s-iconfont' +' '+item.icon" style="color:#4f5660;font-size:17px" v-if="collapse"></i>
              <span>{{ item.label }}</span>
            </template>
          </el-sub-menu>
        </template>
        <template v-else>
          <el-menu-item :key="item.id+''" :index="item.id+''">
            <span>{{ item.label }}</span>
          </el-menu-item>
        </template>
      </template>
      <div :class="collapse ? 'logo-container-collapse logo-container' : 'logo-container'">
        <div class="logo-text " v-if="!collapse">{{$t('UI.功能列表')}}</div>
        <i :class="collapse ?'shousuo-collapse shousuo s-iconfont s-icon-23suojin':'s-iconfont s-icon-22jianshaosuojin shousuo'" @click="collapseChage"></i>
      </div>
    </el-menu>
  </div>
</template>

<script>
import bus from '../../assets/js/bus'
import hex_md5 from "md5";
import SM4 from "../../assets/js/sm4.js"
export default {
  data() {
    return {
      collapse: false,
      dataList: [],
      dataListAll: [],
      navType: this.$store.state.navType,
    }
  },
  computed: {
    onRoutes() {
      return this.$route.path
    },
  },
  created() {
    // 通过 Event Bus 进行组件间通信，来折叠侧边栏
    bus.$on('collapse', msg => {
      this.collapse = msg
      bus.$emit('collapse-content', msg)
    })
    bus.$on('update-nav', msg => {
      this.getData()
    })
  },
  mounted() {
    if (!this.$route.params.login) {
      this.loadHandler()
    }
    this.getData()
    bus.$on("setLeftType", type => {
      this.getDataList()
    })
    // window.addEventListener('load', e => this.loadHandler(e))
  },

  methods: {
    loadHandler() {
      this.getLogin()
    },
    //重新获取菜单和功能权限
    getLogin() {
    },
    //获取用户的权限
    getPermission(UserCode) {
      var sortFilter = {};
      sortFilter.filterConditions = [];
      sortFilter.filterConditions.push({ FieldName: "SystemClient", FieldValues: ["Web"], Operator: "Equals" });
      sortFilter.filterConditions.push({ fieldName: 'NavItemType', FieldValues: ['100', '200'], Operator: 'Or' })
      let p1 = this.$http.post("/api/SystemMgmt/GetNavItemListByUserId?id=" + this.$store.state.UserId, JSON.stringify(sortFilter))
      var sortFilter1 = {};
      sortFilter1.filterConditions = [];
      sortFilter1.filterConditions.push({ FieldName: "SystemClient", FieldValues: ["Web"], Operator: "Equals" });
      sortFilter1.filterConditions.push({ fieldName: 'NavItemType', FieldValues: ['100', '200'], Operator: 'Or' })
      let p1_admin = this.$http.post(
        "/api/SystemMgmt/GetNavItemList",
        JSON.stringify(sortFilter1)
      ); //获取所有菜单
      // let p2 = this.$http.get("/api/Acl/GetFunctionItem", {
      //   visitorId: this.$store.state.UserId
      // });
      let p0 = "";
      if (UserCode.toUpperCase().indexOf(this.$store.state.accountCodeAdminUpper) != -1) {
        //管理员获取所有菜单
        p0 = p1_admin;
      } else {
        p0 = p1;
      }
      let p3 = this.$http.post("/api/Enum/GetList");
      Promise.all([p0, p3])
        .then(([r1, r3]) => {

          let result1 = UserCode.toUpperCase() == this.$store.state.accountCodeAdminUpper ? JSON.parse(r1.data).Collection : JSON.parse(r1.data)
          this.$store.commit("setNav", JSON.stringify(result1));
          // this.$store.commit("setFun", JSON.stringify(JSON.parse(r2.data).Collection));
          this.$store.commit("setEnum", r3.data);
          this.getData()
          if (result1.length == 0) {
            this.$alert(this.$t('UI.当前账号没有任何菜单权限，请联系管理员添加菜单权限。'), this.$t('UI.提示'), {
              cancelButtonText: this.$t('UI.确定'),
            }).then(() => {
            }).catch(() => {
            });
            // this.$message.error(this.$t('UI.当前账号没有任何菜单权限'));
            // this.$router.push('/login')
          }
        })
        .catch(error => {
        });
    },//获取产线的设备类型（虚拟）
    getProductionLineTypeName() {
      // var url = '/api/SystemSetting/GetValueByName';
      // this.$http.get(url, { 'name': 'ProductionLineClassCode' }).then(res => {
      //   if (res.status == 200) {
      //     var result = JSON.parse(res.data);
      //     this.$store.commit("setProductionLineClass", result);
      //   }
      // })
      // var url2 = '/api/SystemSetting/GetValueByName';
      // this.$http.get(url2, { 'name': 'ProductionLineTypeName' }).then(res => {
      //   if (res.status == 200) {
      //     var result = JSON.parse(res.data);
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
      this.$router.push({ path: '/home' })
    },
    handleSelect(key, keyPath) {
      if (this.$route.path != key) {
        this.$router.push({ path: key })
      }
    },
    getData() {
      let doc = this
      let res = this.$store.state.navigation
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
      this.dataListAll = data
      this.getDataList()
    },
    getDataList() {
      let dataListAll = this.dataListAll
      let leftType = this.$store.state.leftType
      if (leftType) {
        //加上菜单大类型的过滤
        // dataListAll=//
        let arr = dataListAll.filter(a => {
          return a.NavigationItemType == leftType
        })
        let result = this.DoneMenu(arr)
        let tree = this.getNavTree(result, 0)
        this.dataList = tree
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
  left: 34px;
  top: 50px;
  bottom: 0;
  overflow: hidden;
  z-index: 1;
}
.sidebar:after {
  position: absolute;
  content: "";
  left: 199px;
  width: 1px;
  top: 0;
  bottom: 0;
  background-color: #e5e8ed;
}
.logo-container {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 50px;
  line-height: 50px;
  background-color: #ffffff;
  transition: all 0.3s ease-in-out;
}
.logo-container:after {
  position: absolute;
  left: 24px;
  right: 24px;
  content: "";
  height: 1px;
  bottom: 0;
  background-color: #dfe1e6;
}
.logo-container-collapse {
  width: 64px;
  transition: all 0.3s ease-in-out;
}
.logo-text {
  position: relative;
  float: left;
  margin-left: 30px;
  box-sizing: border-box;
  text-align: center;
  color: #333333;
  height: 100%;
  font-size: 14px;
  transition: all 0.3s 0.1s ease-in-out;
  opacity: 1;
}
.logo-text-collapse {
  transition: all 0s 0s ease-in-out;
  -ms-transition: all 0.3s ease-in-out;
  opacity: 0;
}
.shousuo {
  font-size: 19px;
  color: #575d6c;
  cursor: pointer;
  position: absolute;
  left: 162px;
}
.shousuo-collapse {
  left: 0;
  right: 0;
  margin: auto;
  text-align: center;
}
.sidebar::-webkit-scrollbar {
  width: 0;
}
.sidebar-el-menu {
  padding-top: 50px;
  /* background-color: #303841; */
}
.sidebar-el-menu:not(.el-menu--collapse) {
  padding-top: 50px;
  width: 215px;
  box-sizing: border-box;
  /* padding-right: 15px; */
}
.el-menu--collapse {
  width: 63px !important;
}
>>> .el-menu--collapse .el-sub-menu__title {
  text-align: center;
  padding-left: 22px !important;
  padding-right: 0;
}
>>> .el-menu--collapse .el-sub-menu__title i {
  margin-right: 0;
}
>>> .el-menu--collapse .el-sub-menu__title:hover i {
  color: var(--color-theme1) !important;
}
>>> .el-menu-item {
  font-size: 14px;
}
.el-popper .el-menu-item {
  font-size: 14px !important;
  padding-left: 30px !important;
}
.el-popper .el-menu-item:hover {
  background-color: #ebebeb !important;
  color: var(--color-theme1) !important;
}
.sidebar > ul {
  height: 100%;
  overflow: auto;
  overflow-x: hidden;
}
>>> .el-sub-menu {
  position: relative;
}
>>> .el-sub-menu__title {
  font-size: 14px;
  height: 40px;
  line-height: 40px;
  padding-left: 30px !important;
}
>>> .el-sub-menu .el-sub-menu .el-sub-menu__title {
  padding-left: 50px !important;
}
>>> .el-sub-menu__title:hover {
  background-color: #f7f3f3 !important;
  color: var(--color-theme1) !important;
}
>>> .el-sub-menu__title:hover .parent-down {
  color: var(--color-theme1) !important;
}
.el-menu-item i,
.el-sub-menu__title i {
  color: #bfcbd9;
  font-size: 18px;
  margin-right: 5px;
}
>>> .el-sub-menu__icon-arrow {
  display: none;
}
.el-menu-item.is-active .iconfont {
  color: #ffffff;
}
>>> .el-menu .is-active ul:before {
  position: absolute;
  display: block;
  z-index: 1;
  content: "";
  width: 2px;
  left: 40px;
  top: 12px;
  bottom: 12px;
  background-color: #edeef1;
}
>>> .sidebar-el-menu-collapse .el-menu-item.is-active:before {
  position: absolute;
  display: block;
  z-index: 1;
  content: "";
  width: 2px;
  left: 40px;
  top: 16px;
  bottom: 16px;
  background-color: var(--color-theme1);
}
>>> .el-menu--inline:before {
  position: absolute;
  display: block;
  z-index: 1;
  content: "";
  width: 2px;
  left: 40px;
  top: 10px;
  bottom: 10px;
  background-color: #edeef1;
}
>>> .el-menu .is-active ul .is-opened:before {
  background-color: #edeef1;
}

>>> .el-menu-item {
  padding-left: 50px !important;
}
.parent-down {
  position: absolute;
  left: 176px;
  font-size: 10px !important;
  color: #575d6c !important;
}
>>> .is-opened > .el-sub-menu__title > .parent-down {
  color: var(--color-theme1) !important;
  transform: rotateZ(180deg);
}
>>> .is-opened > .el-sub-menu__title {
  color: var(--color-theme1) !important;
}
>>> .el-sub-menu__title {
  position: relative;
}
>>> .sidebar-el-menu-collapse .is-opened > .el-sub-menu__title:before {
  position: absolute;
  display: block;
  z-index: 1;
  content: "";
  width: 2px;
  left: 20px;
  top: 12px;
  bottom: 12px;
  background-color: var(--color-theme1);
}
>>> .is-opened .is-opened > .el-sub-menu__title:before {
  display: none;
}
.logo {
  float: left;
  width: 50px;
  height: 50px;
  margin-left: 20px;
  margin-top: 10px;
}
.logo-collapse {
  margin-left: 5px;
}
.el-menu {
  border-right: none !important;
}
>>> .el-menu-item:hover {
  color: var(--color-theme1) !important;

  background-color: #ebebeb !important;
}
>>> .el-menu-item {
  font-size: 14px;
}
.threeItem {
  padding-left: 20px;
}
.threeItem-collapse {
  padding-left: 0;
}
.menu-out {
  position: absolute;
  left: 0;
  right: 0;
  top: 70px;
  bottom: 0;
  overflow: auto;
}
</style>
