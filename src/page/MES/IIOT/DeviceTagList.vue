<template>
  <div v-dialogDrag style="height:100%">
    <SearchToolbar title="点位列表" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
      <template #filters>
        <div class="t-search-out1">
          <el-input v-model="searchData.TagName" :placeholder="$t('UI.Ctl_DeviceTag_TagName_Title')" clearable />
        </div>
        <div class="t-search-out1">
          <el-input v-model="searchData.TagAddress" :placeholder="$t('UI.Ctl_DeviceTag_TagAddress_Title')" clearable />
        </div>
      </template>
      <template #actions>
        <el-button class="add-action-btn" @click="handleAdd" v-if="DeviceTagTypeValue!='System'" :disabled="DisabledBtn(suffix+'Add')">添加</el-button>
        <el-dropdown>
          <el-button :disabled="DisabledBtn(suffix+'Add')">
            Excel
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="importExcel" v-if="DeviceTagTypeValue!='System'">导入</el-dropdown-item>
              <el-dropdown-item @click="exportExcel">导出</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </template>
    </SearchToolbar>
    <div class="table-main" :style="{ height: $store.state.maxTableHeight + 48 + 'px' }">
      <el-table :height="$store.state.maxTableHeight + 48" :data="PointList" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loadingTable" row-key="TagId" @selection-change="handleSelectionChang">
        <!-- <el-table-column type="selection" :reserve-selection="true" fixed="left">
        </el-table-column> -->
        <el-table-column :label="$t('UI.Ctl_NO_Title')" width="80" align="center">
          <template #default="{$index}">{{ $index + 1 }}</template>
        </el-table-column>
        <el-table-column prop="TagName" :label="$t('UI.Ctl_DeviceTag_TagName_Title')" min-width="120px"> </el-table-column>
        <el-table-column prop="TagTopic" label="主题" min-width="120px" v-if="CommPortocol==1020"> </el-table-column>
        <el-table-column prop="TagAddress" :label="$t('UI.Ctl_DeviceTag_TagAddress_Title')" min-width="120px" v-if="DeviceTagTypeValue != 'Calculation'"> </el-table-column>
        <el-table-column prop="Memo" label="点位别名" min-width="120px"> </el-table-column>
        <el-table-column prop="CalcMethod" label="计算方法" min-width="80px" v-if="DeviceTagTypeValue == 'Calculation'">
          <template #default="{row}">
            {{ getCalcMethod(row.CalcMethod) }}
          </template>
        </el-table-column>
        <el-table-column prop="CalcExpression" :label="$t('UI.Ctl_DeviceTag_TagExpression_Title')" min-width="180px" v-if="DeviceTagTypeValue == 'Calculation'"> </el-table-column>
        <el-table-column prop="ValueType" :label="$t('UI.Ctl_DeviceTag_ValueType_Title')" min-width="80px">
          <template #default="{row}">
            {{ getValueType(row.ValueType) }}
          </template>
        </el-table-column>
        <el-table-column prop="RwType" :label="$t('UI.Ctl_DeviceTag_RwType_Title')" min-width="80px">
          <template #default="{row}">
            {{ getRwType(row.RwType) }}
          </template>
        </el-table-column>
        <el-table-column prop="DefaultValue" :label="$t('UI.Ctl_DeviceTag_DefaultValue_Title')" min-width="70px"> </el-table-column>
        <el-table-column prop="UploadMethod" label="上传方法" min-width="80px">
          <template #default="{row}">
            {{ getUploadMethod(row.UploadMethod) }}
          </template>
        </el-table-column>
        <el-table-column :label="$t('UI.Ctl_Operation_Title')" fixed="right" align="center" v-if="DeviceTagTypeValue!='System'" width="100">
          <template #default="{row}">
            <div class="edit-row">
              <el-tooltip effect="dark" :content="$t('UI.Ctl_DeviceTag_Edit_Title')" placement="top">
                <el-button circle class="itemBtn" icon="el-icon-edit-outline" @click="handleEdit(row)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
              </el-tooltip>
              <el-tooltip effect="dark" :content="$t('UI.Ctl_DeviceTag_Delete_Title')" placement="top">
                <el-button circle class="itemBtn" icon="el-icon-delete" @click.prevent="handleDelete(row)" :disabled="DisabledBtn(suffix+'Delete')"></el-button>
              </el-tooltip>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 弹出框 -->
    <el-dialog class="dialog-small" :append-to-body="false" :title="$t('UI.Ctl_DeviceTag_Title')" v-model="editVisibleDW" :close-on-click-modal="false">
      <el-form ref="formDataDW" :model="formDataDW" label-width="120px" :rules="ruleFormDW">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_DeviceTag_TagName_Title') + ':'" prop="TagName">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formDataDW.TagName">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="CommPortocol==1020">
            <el-form-item label="主题:" prop="TagTopic">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formDataDW.TagTopic">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="DeviceTagTypeValue!='Calculation'">
            <el-form-item :label="$t('UI.Ctl_DeviceTag_TagAddress_Title') + ':'" prop="TagAddress">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formDataDW.TagAddress">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="点位别名:" prop="Memo">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formDataDW.Memo"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="DeviceTagTypeValue=='Calculation'">
            <el-form-item label="计算方法:" prop="CalcMethod">
              <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="formDataDW.CalcMethod">
                <el-option v-for="(item, index) in CalcMethodList" :key="index" :value="item.EnumValue" :label="item.DisplayName">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="DeviceTagTypeValue=='Calculation'">
            <el-form-item :label="$t('UI.Ctl_DeviceTag_TagExpression_Title') + ':'" prop="CalcExpression">
              <el-input type="textarea" :autosize="{minRows:5}" :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formDataDW.CalcExpression">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_DeviceTag_ValueType_Title') + ':'" prop="ValueType">
              <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="formDataDW.ValueType">
                <el-option v-for="(item, index) in ValueTypeList" :key="index" :value="item.EnumValue" :label="item.DisplayName">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_DeviceTag_RwType_Title') + ':'" prop="RwType">
              <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="formDataDW.RwType">
                <el-option v-for="(item, index) in RwTypeList" :key="index" :value="item.EnumValue" :label="item.DisplayName">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_DeviceTag_DefaultValue_Title') + ':'" prop="DefaultValue">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formDataDW.DefaultValue">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="上传方法:" prop="UploadMethod">
              <el-select :placeholder="$t('UI.Ctl_Select_Title')" v-model="formDataDW.UploadMethod">
                <el-option v-for="(item, index) in UploadMethodList" :key="index" :value="item.EnumValue" :label="item.DisplayName">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEditDW" :loading="edit_loading" class="dialog-footer-sure">{{$t('UI.Func_Save_Title')}}</el-button>
          <el-button @click="editVisibleDW = false" class="dialog-footer-cancel">{{$t('UI.Func_Cancel_Title')}}</el-button>
        </span>
      </template>
    </el-dialog>
    <dialogImport ref="uploadExcel" v-model:visible="importVisible" @submitImport="submitImport"></dialogImport>
  </div>
