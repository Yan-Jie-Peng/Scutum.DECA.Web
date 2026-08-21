<template>
  <div class="reply-panel" v-loading="loading">
    <div v-if="!sortedReplies.length && !loading" class="empty-replies">
      {{ $t('UI.暂无回复') }}
    </div>
    <div v-for="item in sortedReplies" :key="item.AnswerId" class="reply-item">
      <div class="reply-head">
        <span class="author">{{ item.CreateUserName }}</span>
        <span class="time">{{ formatDateTime(item.CreateAt) }}</span>
        <span
          v-if="canDeleteAnswer(item)"
          class="del-text"
          @click="onDelete(item)"
          >{{ $t('UI.删除') }}</span
        >
        <span
          v-if="!item.IsStandardAnswer && canStandard"
          class="pin-action pin-set"
          @click="onPin(item, true)"
          >{{ $t('UI.精选') }}</span
        >
        <span
          v-if="item.IsStandardAnswer"
          class="pin-action pin-status"
          :class="{ 'can-unpin': canStandard }"
          @click="canStandard && onPin(item, false)"
        >
          <span class="pin-label-pinned">{{ $t('UI.已精选') }}</span>
          <span v-if="canStandard" class="pin-label-unpin">{{ $t('UI.取消精选') }}</span>
        </span>
      </div>
      <div v-if="item.AnswerContent" class="reply-content">{{ item.AnswerContent }}</div>
      <div v-if="(item.Attachment || []).length" class="attach-list">
        <a
          v-for="(file, idx) in item.Attachment"
          :key="idx"
          class="attach-link"
          :href="resolveUrl(file.ServerPath)"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ displayFileName(file) }}
        </a>
      </div>
    </div>

    <div v-if="!DisabledBtn(suffix + 'Add')" class="reply-composer">
      <div v-show="!composerExpanded" class="composer-collapsed" @click="openComposer">
        {{ $t('UI.写回复…') }}
      </div>
      <div v-show="composerExpanded" ref="composerWrap" class="composer-expanded">
        <div class="composer-title">{{ $t('UI.回复：') }}</div>
        <PostComposer
          ref="composer"
          mode="attachment"
          :rows="3"
          :content-placeholder="$t('UI.请输入回复内容')"
        >
          <template #actions>
            <el-button
              type="info"
              class="dialog-footer-sure"
              :loading="submitting"
              @click="submitReply"
            >
              {{ $t('UI.发表回复') }}
            </el-button>
          </template>
        </PostComposer>
      </div>
    </div>
  </div>
</template>

<script>
import PostComposer from './PostComposer.vue'
import {
  getQuestionById,
  createAnswer,
  deleteAnswerById,
  setAnswerStandard,
  sortAnswers,
  canDeleteByCreateBy,
  formatDateTime
} from '../api/qaQuestionApi'

