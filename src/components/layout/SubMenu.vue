<template>
  <div>
    <template v-for="(subItem, subIndex) in list" :key="subIndex">
      <template v-if="subItem.children&&subItem.children.length>0">
        <el-sub-menu :key="subIndex" :index="subItem.id+''">
          <SubMenu :list="subItem.children" :showSettingId="showSettingId" :collapse="collapse" :level="level+1" @setShow="setShow" @handleAdd="handleAdd" @handleEdit="handleEdit" @deleteRow="deleteRow"></SubMenu>
          <template #title>
            <i class="s-iconfont s-icon-xitongguanli parent-down parent-down1" v-if="subItem.label=='组态监控'||subItem.isScada" @click.stop="clickSetting(subItem)"></i>
            <i class="s-iconfont s-icon-xiala parent-down" v-else></i>
            <div ref="setting" class="btn-con" v-if="showSettingId==subItem.id">
              <el-button icon='el-icon-plus' size="small" @click.stop="handleAdd(subItem)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
              <el-button v-if="subItem.isScada" icon='el-icon-edit-outline' size="small" @click.stop="handleEdit(subItem)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
              <el-button v-if="subItem.isScada" icon='el-icon-delete' size="small" @click.stop="deleteRow(subItem)" :disabled="DisabledBtn(suffix+'Delete')"></el-button>
            </div>
            <div :style="{'padding-left':!collapse?level+'em':''}"><span>{{ subItem.label }}</span></div>
          </template>
        </el-sub-menu>
      </template>
      <el-menu-item v-else :key="subIndex" :index="subItem.path">
        <template #title>
          <i class="s-iconfont s-icon-xitongguanli parent-down parent-down1" v-if="subItem.label=='组态监控'||subItem.isScada" @click.stop="clickSetting(subItem)"></i>
          <div ref="setting" class="btn-con" v-if="showSettingId==subItem.id">
            <el-button icon='el-icon-plus' size="small" @click.stop="handleAdd(subItem)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
            <el-button v-if="subItem.isScada" icon='el-icon-edit-outline' size="small" @click.stop="handleEdit(subItem)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
            <el-button v-if="subItem.isScada" icon='el-icon-delete' size="small" @click.stop="deleteRow(subItem)" :disabled="DisabledBtn(suffix+'Delete')"></el-button>
          </div>
          <div :style="{'padding-left':!collapse?level+'em':''}">{{ subItem.label }}</div>
        </template>
      </el-menu-item>
    </template>
  </div>
</template>


<script>
import SubMenu from "./SubMenu"
export default {
  name: '',
  data() {
    return {
      suffix: "ENM.EnergyScada.",
    }
  },
  props: ["list", "showSettingId", "collapse", "level"],
  created() { },
  components: { SubMenu },
  computed: {},
  mounted() {
    document.addEventListener('click', this.handleClickOutside);
  },
  methods: {
    handleClickOutside(event) {
      if (this.$refs.setting && !this.$refs.setting.contains(event.target)) {
        this.$emit("setShow", "")
      }
    },
    clickSetting(subItem) {
      this.$emit("setShow", subItem.id)
    },
    setShow(id) {
      this.$emit("setShow", id)
    },
    handleAdd(subItem) {
      this.$emit('handleAdd', subItem)
    },
    handleEdit(subItem) {
      this.$emit('handleEdit', subItem)
    },
    deleteRow(subItem) {
      this.$emit('deleteRow', subItem)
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
  padding-left: 58px !important;
}
>>> .el-sub-menu__title:hover {
  background-color: #f7f3f3 !important;
  color: var(--color-theme1) !important;
}
>>> .el-sub-menu__title:hover .parent-down {
  color: var(--color-theme1) !important;
}
>>> .el-sub-menu__title:hover .moduleicon {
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
  padding-left: 58px !important;
}
.parent-down {
  position: absolute;
  left: 176px;
  font-size: 10px !important;
  color: #575d6c !important;
}
.parent-down1 {
  width: 20px;
  left: 171px;
  text-align: center;
}
>>> .is-opened > .el-sub-menu__title > .parent-down {
  color: var(--color-theme1) !important;
  transform: rotateZ(180deg);
}
>>> .is-opened > .el-sub-menu__title {
  color: var(--color-theme1) !important;
}
>>> .is-opened > .el-sub-menu__title .moduleicon {
  color: var(--color-theme1) !important;
}
.el-menu--collapse .el-sub-menu.is-active .moduleicon {
  color: var(--color-theme1) !important;
}
.moduleicon {
  margin-right: 10px !important;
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
  padding-left: 1em;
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