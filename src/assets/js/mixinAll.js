// import { createApp } from 'vue'
import { ArrowRight } from '@element-plus/icons-vue'
const moreSearchMixin = {
  data() {
    return {
      ArrowRight: ArrowRight,
      // maxTableHeight: window.innerHeight - 240,

      showMoreSearch: false
    }
  },

  methods: {
    hiddenTips() {
      let container = document.querySelector('.container')
      let tableMain = document.querySelector('.table-main')
      this.$store.commit("setMaxTableHeight", window.innerHeight - 240 + 60);
      tableMain.style.height = this.$store.state.maxTableHeight + 'px'
      container.style.height = container.offsetHeight + 60 + 'px'
    },

    setShowMore(n) {
      if (n == -1) {//传入-1的时候，隐藏
        this.showMoreSearch = false
      } else {
        this.showMoreSearch = !this.showMoreSearch

      }
      let maxTableHeight0 = window.innerHeight - 240

      let tipsContainer = document.querySelector(".tips-container")
      if (tipsContainer) {
        maxTableHeight0 = window.innerHeight - 240 - tipsContainer.offsetHeight

      }
      this.$nextTick(function () {
        let tSearchContainerMore = document.querySelector('.t-search-container-more')
        let tableMain = document.querySelector('.table-main')
        let elTable = tableMain.querySelector(".el-table")
        let elTableInnerWrapper = tableMain.querySelector(".el-table__inner-wrapper")

        console.log(tableMain)
        console.log(elTable)
        if (this.showMoreSearch) {
          // this.$store.commit("setMaxTableHeight", maxTableHeight0 - tSearchContainerMore.offsetHeight - 12);
          if (tableMain && elTable) {
            tableMain.style.height = maxTableHeight0 - tSearchContainerMore.offsetHeight - 12 + 'px'
            tableMain.style.maxHeight = maxTableHeight0 - tSearchContainerMore.offsetHeight - 12 + 'px'
            elTable.style.height = maxTableHeight0 - tSearchContainerMore.offsetHeight - 12 + 'px'
            elTable.style.maxHeight = maxTableHeight0 - tSearchContainerMore.offsetHeight - 12 + 'px'
          }
          if (elTableInnerWrapper) {
            elTableInnerWrapper.style.height = maxTableHeight0 - tSearchContainerMore.offsetHeight - 12 + 'px'
            elTableInnerWrapper.style.maxHeight = maxTableHeight0 - tSearchContainerMore.offsetHeight - 12 + 'px'
          }
        } else {
          // this.$store.commit("setMaxTableHeight", maxTableHeight0 - tSearchContainerMore.offsetHeight);
          if (tableMain && elTable) {
            tableMain.style.height = maxTableHeight0 - tSearchContainerMore.offsetHeight + 'px'
            tableMain.style.maxHeight = maxTableHeight0 - tSearchContainerMore.offsetHeight + 'px'
            elTable.style.height = maxTableHeight0 - tSearchContainerMore.offsetHeight + 'px'
            elTable.style.maxHeight = maxTableHeight0 - tSearchContainerMore.offsetHeight + 'px'
          }
          if (elTableInnerWrapper) {
            elTableInnerWrapper.style.height = maxTableHeight0 - tSearchContainerMore.offsetHeight + 'px'
            elTableInnerWrapper.style.maxHeight = maxTableHeight0 - tSearchContainerMore.offsetHeight + 'px'
          }
        }

        this.$forceUpdate()
      })
    },
  },
  mounted() {
    let tipsContainer = document.querySelector(".tips-container")
    let container = document.querySelector(".container")
    if (tipsContainer) {
      this.$store.commit("setMaxTableHeight", window.innerHeight - 240 - tipsContainer.offsetHeight);
      //   if (container) {
      // container.style.height="calc(100% - 70px)"
      //   }
    } else {
      if (container) {
        container.style.height = "calc(100% - 10px)"
      }
    }
  }
}
export default moreSearchMixin