<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar title="打印模板" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchData.PrintTemplateName" placeholder="模板名称" filterable clearable style="width: 100%">
            </el-input>
          </div>
          <div class="t-search-out1">
            <el-select v-model="searchData.DataSourceName" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
              <el-option v-for="(item,index) in DataSourceNameList" :key="index" :value="item.value" :label="item.name"></el-option>
            </el-select>
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t("UI.Func_Create_Title") }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.Ctl_NO_Title')" width="55">
            <template #default={$index}>{{  $index+1 }}</template>
          </el-table-column>
          <!-- <el-table-column prop="TemplateType" label="模板类型">
          </el-table-column> -->

          <el-table-column prop="PrintTemplateName" label="模板名称">
          </el-table-column>
          <el-table-column prop="DataSourceName" label="模板数据源">
            <template #default="{row,$index}">
              {{ getDataSourceName(row) }}
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.Ctl_Operation_Title')" width="70" fixed="right" align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                    {{$t('UI.Ctl_Edit_Title')}}</el-button>
                  <el-button text class="main-operation-button" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">
                    {{$t('UI.Ctl_Delete_Title')}}</el-button>
                  <el-button text class="main-operation-button" @click="handleSet($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                    设计</el-button>
                  <el-button text class="main-operation-button" @click="handleExport($index, row)">
                    导出</el-button>
                </template>
                <div class="table-set-btn">
                  <el-button icon="el-icon-setting" type="text" style="fontSize:16px;"></el-button>
                </div>
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
      </div>
    </div>

    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-mini" :append-to-body="false" title="打印模板" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="110px" :rules="ruleForm" :loading="loadingEdit">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item label="模板名称" prop="PrintTemplateName">
              <el-input v-model="formData.PrintTemplateName" autocomplete="off"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="模板数据源" prop="DataSourceName">
              <el-select v-model="formData.DataSourceName" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                <el-option v-for="(item,index) in DataSourceNameList" :key="index" :value="item.value" :label="item.name"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="模板文件">
              <el-upload ref="upload" accept=".repx" :file-list="fileList" :limit="1" :on-change="handleChange" :on-exceed="handleExceed" :auto-upload="false" :on-remove="handleRemove">
                <template #trigger>
                  <el-button :loading="dialogLoadingImg">选择文件</el-button>
                </template>
              </el-upload>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input type="textarea" :autosize="{ minRows: 2 }" v-model="formData.Memo" clearable></el-input>
            </el-form-item>
          </el-col>
        </el-row>

      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button @click="cancelEdit" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 打印模板设计 -->
    <el-dialog :append-to-body="false" title="模板设计" v-model="editVisibleDesign" :close-on-click-modal="false" fullscreen custom-class="dialog-full">
      <ReportSet v-if="editVisibleDesign" :PrintTemplateId="PrintTemplateId" :actionType="actionType"></ReportSet>
    </el-dialog>
  </div>
</template>
<script>

