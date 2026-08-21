<template>
  <!-- 收起：浮动小按钮（全员可见，不做权限判断） -->
  <div
    v-show="!expanded"
    class="knowledge-fab"
    :style="fabStyle"
    @mousedown.prevent="onDragStart"
    @click="onClick"
  >
    <i class="scutumfont scutum-jiqiren fab-icon" style="color: #409eff;"></i>
  </div>

  <!-- 展开：查询面板 -->
  <div
    v-show="expanded"
    ref="panelEl"
    class="knowledge-panel"
    :style="panelStyle"
  >
    <div class="search-block">
      <ul
        v-if="suggestUp && showSuggest && (suggestions.length || !searching)"
        class="suggest-list suggest-up"
      >
        <li v-if="!searching && !suggestions.length" class="suggest-empty">
          {{ $t('UI.暂无匹配问题') }}
        </li>
        <li
          v-for="item in suggestions"
          :key="item.QuestionId"
          class="suggest-item"
          @click="openDetail(item)"
        >
          <i class="scutumfont scutum-sousuo suggest-icon"></i>
          <span class="suggest-text" v-html="highlightText(item.QuestionDescription)"></span>
        </li>
      </ul>

      <div class="search-bar">
        <el-input
          v-model="keyword"
          :placeholder="$t('UI.搜索问题内容')"
          clearable
          class="search-input"
          @input="onKeywordInput"
          @keydown.enter.exact.prevent="onSend"
          @focus="onFocus"
        />
        <button
          type="button"
          class="send-btn"
          :class="{ active: !!keyword.trim() }"
          :disabled="!keyword.trim()"
          @click="onSend"
        >
          <i class="scutumfont scutum-xiangshang2"></i>
        </button>
      </div>

      <ul
        v-if="!suggestUp && showSuggest && (suggestions.length || !searching)"
        class="suggest-list suggest-down"
      >
        <li v-if="!searching && !suggestions.length" class="suggest-empty">
          {{ $t('UI.暂无匹配问题') }}
        </li>
        <li
          v-for="item in suggestions"
          :key="item.QuestionId"
          class="suggest-item"
          @click="openDetail(item)"
        >
          <i class="scutumfont scutum-sousuo suggest-icon"></i>
          <span class="suggest-text" v-html="highlightText(item.QuestionDescription)"></span>
        </li>
      </ul>
    </div>
  </div>

  <el-dialog
    v-model="detailVisible"
    width="640px"
    append-to-body
    destroy-on-close
    :z-index="4000"
    :show-close="true"
    class="knowledge-detail-dialog"
    @closed="onDetailClosed"
  >
    <div v-loading="detailLoading" class="detail-body">
      <template v-if="detail">
        <div class="detail-question">
          {{ $t('UI.问题：') }}{{ detail.QuestionDescription }}
        </div>
        <div class="detail-meta">
          <span>{{ detail.CreateUserName }}</span>
          <span class="meta-sep">·</span>
          <span>{{ $t('UI.发布于') }} {{ formatDateTime(detail.CreateAt) }}</span>
          <span class="like-stat" :class="{ liked }" @click="onToggleLike">
            <i class="scutumfont scutum-xihuan foot-icon"></i>
            <span class="like-num">{{ likeCount }}</span>
          </span>
        </div>
        <div v-if="questionImages.length" class="question-image-grid">
          <el-image
            v-for="(url, idx) in questionImages"
            :key="idx"
            :src="url"
            :preview-src-list="questionImages"
            :initial-index="idx"
            fit="cover"
            class="question-thumb"
            :z-index="5002"
          />
        </div>

        <div class="reply-panel">
          <div class="featured-section" :class="{ 'is-empty': !featuredAnswer }">
            <template v-if="featuredAnswer">
              <div class="featured-answer">
                <div class="answer-meta">
                  <span class="answer-author">{{ featuredAnswer.CreateUserName }}</span>
                  <span class="meta-sep">·</span>
                  <span>{{ formatDateTime(featuredAnswer.CreateAt) }}</span>
                </div>
                <div v-if="answerText(featuredAnswer)" class="answer-content">
                  {{ answerText(featuredAnswer) }}
                </div>
                <div
                  v-if="(featuredAnswer.Attachment || []).length"
                  class="attach-list"
                >
                  <a
                    v-for="(file, idx) in featuredAnswer.Attachment"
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
            </template>
            <div v-else class="featured-empty">
              <el-empty :description="$t('UI.尚未形成精选回复，期待您的发表')" :image-size="120" />
            </div>
          </div>

          <div class="reply-footer">
            <div class="reply-label">{{ $t('UI.回复：') }}</div>
            <PostComposer
              ref="replyComposer"
              mode="attachment"
              :rows="4"
              :content-placeholder="$t('UI.请输入回复内容')"
            >
              <template #actions>
                <el-button
                  type="primary"
                  class="reply-submit-btn"
                  :loading="replySubmitting"
                  @click="submitReply"
                >
                  {{ $t('UI.发表回复') }}
                </el-button>
              </template>
            </PostComposer>
          </div>
        </div>
      </template>
    </div>
  </el-dialog>
