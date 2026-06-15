<template>
  <div class="tags" v-show="showTags">
    <ul class='tag-ul'>
      <span style="display:inline-block;overflow:auto" class="tag-li-container">
        <li class="tags-li" v-for="(item, index) in tagsList" :class="{ active: isActive(item.path) }" :key="index">
          <router-link :to="item.fullPath" class="tags-li-title">
            {{ getTagName(item) }}
          </router-link>
          <span class="tags-li-icon" v-if="!(item.path=='/home'&&tagsList.length==1)" @click="closeTags(index)"><i class="el-icon-close"></i></span>
        </li>
      </span>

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
    getTagName(item) {
      let arr = this.navigation.filter(a => {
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
    // 关闭单个标签
    closeTags(index) {
      const delItem = this.tagsList.splice(index, 1)[0]
      const item = this.tagsList[index] ? this.tagsList[index] : this.tagsList[index - 1]
      if (item) {
        delItem.path === this.$route.path && this.$router.push(item.path)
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
    // 关闭全部标签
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
    // 关闭其他标签
    closeOther() {
      const curItem = this.tagsList.filter(item => {
        return item.path === this.$route.path
      })
      this.tagsList = curItem
    },
    //重载页面
    reloadPage(clearPath, params) {
      let oldTagList = [...this.tagsList]
      let path = clearPath ? clearPath : this.$route.path
      let clearFullPath = "";
      if (!clearPath) {//重载页面的时候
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
      //return '?' + str.substr(0, str.length -1); 严谨一些
    },
    // 设置标签
    setTags(route) {
      const isExist = this.tagsList.some(item => {
        return item.path === route.path
      })
      if (!isExist) {
        let tagLiContainer = document.querySelector(".tag-li-container")
        let tagUl = document.querySelector(".tag-ul")

        if (tagLiContainer && tagUl) {
          if (tagUl.offsetWidth <= tagLiContainer.offsetWidth + 150) {
            this.tagsList.shift()
            this.$nextTick(function () {
              if (tagUl.offsetWidth <= tagLiContainer.offsetWidth + 150) {
                this.tagsList.shift()
              }
            })
          }
        }
        if (route.meta.notShow != true) {
          this.tagsList.push({
            title: route.meta.title || 'no-name',
            fullPath: route.fullPath,
            path: route.path,
            name: route.matched[1] ? route.matched[1].components.default.name : "",
          })
        }

      }
      bus.$emit('tags', this.tagsList)
    },
    handleTags(command) {
      command === 'other' ? this.closeOther() : command === 'reload' ? this.reloadPage() : this.closeAll()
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
    // 监听关闭当前页面的标签页
    bus.$on('close_current_tags', (prePath) => {

      for (let i = 0, len = this.tagsList.length; i < len; i++) {
        const item = this.tagsList[i]
        if (item.path === this.$route.path) {
          if (prePath) {
            this.$router.push(prePath)
          } else if (i < len - 1) {
            this.$router.push(this.tagsList[i + 1].path)
          } else if (i > 0) {
            this.$router.push(this.tagsList[i - 1].path)
          } else {
            this.$router.push('/home')
          }
          this.tagsList.splice(i, 1)
          break
        }
      }
    })
  },
}
</script>

<style>
.tags {
  position: relative;
  height: 50px;
  overflow: hidden;
  padding: 10px 20px 10px 0px;
  box-sizing: border-box;
}

.tags ul {
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.tags-li {
  float: left;
  margin: 0px 5px 0px 3px;
  font-size: 14px;
  overflow: hidden;
  cursor: pointer;
  height: 30px;
  line-height: 30px;
  background: #fff;
  padding: 0 5px 0 12px;
  vertical-align: middle;
  border-radius:var(--el-inputs-border-radius);
  color: #666;
  -webkit-transition: all 0.3s ease-in;
  -moz-transition: all 0.3s ease-in;
  transition: all 0.3s ease-in;
}

.tags-li:not(.active):hover {
  background: #f8f8f8;
}

.tags-li.active {
  color: #fff;
}

.tags-li-title {
  float: left;
  max-width: 100px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  margin-right: 5px;
  color: #333333;
}

.tags-li.active .tags-li-title {
  color: #fff;
}

.tags-close-box {
  position: absolute;
  right: 0;
  top: 4px;
  box-sizing: border-box;
  padding-top: 1px;
  text-align: center;
  width: 110px;
  height: 30px;
  background: #fff;
  z-index: 10;
}
.tags-li.active {
  background-color: var(--color-theme1);
}
</style>
