<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">添加</el-button>
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <newOptionInput selectWidth="140" v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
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
          <el-table-column prop="SparePartsCode" :label="$t('UI.Ctl_SpareParts_Code_Title')">
          </el-table-column>
          <el-table-column prop="SparePartsName" :label="$t('UI.Ctl_SpareParts_Name_Title')">
          </el-table-column>
          <el-table-column prop="Memo" :label="$t('UI.Ctl_Memo_Title')">
          </el-table-column>
          <el-table-column :label="$t('UI.Ctl_Operation_Title')" width="150" fixed="right" align="center">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button type="text" @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.Ctl_Edit_Title") }}</el-button>
                <el-button type="text" @click="deleteRow($index, row)" class="table-del table-btn" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.Ctl_Delete_Title") }}</el-button>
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
      <div>
        <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
          <el-row>
            <el-col :span="8">
              <el-form-item :label="$t('UI.Ctl_SpareParts_Code_Title')" prop="SparePartsCode">
                <el-input v-model="formData.SparePartsCode" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('UI.Ctl_SpareParts_Name_Title')" prop="SparePartsName">
                <el-input v-model="formData.SparePartsName" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="8">
              <el-form-item label="备件外编码" prop="SparePartsExternalCode">
                <el-input v-model="formData.SparePartsExternalCode" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="规格型号" prop="SparePartsSpc">
                <el-input v-model="formData.SparePartsSpc" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="8">
              <el-form-item :label="$t('UI.Ctl_UnitGroup_Title')+':'" prop="UnitGroupId">
                <el-input class="input-with-select">
                  <template #prepend>
                    <el-select v-model="formData.UnitGroupId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')" @change="SelectUnitGroup">
                      <el-option v-for="(item,index) in UnitGroupList" :value="item.UnitGroupId" :label="item.UnitGroupName" :key="index"></el-option>
                    </el-select>
                  </template>
                  <template #append>
                    <el-button icon="el-icon-refresh" @click="InitUnitGroup"></el-button>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('UI.Ctl_Unit_Title')+':'" prop="MainUnitId">
                <el-select v-model="formData.MainUnitId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                  <el-option v-for="(item,index) in UnitList" :value="item.UnitId" :label="item.UnitName" :key="index"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="库存单位:" prop="StockUnitId">
                <el-select v-model="formData.StockUnitId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                  <el-option v-for="(item,index) in UnitList" :value="item.UnitId" :label="item.UnitName" :key="index"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="24">
              <el-form-item :label="$t('UI.Ctl_Memo_Title')+':'">
                <el-input type="textarea" autosize v-model="formData.Memo" autocomplete="off" :placeholder="$t('UI.Ctl_InputMemo_Title')"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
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
export default {
  name: "SpareParts",
  data() {
    return {
      suffix: 'EQP.EquipmentPartInfo.',
      edit_set: false,
      InventoryClassList: [],
      UnitGroupList: [],
      UnitList: [],
      PositionList: [],
      WarehouseList: [],
      DetailItems: [],
      info: {},
      activeName1: "first",
      activeName: "first",
      SystemSettingTypeList: [],
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [
        {
          label: "备件编号",
          value: "SparePartsCode"
        },
        {
          label: "备件名称",
          value: "SparePartsName"
        }
      ],
      edit_loading: false, //防止重复提交
      dialogName: "备件",
      importVisible: false, //数据导入
      searchData: {
        optionValue: "SparePartsCode",
        PageIndex: 1,
        PageSize: 20
      },

      tableData: [],
      ruleForm: {
        SparePartsCode: [
          { required: true, message: "请输入备件编号", trigger: "change" }
        ],
        SparePartsName: [
          { required: true, message: "请输入备件名称", trigger: "change" }
        ],
        UnitGroupId: [{ required: true, message: '请选择单位组', trigger: 'change' }],
        MainUnitId: [{ required: true, message: '请选择单位', trigger: 'change' }],
        StockUnitId: [{ required: true, message: '请选择库存单位', trigger: 'change' }],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      InventoryClassId: "",
      dialogSettingVisible: false,
      MoldClassCodeForm: {},
      MoldClassNameForm: {},
      MoldUnitGroupForm: {},
      MoldMainUnitForm: {},
      MoldStockUnitForm: {},
      SetUnitList: []
    };
  },
  created() { },
  computed: {
    disabledBool() {
      if (
        this.tableData.length > 0
      ) {
        return true;
      } else {
        return false;
      }
    },
  },
  mounted() {
    this.InitUnitGroup()
    this.getData();
  },
  methods: {
    //单位组
    InitUnitGroup: function () {
      var doc = this;
      var url = '/api/MasterData/GetUnitGroupList';
      var sortFilter = {};
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.UnitGroupList = JSON.parse(res.data).Collection;
        }
      });
    },
    //单位
    InitUnit: function () {
      var doc = this;
      var url = '/api/MasterData/GetUnitList';
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: 'UnitGroupId', FieldValues: [doc.formData.UnitGroupId], Operator: 'Equals' });
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.UnitList = JSON.parse(res.data).Collection;
        }
      });
    },
    //选择单位组
    SelectUnitGroup: function () {
      var doc = this;
      doc.formData.MainUnitId = "";
      doc.formData.StockUnitId = "";
      doc.$nextTick(function () {
        this.$refs.form.clearValidate()
      })
      if (doc.formData.UnitGroupId == "") {
        doc.UnitList = [];
      } else {
        doc.InitUnit();
      }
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
      if (this.searchData.SparePartsCode && this.searchData.SparePartsCode != "") {
        filters.push({
          FieldName: "SparePartsCode",
          FieldValues: [this.searchData.SparePartsCode],
          Operator: "Contains"
        });
      }
      if (
        this.searchData.SparePartsName &&
        this.searchData.SparePartsName != ""
      ) {
        filters.push({
          FieldName: "SparePartsName",
          FieldValues: [this.searchData.SparePartsName],
          Operator: "Contains"
        });
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/SpareParts/GetList", JSON.stringify(sortFilter))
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
        var url = "/api/SpareParts/DeleteById";
        doc.$http.get(url, { id: row.SparePartsId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
            doc.getData();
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
      this.editVisible = true;
      doc.edit_loading = false

      var url = '/api/SpareParts/GetById';
      this.$http.get(url, { "id": row.SparePartsId }).then(res => {
        if (res.status == 200) {
          doc.formData = JSON.parse(res.data);
          doc.InitUnit()
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    // 保存编辑
    saveEdit() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          let doc = this;
          var url1 = doc.formData.SparePartsId ? '/api/SpareParts/Update' : '/api/SpareParts/Create';
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.editVisible = false;
              if (!doc.formData.SparePartsId) {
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
      this.edit_loading = false
      this.UnitList = []
      this.$forceUpdate();
      this.formData = {
        SparePartsSpc: "",
        SparePartsExternalCode: "",
        Memo: ''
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
