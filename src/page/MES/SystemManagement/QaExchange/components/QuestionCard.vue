<template>
  <div class="question-card">
    <div class="card-head">
      <span class="author">{{ question.CreatorName }}</span>
      <el-button
        v-if="question.CanDelete && !DisabledBtn(suffix + 'Delete')"
        text
        type="danger"
        class="del-btn"
        @click="$emit('delete', question)"
      >
        {{ $t('UI.删除') }}
      </el-button>
    </div>

    <div class="card-body">
      <!-- 隐藏测量节点：用于计算是否超两行及截断长度 -->
      <div ref="measureEl" class="content measure-hidden" aria-hidden="true"></div>

      <div ref="contentEl" class="content">
        <template v-if="!expanded && needClamp">
          <span>{{ truncatedText }}</span><span
            class="read-more"
            @click.stop="toggleExpand"
          >...{{ $t('UI.阅读全文') }}<el-icon class="read-more-icon"><ArrowDown /></el-icon></span>
        </template>
        <template v-else>
          <span class="full-text">{{ question.Content }}</span><span
            v-if="needClamp"
            class="collapse-link"
            @click.stop="toggleExpand"
          >{{ $t('UI.收起') }}<el-icon class="read-more-icon"><ArrowUp /></el-icon></span>
        </template>
      </div>

      <div class="publish-meta">
        {{ $t('UI.发布于') }} {{ question.CreatedTime }}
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
        <el-icon :size="18"><ChatDotRound /></el-icon>
        <span class="reply-num">{{ question.ReplyCount || 0 }}</span>
      </span>
    </div>

    <ReplyPanel
      v-if="showReplies"
      :question-id="question.Id"
      :suffix="suffix"
      @reply-count-change="$emit('reply-count-change', $event)"
    />
  </div>
</template>

<script>
import { ChatDotRound, ArrowDown, ArrowUp } from '@element-plus/icons-vue'
import ReplyPanel from './ReplyPanel.vue'

const LINE_COUNT = 2

export default {
  name: 'QuestionCard',
  components: { ReplyPanel, ChatDotRound, ArrowDown, ArrowUp },
  props: {
    question: {
      type: Object,
      required: true
    },
    suffix: {
      type: String,
      default: 'SYS.QaExchange.'
    }
  },
  emits: ['delete', 'reply-count-change'],
  data() {
    return {
      expanded: false,
      needClamp: false,
      truncatedText: '',
      showReplies: false
    }
  },
  computed: {
    imageList() {
      return (this.question.ImageUrls || []).map(u => this.resolveUrl(u)).filter(Boolean)
    }
  },
  watch: {
    'question.Content'() {
      this.$nextTick(() => this.recomputeClamp())
    },
    'question.Id'() {
      this.expanded = false
      this.showReplies = false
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
      if (!Number.isNaN(lh) && lh > 0) return lh
      return 22.4
    },
    recomputeClamp() {
      if (this.expanded) {
        this.needClamp = true
        return
      }
      const measure = this.$refs.measureEl
      const content = this.$refs.contentEl
      if (!measure || !content) return

      const full = this.question.Content || ''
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
      // 预留箭头宽度，避免末行溢出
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

      // 尽量不在单词/中文中间硬切过多空白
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
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
  font-size: 13px;
  color: #909399;
}
.author {
  color: #303133;
  font-weight: 600;
}
.del-btn {
  margin-left: auto;
}
.card-body {
  position: relative;
}
.content {
  font-size: 14px;
  line-height: 1.6;
  color: #303133;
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
}
.full-text {
  white-space: pre-wrap;
}
.read-more,
.collapse-link {
  display: inline;
  color: #175199;
  font-size: 14px;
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
  padding-top: 8px;
}
.reply-stat {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #909399;
  cursor: pointer;
  user-select: none;
  font-size: 14px;
}
.reply-stat:hover {
  color: #606266;
}
.reply-num {
  line-height: 1;
}
</style>
