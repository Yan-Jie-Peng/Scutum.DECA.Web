<template>
  <div class="question-card">
    <div class="card-head" v-if="canDelete">
      <span class="del-text" @click="$emit('delete', question)">{{ $t('UI.删除') }}</span>
    </div>

    <div class="card-body">
      <div ref="measureEl" class="content measure-hidden" aria-hidden="true"></div>

      <div ref="contentEl" class="content">
        <template v-if="!expanded && needClamp">
          <span>{{ truncatedText }}</span
          ><span class="read-more" @click.stop="toggleExpand"
            >...{{ $t('UI.阅读全文') }}<el-icon class="read-more-icon"><ArrowDown /></el-icon
          ></span>
        </template>
        <template v-else>
          <span class="full-text">{{ question.QuestionDescription }}</span
          ><span v-if="needClamp" class="collapse-link" @click.stop="toggleExpand"
            >{{ $t('UI.收起') }}<el-icon class="read-more-icon"><ArrowUp /></el-icon
          ></span>
        </template>
      </div>

      <div class="publish-meta">
        <span>{{ question.CreateUserName }}</span>
        <span class="meta-sep">·</span>
        <span>{{ $t('UI.发布于') }} {{ formatDateTime(question.CreateAt) }}</span>
      </div>

      <div v-if="imageList.length" class="image-grid">
        <el-image
          v-for="(url, idx) in imageList"
          :key="idx"
          :src="url"
          :preview-src-list="imageList"
          :initial-index="idx"
          fit="cover"
          class="thumb"
        />
      </div>
    </div>

    <div class="card-foot">
      <span class="reply-stat" @click="onToggleReplies">
        <i class="scutumfont scutum-liaotian foot-icon"></i>
        <span class="reply-num">{{ replyCount }}</span>
      </span>
      <span class="like-stat" :class="{ liked: liked }" @click="onToggleLike">
        <i class="scutumfont scutum-xihuan foot-icon"></i>
        <span class="like-num">{{ likeCount }}</span>
      </span>
    </div>

    <ReplyPanel
      v-show="showReplies"
      ref="replyPanel"
      :question-id="question.QuestionId"
      :answers="question.Answer"
      :suffix="suffix"
      @answers-change="onAnswersChange"
    />
  </div>
</template>

<script>
import { ArrowDown, ArrowUp } from '@element-plus/icons-vue'
import ReplyPanel from './ReplyPanel.vue'
import {
  toggleQuestionAttend,
  isAttended,
  canDeleteByCreateBy,
  formatDateTime
} from '../api/qaQuestionApi'

const LINE_COUNT = 2

