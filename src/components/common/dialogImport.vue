<template>
  <div>
    <!-- 导入弹出框 -->
    <el-dialog :title="$t('UI.EXCEL导入')" v-model="innerVisible" class="dialog-mini" :close-on-click-modal="false" :append-to-body="false">
      <el-form>
        <el-form-item :label="$t('UI.选择文件')" v-loading="loadingFile">
          <el-upload ref="uploadExcel" action="" accept=".xlsx,.xls" :auto-upload="false" :file-list="fileList" :on-change="changeFile" :limit="1" :show-file-list="true" :before-upload="beforeUploadFile">
            <el-button plain>{{ $t('UI.请选择Excel文件') }}</el-button>
          </el-upload>
          <div class="el-upload__tip">{{ $t('UI.上传xls,xlsx格式的文件, 文件大小不得超过5M') }}</div>

        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" @click="submitImport" :disabled="loadingFile" class='dialog-footer-sure' :loading="loading">{{ $t('UI.确 定') }}</el-button>
          <el-button @click="innerVisible = false" class='dialog-footer-cancel'>{{ $t('UI.取 消') }}</el-button>
        </span>
      </template>

    </el-dialog>
  </div>
</template>

<script>
export default {
  name: '',
  data() {
    return {
      innerVisible: false,
      fileList: [],
      excelData: [],
      loadingFile: false
    }
  },

  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    loading: {
      default: false
    },
    /** true 时按二维数组返回（含表头行），便于自定义表头行解析 */
    asArray: {
      type: Boolean,
      default: false
    }
  },
  watch: {
    visible(val, oldVal) {
      if (val === oldVal) {
        return
      }
      if (val) {
        this.fileList = []
        this.excelData = []
        this.$nextTick(function () {
          this.clearFiles()
        })
      }
      this.innerVisible = val
    },
    // 如果内部有新值变化，更新外部visible
    innerVisible(val, oldVal) {
      if (val === oldVal) {
        return
      }

      this.$emit('update:visible', val)
    },
  },
  created() { },
  computed: {},
  mounted() { },
  methods: {
    clearFiles() {
      this.$refs.uploadExcel.clearFiles()
    },
    beforeUploadFile(file) {
      var doc = this;
      var extension = file.name.substring(file.name.lastIndexOf('.') + 1);
      var size = file.size / 1024 / 1024;
      if (extension !== 'xlsx' && extension !== 'xls') {
        this.$message.warning(this.$t('UI.上传xls,xlsx格式的文件'))
        return false;
      }
      if (size > 5) {
        this.$message.warning(this.$t('UI.文件大小不得超过5M'))
        return false;
      }
    },
    fixdata(data) { //文件流转BinaryString
      var o = "",
        l = 0,
        w = 10240;
      for (; l < data.byteLength / w; ++l) o += String.fromCharCode.apply(null, new Uint8Array(data.slice(l * w, l * w + w)));
      o += String.fromCharCode.apply(null, new Uint8Array(data.slice(l * w)));
      return o;
    },
    changeFile(file, fileList) {
      this.loadingFile = true
      var doc = this;
      var files = file.raw;
      if (fileList.length == 0) {
        fileList.push({
          url: "",
          name: file.raw.name
        })
      }
      var workbook;
      var fileReader = new FileReader();
      if (file.raw) {
        fileReader.readAsArrayBuffer(file.raw);
        fileReader.onload = function (ev) {
          try {
            var data = ev.target.result;
            workbook = doc.XLSX.read(btoa(doc.fixdata(data)), {//手动转化
              type: 'base64'
            });
            doc.loadingFile = false
          } catch (err) {
            doc.loadingFile = false
            console.log(err)
            return;
          }
          doc.excelData = [];
          // 遍历每张表读取
          for (var sheet in workbook.Sheets) {
            if (workbook.Sheets.hasOwnProperty(sheet)) {
              var fromTo = workbook.Sheets[sheet]['!ref'];
              var datas = workbook.Sheets[sheet];
              const sheet2JSONOpts = doc.asArray
                ? { header: 1, defval: '' }
                : { defval: '' };
              // 如果有不规范数据可以在这里进行处理datas
              doc.excelData = doc.excelData.concat(doc.XLSX.utils.sheet_to_json(datas, sheet2JSONOpts));
              break; // 只读了第一张表
            }
          }
        }
      } else {
        this.loadingFile = false

      }
    },
    submitImport() {
      this.$emit("submitImport", this.excelData)
    }
  },
}
</script>

