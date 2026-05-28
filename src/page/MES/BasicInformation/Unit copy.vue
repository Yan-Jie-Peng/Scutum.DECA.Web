<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-3-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
          <!-- <el-button type="primary" @click="K3ERPSync" v-loading.fullscreen="loadingERPSync" element-loading-custom-class="darkLoading" element-loading-background="rgba(0,0,0,0.7)" :element-loading-text="$store.state.ERPSyncLoading" v-has="suffix+'k3sync'" v-if="$store.state.EnterpriseCode=='QianHong'"> {{$t("UI.同步")}} </el-button> -->
          <!-- <el-dropdown>
            <el-button v-has="suffix+'import'">
              导入
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="importExcel">导入</el-dropdown-item>
                <el-dropdown-item @click="exportTemplate">模板下载</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <el-button @click="exportExcel" style="margin-left:8px;" v-has="suffix+'export'">导出</el-button> -->
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <newOptionInput v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="UnitGroupCode" :label="$t('UI.单位组编码')">
          </el-table-column>
          <el-table-column prop="UnitGroupName" :label="$t('UI.单位组名称')">
          </el-table-column>
          <el-table-column prop="IsFixedExchangeRate" :label="$t('UI.固定转换率')">
            <template #default="scope">
              <el-checkbox v-model="scope.row.IsFixedExchangeRate" disabled></el-checkbox>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="100" align="center">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.编辑") }}</el-button>
                <el-button text @click="handleDelete($index, row)" class="table-del table-btn" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.删除") }}</el-button>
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
    <el-dialog class="dialog-medium" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item :label="$t('UI.单位组编码') + ':'" prop="UnitGroupCode">
              <el-input :placeholder="$t('UI.输入文本')" v-model="formData.UnitGroupCode">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.单位组名称') + ':'" prop="UnitGroupName">
              <el-input v-model="formData.UnitGroupName" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.固定转换率') + ':'" prop="IsFixedExchangeRate">
              <el-switch v-model="formData.IsFixedExchangeRate"></el-switch>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :readonly="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <el-tabs v-model="activeName" style="position:relative;margin:20px;max-height:350px;overflow:auto;">
          <el-tab-pane :label="$t('UI.详细列表')" name="first">
            <el-table :data="DetailItems" ref="DetailTable" :empty-text="$t('UI.没有数据')" highlight-current-row header-cell-class-name="table-header">
              <el-table-column prop="UnitCode" :label="$t('UI.单位编码')">
                <template #default="scope">
                  <el-input v-model="scope.row.UnitCode" :disabled="!canEdit" :placeholder="$t('UI.请输入单位编码')"></el-input>
                </template>
              </el-table-column>
              <el-table-column prop="UnitName" :label="$t('UI.单位名称')">
                <template #default="scope">
                  <el-input v-model="scope.row.UnitName" :disabled="!canEdit" :placeholder="$t('UI.请输入单位名称')"></el-input>
                </template>
              </el-table-column>
              <el-table-column prop="IsBasicUnit" :label="$t('UI.基础单位')" v-if="formData.IsFixedExchangeRate">
                <template #default="scope">
                  <el-switch v-model="scope.row.IsBasicUnit" :disabled="!canEdit"> </el-switch>
                </template>
              </el-table-column>
              <el-table-column prop="ExchangeRate" :label="$t('UI.转换率')" v-if="formData.IsFixedExchangeRate">
                <template #default="scope">
                  <!-- :controls="false" -->
                  <el-input-number v-model="scope.row.ExchangeRate" :min="0" :placeholder="$t('UI.输入数字')" :disabled="!canEdit"></el-input-number>
                </template>
              </el-table-column>
              <el-table-column prop="Memo" :label="$t('UI.备注')">
                <template #default="scope">
                  <el-input v-model="scope.row.Memo" :placeholder="$t('UI.输入备注')" :disabled="!canEdit"></el-input>
                </template>
              </el-table-column>
              <el-table-column align="center" width="80" v-if="canEdit">
                <template #header>
                  <el-tooltip :content="$t('UI.添加')" placement="left">
                    <el-button circle icon="el-icon-plus" @click="addDetail()"></el-button>
                  </el-tooltip>
                </template>
                <template #default="scope">
                  <el-tooltip :content="$t('UI.删除')" placement="right">
                    <el-button circle class="itemBtn" icon="el-icon-delete" @click="deleteRow(scope.$index, scope.row)"></el-button>
                  </el-tooltip>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
        </el-tabs>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- <dialogImport ref="uploadExcel" v-model:visible="importVisible" @submitImport="submitImport"></dialogImport> -->
  </div>
