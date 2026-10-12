<template>
  <div>
    <template v-for="(subItem, subIndex) in list" :key="subIndex">
      <template v-if="subItem.children&&subItem.children.length>0">
        <el-sub-menu :key="subIndex" :index="subItem.id+''" :class="'menu-sub menu-depth-' + (level + 1)">
          <SubMenu :list="subItem.children" :showSettingId="showSettingId" :collapse="collapse" :level="level+1" @setShow="setShow" @handleAdd="handleAdd" @handleEdit="handleEdit" @deleteRow="deleteRow"></SubMenu>
          <template #title>
            <div class="menu-title-inner">
              <div ref="setting" class="btn-con" v-if="showSettingId==subItem.id">
                <el-button icon='el-icon-plus' size="small" @click.stop="handleAdd(subItem)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
                <el-button v-if="subItem.isScada" icon='el-icon-edit-outline' size="small" @click.stop="handleEdit(subItem)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
                <el-button v-if="subItem.isScada" icon='el-icon-delete' size="small" @click.stop="deleteRow(subItem)" :disabled="DisabledBtn(suffix+'Delete')"></el-button>
              </div>
              <span class="menu-node-title">{{ subItem.label }}</span>
              <i class="s-iconfont s-icon-xitongguanli parent-down parent-down1" v-if="subItem.label==$t('UI.组态监控')||subItem.isScada" @click.stop="clickSetting(subItem)"></i>
              <i class="s-iconfont s-icon-xiala parent-down" v-else></i>
            </div>
          </template>
        </el-sub-menu>
      </template>
      <el-menu-item v-else :key="subIndex" :index="subItem.menuIndex" :class="'menu-leaf menu-depth-' + (level + 1)">
        <template #title>
          <i class="s-iconfont s-icon-xitongguanli parent-down parent-down1" v-if="subItem.label==$t('UI.组态监控')||subItem.isScada" @click.stop="clickSetting(subItem)"></i>
          <div ref="setting" class="btn-con" v-if="showSettingId==subItem.id">
            <el-button icon='el-icon-plus' size="small" @click.stop="handleAdd(subItem)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
            <el-button v-if="subItem.isScada" icon='el-icon-edit-outline' size="small" @click.stop="handleEdit(subItem)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
            <el-button v-if="subItem.isScada" icon='el-icon-delete' size="small" @click.stop="deleteRow(subItem)" :disabled="DisabledBtn(suffix+'Delete')"></el-button>
          </div>
          <span class="menu-leaf-label">{{ subItem.label }}</span>
        </template>
      </el-menu-item>
    </template>
  </div>
</template>


<script>
import SubMenu from "./SubMenu"
export default {
  name: 'SubMenu',
  data() {
    return {
      suffix: "ENM.EnergyScada.",
    }
  },
  props: ["list", "showSettingId", "collapse", "level"],
  created() { },
  components: { SubMenu },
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