</template>

<script>
import PostComposer from '../../page/MES/SystemManagement/QaQuestion/components/PostComposer.vue'
import {
  getQuestionList,
  getQuestionById,
  createAnswer,
  formatDateTime,
  toggleQuestionAttend,
  isAttended
} from '../../page/MES/SystemManagement/QaQuestion/api/qaQuestionApi'

const STORAGE_KEY = 'qa-knowledge-fab-top'
const FAB_SIZE = 60
const EDGE = 24
const DEBOUNCE_MS = 300

export default {
  name: 'KnowledgeFab',
  components: { PostComposer },
  data() {
    return {
      top: null,
      dragging: false,
      moved: false,
      startY: 0,
      startTop: 0,
      expanded: false,
      keyword: '',
      suggestions: [],
      searching: false,
      showSuggest: false,
      suggestUp: false,
      searchTimer: null,
      searchSeq: 0,
      detailVisible: false,
      detailLoading: false,
      detail: null,
      replySubmitting: false
    }
  },
  computed: {
    fabStyle() {
      return {
        top: (this.top != null ? this.top : this.defaultTop) + 'px',
        right: EDGE + 'px'
      }
    },
    panelStyle() {
      // 与浮动按钮同一顶部高度
      const fabTop = this.top != null ? this.top : this.defaultTop
      return {
        top: fabTop + 'px',
        right: EDGE + 'px'
      }
    },
    defaultTop() {
      if (typeof window === 'undefined') return 400
      return Math.max(EDGE, window.innerHeight - FAB_SIZE - EDGE)
    },
    featuredAnswer() {
      const list = (this.detail && this.detail.Answer) || []
      return list.find(a => a && a.IsStandardAnswer) || null
    },
    questionImages() {
      return ((this.detail && this.detail.Attachment) || [])
        .map(a => this.resolveUrl(a && a.ServerPath))
        .filter(Boolean)
    },
    likeCount() {
      return ((this.detail && this.detail.QuestionAttention) || []).length
    },
    liked() {
      return isAttended(this.detail, this.$store.state.UserId)
    }
  },
  mounted() {
    this.restoreTop()
    window.addEventListener('resize', this.onResize)
    document.addEventListener('mousedown', this.onDocMouseDown, true)
  },
  beforeUnmount() {
    this.unbindDrag()
    this.clearSearchTimer()
    window.removeEventListener('resize', this.onResize)
    document.removeEventListener('mousedown', this.onDocMouseDown, true)
  },
  methods: {
    formatDateTime,
    answerText(ans) {
      return (ans && ans.AnswerContent) || ''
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
    onDocMouseDown(e) {
      if (!this.expanded) return
      if (this.detailVisible) return
      const panel = this.$refs.panelEl
      if (panel && panel.contains(e.target)) return
      if (e.target && e.target.closest) {
        if (
          e.target.closest('.el-popper') ||
          e.target.closest('.el-select__popper') ||
          e.target.closest('.el-overlay')
        ) {
          return
        }
      }
      this.collapse()
    },
    restoreTop() {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved != null && saved !== '') {
        const n = Number(saved)
        if (!Number.isNaN(n)) {
          this.top = this.clampTop(n)
          return
        }
      }
      this.top = this.defaultTop
    },
    clampTop(top) {
      const max = Math.max(EDGE, window.innerHeight - FAB_SIZE - EDGE)
      return Math.min(Math.max(EDGE, top), max)
    },
    onResize() {
      this.top = this.clampTop(this.top != null ? this.top : this.defaultTop)
      localStorage.setItem(STORAGE_KEY, String(this.top))
      this.updateSuggestDirection()
    },
    onDragStart(e) {
      if (e.button !== 0 || this.expanded) return
      this.dragging = true
      this.moved = false
      this.startY = e.clientY
      this.startTop = this.top != null ? this.top : this.defaultTop
      document.addEventListener('mousemove', this.onDragMove)
      document.addEventListener('mouseup', this.onDragEnd)
    },
    onDragMove(e) {
      if (!this.dragging) return
      const dy = e.clientY - this.startY
      if (Math.abs(dy) > 4) this.moved = true
      this.top = this.clampTop(this.startTop + dy)
    },
    onDragEnd() {
      if (!this.dragging) return
      this.dragging = false
      this.unbindDrag()
      if (this.top != null) {
        localStorage.setItem(STORAGE_KEY, String(this.top))
      }
    },
    unbindDrag() {
      document.removeEventListener('mousemove', this.onDragMove)
      document.removeEventListener('mouseup', this.onDragEnd)
    },
    onClick() {
      if (this.moved) return
      this.resetSearch()
      this.expanded = true
      this.$nextTick(() => this.updateSuggestDirection())
      this.$emit('open')
    },
    collapse() {
      this.expanded = false
      this.resetSearch()
      this.$emit('close')
    },
    resetSearch() {
      this.clearSearchTimer()
      this.keyword = ''
      this.suggestions = []
      this.showSuggest = false
      this.searching = false
      this.searchSeq += 1
    },
    updateSuggestDirection() {
      const fabTop = this.top != null ? this.top : this.defaultTop
      this.suggestUp = fabTop > window.innerHeight * 0.55
    },
    onFocus() {
      this.updateSuggestDirection()
      if ((this.keyword || '').trim()) this.showSuggest = true
    },
    onKeywordInput() {
      this.clearSearchTimer()
      const text = (this.keyword || '').trim()
      if (!text) {
        this.suggestions = []
        this.showSuggest = false
        this.searching = false
        return
      }
      this.showSuggest = true
      this.updateSuggestDirection()
      this.searchTimer = setTimeout(() => {
        this.fetchSuggestions(text)
      }, DEBOUNCE_MS)
    },
    clearSearchTimer() {
      if (this.searchTimer) {
        clearTimeout(this.searchTimer)
        this.searchTimer = null
      }
    },
    fetchSuggestions(keyword) {
      const seq = ++this.searchSeq
      this.searching = true
      getQuestionList(this, {
        PageIndex: 1,
        PageSize: 10,
        Keyword: keyword
      })
        .then(res => {
          if (seq !== this.searchSeq) return
          this.searching = false
          if (res.status == 200) {
            this.suggestions = (res.data && res.data.Collection) || []
          } else {
            this.suggestions = []
          }
        })
        .catch(() => {
          if (seq !== this.searchSeq) return
          this.searching = false
          this.suggestions = []
        })
    },
    onSend() {
      const text = (this.keyword || '').trim()
      if (!text) return
      this.showSuggest = true
      this.updateSuggestDirection()
      this.fetchSuggestions(text)
      this.$emit('search', text)
    },
    highlightText(text) {
      const raw = text || ''
      const kw = (this.keyword || '').trim()
      if (!kw) return this.escapeHtml(raw)
      const escaped = this.escapeHtml(raw)
      const kwEsc = this.escapeHtml(kw).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      try {
        return escaped.replace(new RegExp(`(${kwEsc})`, 'gi'), '<em>$1</em>')
      } catch (e) {
        return escaped
      }
    },
    escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
    },
    openDetail(item) {
      if (!item || !item.QuestionId) return
      this.collapse()
      this.detailVisible = true
      this.detail = null
      this.detailLoading = true
      this.replySubmitting = false
      getQuestionById(this, item.QuestionId)
        .then(res => {
          this.detailLoading = false
          if (res.status == 200) {
            this.detail = res.data || item
          } else {
            this.detail = item
            this.$message.error(this.$t('UI.加载失败'))
          }
        })
        .catch(() => {
          this.detailLoading = false
          this.detail = item
          this.$message.error(this.$t('UI.加载失败'))
        })
    },
    onDetailClosed() {
      this.detail = null
      this.replySubmitting = false
      if (this.$refs.replyComposer) this.$refs.replyComposer.reset()
    },
    onToggleLike() {
      if (!this.detail || this._likeLoading) return
      this._likeLoading = true
      toggleQuestionAttend(this, this.detail)
        .then(res => {
          this._likeLoading = false
          if (res.status != 200) {
            this.showToast('error', (res.data && res.data.Message) || this.$t('UI.操作失败'))
          }
        })
        .catch(() => {
          this._likeLoading = false
          this.showToast('error', this.$t('UI.操作失败'))
        })
    },
    showToast(type, message) {
      // ElMessage 的 zIndex 选项实际不生效（用内部计数），Dialog 写死 4000 会盖住提示
      this.$message({
        type,
        message,
        customClass: 'knowledge-fab-msg',
        duration: 3000
      })
      this.$nextTick(() => {
        document.querySelectorAll('.el-message.knowledge-fab-msg').forEach(el => {
          el.style.zIndex = '5001'
        })
      })
    },
    submitReply() {
      if (!this.detail || !this.detail.QuestionId) return
      const composer = this.$refs.replyComposer
      if (!composer) return
      const payload = composer.getPayload()
      const text = ((payload && payload.AnswerContent) || '').trim()
      if (!text) {
        this.showToast('warning', this.$t('UI.请填写回复内容'))
        return
      }
      if ((payload.Attachment || []).length > 9) {
        this.showToast('warning', this.$t('UI.附件最多9个'))
        return
      }
      this.replySubmitting = true
      createAnswer(this, {
        QuestionId: this.detail.QuestionId,
        ...payload
      })
        .then(res => {
          this.replySubmitting = false
          if (res.status == 200) {
            composer.reset()
            this.detailVisible = false
            this.$nextTick(() => {
              this.showToast('success', this.$t('UI.回复已收到，等待管理员审核'))
            })
          } else {
            this.showToast('error', (res.data && res.data.Message) || this.$t('UI.操作失败'))
          }
        })
        .catch(() => {
          this.replySubmitting = false
          this.showToast('error', this.$t('UI.操作失败'))
        })
    }
  }
}
</script>

