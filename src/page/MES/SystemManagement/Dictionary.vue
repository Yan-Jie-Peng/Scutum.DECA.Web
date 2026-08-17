<template>
  <div v-dialogDrag>
    <div class="container container1" v-loading="loading">
      <div class="pane-layout">
        <div class="left-panel">
          <SearchToolbar :title="$t('UI.字典分类列表')" :show-quick="false" :show-query="false" :show-refresh="false">
          </SearchToolbar>
          <el-tree
            class="custom-tree"
            ref="tree"
            :indent="0"
            :data="classItems"
            default-expand-all
            :expand-on-click-node="false"
            :highlight-current="true"
            v-loading="loading"
            :style="{ width: '250px', height: $store.state.maxTableHeight + 48 + 'px', 'box-sizing': 'border-box', overflow: 'auto', 'margin-top': '10px' }"
            node-key="DictionaryIndexId"
            :current-node-key="currentNodeKey"
            @node-click="clickNode"
          >
            <template #default="{ node, data }">
              <span class="custom-tree-node">
                <span class="label-con">
                  <i
                    :class="{
                      'tree-node-icon scutumfont scutum-unfolded-s': !node.expanded && (data.children && data.children.length > 0),
                      'tree-node-icon scutumfont scutum-shrink-s': node.expanded && (data.children && data.children.length > 0),
                      'tree-node-icon': true
                    }"
                    @click.stop="clickIcon(node)"
                  />
                  <span>{{ node.data.DictionaryIndexName || node.data.DictionaryIndexCode }}</span>
                </span>
              </span>
            </template>
          </el-tree>
        </div>
        <div class="right-panel">
          <DictionaryList
            v-if="DictionaryIndexId"
            :DictionaryIndexId="DictionaryIndexId"
            :DictionaryIndexList="classItems"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import DictionaryList from './DictionaryList.vue'

export default {
  name: 'Dictionary',
  components: { DictionaryList },
  data() {
    return {
      suffix: 'SYS.Dictionary.',
      loading: true,
      classItems: [],
      DictionaryIndexId: '',
      currentNodeKey: ''
    }
  },
  mounted() {
    this.loadDictionaryIndex()
  },
  methods: {
    clickIcon(node) {
      node.expanded = !node.expanded
    },
    clickNode(data) {
      this.DictionaryIndexId = ''
      this.$nextTick(() => {
        this.currentNodeKey = data.DictionaryIndexId
        this.DictionaryIndexId = data.DictionaryIndexId
      })
    },
    loadDictionaryIndex() {
      const doc = this
      this.loading = true
      this.$http.get('/api/SystemMgmt/GetDictionaryIndexList').then((res) => {
        doc.loading = false
        if (res.status === 200) {
          const list = Array.isArray(res.data) ? res.data : ((res.data && res.data.Collection) || [])
          doc.classItems = list
          if (doc.classItems.length > 0) {
            if (!doc.currentNodeKey) {
              doc.currentNodeKey = doc.classItems[0].DictionaryIndexId
              doc.DictionaryIndexId = doc.classItems[0].DictionaryIndexId
            }
            doc.$nextTick(() => {
              doc.$refs.tree && doc.$refs.tree.setCurrentKey(doc.currentNodeKey)
            })
          } else {
            doc.DictionaryIndexId = ''
            doc.currentNodeKey = ''
          }
        } else {
          doc.$message.error(doc.resMessage(res))
        }
      }).catch(() => {
        doc.loading = false
      })
    }
  }
}
</script>

<style scoped>
.custom-tree-node {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  padding-right: 8px;
  width: 100%;
  overflow: hidden;
}
.label-con {
  display: flex;
  align-items: center;
  overflow: hidden;
  flex: 1;
}
.label-con > span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
