<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.检验项目')" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchData.InspItemCode" :placeholder="$t('UI.编码')" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.InspItemName" :placeholder="$t('UI.名称')" clearable />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
          <el-button type="primary" @click="setDefect" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.检验缺陷') }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">

          <el-table-column prop="InspItemType" :label="$t('UI.项目类型')">
            <template #default="{row}">{{getInspItemType(row)}}</template>
          </el-table-column>
          <el-table-column prop="ValueType" :label="$t('UI.值类型')">
            <template #default="{row}">{{getValueType(row)}}</template>
          </el-table-column>
          <el-table-column prop="InspItemCode" :label="$t('UI.编码')">
          </el-table-column>
          <el-table-column prop="InspItemName" :label="$t('UI.名称')">
          </el-table-column>
          <el-table-column prop="IsEnable" :label="$t('UI.是否启用')">
            <template #default="{row}"><el-tag :type="row.IsEnable == 1 ? 'success' : 'danger'" disable-transitions>{{row.IsEnable == true ? $t('UI.是') : $t('UI.否')}}</el-tag></template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="150" fixed="right" align="center">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.编辑") }}</el-button>
                <el-button text @click="deleteRow($index, row)" class="table-del table-btn" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.删除") }}</el-button>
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
    <el-dialog class="dialog-small" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row>
          <el-col :span="12">
            <el-form-item :label="$t('UI.编码')" prop="InspItemCode">
              <el-input v-model="formData.InspItemCode" autocomplete="off" :placeholder="$t('UI.编码')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.名称')" prop="InspItemName">
              <el-input v-model="formData.InspItemName" autocomplete="off" :placeholder="$t('UI.名称')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.项目类型')" prop="InspItemType">
              <el-select v-model="formData.InspItemType" :placeholder="$t('UI.请选择项目类型')">
                <el-option v-for="item in InspItemTypeList" :key="item.InspItemTypeId" :value="item.InspItemTypeId" :label="item.InspItemTypeName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.值类型')" prop="ValueType">
              <el-select v-model="formData.ValueType" :placeholder="$t('UI.请选择值类型')" @change="changeValueType">
                <el-option v-for="item in ValueTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="formData.ValueType=='2000'">
            <el-form-item :label="$t('UI.值精度')" prop="ValuePrecision">
              <el-input-number :min="0" v-model="formData.ValuePrecision" :precision="0" :max="10"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.默认值') + ':'" prop="ValueDefault">
              <el-input v-model="formData.ValueDefault" :placeholder="$t('UI.输入文本')" v-if="formData.ValueType!='1000'"></el-input>
              <el-radio-group v-model="formData.ValueDefault" v-else>
                <el-radio value="1" label="1">{{ $t('UI.是') }}</el-radio>
                <el-radio value="0" label="0">{{ $t('UI.否') }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.是否启用')" prop="IsEnable">
              <el-switch v-model="formData.IsEnable"></el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.备注')">
              <el-input type="textarea" autosize v-model="formData.Memo" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs>
        <el-tab-pane :label="$t('UI.检验缺陷')">
          <el-row class="labelno" :gutter="10">
            <el-col :span="8">
              <el-form-item label-width="0">
                <el-input v-model="DefectName" clearable prefix-icon="el-icon-search" :placeholder="$t('UI.输入缺陷名称')"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="16">
              <el-form-item label-width="0">
                <el-button icon="el-icon-search" @click="filterInspDefectList">{{ $t('UI.查询') }}</el-button>
                <span style="float:right;line-height:30px">{{ $t('UI.已选') }} {{ checkDefectList.length }} {{ $t('UI.条') }}</span>
              </el-form-item>
            </el-col>
          </el-row>
          <el-checkbox-group v-model="checkDefectList" size="default" style="height:260px;overflow:auto">
            <el-checkbox v-for="item in dialogInspDefectList" :label="item.InspDefectId" :key="item.InspDefectId" border>{{item.InspDefectName}}</el-checkbox>
          </el-checkbox-group>
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <el-dialog class="dialog-medium" :append-to-body="false" v-model="inspDefectVisible" :title="$t('UI.检验缺陷')">
      <InspDefect ref="inspDefect" @updateList="updateList" />
    </el-dialog>
  </div>
</template>
<script>
import InspDefect from './InspDefect.vue';
export default {
  name: "InspItem",
  components: {
    InspDefect
  },
  data() {
    return {
      suffix: 'QCM.InspItem.',
      canEdit: false, //是否可编辑
      loading: false,
      edit_loading: false, //防止重复提交
      dialogName: this.$t('UI.检验项目'),
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        QuickKeyword: "",
        InspItemCode: "",
        InspItemName: "",
        PageIndex: 1,
        PageSize: 20
      },

      tableData: [],
      ruleForm: {
        InspItemCode: [
          { required: true, message: this.$t('UI.请输入编码'), trigger: "change" }
        ],
        InspItemName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: "change" }
        ],
        InspItemType: [
          { required: true, message: this.$t('UI.请选择项目类型'), trigger: "change" }
        ],
        ValueType: [
          { required: true, message: this.$t('UI.请选择值类型'), trigger: "change" }
        ],
        IsEnable: [
          { required: true, message: this.$t('UI.请选择是否启用'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      InspItemTypeList: [],
      ValueTypeList: [],
      inspDefectVisible: false,
      InspDefectList: [],
      dialogInspDefectList: [],
      checkDefectList: [],
      InspDefectName: "",
    };
  },
  created() { },
  mounted() {
    this.getData();
    this.getInspItemTypeList();
    this.getValueTypeList();
    this.getInspDefectList();
  },
  methods: {
    changeValueType() {
      this.$nextTick(function () {
        if (this.formData.ValueType != "2000") {
          this.formData.ValuePrecision = 0
        }
        if (this.formData.ValueType == "1000") {
          this.formData.ValueDefault = "0"
        } else {
          this.formData.ValueDefault = ""
        }
      })
    },
    updateList() {
      this.getInspDefectList();
    },
    filterInspDefectList() {
      const keyword = (this.InspDefectName || "").trim();
      if (!keyword) {
        this.dialogInspDefectList = JSON.parse(JSON.stringify(this.InspDefectList));
        return;
      }
      this.dialogInspDefectList = this.InspDefectList.filter(item => {
        return item.InspDefectName && item.InspDefectName.indexOf(keyword) > -1
      });
    },
    getInspDefectList() {
      this.$http.post("/api/QualityMgmt/GetDefectList", JSON.stringify({})).then(res => {
        if (res.status == 200) {
          this.InspDefectList = res.data.Collection;
          this.dialogInspDefectList = JSON.parse(JSON.stringify(this.InspDefectList));
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    setDefect() {
      this.inspDefectVisible = true;
    },
    getInspItemType(row) {
      let arr = this.InspItemTypeList.filter(a => { return a.InspItemTypeId == row.InspItemType })
      if (arr.length > 0) {
        return arr[0].InspItemTypeName
      }
    },
    getValueType(row) {
      let arr = this.ValueTypeList.filter(a => { return a.EnumValue == row.ValueType })
      if (arr.length > 0) {
        return arr[0].DisplayName
      }
    },
    getInspItemTypeList() {
      const sortFilter = {
        sortConditions: [{ FieldName: 'InspItemTypeName', Operator: 'ASC' }],
      }
      this.$http.post("/api/QualityMgmt/GetInspItemTypeList", JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          const data = res.data
          this.InspItemTypeList = Array.isArray(data) ? data : ((data && data.Collection) || [])
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    getValueTypeList() {
      this.$http.post("/api/QualityMgmt/GetInspValueTypeList").then(res => {
        if (res.status == 200) {
          this.ValueTypeList = res.data;
        } else {
          this.$message.error(this.resMessage(res));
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
    handleFilterApply() {
      this.searchData.QuickKeyword = "";
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.searchData.InspItemCode = "";
      this.searchData.InspItemName = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.InspItemCode = "";
      this.searchData.InspItemName = "";
      this.refreshSearch();
    },
    getData() {
      var sortFilter = {
        // sortConditions: [{ FieldName: "", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (this.searchData.InspItemCode && this.searchData.InspItemCode != "") {
          filters.push({
            FieldName: "InspItemCode",
            FieldValues: [this.searchData.InspItemCode],
            Operator: "Contains"
          });
        }
        if (this.searchData.InspItemName && this.searchData.InspItemName != "") {
          filters.push({
            FieldName: "InspItemName",
            FieldValues: [this.searchData.InspItemName],
            Operator: "Contains"
          });
        }
        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/QualityMgmt/GetInspItemList", JSON.stringify(sortFilter))
          .then(res => {
            this.loading = false;
            if (res.status == 200) {
              let result = res.data;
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
      }
    },
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/QualityMgmt/DeleteInspItemById";
        doc.$http.get(url, { id: row.InspItemId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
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
      this.activeName = "first";
      this.editVisible = true;
      doc.edit_loading = false
      this.$http.get("/api/QualityMgmt/GetInspItemById", { id: row.InspItemId }).then(res => {
        if (res.status == 200) {
          doc.formData = res.data;
          doc.InspDefectName = "";
          this.checkDefectList = doc.formData.InspItemDefect.map(item => item.InspDefectId);
          this.dialogInspDefectList = JSON.parse(JSON.stringify(this.InspDefectList));
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    // 保存编辑
    saveEdit() {
      let doc = this;
      this.$refs["form"].validate(valid => {
        if (valid) {
          this.formData.InspItemDefect = this.checkDefectList.map(item => ({ InspDefectId: item }));
          let url = doc.formData.InspItemId
            ? "/api/QualityMgmt/UpdateInspItem"
            : "/api/QualityMgmt/CreateInspItem";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          doc.$http.post(url, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              if (!doc.formData.InspItemId) {
                doc.searchData.PageIndex = 1;
              }
              doc.getData();
            } else {
              this.edit_loading = false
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
      this.activeName = "first";
      this.$forceUpdate();
      this.formData = {
        Memo: "",
      };
      this.InspDefectName = "";
      this.checkDefectList = [];
      this.dialogInspDefectList = JSON.parse(JSON.stringify(this.InspDefectList));

      this.$nextTick(function () {
        this.$refs["form"].resetFields();
      });
    }
  }
};
</script>
<style scoped>
.el-checkbox {
  margin-bottom: 12px;
}
</style>
