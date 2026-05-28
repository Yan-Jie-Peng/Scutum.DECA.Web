<template>
  <el-upload :disabled="disabled" v-model:file-list="localfileList" list-type="picture-card" :on-preview="handlePictureCardPreview" :on-remove="handleRemove" :auto-upload="false" :on-change="handleChange">
    <el-icon>
      <Plus />
    </el-icon>
    <template #file="{ file }">
      <div style="width:100%;height:100%" v-loading="!file.ServerPath&&dialogLoadingImg">
        <img class="el-upload-list__item-thumbnail" :src="file.url?file.url:$getPathByServerPath(file.ServerPath)" alt="" />
        <span class=" el-upload-list__item-actions">
          <span class="el-upload-list__item-preview" @click="handlePictureCardPreview(file)">
            <el-icon><zoom-in /></el-icon>
          </span>
          <span v-if="!disabled" class="el-upload-list__item-delete" @click="handleRemove(file)">
            <el-icon>
              <Delete />
            </el-icon>
          </span>
        </span>
      </div>
    </template>
  </el-upload>
  <!-- 查看图片 -->
  <el-dialog v-model="dialogVisible" custom-class="dialog-small">
    <div style="display:flex;width:100%;justify-content:center">
      <img w-full :src="dialogImageUrl" :alt="$t('UI.查看图片')" style="max-width:100%;max-height:100%" />
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: '',
  data() {
    return {
      dialogLoadingImg: false,
      dialogVisible: false,
      dialogImageUrl: "",
    }
  },
  props: {
    disabled: {
      type: Boolean,
      default: function () {
        return false
      }
    },
    fileList: {
      type: Array,
      default: []
    }
  },
  created() { },
  computed: {
    localfileList: {
      // 当读取 localValue 时，返回父组件传来的 prop
      get() {
        return this.fileList;
      },
      // 当 v-model 试图修改 localValue 时，拦截修改，改为向父组件抛出事件
      set(newValue) {
        this.$emit('update:fileList', newValue);
      }
    }
  },
  mounted() { },
  methods: {

    handlePictureCardPreview(uploadFile) {
      this.dialogVisible = true
      this.dialogImageUrl = uploadFile.url ? uploadFile.url : this.$getPathByServerPath(uploadFile.ServerPath)
    },
    handleRemove(uploadFile) {
      let index0 = -1;
      this.fileList.forEach((item, index) => {
        if (item.ServerPath == uploadFile.ServerPath) {
          index0 = index
        }
      })
      if (index0 >= 0) {
        this.fileList.splice(index0, 1)
      }
    },
    handleChange(file, files) {
      this.dialogLoadingImg = true
      this.$uploadAttachment(file, "").then(res => {
        this.dialogLoadingImg = false
        file.ServerPath = res
        this.$emit("update:fileList", this.fileList)
      }).catch(() => {
        this.dialogLoadingImg = false
        this.fileList.splice(-1, 1)
        this.$emit("update:fileList", this.fileList)
        this.$message.error(this.$t('UI.上传失败，请重新上传'));
      })
    },
  },
}
</script>

<style scoped>
>>> .el-upload--picture-card,
>>> .el-upload-list--picture-card .el-upload-list__item {
  width: 100px;
  height: 100px;
}
>>> .el-upload-list__item {
  transition: none !important;
}
</style>