<style scoped>
.knowledge-fab {
  position: fixed;
  z-index: 3000;
  width: 60px;
  height: 60px;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: grab;
  user-select: none;
  touch-action: none;
  transition: background-color 0.2s ease;
}
.knowledge-fab:hover {
  background: #f0f2f5;
}
.knowledge-fab:active {
  cursor: grabbing;
}
.fab-icon {
  font-size: 32px;
  color: #303133;
  line-height: 1;
}

.knowledge-panel {
  position: fixed;
  z-index: 3000;
  width: 360px;
  box-sizing: border-box;
  padding: 12px 14px;
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.12);
  display: flex;
  flex-direction: column;
  gap: 6px;
  overflow: visible;
}

.search-block {
  position: relative;
  overflow: visible;
}
.search-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  border: 1px solid #e4e7ed;
  border-radius: 24px;
  background: #fff;
  padding: 4px 6px 4px 14px;
  position: relative;
  z-index: 1;
}
.search-bar:focus-within {
  border-color: #c0c4cc;
}
.search-input {
  flex: 1;
  min-width: 0;
}
.search-input :deep(.el-input__wrapper) {
  box-shadow: none !important;
  background: transparent;
  padding: 0;
}
.search-input :deep(.el-input__inner) {
  height: 32px;
  line-height: 32px;
  font-size: 14px;
}
.send-btn {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 50%;
  background: #c0c4cc;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: not-allowed;
  padding: 0;
  transition: background-color 0.2s ease;
}
.send-btn i {
  font-size: 14px;
  line-height: 1;
}
.send-btn.active {
  background: #909399;
  cursor: pointer;
}
.send-btn.active:hover {
  background: #606266;
}