export default {
  name: 'ReplyPanel',
  components: { PostComposer },
  props: {
    questionId: { type: [Number, String], required: true },
    answers: { type: Array, default: () => [] },
    suffix: { type: String, default: 'SYS.Question.' }
  },
  emits: ['answers-change'],
  data() {
    return {
      loading: false,
      submitting: false,
      localAnswers: [],
      composerExpanded: false
    }
  },
  computed: {
    canStandard() {
      return !this.DisabledBtn(this.suffix + 'Standard')
    },
    sortedReplies() {
      return sortAnswers((this.localAnswers || []).filter(a => !a.IsDelete))
    }
  },
  watch: {
    composerExpanded(val) {
      if (val) this.bindOutsideClick()
      else this.unbindOutsideClick()
    },
    answers: {
      immediate: true,
      deep: true,
      handler(val) {
        this.localAnswers = Array.isArray(val) ? [...val] : []
      }
    },
    questionId() {
      this.composerExpanded = false
      this.unbindOutsideClick()
    }
  },
  beforeUnmount() {
    this.unbindOutsideClick()
  },
  methods: {
    formatDateTime,
    canDeleteAnswer(item) {
      return canDeleteByCreateBy(item.CreateBy, this.$store.state.UserId)
    },
    displayFileName(file) {
      if (!file) return this.$t('UI.附件')
      const name = file.FileName || ''
      const type = file.FileType || ''
      if (name && type && !name.includes('.')) return name + type
      return name || this.$t('UI.附件')
    },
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
    openComposer() {
      this.composerExpanded = true
      this.$nextTick(() => {
        const composer = this.$refs.composer
        if (composer && composer.focusInput) composer.focusInput()
      })
    },
    bindOutsideClick() {
      this.unbindOutsideClick()
      this._onOutsideClick = e => {
        if (!this.composerExpanded || this.submitting) return
        const wrap = this.$refs.composerWrap
        if (!wrap || wrap.contains(e.target)) return
        this.composerExpanded = false
      }
      this.$nextTick(() => {
        document.addEventListener('mousedown', this._onOutsideClick, true)
      })
    },
    unbindOutsideClick() {
      if (this._onOutsideClick) {
        document.removeEventListener('mousedown', this._onOutsideClick, true)
        this._onOutsideClick = null
      }
    },
    applyAnswers(answers) {
      this.localAnswers = answers || []
      this.$emit('answers-change', this.localAnswers)
    },
    refreshAnswers() {
      if (!this.questionId) return Promise.resolve()
      this.loading = true
      return getQuestionById(this, this.questionId)
        .then(res => {
          this.loading = false
          if (res.status == 200 && res.data) {
            this.applyAnswers(res.data.Answer || [])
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
      this.submitting = true
      createAnswer(this, {
        QuestionId: this.questionId,
        ...composer.getPayload()
      })
        .then(res => {
          this.submitting = false
          if (res.status == 200) {
            this.$message.success(this.$t('UI.回复成功'))
            composer.reset()
            this.composerExpanded = false
            this.refreshAnswers()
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
        deleteAnswerById(doc, item.AnswerId).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.删除成功'))
            doc.refreshAnswers()
          } else {
            doc.$message.error((res.data && res.data.Message) || doc.$t('UI.操作失败'))
          }
        })
      })
    },
    onPin(item, pinned) {
      if (!this.canStandard) return
      setAnswerStandard(this, item.AnswerId, pinned)
        .then(res => {
          if (res.status == 200) {
            this.$message.success(pinned ? this.$t('UI.精选成功') : this.$t('UI.已取消精选'))
            this.refreshAnswers()
          } else {
            this.$message.error((res.data && res.data.Message) || this.$t('UI.操作失败'))
          }
        })
        .catch(() => {
          this.$message.error(this.$t('UI.操作失败'))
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
  font-size: 13px;
  color: #909399;
  margin-bottom: 4px;
}
.del-text {
  margin-left: 2px;
  color: #909399;
  cursor: pointer;
  user-select: none;
}
.del-text:hover {
  color: #de1c31;
}
.pin-action {
  margin-left: 2px;
  cursor: pointer;
  user-select: none;
}
.pin-set {
  display: none;
  color: #909399;
}
.reply-item:hover .pin-set {
  display: inline;
}
.pin-set:hover {
  color: #409eff;
}
.pin-status {
  color: #409eff;
  cursor: default;
}
.pin-status.can-unpin {
  cursor: pointer;
}
.pin-label-unpin {
  display: none;
  color: #de1c31;
}
.pin-status.can-unpin:hover .pin-label-pinned {
  display: none;
}
.pin-status.can-unpin:hover .pin-label-unpin {
  display: inline;
}
.reply-content {
  font-size: 15px;
  line-height: 1.5;
  color: #303133;
  white-space: pre-wrap;
  word-break: break-word;
}
.attach-list {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  margin-top: 6px;
}
.attach-link {
  display: inline-block;
  max-width: 100%;
  color: #303133;
  font-size: 13px;
  font-style: italic;
  text-decoration: underline;
  word-break: break-all;
}
.attach-link:hover {
  opacity: 0.85;
}
.reply-composer {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px dashed #dcdfe6;
}
.composer-collapsed {
  height: 36px;
  line-height: 36px;
  padding: 0 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background: #fff;
  color: #c0c4cc;
  font-size: 14px;
  cursor: text;
  user-select: none;
}
.composer-collapsed:hover {
  border-color: #c0c4cc;
}
.composer-title {
  font-size: 13px;
  margin-bottom: 8px;
  color: #606266;
}
</style>
