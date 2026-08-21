<template>
  <el-config-provider :locale="locale">
    <div class="wrapper">
      <v-sidebar></v-sidebar>
      <div :class="collapse ? 'main-out-collapse main-out' : 'main-out'">
        <v-head ref="head"></v-head>

        <div :class="collapse? 'content-box-collapse content-box':'content-box'">
          <!-- <vTips content="这是说明内容"></vTips> -->
          <div :class="showTips?'content-home':'content-home content-noTip'">
            <router-view v-slot="{ Component }">
              <keep-alive :include="tagsList">
                <component class="view" :is="Component" />
              </keep-alive>
            </router-view>
          </div>
          <el-backtop target=".content-home"></el-backtop>
        </div>
      </div>
      <KnowledgeFab />
    </div>
  </el-config-provider>
</template>

<script>
import vHead from './Header.vue'
import vSidebar from './Sidebar.vue'
import vTips from './tips.vue'
import KnowledgeFab from '../common/KnowledgeFab.vue'
import bus from '../../assets/js/bus'
import cn from 'element-plus/dist/locale/zh-cn.mjs'
import en from 'element-plus/dist/locale/en.mjs'
export default {
  data() {
    return {
      tagsList: [],
      collapse: false,
      locale: localStorage.lang == 'en' ? en : cn
    }
  },
  components: {
    vHead,
    vSidebar,
    vTips,
    KnowledgeFab
  },
  mounted() {
    let doc = this
    bus.$on('refreshPath', (params) => {
      let path = params.path
      let param = params.params
      if (this.$refs.head && this.$refs.head.reloadPageTag) {
        this.$refs.head.reloadPageTag(path, param).then(() => {
          doc.$refs.head.setRouteTags(doc.$route)
        })

      }
      // if (this.VReftags && this.VReftags.reloadPage) {
      //   this.VReftags.reloadPage(path, param)//需要重载某个页面，传入该页面路由.重载进入某个页面
      // } else {
      //   this.$store.commit("DUE_KEEP_ALIVE", [path.split("/")[1]]); //清除路由缓存
      //   this.$router.push({ path: path, query: param })
      // }

    })
  },
  created() {
    let doc = this
    bus.$on('collapse-content', msg => {
      this.collapse = msg
    })

    // 只有在标签页列表里的页面才使用keep-alive，即关闭标签之后就不保存到内存中了。
    bus.$on('tags', msg => {
      let arr = []
      if (msg) {
        for (let i = 0, len = msg.length; i < len; i++) {
          if (msg[i].name) {
            arr.push(msg[i].name)

          }
        }
        doc.tagsList = arr
      }

    })
  },
  computed: {
    showTips() {
      return this.$store.state.showTips
    }

  },
  methods: {}
}
</script>
<style scoped>
.content-home > .view {
  position: relative;
  height: 100%;
}
.content-home > .view > div {
  height: 100%;
}
.main-out {
  position: absolute;
  /* min-width: 700px; */
  overflow-x: auto;
  /* left: 230px; */
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  height: 100%;
  -webkit-transition: all 0s ease-in-out;
  -ms-transition: all 0s ease-in-out;
  transition: all 0s ease-in-out;
}
.main-out-collapse {
  /* left: 65px; */
  -webkit-transition: all 0s ease-in-out;
  -ms-transition: all 0s ease-in-out;
  transition: all 0s ease-in-out;
}
.content-box {
  position: absolute;
  /* min-width: 1300px; */
  /* left: 0; */
  left: var(--sidebar-width);
  right: 0;
  top: var(--header-height);
  bottom: 0;
  height: calc(100% - var(--header-height));
  background: #f5f7fa;
  border-left: 1px solid var(--layout-divider-color);
  overflow-y: auto;
}
.content-box-collapse {
  left: var(--sidebar-width-collapsed);
}
.content-home {
  /* min-width: 1434px; */
  width: 100%;
  height: 100%;
  padding-bottom: 0;
  overflow-y: scroll;
  box-sizing: border-box;
  overflow-y: auto;
  position: relative;
}
.content-noTip {
  height: 100%;
}
</style>