</template>

<script>
import dialogImport from "../../../components/common/dialogImport.vue";
export default {
  name: "",
  data() {
    return {
      suffix: 'IOT.DataLink.',
      edit_loading: false,
      importVisible: false,
      searchData: {
        TagName: "",
        TagAddress: "",
        QuickKeyword: "",
        PageIndex: 1,
        PageSize: 20
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      loadingTable: false,
      PointList: [],
      editVisibleDW: false,
      formDataDW: {},
      //点位数据类型
      // ValueTypeList: [
      //   { label: "Short", value: 'Short' },
      //   { label: "Long", value: 'Long' },
      //   { label: "Float", value: 'Float' },
      //   { label: "Boolean", value: 'Boolean' },
      //   { label: "String", value: 'String' },
      // ],
      //读写类型
      // RwTypeList: [
      //   { label: this.$t('UI.Ctl_DeviceTag_ReadOnly_Title'), value: 1 },
      //   { label: this.$t('UI.Ctl_DeviceTag_ReadWrite_Title'), value: 3 },
      // ],
      ruleFormDW: {
        TagName: [
          { required: true, message: this.$t('UI.Msg_DeviceTag_TagName'), trigger: "change" },
        ],
        // DefaultValue: [
        //   { required: true, message: this.$t('UI.Msg_DeviceTag_DefaultValue'), trigger: "change" },
        // ],
        TagAddress: [
          { required: true, message: this.$t('UI.Msg_DeviceTag_TagAddress'), trigger: "change" },
        ],
        ValueType: [
          { required: true, message: this.$t('UI.Msg_DeviceTag_ValueType'), trigger: "change" },
        ],
        RwType: [
          { required: true, message: this.$t('UI.Msg_DeviceTag_RwType'), trigger: "change" },
        ],
        CalcExpression: [
          { required: true, message: this.$t('UI.Msg_DeviceTag_TagExpression'), trigger: "change" },
        ],
        CalcMethod: [
          { required: true, message: "请选择计算方法", trigger: "change" },
        ],
        UploadMethod: [
          { required: true, message: "请选择上传方法", trigger: "change" },
        ],
      },
      listVisible: true,
      multipleSelection: [],
    };
  },
  props: ["DeviceId", "DeviceTagType", "DeviceTagTypeValue", "TagTypeList", "ValueTypeList", "RwTypeList", "CalcMethodList", "UploadMethodList", "CommPortocol"],
  components: { dialogImport },
  created() { },
  computed: {},
  mounted() {
    this.InitData();
  },
  watch: {},
  methods: {
    getTagType(id) {
      let obj = this.TagTypeList.find(a => {
        return a.EnumValue == id
      })
      if (obj) {
        return obj.DisplayName
      }
    },
    getValueType(id) {
      let obj = this.ValueTypeList.find(a => {
        return a.EnumValue == id
      })
      if (obj) {
        return obj.DisplayName
      }
    },
    getRwType(id) {
      let obj = this.RwTypeList.find(a => {
        return a.EnumValue == id
      })
      if (obj) {
        return obj.DisplayName
      }
    },
    getCalcMethod(id) {
      let obj = this.CalcMethodList.find(a => {
        return a.EnumValue == id
      })
      if (obj) {
        return obj.DisplayName
      }
    },
    getUploadMethod(id) {
      let obj = this.UploadMethodList.find(a => {
        return a.EnumValue == id
      })
      if (obj) {
        return obj.DisplayName
      }
    },
    //搜索
    refreshSearch() {
      this.InitData();
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = "";
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.searchData.TagName = "";
      this.searchData.TagAddress = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.TagName = "";
      this.searchData.TagAddress = "";
      this.refreshSearch();
    },
    InitData(key) {
      this.PointList = []
      var sortFilter = {}
      let filters = []
      let DeviceTagType = key ? key : this.DeviceTagType
      if (DeviceTagType) {
        filters.push({
          fieldName: 'TagType',
          operator: 'equals',
          FieldValues: [DeviceTagType]
        })
      }
      if (this.DeviceId) {
        filters.push({
          fieldName: 'DeviceId',
          operator: 'equals',
          FieldValues: [this.DeviceId]
        })
      }
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (this.searchData.TagName && this.searchData.TagName != "") {
          filters.push({
            FieldName: "TagName",
            FieldValues: [this.searchData.TagName],
            Operator: "Contains"
          });
        }
        if (this.searchData.TagAddress && this.searchData.TagAddress != "") {
          filters.push({
            FieldName: "TagAddress",
            FieldValues: [this.searchData.TagAddress],
            Operator: "Contains"
          });
        }
      }
      sortFilter.filterConditions = filters;
      let url = '/api/Iot/GetTagList'
      this.loadingTable = true
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        this.loadingTable = false
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection
          this.PointList = result.sort((a, b) => a.TagName.localeCompare(b.TagName));
          this.$forceUpdate()
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
    // 保存点位
    saveEditDW() {
      this.$refs["formDataDW"].validate((valid) => {
        if (valid) {
          this.edit_loading = true
          let url = this.formDataDW.TagId ? '/api/Iot/UpdateTag' : '/api/Iot/CreateTag'
          this.formDataDW.DefaultValue = this.formDataDW.DefaultValue ? this.formDataDW.DefaultValue : ''
          this.$http.post(url, JSON.stringify(this.formDataDW)).then(res => {
            this.edit_loading = false
            if (res.status == 200) {
              this.$message.success(this.$t("UI.Msg_System_Success"))
              this.editVisibleDW = false
              this.InitData()
            } else {
              this.$message.error(this.resMessage(res))
            }
          })
        }
      })
    },
    handleDelete(row) {
      let doc = this;
      this.$confirm(this.$t("UI.Msg_DeviceTag_Delete"), this.$t("UI.Msg_System_Notes"), {
        confirmButtonText: this.$t("UI.Func_Continue_Title"),
        cancelButtonText: this.$t("UI.Func_Cancel_Title"),
        type: 'warning'
      }).then(() => {
        var url = "/api/Iot/DeleteTagById?id=" + row.TagId;
        doc.$http.post(url).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
            doc.InitData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }).catch(() => {
      });
    },

    // 多选操作
    handleSelectionChang(val) {
      this.multipleSelection = val;
    },
    handleDeleteMulti() {
      if (this.multipleSelection.length == 0) {
        this.$message.warning("请选择需要删除的数据")
        return
      }
      let ids = this.multipleSelection.map(a => {
        return a.TagId
      })
      let doc = this
      this.$confirm("确定批量删除吗？", this.$t("UI.Msg_System_Notes"), {
        confirmButtonText: this.$t("UI.Func_Continue_Title"),
        cancelButtonText: this.$t("UI.Func_Cancel_Title"),
        type: 'warning'
      }).then(() => {
        this.$http.post("/api/Iot/DeleteTagListById", JSON.stringify(ids)).then(res => {
          if (res.status == 200) {
            doc.$message.success("操作成功");
            doc.multipleSelection = []
            doc.$refs.multipleTable.clearSelection()
            doc.InitData()
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        })
      }).catch(() => {
      });
    },
    handleAdd() {
      this.editVisibleDW = true
      this.edit_loading = false
      this.$nextTick(function () {
        this.formDataDW = {
          CalcMethod: 0,
          CalcExpression: "",
          RealtimeValue: 0,
          UploadMethod: 0,
          UploadInterval: 5000,
          SamplingMethod: 0,
          SamplingInterval: 5000,
          Memo: "",
          TagTopic: "",
          DefaultValue: "",
          TagAddress: "",
          DeviceId: this.DeviceId,
          TagType: this.DeviceTagType,
        };
        this.$refs.formDataDW.resetFields();
      });
    },
    //编辑
    handleEdit(row) {
      this.editVisibleDW = true
      this.formDataDW = JSON.parse(JSON.stringify(row))
    },
    //导出
    exportExcel() {
      var sortFilter = {}
      let filters = []
      if (this.DeviceTagType) {
        filters.push({
          fieldName: 'TagType',
          operator: 'equals',
          FieldValues: [this.DeviceTagType]
        })
      }
      if (this.DeviceId) {
        filters.push({
          fieldName: 'DeviceId',
          operator: 'equals',
          FieldValues: [this.DeviceId]
        })
      }
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (
          this.searchData.TagName &&
          this.searchData.TagName != ""
        ) {
          filters.push({
            FieldName: "TagName",
            FieldValues: [this.searchData.TagName],
            Operator: "Contains"
          });
        }
        if (
          this.searchData.TagAddress &&
          this.searchData.TagAddress != ""
        ) {
          filters.push({
            FieldName: "TagAddress",
            FieldValues: [this.searchData.TagAddress],
            Operator: "Contains"
          });
        }
        sortFilter.filterConditions = filters;
        let url = '/api/Iot/GetTagList'
        this.loadingTable = true
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          this.loadingTable = false
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection
            var aoa = [
              ['DeviceName', 'TagType', 'TagName', 'TagTopic', 'TagAddress', 'Memo', 'CalcMethod', 'CalcExpression', 'ValueType', 'RwType', 'DefaultValue', 'UploadMethod'],
              ['设备', '点位类型', '点位名称', '主题', '点位地址', '点位别名', '计算方法', '计算表达式', '数据类型', '读写类型', '缺省值', '上传方法']
            ];
            for (var i = 0; i < result.length; i++) {
              result[i].TagType = this.getTagType(result[i].TagType)
              result[i].ValueType = this.getValueType(result[i].ValueType)
              result[i].RwType = this.getRwType(result[i].RwType)
              result[i].CalcMethod = this.getCalcMethod(result[i].CalcMethod) ? this.getCalcMethod(result[i].CalcMethod) : ""
              result[i].UploadMethod = this.getUploadMethod(result[i].UploadMethod)
              let arr = [result[i].DeviceName, result[i].TagType, result[i].TagName, result[i].TagTopic, result[i].TagAddress, result[i].Memo, result[i].CalcMethod, result[i].CalcExpression, result[i].ValueType, result[i].RwType, result[i].DefaultValue, result[i].UploadMethod]
              aoa.push(arr)
            }
            var sheet = this.XLSX.utils.aoa_to_sheet(aoa);
            let excelName = "点位" + this.$moment(Date.now()).format("YYYYMMDDHHmmss") + '.xlsx'
            this.openDownloadDialog(this.sheet2blob(sheet), excelName);
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      }
    },
    importExcel() {
      this.importVisible = true;
    },
    //导入
    submitImport(excelData) {
      var doc = this;
      var newExcelData = [];
      for (var i = 1; i < excelData.length; i++) {
        let arr = this.ValueTypeList.filter(a => { return a.DisplayName == excelData[i].ValueType })
        if (arr.length > 0) {
          excelData[i].ValueType = arr[0].EnumValue
        }
        let arr1 = this.RwTypeList.filter(a => { return a.DisplayName == excelData[i].RwType })
        if (arr1.length > 0) {
          excelData[i].RwType = arr1[0].EnumValue
        }
        let arr2 = this.TagTypeList.filter(a => { return a.DisplayName == excelData[i].TagType })
        if (arr2.length > 0) {
          excelData[i].TagType = arr2[0].EnumValue
        }
        let arr3 = this.CalcMethodList.filter(a => { return a.DisplayName == excelData[i].CalcMethod })
        if (arr3.length > 0) {
          excelData[i].CalcMethod = arr3[0].EnumValue
        } else {
          excelData[i].CalcMethod = 0
        }
        let arr4 = this.UploadMethodList.filter(a => { return a.DisplayName == excelData[i].UploadMethod })
        if (arr4.length > 0) {
          excelData[i].UploadMethod = arr4[0].EnumValue
        } else {
          excelData[i].UploadMethod = 0
        }
        excelData[i].RealtimeValue = 0
        newExcelData.push(excelData[i]);
      }
      console.log(excelData)
      var url = "/api/Iot/CreateTagList";
      this.$http.post(url, JSON.stringify(newExcelData)).then(res => {
        if (res.status == 200) {
          doc.$message.success("导入成功");
          doc.importVisible = false;
          doc.InitData();
        } else {
          doc.$message.error(doc.resMessage(res));
          doc.$refs.uploadExcel.clearFiles();
        }
      });
    }
  }
};
</script>
<style scoped>
.description {
  padding: 10px 0;
}
>>> .el-descriptions--small td {
  width: 25%;
  border-bottom: none;
}
</style>
