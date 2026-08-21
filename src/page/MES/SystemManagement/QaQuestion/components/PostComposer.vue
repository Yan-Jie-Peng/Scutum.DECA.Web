<template>
  <div class="post-composer">
    <el-input
      ref="contentInput"
      v-model="content"
      type="textarea"
      :rows="rows"
      :placeholder="contentPlaceholder"
      maxlength="2000"
      show-word-limit
    />
    <div class="composer-upload">
      <!-- 问题：图片卡片 -->
      <el-upload
        v-if="mode === 'image'"
        action=""
        list-type="picture-card"
        :auto-upload="false"
        :file-list="fileList"
        :limit="9"
        accept=".jpg,.jpeg,.png"
        :on-change="onChange"
        :on-remove="onRemove"
        :on-exceed="onExceed"
      >
        <el-icon><Plus /></el-icon>
      </el-upload>
      <!-- 回复：附件列表 -->
      <div v-else class="attach-upload-row">
        <el-upload
          action=""
          :auto-upload="false"
          :file-list="fileList"
          :limit="9"
          accept=".jpg,.jpeg,.png,.pdf,.mp4,.webm,.mov"
          :on-change="onChange"
          :on-remove="onRemove"
          :on-exceed="onExceed"
        >
          <el-button>{{ $t('UI.上传附件') }}</el-button>
        </el-upload>
        <div class="attach-upload-actions">
          <slot name="actions"></slot>
        </div>
      </div>
      <div class="upload-tip">{{ tipText }}</div>
    </div>
  </div>
</template>

<script>
import { Plus } from '@element-plus/icons-vue'
import { USE_MOCK } from '../api/qaQuestionApi'

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/jpg']
const PDF_TYPES = ['application/pdf']
const VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime']

