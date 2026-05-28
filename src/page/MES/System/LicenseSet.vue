<template>
  <div class="container">
    <!-- <div class="t-search-box">
      <div class="t-search-input-box t-search-input-box-2-btn ">
        <el-button @click="showLicenseImport">{{$t("UI.更新授权")}}</el-button>
      </div>
    </div> -->
    <div class="table-main" :style="{ height: $store.state.maxTableHeight+50 + 'px','overflow-y':'auto','overflow-x': 'hidden','margin':'auto'}">
      <el-form ref="formData" :model="formData" label-width="200px">
        <el-row :gutter="10">
          <el-col :span="6">
            <el-col :span="24" v-for="(item,index) in formDataList" :key="index">
              <el-form-item :label="item.name+':'">
                <div class="text-show">{{item.value}}</div>
              </el-form-item>
            </el-col>
            <!-- 
            <el-col :span="24">
              <el-form-item label="StartDate:">
                <div class="text-show">{{$moment(formData.StartDate).format("YYYY-MM-DD")}}</div>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="EndDate:">
                <div class="text-show">{{$moment(formData.EndDate).format("YYYY-MM-DD")}}</div>
              </el-form-item>
            </el-col> -->
          </el-col>
          <el-col :span="18">
            <el-col :span="24" v-for="(item,index) in ProductModulesTable" :key="index">
              <el-form-item :label="item.name+':'" label-width="140px">
                <el-table :max-height="$store.state.maxTableHeight" :data="item.list" border ref="multipleTable" header-cell-class-name="table-header">
                  <el-table-column :prop="item2" :label="item2" align="center" v-for="(item2,index2) in item.tableProps" :key="index2"></el-table-column>
                </el-table>
              </el-form-item>
            </el-col>
            <div style="position:relative;width:100%;display: flex;justify-content:center">
              <el-button @click=" showLicenseImport" style="margin:auto;margin-top:20px" type="primary" :disabled="DisabledBtn(suffix+'Edit')">{{$t("UI.更新授权")}}</el-button>

            </div>
          </el-col>

        </el-row>
      </el-form>
    </div>
    <LicenseImport ref="LicenseImport" :isComponent="true"></LicenseImport>
    <!-- <el-dialog title="授权" v-model="licenseVisible" class="dialog-mini" :close-on-click-modal="false" :append-to-body="false">
      <el-form label-width="100px">
        <el-row :gutter="10">
          <el-form-item label="上传文件">
            <el-upload ref="upload" action="" accept=".lic" :show-file-list="true" :limit="1" :file-list="fileList" :http-request="imgUploadUrl" :on-change="changeFile" :before-upload="beforeUploadFile">
              <el-button plain>请选择授权文件</el-button>
            </el-upload>
          </el-form-item>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" @click="submitImport" class='dialog-footer-sure'>确 定</el-button>
          <el-button @click="licenseVisible = false" class='dialog-footer-cancel'>取 消</el-button>
        </span>
      </template>
    </el-dialog> -->
  </div>
</template>

<script>
import LicenseImport from "./LicenseImport.vue"
export default {
  name: 'LicenseSet',
  data() {
    return {
      suffix: 'SYS.SystemLicense.',
      showImport: false,
      formData: {
        LicenselD: "9d73a7a5-fda7-43d8-8705-cf421df4f715"
      },
      tableData: [],
      licenseVisible: false,
      file: null,
      fileList: [],
      formDataList: [],
      ProductModulesTable: [],
      tableProps: [],
    }
  },
  components: { LicenseImport },
  created() { },
  computed: {},
  mounted() {
    this.getData()
  },
  methods: {
    showLicenseImport() {
      this.$refs.LicenseImport.shows()
    },
    getData() {
      this.$http.post("/api/server/getLicenseInfo").then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          this.formData = result
          for (let n in result) {
            if (!Array.isArray(result[n])) {
              let obj = {}
              obj.name = n
              obj.value = result[n]
              this.formDataList.push(obj)
            } else {
              let obj = {}
              obj.name = n
              obj.list = result[n]
              this.ProductModulesTable.push(obj)
              if (obj.list.length > 0) {
                let arr = []
                for (let i in obj.list[0]) {
                  arr.push(i)
                }
                obj.tableProps = arr

              }
            }
          }
        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      })
    },
    license() {
      this.licenseVisible = true
      this.$nextTick(() => {
        this.$refs.upload.clearFiles()
      })
    },
    beforeUploadFile(file) {
      var doc = this;
      var extension = file.name.substring(file.name.lastIndexOf('.') + 1);
      var size = file.size / 1024 / 1024;
      if (extension !== 'lic') {
        this.$message.warning(this.$t('UI.上传lic格式的文件'))
        return false;
      }
      // if (size > 5) {
      //   this.$message.warning(this.$t('UI.文件大小不得超过5M'))
      //   return false;
      // }
    },
    imgUploadUrl() { },
    changeFile(file, fileList) {
      this.file = file.raw
    },
    submitImport() {
      if (!this.file) {
        this.$message.warning(this.$t('UI.请上传文件'))
        return
      }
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
            this.$message.success(this.$t('UI.上传授权文件成功'))
            this.$refs.upload.clearFiles()
            this.licenseVisible = false
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
          this.$message.error(this.$t('UI.上传失败，请重新上传'));
        });
    },
  },
}
</script>

<style scoped>
.text-show {
  font-size: 14px;
  color: #333;
  height: 20px;
  line-height: 20px;
}
>>> .el-form-item__label {
  font-size: 14px !important;
  justify-content: flex-start !important;
  font-weight: bold;
}
>>> .el-table .cell {
  font-weight: normal;
}
</style>
