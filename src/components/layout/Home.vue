<template>
  <el-config-provider :locale="locale">
    <div class="wrapper">
      <v-sidebar></v-sidebar>
      <div :class="collapse ? 'main-out-collapse main-out' : 'main-out'">
        <v-head @closeAll0="closeAllTag" @closeOther0="closeOtherTag" @reloadPage0="reloadPageTag"></v-head>

        <div :class="collapse? 'content-box-collapse content-box':'content-box'">
          <v-tags ref='reftags'></v-tags>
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
    </div>
  </el-config-provider>
</template>

<script>
import vHead from './Header.vue'
import vSidebar from './Sidebar.vue'
import vTags from './Tags.vue'
import vTips from './tips.vue'
import bus from '../../assets/js/bus'
import cn from 'element-plus/dist/locale/zh-cn.mjs'
import en from 'element-plus/dist/locale/en.mjs'
export default {
  data() {
    return {
      tagsList: [],
      collapse: false,
      VReftags: "",
      locale: localStorage.lang == 'en' ? en : cn
    }
  },
  components: {
    vHead,
    vSidebar,
    vTags,
    vTips
  },
  mounted() {
    let doc = this
    this.VReftags = this.$refs.reftags
    bus.$on('refreshPath', (params) => {
      let path = params.path
      let param = params.params
      if (this.$refs.reftags && this.$refs.reftags.reloadPage) {
        this.$refs.reftags.reloadPage(path, param).then(() => {//需要重载某个页面，传入该页面路由.重载进入某个页面
          doc.$refs.reftags.setTags(doc.$route)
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
  methods: {
    closeAllTag() {
      this.$refs.reftags.closeAll()
    },
    closeOtherTag() {
      this.$refs.reftags.closeOther()
    },
    reloadPageTag() {
      this.$refs.reftags.reloadPage()
    }
  }
}
</script>
<style scoped>
.content-home > .view {
  position: relative;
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
  left: 200px;
  z-index: 1;
  right: 0;
  top: 50px;
  bottom: 0;
  height: calc(100% - 50px);
  background: #f3f4f7;
  overflow-y: auto;
}
.content-box-collapse {
  left: 63px;
}
.content-home {
  /* min-width: 1434px; */
  width: 100%;
  height: calc(100% - 50px);
  padding-right: 10px;
  padding-bottom: 0;
  overflow-y: scroll;
  box-sizing: border-box;
  overflow-y: auto;
  position: relative;
}
.content-noTip {
  height: calc(100% - 60px);
}
</style>
