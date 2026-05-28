<template>
  <div>
    <el-dialog :title="$t('UI.提示')" v-model="licenseVisible" class="dialog-small" :close-on-click-modal="false" :append-to-body="false" style="width:500px !important">
      <div style="display:flex;align-items:center;margin-bottom:30px" v-if="!isComponent"><el-icon style="color:red;font-size:20px;margin-right:5px">
          <Warning />
        </el-icon>{{$t('UI.客户端还未激活，请导入授权文件。')}}</div>
      <div style="display:flex; justify-content: space-between;align-items: center;">
        <div>{{$t('UI.授权许可')}}</div>
        <el-input style="width:310px" readonly v-model="fileName"></el-input>
        <el-upload ref="upload" action="" accept=".lic" :show-file-list="false" :limit="1" :on-exceed="handleExceed" :http-request="imgUploadUrl" :on-change="changeFile">
          <el-button>{{$t('UI.浏览...')}}</el-button>
        </el-upload>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" class='dialog-footer-sure' @click="submitImport" :disabled="fileName==''" :loading="loading">{{$t('UI.导入')}}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>

import { services } from "@/utils/request";
let instance = services();
export default {
  name: 'LicenseImport',
  data() {
    return {
      licenseVisible: false,
      file: null,
      fileList: [],
      fileName: "",
      loading: false
    }
  },
  created() { },
  computed: {},
  props: ["isComponent"],
  mounted() {
    if (!this.isComponent) {
      this.shows()
    }
  },
  methods: {
    shows() {
      this.licenseVisible = true
    },
    handleExceed(file, uploadFiles) {//覆盖之前的图
      this.changeFile({ raw: file[0] })
    },
    beforeUploadFile(file) {
      var doc = this;
      var extension = file.name.substring(file.name.lastIndexOf('.') + 1);
      var size = file.size / 1024 / 1024;
      // if (extension !== 'lic') {
      //   this.$message.warning(this.$t('UI.上传lic格式的文件'))
      //   return false;
      // }
      // if (size > 5) {
      //   this.$message.warning(this.$t('UI.文件大小不得超过5M'))
      //   return false;
      // }
    },
    imgUploadUrl() { },
    changeFile(file, fileList) {
      this.$refs.upload.clearFiles()
      this.$nextTick(function () {
        file.name = file.raw.name
        this.fileName = file.name
        this.fileList = [file]
        this.file = file.raw
      })
    },
    submitImport() {
      if (!this.file) {
        this.$message.warning(this.$t('UI.请上传文件'))
        return
      }
      this.loading = true
      var tempFormData = new FormData();
      tempFormData.append("licenseFile", this.file, this.file.name); //上传blob对象
      instance({
        url: "/api/Server/UploadLicenseFile",
        method: "post",
        data: tempFormData,
        processData: false, // 告诉axios不要去处理发送的数据(重要参数)
        headers: {
          "Content-Type": "multipart/form-data"
        }
      })
        .then(res => {

          if (res.status == 200) {
            let data = JSON.parse(res.data)
            this.$message.success(data.message)
            this.$getLoginSuccessInfo().then(() => {
              if (!this.isComponent) {
                setTimeout(() => {
                  this.$router.replace("/home")
                }, 1000)
              } else {
                this.licenseVisible = false
                window.location.reload();
              }

            })
          } else {
            this.loading = false
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
          this.loading = false
          this.$message.error(this.$t('UI.上传失败，请重新上传'));
        });
    },
  },
}
</script>

<style scoped>
/* >>> .el-upload-list {
  position: absolute;
  top: 0;
  width: 100%;
}
>>> .el-dialog__body {
  padding: 20px 20px 10px 20px;
} */
>>> .el-button.is-disabled {
  background-color: #a5a5a5 !important;
}
</style>
