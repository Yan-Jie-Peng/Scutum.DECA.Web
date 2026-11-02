<template>
  <div class="header-tags" ref="headerTags" v-show="showTags">
    <ul class="header-tags-ul" ref="headerTagsUl">
      <li class="tags-li" v-for="(item, index) in tagsList" :class="{ active: isActive(item.path) }" :key="index">
        <router-link :to="item.fullPath" class="tags-li-title">
          {{ getTagName(item) }}
        </router-link>
        <span class="tags-li-icon" v-if="!(item.path=='/home'&&tagsList.length==1)" @click="closeTags(index)"><i class="el-icon-close"></i></span>
      </li>
    </ul>
  </div>
</template>

<script>
import bus from '../../assets/js/bus'
export default {
  data() {
    return {
      tagsList: [],
      currentIndex: 0,
      navigation: []
    }
  },
  methods: {
    getNavList() {
      try {
        return this.$store.state.navigation ? JSON.parse(this.$store.state.navigation) : (this.navigation || [])
      } catch (e) {
        return this.navigation || []
      }
    },
    getTagName(item) {
      const navList = this.getNavList()
      const ext = String(item.path || '').match(/^\/ExternalSite\/(\d+)$/)
      if (ext) {
        const hit = navList.find(a => String(a.NavItemId) === ext[1])
        if (hit && hit.NavItemName) return hit.NavItemName
      }
      let arr = navList.filter(a => {
        return a.NavItemAddress == item.path
      })
      let str = arr.length == 1 ? arr[0].NavItemName : item.title
      if (typeof str === 'string' && str.startsWith('UI.')) {
        str = this.$t(str)
      }
      return str
    },
    isActive(path) {
      return path === this.$route.path
    },
    resolveCloseTarget(delItem, index) {
      // 详情页优先回到父列表标签（若仍打开）
      const parentPath = delItem.parentPath
        || (this.$route.path === delItem.path && this.$route.meta && this.$route.meta.parentPath)
        || ''
      if (parentPath) {
        const parentTag = this.tagsList.find((t) => t.path === parentPath)
        if (parentTag) return parentTag
      }
      return this.tagsList[index] ? this.tagsList[index] : this.tagsList[index - 1]
    },
    closeTags(index) {
      const delItem = this.tagsList.splice(index, 1)[0]
      const item = this.resolveCloseTarget(delItem, index)
      if (item) {
        delItem.path === this.$route.path && this.$router.push(item.fullPath || item.path)
      } else {
        this.tagsList = [{
          fullPath: "/home",
          name: "home",
          path: "/home",
          title: 'UI.首页'
        }]
        this.$router.push('/home')
      }
      bus.$emit('tags', this.tagsList)
    },
    closeAll() {
      this.tagsList = [{
        fullPath: "/home",
        name: "home",
        path: "/home",
        title: 'UI.首页'
      }]
      bus.$emit('tags', this.tagsList)
      this.$router.push('/home')
    },
    closeOther() {
      const curItem = this.tagsList.filter(item => {
        return item.path === this.$route.path
      })
      this.tagsList = curItem
      bus.$emit('tags', this.tagsList)
    },
    reloadPage(clearPath, params) {
      let oldTagList = [...this.tagsList]
      let path = clearPath ? clearPath : this.$route.path
      let clearFullPath = "";
      if (!clearPath) {
        let query = this.$route.query
        params = query
      }
      if (params && Object.values(params).length > 0) {
        clearFullPath = path + this.addQueryString(params)
      }
      let index
      for (let i = 0; i < oldTagList.length; i++) {
        if (oldTagList[i].path == path) {
          index = i
          if (clearFullPath) {
            oldTagList[i].fullPath = clearFullPath
          }
        }
      }
      if (index || index == 0) {
        this.tagsList.splice(index, 1)
      }
      this.currentIndex = index
      let self = this
      this.$router.push({ path: '/blankPage' })
      return new Promise((resolve) => {
        setTimeout(function () {
          self.$router.replace({ path: path, query: params })
          self.tagsList = oldTagList
          bus.$emit('tags', oldTagList)
          resolve()
        }, 0)
      })
    },
    addQueryString(params) {
      var str = '';
      for (var Key in params) {
        str += Key + '=' + params[Key] + '&';
      }
      return '?' + str.substr(0, str.length - 1)
    },
    setTags(route) {
      const isExist = this.tagsList.some(item => {
        return item.path === route.path
      })
      if (!isExist) {
        if (route.meta.notShow != true) {
          this.tryTrimOldTag()
          this.tagsList.push({
            title: route.meta.title || 'no-name',
            fullPath: route.fullPath,
            path: route.path,
            name: route.matched[1] ? route.matched[1].components.default.name : "",
            parentPath: (route.meta && route.meta.parentPath) || '',
          })
          this.$nextTick(() => {
            this.tryTrimOldTag()
            bus.$emit('tags', this.tagsList)
          })
          return
        }
      }
      bus.$emit('tags', this.tagsList)
    },
    getTagsContentWidth() {
      const ul = this.$refs.headerTagsUl
      if (!ul) {
        return 0
      }
      return ul.offsetWidth
    },
    tryTrimOldTag() {
      const container = this.$refs.headerTags
      if (!container || this.tagsList.length <= 1) {
        return
      }
      const available = container.clientWidth
      const contentWidth = this.getTagsContentWidth()
      if (available <= 0 || contentWidth <= 0) {
        return
      }
      if (available <= contentWidth + 150) {
        this.tagsList.shift()
      }
    },
  },
  computed: {
    showTags() {
      return this.tagsList.length > 0
    },
  },
  watch: {
    $route(newValue) {
      this.setTags(newValue)
    },
  },
  created() {
    if (this.$store.state.navigation) {
      this.navigation = JSON.parse(this.$store.state.navigation)
    }
    this.setTags(this.$route)
    bus.$on('close_current_tags', (prePath) => {
      for (let i = 0, len = this.tagsList.length; i < len; i++) {
        const item = this.tagsList[i]
        if (item.path === this.$route.path) {
          const targetPath = prePath
            || item.parentPath
            || (this.$route.meta && this.$route.meta.parentPath)
            || ''
          const parentExists = targetPath && this.tagsList.some((t, idx) => idx !== i && t.path === targetPath)
          if (parentExists) {
            this.$router.push(targetPath)
          } else if (i < len - 1) {
            this.$router.push(this.tagsList[i + 1].path)
          } else if (i > 0) {
            this.$router.push(this.tagsList[i - 1].path)
          } else {
            this.$router.push('/home')
          }
          this.tagsList.splice(i, 1)
          bus.$emit('tags', this.tagsList)
          break
        }
      }
    })
  },
}
</script>

