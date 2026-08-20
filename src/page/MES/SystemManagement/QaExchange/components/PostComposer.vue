<template>
  <div class="post-composer">
    <el-input
      v-model="content"
      type="textarea"
      :rows="4"
      :placeholder="contentPlaceholder"
      maxlength="2000"
      show-word-limit
    />
    <div class="composer-upload">
      <el-upload
        action=""
        list-type="picture-card"
        :auto-upload="false"
        :file-list="fileList"
        :limit="9"
        accept=".jpg,.jpeg,.png"
        :on-change="onChange"
        :on-remove="onRemove"
        :on-exceed="onExceed"
        :before-upload="beforeUpload"
      >
        <el-icon><Plus /></el-icon>
      </el-upload>
      <div class="upload-tip">{{ $t('UI.最多上传9张图片，支持jpg/png，单张不超过2MB') }}</div>
    </div>
  </div>
</template>

<script>
import { Plus } from '@element-plus/icons-vue'
import { USE_MOCK } from '../api/qaExchangeApi'

export default {
  name: 'PostComposer',
  components: { Plus },
  props: {
    allowEmptyContent: {
      type: Boolean,
      default: false
    },
    contentPlaceholder: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      content: '',
      fileList: [],
      imageUrls: []
    }
  },
  methods: {
    reset() {
      this.content = ''
      this.fileList = []
      this.imageUrls = []
    },
    getPayload() {
      return {
        Content: (this.content || '').trim(),
        ImageUrls: [...this.imageUrls]
      }
    },
    validate() {
      const payload = this.getPayload()
      if (!this.allowEmptyContent && !payload.Content) {
        this.$message.warning(this.$t('UI.问题正文不能为空'))
        return false
      }
      if (this.allowEmptyContent && !payload.Content && payload.ImageUrls.length === 0) {
        this.$message.warning(this.$t('UI.请填写回复内容或上传图片'))
        return false
      }
      if (payload.ImageUrls.length > 9) {
        this.$message.warning(this.$t('UI.图片最多9张'))
        return false
      }
      return true
    },
    beforeUpload(file) {
      const isImg = ['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)
      if (!isImg) {
        this.$message.warning(this.$t('UI.不支持的图片格式'))
        return false
      }
      if (file.size / 1024 / 1024 > 2) {
        this.$message.warning(this.$t('UI.图片大小不能超过2M'))
        return false
      }
      return true
    },
    onExceed() {
      this.$message.warning(this.$t('UI.图片最多9张'))
    },
    onRemove(file) {
      const key = file.uid
      const idx = this.fileList.findIndex(f => f.uid === key)
      if (idx >= 0) {
        this.fileList.splice(idx, 1)
        this.imageUrls.splice(idx, 1)
      }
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
      const applyUrl = url => {
        file.url = url.startsWith('blob:') || url.startsWith('http') || url.startsWith('data:')
          ? url
          : this.$getPathByServerPath(url)
        file.ServerPath = url
        this.fileList = files
        const urls = []
        files.forEach(f => {
          if (f.ServerPath) urls.push(f.ServerPath)
        })
        this.imageUrls = urls
      }

      if (USE_MOCK) {
        const localUrl = URL.createObjectURL(raw)
        applyUrl(localUrl)
        return
      }

      this.$uploadAttachment(file, 'qa')
        .then(res => {
          applyUrl(res)
        })
        .catch(() => {
          this.fileList = files.filter(f => f.uid !== file.uid)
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