export default {
  name: 'PostComposer',
  components: { Plus },
  props: {
    mode: {
      type: String,
      default: 'image' // image | attachment
    },
    contentPlaceholder: {
      type: String,
      default: ''
    },
    rows: {
      type: Number,
      default: 4
    }
  },
  data() {
    return {
      content: '',
      fileList: [],
      attachment: []
    }
  },
  computed: {
    isAttachment() {
      return this.mode === 'attachment'
    },
    tipText() {
      return this.isAttachment
        ? this.$t('UI.最多上传9个附件，支持图片/PDF/视频')
        : this.$t('UI.最多上传9张图片，支持jpg/png，单张不超过10MB')
    }
  },
  methods: {
    reset() {
      this.content = ''
      this.fileList = []
      this.attachment = []
    },
    focusInput() {
      const input = this.$refs.contentInput
      if (!input) return
      if (input.focus) input.focus()
      else if (input.$el) {
        const ta = input.$el.querySelector('textarea')
        if (ta) ta.focus()
      }
    },
    getPayload() {
      const text = (this.content || '').trim()
      const files = this.attachment.map(a => ({ ...a }))
      if (this.isAttachment) {
        return { AnswerContent: text, Attachment: files }
      }
      return { QuestionDescription: text, Attachment: files }
    },
    validate() {
      const payload = this.getPayload()
      const text = this.isAttachment ? payload.AnswerContent : payload.QuestionDescription
      if (!text) {
        this.$message.warning(
          this.isAttachment ? this.$t('UI.请填写回复内容') : this.$t('UI.问题正文不能为空')
        )
        return false
      }
      if ((payload.Attachment || []).length > 9) {
        this.$message.warning(this.isAttachment ? this.$t('UI.附件最多9个') : this.$t('UI.图片最多9张'))
        return false
      }
      return true
    },
    detectFileType(file) {
      const type = (file.type || '').toLowerCase()
      const name = (file.name || '').toLowerCase()
      if (IMAGE_TYPES.includes(type) || /\.(jpe?g|png)$/.test(name)) return 'image'
      if (PDF_TYPES.includes(type) || name.endsWith('.pdf')) return 'pdf'
      if (VIDEO_TYPES.includes(type) || /\.(mp4|webm|mov)$/.test(name)) return 'video'
      return ''
    },
    resolveFileExtension(raw, kind) {
      const name = (raw && raw.name) || ''
      const extMatch = name.match(/(\.[a-z0-9]+)$/i)
      if (extMatch) return extMatch[1].toLowerCase()
      if (kind === 'pdf') return '.pdf'
      if (kind === 'video') return '.mp4'
      if (kind === 'image') return '.png'
      return ''
    },
    beforeUpload(file) {
      if (this.isAttachment) {
        const kind = this.detectFileType(file)
        if (!kind) {
          this.$message.warning(this.$t('UI.不支持的附件格式'))
          return false
        }
        const sizeMb = file.size / 1024 / 1024
        if (kind === 'image' && sizeMb > 10) {
          this.$message.warning(this.$t('UI.图片大小不能超过10M'))
          return false
        }
        if (kind === 'pdf' && sizeMb > 20) {
          this.$message.warning(this.$t('UI.PDF大小不能超过20M'))
          return false
        }
        if (kind === 'video' && sizeMb > 200) {
          this.$message.warning(this.$t('UI.视频大小不能超过200M'))
          return false
        }
        return true
      }
      if (!IMAGE_TYPES.includes(file.type)) {
        this.$message.warning(this.$t('UI.不支持的图片格式'))
        return false
      }
      if (file.size / 1024 / 1024 > 10) {
        this.$message.warning(this.$t('UI.图片大小不能超过10M'))
        return false
      }
      return true
    },
    onExceed() {
      this.$message.warning(this.isAttachment ? this.$t('UI.附件最多9个') : this.$t('UI.图片最多9张'))
    },
    syncFromFileList(files) {
      this.fileList = files
      this.attachment = files
        .filter(f => f.ServerPath)
        .map(f => ({
          FileName: f.name || f.FileName || '附件',
          ServerPath: f.ServerPath,
          FileType: f.FileType || ''
        }))
    },
    onRemove(file) {
      this.syncFromFileList(this.fileList.filter(f => f.uid !== file.uid))
    },
    onChange(file, files) {
      if (file.status === 'ready') {
        if (!this.beforeUpload(file.raw || file)) {
          this.fileList = files.filter(f => f.uid !== file.uid)
          return
        }
        this.uploadOne(file, files)
      }
    },
    uploadOne(file, files) {
      const raw = file.raw || file
      const kind = this.isAttachment ? this.detectFileType(raw) : 'image'
      const applyUrl = url => {
        file.ServerPath = url
        file.FileType = this.resolveFileExtension(raw, kind)
        if (!this.isAttachment) {
          file.url =
            url.startsWith('blob:') || url.startsWith('http') || url.startsWith('data:')
              ? url
              : this.$getPathByServerPath(url)
        }
        this.syncFromFileList(files)
      }

      if (USE_MOCK) {
        applyUrl(URL.createObjectURL(raw))
        return
      }

      this.$uploadAttachment(file, 'qa')
        .then(res => applyUrl(res))
        .catch(() => {
          this.syncFromFileList(files.filter(f => f.uid !== file.uid))
          this.$message.error(this.$t('UI.上传失败，请重新上传'))
        })
    }
  }
}
</script>

<style scoped>
.composer-upload {
  margin-top: 12px;
}
.attach-upload-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}
.attach-upload-row > :first-child {
  flex: 1;
  min-width: 0;
}
.attach-upload-row :deep(.el-upload-list__item-name) {
  height: auto;
  text-align: left;
  white-space: normal;
}
.attach-upload-row :deep(.el-upload-list__item-file-name) {
  overflow: visible;
  text-overflow: unset;
  white-space: normal;
  word-break: break-all;
}
.attach-upload-actions {
  flex-shrink: 0;
}
.upload-tip {
  margin-top: 6px;
  font-size: 12px;
  color: #909399;
}
.composer-upload :deep(.el-upload--picture-card),
.composer-upload :deep(.el-upload-list--picture-card .el-upload-list__item) {
  width: 88px;
  height: 88px;
}
</style>