<style scoped>
.header-tags {
  flex: 1;
  min-width: 0;
  height: 100%;
  overflow: hidden;
}

.header-tags-ul {
  display: inline-flex;
  align-items: center;
  flex-wrap: nowrap;
  width: max-content;
  max-width: none;
  height: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
  box-sizing: border-box;
  vertical-align: top;
}

.tags-li {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  margin: 0 4px;
  font-size: 13px;
  cursor: pointer;
  height: 28px;
  line-height: 28px;
  background: transparent;
  padding: 0 8px 0 12px;
  border-radius: 6px;
  color: #606266;
  border: 1px solid transparent;
  transition: all 0.2s ease-in;
}

.tags-li:not(.active):hover {
  background: #f5f7fa;
  border-color: #e4e7ed;
}

.tags-li.active {
  background: var(--color-nav-active-bg);
  /* border-color: #b3d8ff; */
  color: var(--color-theme1);
}

.tags-li-title {
  max-width: 120px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  margin-right: 4px;
  color: inherit;
  text-decoration: none;
}

.tags-li-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  font-size: 12px;
  color: #909399;
}

.tags-li-icon:hover {
  background: rgba(0, 0, 0, 0.06);
  color: #606266;
}

.tags-li.active .tags-li-icon {
  color: var(--color-theme1);
}
</style>
