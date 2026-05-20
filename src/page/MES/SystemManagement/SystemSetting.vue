<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">添加</el-button>
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <newOptionInput v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">
              查询
            </div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.Ctl_NO_Title')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="KeyType" :label="$t('UI.Ctl_KeyType')">
          </el-table-column>
          <el-table-column prop="KeyName" :label="$t('UI.Ctl_KeyName')" width="250px">
          </el-table-column>
          <el-table-column prop="KeyValue" :label="$t('UI.Ctl_KeyValue')">
          </el-table-column>
          <el-table-column prop="Description" show-overflow-tooltip :label="$t('UI.Ctl_Description')">
          </el-table-column>
          <el-table-column :label="$t('UI.Ctl_Operation_Title')" width="150" fixed="right" align="center">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.Ctl_Edit_Title") }}</el-button>
                <el-button text @click="deleteRow($index, row)" class="table-del table-btn" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.Ctl_Delete_Title") }}</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
      </div>
    </div>

    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-mini" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
        <el-form-item :label="$t('UI.Ctl_KeyType')" prop="KeyType">
          <el-select v-model="formData.KeyType" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')" style="display:block">
            <el-option v-for="(item, index) in KeyTypeList" :key="index" :value="item.Key" :label="item.Description"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('UI.Ctl_KeyName')" prop="KeyName">
          <el-input v-model="formData.KeyName" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.Ctl_KeyValue')" prop="KeyValue">
          <el-input v-model="formData.KeyValue" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.Ctl_Description')" prop="Description">
          <el-input type="textarea" :autosize="{ minRows: 3 }" v-model="formData.Description" autocomplete="off" :placeholder="$t('UI.Ctl_InputMemo_Title')"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<script>
import bus from '../../../assets/js/bus'
export default {
  name: "systemSetting",
  data() {
    return {
      suffix: 'SYS.SystemSetting.',
      KeyTypeList: [],
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [
        {
          label: "键名称",
          value: "KeyName"
        },
        {
          label: "键值",
          value: "KeyValue"
        }
      ],
      ProductList: [],
      MemberId: "",
      edit_loading: false, //防止重复提交
      dialogName: "系统设置",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "KeyName",
        PageIndex: 1,
        PageSize: 20
      },
      rolePageIndex: 1,
      rolePageSize: 5,
      childTotalCount: 0,
      tableData: [],
      ruleForm: {
        KeyName: [
          { required: true, message: "请输入键名称", trigger: "change" }
        ],
        KeyValue: [
          { required: true, message: "请输入键值", trigger: "change" }
        ],
        KeyType: [
          { required: true, message: "请输入键类别", trigger: "change" }
        ]
      },
      editVisible: false,
      WarehouseList: [],
      TotalCount: 0,
      formData: {}
    };
  },
  created() { },
  mounted() {
    this.InitDictionary();
    this.getData();
  },
  methods: {
    InitDictionary: function () {
      var doc = this;
      var url = "/api/SystemMgmt/GetDictionaryByEnumType";
      var filter = { type: "KeyType" };
      this.$http.get(url, filter).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.KeyTypeList = result
          this.KeyTypeList = [{ Key: 1010, Description: "系统" }]
        }
      });
    },
    changeDate() {
      this.searchData.PageIndex = 1;
      this.getData();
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
      //查询条件
      let v1 = this.searchData.optionValue;
      let v2 = this.$refs.newOptionInput1.inputSearch;
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      var sortFilter = {
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.KeyName && this.searchData.KeyName != "") {
        filters.push({
          FieldName: "KeyName",
          FieldValues: [this.searchData.KeyName],
          Operator: "Contains"
        });
      }
      if (this.searchData.KeyValue && this.searchData.KeyValue != "") {
        filters.push({
          FieldName: "KeyValue",
          FieldValues: [this.searchData.KeyValue],
          Operator: "Contains"
        });
      }

      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/SystemSetting/GetList", JSON.stringify(sortFilter))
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
        var url = "/api/SystemSetting/DeleteById";
        doc.$http.get(url, { id: row.KeyId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
            doc.getData();
            if (row.KeyName == 'OperationManual') {
              bus.$emit('update-operation')
            }
            if (row.KeyName == 'APPOperationManual') {
              bus.$emit('update-appoperation')
            }
            if (row.KeyName == 'EnableDaqMonitor') {
              bus.$emit('update-enableDaqMonitor')
            }
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    // 触发搜索按钮
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    // 编辑操作
    handleEdit(index, row) {
      var doc = this;
      this.canEdit = true;
      this.activeName = "first";
      this.editVisible = true;
      this.$nextTick(function () {
        doc.formData = JSON.parse(JSON.stringify(row));
      });
    },
    // 保存编辑
    saveEdit() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = doc.formData.KeyId
            ? "/api/SystemSetting/Update"
            : "/api/SystemSetting/Create";
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.editVisible = false;
              if (!doc.formData.KeyId) {
                doc.searchData.PageIndex = 1;
              }
              doc.getData();
              if (doc.formData.KeyName == 'OperationManual') {
                bus.$emit('update-operation')
              }
              if (doc.formData.KeyName == 'APPOperationManual') {
                bus.$emit('update-appoperation')
              }
              if (doc.formData.KeyName == 'EnableDaqMonitor') {
                bus.$emit('update-enableDaqMonitor')
              }
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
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
      this.canEdit = true;
      this.editVisible = true;
      this.activeName = "first";
      this.$forceUpdate();
      this.formData = {
        Description: ''
      };

      this.$nextTick(function () {
        this.$refs["form"].resetFields();
      });
    }
  }
};
</script>
<style scoped>
.trueTag {
  border: 0px;
  background-color: transparent;
  font-size: 50px;
  height: 10px;
  line-height: 10px;
  vertical-align: middle;
}
.falseTag {
  border: 0px;
  background-color: transparent;
  color: #f7f3f3;
  font-size: 50px;
  height: 10px;
  line-height: 10px;
  vertical-align: middle;
}
>>> .el-transfer-panel:first-child {
  margin-left: 50px !important;
}
</style>
