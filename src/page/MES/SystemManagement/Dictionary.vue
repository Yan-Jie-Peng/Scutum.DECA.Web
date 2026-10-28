<template>
  <div v-dialogDrag>
    <div class="container container1" v-loading="loading">
      <div class="pane-layout">
        <div class="left-panel">
          <SearchToolbar :title="$t('UI.字典分类列表')" :show-quick="false" :show-query="false" :show-refresh="false">
            <template #actions>
              <el-button class="add-action-btn" @click="addDetail" :disabled="DisabledBtn(suffix + 'Add')">
                {{ $t('UI.添加分类') }}
              </el-button>
            </template>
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
                <span class="btn-con">
                  <el-button
                    icon="el-icon-edit-outline"
                    size="small"
                    @click.stop="handleEdit(node.data)"
                    :disabled="DisabledBtn(suffix + 'Edit')"
                  />
                  <el-button
                    icon="el-icon-delete"
                    size="small"
                    @click.stop="deleteRow(node.data)"
                    :disabled="DisabledBtn(suffix + 'Delete')"
                  />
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

    <el-dialog
      class="dialog-mini"
      :append-to-body="false"
      :title="$t('UI.字典分类')"
      v-model="editVisible"
      :close-on-click-modal="false"
    >
      <el-form ref="formData" :model="formData" label-width="120px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.字典分类编码')" prop="DictionaryIndexCode">
              <el-input v-model="formData.DictionaryIndexCode" :placeholder="$t('UI.输入文本')" maxlength="50" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.字典分类名称')" prop="DictionaryIndexName">
              <el-input v-model="formData.DictionaryIndexName" :placeholder="$t('UI.输入文本')" maxlength="50" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="handleSave" :loading="edit_loading" class="dialog-footer-sure">
            {{ $t('UI.确定') }}
          </el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>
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
      editVisible: false,
      edit_loading: false,
      classItems: [],
      DictionaryIndexId: '',
      currentNodeKey: '',
      formData: {},
      ruleForm: {
        DictionaryIndexCode: [
          { required: true, message: this.$t('UI.请输入字典分类编码'), trigger: 'change' }
        ],
        DictionaryIndexName: [
          { required: true, message: this.$t('UI.请输入字典分类名称'), trigger: 'change' }
        ]
      }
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
            const stillExists = doc.currentNodeKey
              && doc.classItems.some(item => String(item.DictionaryIndexId) === String(doc.currentNodeKey))
            if (!stillExists) {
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
    },
    addDetail() {
      this.editVisible = true
      this.edit_loading = false
      this.$nextTick(() => {
        this.formData = {
          DictionaryIndexCode: '',
          DictionaryIndexName: ''
        }
        this.$refs.formData && this.$refs.formData.resetFields()
      })
    },
    handleEdit(row) {
      this.editVisible = true
      this.edit_loading = false
      this.$nextTick(() => {
        this.formData = {
          DictionaryIndexId: row.DictionaryIndexId,
          DictionaryIndexCode: row.DictionaryIndexCode,
          DictionaryIndexName: row.DictionaryIndexName
        }
      })
    },
    deleteRow(row) {
      const doc = this
      doc.$confirmMsg(() => {
        if (!row.DictionaryIndexId) return
        doc.$http.get('/api/SystemMgmt/DeleteDictionaryIndexById', { id: row.DictionaryIndexId }).then((res) => {
          if (res.status === 200) {
            doc.$message.success(doc.$t('UI.删除成功'))
            if (String(doc.currentNodeKey) === String(row.DictionaryIndexId)) {
              doc.currentNodeKey = ''
              doc.DictionaryIndexId = ''
            }
            doc.loadDictionaryIndex()
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      })
    },
    handleSave() {
      this.$refs.formData.validate((valid) => {
        if (!valid) return
        if (this.edit_loading) return
        const doc = this
        const url = doc.formData.DictionaryIndexId
          ? '/api/SystemMgmt/UpdateDictionaryIndex'
          : '/api/SystemMgmt/CreateDictionaryIndex'
        const payload = {
          DictionaryIndexId: doc.formData.DictionaryIndexId || 0,
          DictionaryIndexCode: doc.formData.DictionaryIndexCode,
          DictionaryIndexName: doc.formData.DictionaryIndexName
        }
        doc.edit_loading = true
        doc.$http.post(url, JSON.stringify(payload)).then((res) => {
          doc.edit_loading = false
          if (res.status === 200) {
            doc.$message.success(doc.$t('UI.保存成功'))
            doc.editVisible = false
            doc.loadDictionaryIndex()
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        }).catch(() => {
          doc.edit_loading = false
        })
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
