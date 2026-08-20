<template>
  <div class="reply-panel" v-loading="loading">
    <div v-if="!replies.length && !loading" class="empty-replies">
      {{ $t('UI.暂无回复') }}
    </div>
    <div v-for="item in replies" :key="item.Id" class="reply-item">
      <div class="reply-head">
        <span class="author">{{ item.CreatorName }}</span>
        <span class="time">{{ item.CreatedTime }}</span>
        <el-button
          v-if="item.CanDelete && !DisabledBtn(suffix + 'Delete')"
          text
          type="danger"
          class="del-btn"
          @click="onDelete(item)"
        >
          {{ $t('UI.删除') }}
        </el-button>
      </div>
      <div v-if="item.Content" class="reply-content">{{ item.Content }}</div>
      <div v-if="(item.ImageUrls || []).length" class="image-grid">
        <el-image
          v-for="(url, idx) in resolveList(item.ImageUrls)"
          :key="idx"
          :src="url"
          :preview-src-list="resolveList(item.ImageUrls)"
          :initial-index="idx"
          fit="cover"
          class="thumb"
        />
      </div>
    </div>

    <div v-if="!DisabledBtn(suffix + 'Reply')" class="reply-composer">
      <div class="composer-title">{{ $t('UI.回复：') }}</div>
      <PostComposer
        ref="composer"
        :allow-empty-content="true"
        :content-placeholder="$t('UI.请输入回复内容')"
      />
      <div class="composer-actions">
        <el-button type="info" class="dialog-footer-sure" :loading="submitting" @click="submitReply">
          {{ $t('UI.发表回复') }}
        </el-button>
      </div>
    </div>
  </div>
</template>

<script>
import PostComposer from './PostComposer.vue'
import { getReplyList, createReply, deleteReplyById } from '../api/qaExchangeApi'

export default {
  name: 'ReplyPanel',
  components: { PostComposer },
  props: {
    questionId: {
      type: String,
      required: true
    },
    suffix: {
      type: String,
      default: 'SYS.QaExchange.'
    }
  },
  emits: ['reply-count-change'],
  data() {
    return {
      loading: false,
      submitting: false,
      replies: [],
      totalCount: 0
    }
  },
  watch: {
    questionId: {
      immediate: true,
      handler() {
        this.loadReplies()
      }
    }
  },
  methods: {
    resolveUrl(url) {
      if (!url) return ''
      if (
        url.startsWith('blob:') ||
        url.startsWith('http://') ||
        url.startsWith('https://') ||
        url.startsWith('data:')
      ) {
        return url
      }
      return this.$getPathByServerPath(url)
    },
    resolveList(list) {
      return (list || []).map(u => this.resolveUrl(u)).filter(Boolean)
    },
    loadReplies() {
      if (!this.questionId) return
      this.loading = true
      getReplyList(this, {
        QuestionId: this.questionId,
        PageIndex: 1,
        PageSize: 200
      })
        .then(res => {
          this.loading = false
          if (res.status == 200) {
            this.totalCount = res.data.TotalCount || 0
            this.replies = res.data.Items || []
            this.$emit('reply-count-change', this.totalCount)
          } else {
            this.$message.error((res.data && res.data.Message) || this.$t('UI.加载失败'))
          }
        })
        .catch(() => {
          this.loading = false
          this.$message.error(this.$t('UI.加载失败'))
        })
    },
    submitReply() {
      const composer = this.$refs.composer
      if (!composer || !composer.validate()) return
      const payload = {
        QuestionId: this.questionId,
        ...composer.getPayload()
      }
      this.submitting = true
      createReply(this, payload)
        .then(res => {
          this.submitting = false
          if (res.status == 200) {
            this.$message.success(this.$t('UI.回复成功'))
            composer.reset()
            this.loadReplies()
          } else {
            this.$message.error((res.data && res.data.Message) || this.$t('UI.操作失败'))
          }
        })
        .catch(() => {
          this.submitting = false
          this.$message.error(this.$t('UI.操作失败'))
        })
    },
    onDelete(item) {
      const doc = this
      doc.$confirmMsg(function () {
        deleteReplyById(doc, item.Id).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.删除成功'))
            doc.loadReplies()
          } else {
            doc.$message.error((res.data && res.data.Message) || doc.$t('UI.操作失败'))
          }
        })
      })
    }
  }
}
</script>

<style scoped>
.reply-panel {
  margin-top: 10px;
  padding: 12px;
  background: #fafafa;
  border-radius: 4px;
}
.empty-replies {
  color: #909399;
  font-size: 13px;
  margin-bottom: 8px;
}
.reply-item {
  padding: 10px 0;
  border-bottom: 1px solid #ebeef5;
}
.reply-item:last-of-type {
  border-bottom: none;
}
.reply-head {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
}
.author {
  color: #606266;
  font-weight: 600;
}
.del-btn {
  margin-left: auto;
}
.reply-content {
  font-size: 13px;
  line-height: 1.5;
  color: #303133;
  white-space: pre-wrap;
  word-break: break-word;
}
.image-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}
.thumb {
  width: 96px;
  height: 96px;
  border-radius: 8px;
  overflow: hidden;
}
.reply-composer {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px dashed #dcdfe6;
}
.composer-title {
  font-size: 13px;
  margin-bottom: 8px;
  color: #606266;
}
.composer-actions {
  margin-top: 10px;
  text-align: right;
}
</style>