</template>
<script>
// import dialogImport from "../../../components/common/dialogImport.vue";
export default {
  name: "Unit",
  data() {
    return {
      suffix: 'Basic:Unit:',
      loadingERPSync: false,
      importVisible: false,
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [
        {
          label: this.$t('UI.编码'),
          value: "UnitGroupCode"
        },
        {
          label: this.$t('UI.名称'),
          value: "UnitGroupName"
        }
      ],
      edit_loading: false, //防止重复提交
      dialogName: "",
      activeName: "first",
      searchData: {
        optionValue: "UnitGroupCode",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      ruleForm: {
        UnitGroupCode: [
          { required: true, message: this.$t('UI.请输入编码'), trigger: "change" }
        ],
        UnitGroupName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      DetailItems: []
    };
  },
  // components: { dialogImport },
  created() { },
  mounted() {
    this.InitUnitGroup();
  },
  methods: {
    K3ERPSync() {
      let doc = this
      this.$confirmERPSync(function () {
        doc.loadingERPSync = true
        let p1 = doc.$http.get("/api/K3ERPSync/UnitSync");
        let p2 = doc.$http.get("/api/K3ERPSync/Unit2Sync");
        Promise.all([p1, p2])
          .then(([r1, r2]) => {
            doc.loadingERPSync = false
            if (r1.status == 200 && r2.status == 200) {
              let result1 = JSON.parse(r1.data);
              let result2 = JSON.parse(r2.data);
              if (result1.length == 0 && result2.length == 0) {
                doc.$message.success(this.$t('UI.已全部同步完成'))
              } else {
                doc.$message.success(doc.$t('UI.同步成功'))
                doc.InitUnitGroup()
              }
            } else if (r1.status != 200) {
              doc.InitUnitGroup()
              doc.$message.error(doc.resMessage(r1.message))
            } else if (r2.status != 200) {
              doc.InitUnitGroup()
              doc.$message.error(doc.resMessage(r2.message))
            }
          })
          .catch(error => {
            doc.loadingERPSync = false
            doc.InitUnitGroup()
          });
      })
    },
    //搜索
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.InitUnitGroup();
    },
    toSearch(v1, v2) {
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.InitUnitGroup();
    },
    InitUnitGroup: function () {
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
      if (
        this.searchData.UnitGroupCode &&
        this.searchData.UnitGroupCode != ""
      ) {
        filters.push({
          FieldName: "UnitGroupCode",
          FieldValues: [this.searchData.UnitGroupCode],
          Operator: "Contains"
        });
      }
      if (
        this.searchData.UnitGroupName &&
        this.searchData.UnitGroupName != ""
      ) {
        filters.push({
          FieldName: "UnitGroupName",
          FieldValues: [this.searchData.UnitGroupName],
          Operator: "Contains"
        });
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/MasterData/GetUnitGroupList", JSON.stringify(sortFilter))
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
    handleDelete(index, row) {
      let doc = this
      doc.$confirmMsg(function () {
        if (row.UnitGroupId) {
          var url = '/api/MasterData/DeleteGroupById';
          doc.$http.get(url, { 'id': row.UnitGroupId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.删除成功"))
              doc.InitUnitGroup();
            }
            else {
              doc.$message.error(doc.resMessage(res))
            }
          })
        }
      });
    },
    // 触发搜索按钮
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.InitUnitGroup();
    },
    // 编辑操作
    handleEdit(index, row) {
      var doc = this;
      this.canEdit = true;
      this.activeName = "first";
      this.dialogName = this.$t('UI.编辑');
      this.editVisible = true;
      this.edit_loading = false
      this.$nextTick(function () {
        doc.formData = JSON.parse(JSON.stringify(row));
      });

      // 获取单位详情
      var url = '/api/MasterData/GetGroupById';
      doc.DetailItems = []
      this.$http.get(url, { 'id': row.UnitGroupId }).then(res => {
        if (res.status == 200) {
          doc.DetailItems = JSON.parse(res.data).Unit
        }
      })
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          for (var i = 0; i < doc.DetailItems.length; i++) {
            var rowIndex = 1;
            rowIndex += i;
            if (doc.DetailItems[i].UnitCode == "" || doc.DetailItems[i].UnitCode == undefined) {
              doc.$message.warning(doc.$t("UI.详情列表第") + rowIndex + this.$t('UI.行，单位编码不能为空'));
              return;
            }
            if (doc.DetailItems[i].UnitName == "" || doc.DetailItems[i].UnitName == undefined) {
              doc.$message.warning(doc.$t("UI.详情列表第") + rowIndex + this.$t('UI.行，单位名称不能为空'));
              return;
            }
          }

          // 固定转换率为false时，基础单位默认false，转换率默认0
          if (!this.formData.IsFixedExchangeRate) {
            for (let i = 0; i < doc.DetailItems.length; i++) {
              doc.DetailItems[i].IsBasicUnit = false
              doc.DetailItems[i].ExchangeRate = 0
            }
          }
          var DetailList = [];
          for (let i = 0; i < doc.DetailItems.length; i++) {
            var detail = {
              UnitId: doc.DetailItems[i].UnitId,
              UnitCode: doc.DetailItems[i].UnitCode,
              UnitName: doc.DetailItems[i].UnitName,
              IsBasicUnit: doc.DetailItems[i].IsBasicUnit,
              ExchangeRate: doc.DetailItems[i].ExchangeRate,
              Memo: doc.DetailItems[i].Memo,
            }
            DetailList.push(detail);
          }
          doc.formData.Unit = DetailList;
          let url1 = doc.formData.UnitGroupId ? '/api/MasterData/UpdateGroup' : '/api/MasterData/CreateGroup';
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            this.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              doc.InitUnitGroup();
              this.$bus.$emit("updateUnit")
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
      this.InitUnitGroup();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.searchData.PageIndex = val;
      this.InitUnitGroup();
    },
    //添加
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false
      this.activeName = "first";
      this.dialogName = this.$t('UI.新增');
      this.$forceUpdate();

      this.$nextTick(function () {
        this.formData = {
          Memo: ''
        };
        this.$refs.formData.resetFields();
        this.DetailItems = [];
      });
    },
    addDetail() {
      var d = {
        UnitCode: '',
        UnitName: '',
        IsBasicUnit: true,
        ExchangeRate: '',
        Memo: ''
      };
      this.DetailItems.push(d);
    },
    deleteRow(index, r) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.DetailItems.splice(index, 1);
      });
    },
    //导出
    exportExcel() {
      var doc = this;
      var url = "/api/MasterData/GetUnitGroupList";
      let v1 = this.searchData.optionValue;
      let v2 = this.$refs.newOptionInput1.inputSearch;
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      var sortFilter = {};
      var filters = [];
      if (this.searchData.UnitGroupCode && this.searchData.UnitGroupCode != "") {
        filters.push({
          FieldName: "UnitGroupCode",
          FieldValues: [this.searchData.UnitGroupCode],
          Operator: "Contains"
        });
      }
      if (this.searchData.UnitGroupName && this.searchData.UnitGroupName != "") {
        filters.push({
          FieldName: "UnitGroupName",
          FieldValues: [this.searchData.UnitGroupName],
          Operator: "Contains"
        });
      }

      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = JSON.parse(res.data).Collection;
          var aoa = [
            ['UnitGroupCode', 'UnitGroupName', 'IsFixedExchangeRate', 'Memo', 'UnitCode', 'UnitName', 'IsBasicUnit', 'ExchangeRate', 'Memo'],
            [this.$t('UI.单位组编码'), this.$t('UI.单位组名称'), this.$t('UI.固定转换率'), this.$t('UI.单位组备注'), this.$t('UI.单位编码'), this.$t('UI.单位名称'), this.$t('UI.基础单位'), this.$t('UI.转换率'), this.$t('UI.单位备注')]
          ];
          for (var i = 0; i < result.length; i++) {
            result[i].IsFixedExchangeRate = result[i].IsFixedExchangeRate ? this.$t('UI.是') : this.$t('UI.否')
            for (let j = 0; j < result[i].Unit.length; j++) {
              result[i].Unit[j].IsBasicUnit = result[i].Unit[j].IsBasicUnit ? this.$t('UI.是') : this.$t('UI.否')
              let arr = [result[i].UnitGroupCode, result[i].UnitGroupName, result[i].IsFixedExchangeRate, result[i].Memo, result[i].Unit[j].UnitCode, result[i].Unit[j].UnitName, result[i].Unit[j].IsBasicUnit, result[i].Unit[j].ExchangeRate, result[i].Unit[j].Memo]
              aoa.push(arr)
            }
          }
          var sheet = this.XLSX.utils.aoa_to_sheet(aoa);
          let excelName = this.$t('UI.单位') + this.$moment(Date.now()).format("YYYYMMDDHHmmss") + '.xlsx'
          this.openDownloadDialog(this.sheet2blob(sheet), excelName);
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    // 模板下载
    exportTemplate() {
      var link = document.createElement("a");
      link.href = this.$store.state.baseURL + "ImportTemplate/Unit.xlsx";
      link.style = "visibility:hidden";
      link.download =
        this.$t('UI.单位') + this.$moment(Date.now()).format("YYYYMMDDHHmmss") + ".xls";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    importExcel() {
      this.importVisible = true;
    },
    //导入
    submitImport(excelData) {
      var doc = this;
      var newExcelData = [];
      for (var i = 1; i < excelData.length; i++) {
        excelData[i].IsFixedExchangeRate = excelData[i].IsFixedExchangeRate == this.$t('UI.是') ? true : false;
        excelData[i].IsBasicUnit = excelData[i].IsBasicUnit == this.$t('UI.是') ? true : false;
        let Unit = [{
          UnitCode: excelData[i].UnitCode,
          UnitName: excelData[i].UnitName,
          IsBasicUnit: excelData[i].IsBasicUnit,
          ExchangeRate: excelData[i].ExchangeRate,
          Memo: excelData[i].Memo_1,
        }]
        excelData[i].Unit = Unit
        newExcelData.push(excelData[i]);
      }
      console.log(excelData)
      var url = "/api/MasterData/CreateGroupList";
      this.$http.post(url, JSON.stringify(newExcelData)).then(res => {
        if (res.status == 200) {
          doc.$message.success(this.$t('UI.导入成功'));
          doc.importVisible = false;
          doc.getData();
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
.labelno >>> .el-form-item__content {
  margin-left: 0px !important;
}
.description {
  padding: 10px 0;
}
>>> .el-descriptions--small td {
  width: 25%;
  border-bottom: none;
}
</style>
