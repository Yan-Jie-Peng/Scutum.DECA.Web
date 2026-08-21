<template>
  <div v-dialogDrag>
    <div class="container qa-exchange">
      <SearchToolbar
        :title="$t('UI.Q&A知识库')"
        :showQuick="true"
        :showQuery="false"
        v-model:quickValue="keyword"
        quickPlaceholder="UI.搜索问题内容"
        @quick-apply="refreshSearch"
        @refresh="refreshSearch"
      >
        <template #actions>
          <el-button
            class="search-toolbar-query-btn"
            type="primary"
            plain
            @click="refreshSearch"
          >
            {{ $t('UI.查询') }}
          </el-button>
          <el-button
            class="add-action-btn"
            :disabled="DisabledBtn(suffix + 'Add')"
            @click="openCreate"
          >
            {{ $t('UI.发布问题') }}
          </el-button>
        </template>
      </SearchToolbar>

      <div class="qa-list" v-loading="loading" :style="{ height: listHeight + 'px' }">
        <el-empty
          v-if="!loading && !list.length"
          :description="$t('UI.暂无问题，点击上方发布问题')"
        />
        <QuestionCard
          v-for="item in list"
          :key="item.QuestionId"
          :question="item"
          :suffix="suffix"
          @delete="onDeleteQuestion"
        />
      </div>

      <div class="pagination">
        <el-pagination
          :current-page="pageIndex"
          :page-sizes="[20, 30, 40, 50]"
          :page-size="pageSize"
          :total="totalCount"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <el-dialog
      v-model="createVisible"
      :title="$t('UI.发布问题')"
      width="640px"
      :close-on-click-modal="false"
      destroy-on-close
      @closed="onCreateClosed"
    >
      <PostComposer ref="composer" :content-placeholder="$t('UI.请输入问题内容')" />
      <template #footer>
        <span class="dialog-footer">
          <el-button
            type="info"
            :loading="submitting"
            class="dialog-footer-sure"
            @click="submitCreate"
          >
            {{ $t('UI.确定') }}
          </el-button>
          <el-button class="dialog-footer-cancel" @click="createVisible = false">
            {{ $t('UI.取消') }}
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import SearchToolbar from '@/components/common/SearchToolbar.vue'
import QuestionCard from './components/QuestionCard.vue'
import PostComposer from './components/PostComposer.vue'
import { getQuestionList, createQuestion, disableQuestionById } from './api/qaQuestionApi'

export default {
  name: 'QaQuestion',
  components: { SearchToolbar, QuestionCard, PostComposer },
  data() {
    return {
      suffix: 'SYS.Question.',
      loading: false,
      submitting: false,
      keyword: '',
      list: [],
      totalCount: 0,
      pageIndex: 1,
      pageSize: 20,
      createVisible: false
    }
  },
  computed: {
    listHeight() {
      return Math.max(this.$store.state.maxTableHeight || 400, 240)
    }
  },
  created() {
    this.getList()
  },
  methods: {
    refreshSearch() {
      this.pageIndex = 1
      this.getList()
    },
    handleSizeChange(val) {
      this.pageSize = val
      this.pageIndex = 1
      this.getList()
    },
    handleCurrentChange(val) {
      this.pageIndex = val
      this.getList()
    },
    getList() {
      this.loading = true
      getQuestionList(this, {
        PageIndex: this.pageIndex,
        PageSize: this.pageSize,
        Keyword: this.keyword
      })
        .then(res => {
          this.loading = false
          if (res.status == 200) {
            this.totalCount = (res.data && res.data.TotalCount) || 0
            this.list = (res.data && res.data.Collection) || []
          } else {
            this.$message.error(this.resMessage(res) || this.$t('UI.加载失败'))
          }
        })
        .catch(() => {
          this.loading = false
          this.$message.error(this.$t('UI.加载失败'))
        })
    },
    openCreate() {
      this.createVisible = true
    },
    onCreateClosed() {
      if (this.$refs.composer) this.$refs.composer.reset()
    },
    submitCreate() {
      const composer = this.$refs.composer
      if (!composer || !composer.validate()) return
      this.submitting = true
      createQuestion(this, composer.getPayload())
        .then(res => {
          this.submitting = false
          if (res.status == 200) {
            this.$message.success(this.$t('UI.发布成功'))
            this.createVisible = false
            this.refreshSearch()
          } else {
            this.$message.error(this.resMessage(res) || this.$t('UI.操作失败'))
          }
        })
        .catch(() => {
          this.submitting = false
          this.$message.error(this.$t('UI.操作失败'))
        })
    },
    onDeleteQuestion(row) {
      const doc = this
      doc.$confirmMsg(function () {
        disableQuestionById(doc, row.QuestionId).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.删除成功'))
            doc.getList()
          } else {
            doc.$message.error(doc.resMessage(res) || doc.$t('UI.操作失败'))
          }
        })
      })
    }
  }
}
</script>

<style scoped>
.qa-exchange .qa-list {
  overflow: auto;
  padding: 8px 0 0;
}
</style>