.suggest-list {
  position: absolute;
  left: 0;
  right: 0;
  z-index: 10;
  list-style: none;
  margin: 0;
  padding: 6px 0;
  max-height: 500px;
  overflow-y: auto;
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 10px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
}
.suggest-up {
  bottom: calc(100% + 8px);
  top: auto;
}
.suggest-down {
  top: calc(100% + 8px);
  bottom: auto;
}
.suggest-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 8px 12px;
  cursor: pointer;
  font-size: 13px;
  color: #303133;
  line-height: 1.4;
}
.suggest-item:hover {
  background: #f5f7fa;
}
.suggest-icon {
  flex-shrink: 0;
  margin-top: 2px;
  font-size: 14px;
  color: #c0c4cc;
}
.suggest-text {
  flex: 1;
  word-break: break-word;
}
.suggest-text :deep(em) {
  font-style: normal;
  color: #de1c31;
}
.suggest-empty {
  padding: 12px;
  text-align: center;
  color: #909399;
  font-size: 13px;
}

.detail-body {
  min-height: 120px;
  display: flex;
  flex-direction: column;
  max-height: calc(90vh - 60px);
  overflow: hidden;
}
.detail-question {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
  flex-shrink: 0;
  max-height: 30vh;
  overflow-y: auto;
}
.detail-meta {
  margin-top: 8px;
  font-size: 13px;
  color: #909399;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}
.meta-sep {
  margin: 0 4px;
}
.like-stat {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-left: 24px;
  color: #909399;
  cursor: pointer;
  user-select: none;
  font-size: 14px;
}
.like-stat:hover {
  color: #606266;
}
.like-stat.liked .foot-icon,
.like-stat.liked:hover .foot-icon {
  color: #de1c31;
}
.foot-icon {
  font-size: 15px;
  line-height: 1;
}
.like-num {
  line-height: 1;
  color: #909399;
}
.question-image-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
  flex-shrink: 0;
  max-height: 220px;
  overflow-y: auto;
}
.question-thumb {
  width: 96px;
  height: 96px;
  border-radius: 8px;
  overflow: hidden;
}
/* 与 QaQuestion ReplyPanel 一致：回复区整体灰底 */
.reply-panel {
  margin-top: 16px;
  padding: 12px;
  background: #fafafa;
  border-radius: 4px;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.featured-section {
  min-height: 0;
}
.featured-section:not(.is-empty) {
  flex: 1;
  overflow-y: auto;
}
.featured-section.is-empty {
  flex: 0 0 auto;
  overflow: hidden;
}
.featured-section.is-empty .featured-empty {
  width: 100%;
  overflow: hidden;
}
.featured-section.is-empty :deep(.el-empty),
.featured-section.is-empty :deep(.el-empty__description) {
  overflow: hidden;
  padding-top: 4px;
  padding-bottom: 4px;
}
.featured-answer {
  padding: 10px 0;
}
.answer-meta {
  display: flex;
  align-items: center;
  gap: 0;
  margin-bottom: 4px;
  font-size: 13px;
  color: #909399;
}
.answer-author {
  color: #606266;
}
.answer-content {
  font-size: 14px;
  color: #303133;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
}
.attach-list {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  margin-top: 8px;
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
.featured-empty {
  padding: 12px 0 8px;
}
.reply-footer {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px dashed #dcdfe6;
  flex: 0 1 auto;
  min-height: 0;
  max-height: 42vh;
  overflow-x: hidden;
  overflow-y: auto;
}
.reply-label {
  font-size: 13px;
  color: #606266;
  margin-bottom: 8px;
}
.reply-submit-btn {
  margin-left: 8px;
}
</style>

<style>
/* Message 挂在 body，需非 scoped；高于 knowledge Dialog(4000) */
.el-message.knowledge-fab-msg {
  z-index: 5001 !important;
}
/* 仅本弹框去掉全局 dialog 左上角蓝色竖线 */
.knowledge-detail-dialog .el-dialog__header:before {
  display: none;
}
/* 限制弹框高度，内容过多时内部滚动，不超出视口 */
.knowledge-detail-dialog.el-dialog {
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  margin-top: 5vh !important;
  margin-bottom: 5vh !important;
}
.knowledge-detail-dialog .el-dialog__body {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  padding-bottom: 16px;
}
/* 无精选回复时隐藏中间区域滚动条 */
.knowledge-detail-dialog .featured-section.is-empty {
  overflow: hidden !important;
}
.knowledge-detail-dialog .featured-section.is-empty::-webkit-scrollbar {
  display: none;
  width: 0;
  height: 0;
}
.knowledge-detail-dialog .reply-footer .upload-tip {
  display: block;
  white-space: normal;
  word-break: break-word;
  line-height: 1.4;
  padding-bottom: 2px;
}
/* 回复区附件列表完整展示，过多时在回复区内滚动 */
.knowledge-detail-dialog .reply-footer .el-upload-list {
  margin: 0;
  max-height: none;
  overflow: visible;
}
.knowledge-detail-dialog .reply-footer .el-upload-list__item {
  margin-bottom: 4px;
}
</style>