import ReportSet from "./ReportSet.vue"
import { services } from "@/utils/request";
let instance = services();
export default {
  name: "ReportTemplate",
  data() {
    return {
      suffix: 'System:PrintTemplate:',
      actionType: "",
      loadingEdit: false,
      fileList: [],
      uploadFile: "",
      dialogLoadingImg: false,
      editVisibleDesign: false,
      DataSourceNameList: [],
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [
        {
          label: "名称",
          value: "PrintTemplateName"
        },

      ],
      edit_loading: false, //防止重复提交
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "PrintTemplateName",
        PageIndex: 1,
        PageSize: 20
      },

      tableData: [],
      ruleForm: {
        PrintTemplateName: [
          { required: true, message: "请输入名称", trigger: "change" }
        ],

      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      currentJson: "",
      PrintTemplateId: "",
    };
  },
  created() { },
  components: { ReportSet },
  mounted() {
    this.getSource()
    this.getData();
  },
  methods: {
    getSource() {
      this.$http.post("/api/Reporting/getDataSourceList").then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          let arr = []
          for (let n in result) {
            arr.push({
              name: result[n],
              value: n
            })
          }
          this.DataSourceNameList = arr
        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      })
    },
    getDataSourceName(row) {
      let obj = this.DataSourceNameList.find(a => {
        return a.value == row.DataSourceName
      })
      if (obj) {
        return obj.name
      } else {
        return row.DataSourceName
      }
    },
    //搜索
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    toSearch(v1, v2) {
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    getData() {
      var sortFilter = {
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];

      if (this.searchData.PrintTemplateName && this.searchData.PrintTemplateName != "") {
        filters.push({
          FieldName: "PrintTemplateName",
          FieldValues: [this.searchData.PrintTemplateName],
          Operator: "Contains"
        });
      }
      if (this.searchData.DataSourceName && this.searchData.DataSourceName != "") {
        filters.push({
          FieldName: "DataSourceName",
          FieldValues: [this.searchData.DataSourceName],
          Operator: "Equals"
        });
      }

      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/reporting/GetPrintTemplateList", JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.TotalCount = result.TotalCount;
            this.tableData = result.Collection;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
          this.loading = false;
        });
    },
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/reporting/DeletePrintTemplate";
        doc.$http.get(url, { id: row.PrintTemplateId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },

    refreshSearch() {
      this.searchData.PageIndex = 1
      this.getData()
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = ''
      this.refreshSearch()
    },
    handleQuickBlurSearch() {
      this.searchData.OrderType = ''
      this.refreshSearch()
    },
    resetSearch() {
      this.searchData.OrderType = ''
      this.refreshSearch()
    },
    // 编辑操作
    handleEdit(index, row) {
      this.uploadFile = ""
      this.canEdit = true;
      this.activeName = "first";
      this.editVisible = true;
      this.edit_loading = false
      this.loadingEdit = true

      this.getById(row.PrintTemplateId).then(result => {
        this.loadingEdit = false
        this.formData = result
        if (this.formData.ServerPath) {
          this.fileList = [{
            name: this.formData.FileName,
            url: this.formData.ServerPath
          }]
        }
      }).catch(e => {
        this.loadingEdit = false
      })

    },
    handleSet(index, row) {
      if (row.ServerPath) {
        this.actionType = 'edit'
      } else {
        this.actionType = 'add'
      }
      this.PrintTemplateId = row.PrintTemplateId
      this.editVisibleDesign = true

    },
    handleExport(index, row) {
      this.getById(row.PrintTemplateId).then(result => {
        this.downloadRepxFile(result.TemplateFile, result.PrintTemplateName + '.repx')
      })
    },
    /**
 * 将 Base64 导出为 .repx 文件并下载
 * @param {string} base64Data 后端返回的 Base64 字符串
 * @param {string} fileName 期望保存的文件名，如 "report.repx"
 */
    downloadRepxFile(base64Data, fileName = 'template.repx') {
      try {
        // 1. 如果后端返回的字符串包含 data:application/xml;base64, 前缀，需要去掉
        const pureBase64 = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;

        // 2. 将 Base64 字符串解码为二进制数据
        const byteCharacters = atob(pureBase64);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);

        // 3. 创建 Blob 对象
        // 注意：repx 本质是 XML，MIME 类型可以使用 application/xml 或 application/octet-stream
        const blob = new Blob([byteArray], { type: 'application/octet-stream' });

        // 4. 创建隐藏的下载链接并触发点击
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);

        link.href = url;
        link.download = fileName; // 指定下载的文件名
        document.body.appendChild(link);
        link.click();

        // 5. 清理释放内存
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } catch (error) {
        console.error('导出 REPX 文件失败:', error);
      }
    },

    getById(id) {
      return new Promise((resolve, reject) => {
        this.$http.get("/Api/reporting/GetPrintTemplateById?id=" + id).then(res => {
          this.loadingEdit = false
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            resolve(result)
          } else {
            reject()
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
          .catch(err => {
            reject()
          });
      })

    },
    // 保存编辑
    saveEdit() {
      this.$refs["form"].validate(async valid => {
        if (valid) {
          let doc = this;
          if (this.uploadFile) {
            await this.saveUploadFile()
          }
          let url1 = doc.formData.PrintTemplateId
            ? "/api/reporting/UpdatePrintTemplate"
            : "/api/reporting/CreatePrintTemplate";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          doc.formData.UploadDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss")
          // doc.formData.TemplateFile = this.currentJson ? (this.currentJson) : ""
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.editVisible = false;
              if (!doc.formData.PrintTemplateId) {
                doc.searchData.PageIndex = 1;
              }
              doc.getData();
            } else {
              doc.edit_loading = false
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
    cancelEdit() {
      this.editVisible = false
      this.currentJson = ""
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.searchData.PageIndex = val;
      this.getData();
    },
    //添加
    handleAdd() {
      this.currentJson = ""
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false
      this.activeName = "first";
      this.$forceUpdate();
      this.uploadFile = ""
      this.fileList = []
      this.formData = {
        PrintTemplateName: '',
        DataSourceName: '',
        ServerFileName: "",
        ServerPath: "",
        FileType: "",
        FileName: "",
        FileMD5: "",
        Memo: ""
      };

      this.$nextTick(function () {
        this.$refs["form"].resetFields();
      });
    },
    handleChange(file, files) {
      this.uploadFile = file
      this.fileList = [{
        name: file.name,
        url: ''
      }]

    },
    handleExceed(files) {
      this.$refs.upload.clearFiles()
      this.fileList = [{
        name: files[0].name,
        url: ''
      }]
      this.uploadFile = files[0]
    },
    handleRemove() {
      this.fileList = []
      this.uploadFile = ''
      this.formData.ServerFileName = ''
      this.formData.FileName = ''
      this.formData.ServerPath = ''
      this.formData.FileType = ''
    },
    saveUploadFile() {
      let file = this.uploadFile.raw ? this.uploadFile.raw : this.uploadFile
      var tempFormData = new FormData();
      tempFormData.append("file", file, file.name); //上传blob对象
      return new Promise((resolve, reject) => {
        instance({
          url:
            "/api/Server/Upload",
          method: "post",
          data: tempFormData,
          processData: false, // 告诉axios不要去处理发送的数据(重要参数)
          headers: {
            "Content-Type": "multipart/form-data"
          }
        })
          .then(res => {
            if (res.status == 200) {
              let data = JSON.parse(res.data).replace(/^\"|\"$/g, '');
              this.formData.FileName = this.uploadFile.name
              this.formData.ServerFileName = this.uploadFile.name
              this.formData.ServerPath = data
              resolve(data)
            } else {
              reject()
            }
          })
          .catch(e => {
            reject()
          });
      })
    }
  }
};
</script>
<style scoped>
>>> .el-upload-list {
  margin: 0;
}
>>> .is-fullscreen {
  left: 0 !important;
  top: 0 !important;
  width: 100% !important;
}
>>> .is-fullscreen .s-icon-quanping {
  display: none;
}
</style>