export default {
  name: 'QuestionCard',
  components: { ReplyPanel, ArrowDown, ArrowUp },
  props: {
    question: { type: Object, required: true },
    suffix: { type: String, default: 'SYS.Question.' }
  },
  emits: ['delete'],
  data() {
    return {
      expanded: false,
      needClamp: false,
      truncatedText: '',
      showReplies: true
    }
  },
  computed: {
    imageList() {
      return (this.question.Attachment || [])
        .map(a => this.resolveUrl(a.ServerPath))
        .filter(Boolean)
    },
    replyCount() {
      return (this.question.Answer || []).filter(a => !a.IsDelete).length
    },
    likeCount() {
      return (this.question.QuestionAttention || []).length
    },
    liked() {
      return isAttended(this.question, this.$store.state.UserId)
    },
    canDelete() {
      return canDeleteByCreateBy(this.question.CreateBy, this.$store.state.UserId)
    }
  },
  watch: {
    'question.QuestionDescription'() {
      this.$nextTick(() => this.recomputeClamp())
    },
    'question.QuestionId'() {
      this.expanded = false
      this.showReplies = true
      this.$nextTick(() => this.recomputeClamp())
    }
  },
  mounted() {
    this.$nextTick(() => this.recomputeClamp())
    this._onResize = () => this.recomputeClamp()
    window.addEventListener('resize', this._onResize)
  },
  beforeUnmount() {
    window.removeEventListener('resize', this._onResize)
  },
  methods: {
    formatDateTime,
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
    getLineHeight(el) {
      const lh = parseFloat(window.getComputedStyle(el).lineHeight)
      return !Number.isNaN(lh) && lh > 0 ? lh : 22.4
    },
    recomputeClamp() {
      if (this.expanded) {
        this.needClamp = true
        return
      }
      const measure = this.$refs.measureEl
      const content = this.$refs.contentEl
      if (!measure || !content) return

      const full = this.question.QuestionDescription || ''
      const width = content.clientWidth
      if (!width) return

      measure.style.width = width + 'px'
      measure.textContent = full
      const lineHeight = this.getLineHeight(measure)
      const maxHeight = lineHeight * LINE_COUNT + 1

      if (measure.scrollHeight <= maxHeight) {
        this.needClamp = false
        this.truncatedText = full
        return
      }

      this.needClamp = true
      const suffix = '...' + this.$t('UI.阅读全文')
      const suffixPad = suffix + '∨'
      let low = 0
      let high = full.length
      let best = 0
      while (low <= high) {
        const mid = (low + high) >> 1
        measure.textContent = full.slice(0, mid) + suffixPad
        if (measure.scrollHeight <= maxHeight) {
          best = mid
          low = mid + 1
        } else {
          high = mid - 1
        }
      }
      let cut = best
      while (cut > 0 && /\s/.test(full[cut - 1])) cut -= 1
      this.truncatedText = full.slice(0, cut)
    },
    toggleExpand() {
      this.expanded = !this.expanded
      this.$nextTick(() => {
        if (!this.expanded) this.recomputeClamp()
        else this.needClamp = true
      })
    },
    onToggleReplies() {
      this.showReplies = !this.showReplies
    },
    onAnswersChange(answers) {
      this.question.Answer = answers || []
    },
    onToggleLike() {
      if (this._likeLoading) return
      this._likeLoading = true
      toggleQuestionAttend(this, this.question)
        .then(res => {
          this._likeLoading = false
          if (res.status != 200) {
            this.$message.error((res.data && res.data.Message) || this.$t('UI.操作失败'))
          }
        })
        .catch(() => {
          this._likeLoading = false
          this.$message.error(this.$t('UI.操作失败'))
        })
    }
  }
}
</script>

<style scoped>
.question-card {
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  padding: 14px 16px;
  margin-bottom: 12px;
}
.card-head {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 4px;
  font-size: 13px;
}
.del-text {
  color: #909399;
  cursor: pointer;
  user-select: none;
  outline: none;
}
.del-text:hover {
  color: #de1c31;
}
.card-body {
  position: relative;
}
.content {
  font-size: 15px;
  line-height: 1.6;
  color: #303133;
  font-weight: 600;
  word-break: break-word;
  white-space: pre-wrap;
}
.measure-hidden {
  position: absolute;
  visibility: hidden;
  pointer-events: none;
  z-index: -1;
  height: auto;
  overflow: visible;
  white-space: pre-wrap;
  font-weight: 600;
}
.full-text {
  white-space: pre-wrap;
}
.read-more,
.collapse-link {
  display: inline;
  color: #409eff;
  font-size: 14px;
  font-weight: normal;
  font-style: italic;
  line-height: 1.6;
  cursor: pointer;
  user-select: none;
  white-space: nowrap;
}
.read-more:hover,
.collapse-link:hover {
  opacity: 0.85;
}
.read-more-icon {
  display: inline-flex;
  vertical-align: -2px;
  font-size: 12px;
  margin-left: 1px;
}
.publish-meta {
  margin-top: 6px;
  font-size: 13px;
  line-height: 1.5;
  color: #8590a6;
}
.meta-sep {
  margin: 0 6px;
}
.image-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}
.thumb {
  width: 96px;
  height: 96px;
  border-radius: 8px;
  overflow: hidden;
}
.card-foot {
  margin-top: 8px;
  border-top: 1px solid #f2f2f2;
  padding-top: 14px;
  display: flex;
  align-items: center;
  gap: 36px;
}
.reply-stat,
.like-stat {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #909399;
  cursor: pointer;
  user-select: none;
  font-size: 14px;
}
.foot-icon {
  font-size: 15px;
  line-height: 1;
}
.reply-stat:hover,
.like-stat:hover {
  color: #606266;
}
.like-stat.liked .foot-icon,
.like-stat.liked:hover .foot-icon {
  color: #de1c31;
}
.reply-num,
.like-num {
  line-height: 1;
  color: #909399;
}
</style>
