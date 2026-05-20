<template>
  <div v-dialogDrag>
    <div :class="FilterId?'':'container'">
      <SearchToolbar title="区域" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchData.AreaCode" :placeholder="$t('UI.Ctl_WorkCenter_Code_Title')" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.AreaName" :placeholder="$t('UI.Ctl_WorkCenter_Name_Title')" clearable />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t("UI.Func_Create_Title") }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: (FilterId?MaxHeight:$store.state.maxTableHeight) + 'px' }">
        <el-table :height="FilterId?MaxHeight:$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.Ctl_NO_Title')" width="80">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="AreaCode" :label="$t('UI.Ctl_WorkCenter_Code_Title')">
          </el-table-column>
          <el-table-column prop="AreaName" :label="$t('UI.Ctl_WorkCenter_Name_Title')">
          </el-table-column>
          <el-table-column prop="SiteName" :label="$t('UI.Ctl_Site_Name_Title')">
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
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Site_ID_Title') + ':'" prop="SiteId">
              <el-select v-model="formData.SiteId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                <el-option v-for="(item, index) in SiteList" :key="index" :value="item.SiteId" :label="item.SiteName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_WorkCenter_Code_Title') + ':'" prop="AreaCode">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formData.AreaCode">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_WorkCenter_Name_Title') + ':'" prop="AreaName">
              <el-input v-model="formData.AreaName" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Memo_Title') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :readonly="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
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
export default {
  name: "Area",
  data() {
    return {
      suffix: 'BAS.PhysicalModel.',
      InventoryList: [],
      canEdit: false, //是否可编辑
      loading: false,
      ProductList: [],
      MemberId: "",
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "AreaCode",
        PageIndex: 1,
        PageSize: 20
      },
      rolePageIndex: 1,
      rolePageSize: 5,
      childTotalCount: 0,
      tableData: [],
      ruleForm: {
        SiteId: [
          { required: true, message: this.$t('UI.Msg_Site_ID'), trigger: "change" }
        ],
        AreaCode: [
          { required: true, message: this.$t('UI.Msg_WorkCenter_Code'), trigger: "change" }
        ],
        AreaName: [
          { required: true, message: this.$t('UI.Msg_WorkCenter_Name'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      SiteList: []
    };
  },
  props: ["FilterId", "MaxHeight"],
  created() { },
  components: {},
  mounted() {
    this.getSiteList()
    this.getData();
  },
  methods: {
    getSiteList() {
      var sortFilter = {};
      var filters = [];
      filters.push({
        FieldName: "SiteId",
        FieldValues: [this.$store.state.defaultSiteId],
        Operator: "Equals"
      });
      sortFilter.filterConditions = filters;
      this.$http
        .post("/api/FactoryModel/GetSiteList", JSON.stringify(sortFilter))
        .then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.SiteList = result.Collection;
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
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
      this.searchData.AreaCode = "";
      this.searchData.AreaName = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.AreaCode = "";
      this.searchData.AreaName = "";
      this.refreshSearch();
    },
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "AreaCode", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (
          this.searchData.AreaName &&
          this.searchData.AreaName != ""
        ) {
          filters.push({
            FieldName: "AreaName",
            FieldValues: [this.searchData.AreaName],
            Operator: "Contains"
          });
        }
        if (
          this.searchData.AreaCode &&
          this.searchData.AreaCode != ""
        ) {
          filters.push({
            FieldName: "AreaCode",
            FieldValues: [this.searchData.AreaCode],
            Operator: "Contains"
          });
        }

        if (this.FilterId) {
          filters.push({
            FieldName: "SiteId",
            FieldValues: [this.FilterId],
            Operator: "Equals"
          });
        }
        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/FactoryModel/GetAreaList", JSON.stringify(sortFilter))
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
      }
    },
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/FactoryModel/DeleteAreaById";
        doc.$http.get(url, { id: row.AreaId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
            doc.getData();
            doc.$emit("updateList", 'Area' + row.AreaId)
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
      this.dialogName = this.FilterId ? '区域' : this.$t('UI.Func_Update_Title');
      this.editVisible = true;
      this.edit_loading = false
      this.$nextTick(function () {
        doc.formData = JSON.parse(JSON.stringify(row));
      });
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = doc.formData.AreaId
            ? "/api/FactoryModel/UpdateArea"
            : "/api/FactoryModel/CreateArea";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.editVisible = false;
              doc.getData();
              doc.$emit("updateList")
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
      this.activeName = "first";
      this.dialogName = this.FilterId ? '区域' : this.$t('UI.Func_Add_Title');
      this.$forceUpdate();

      this.$nextTick(function () {
        this.formData = {
          Memo: "",
          SiteId: this.FilterId
        };
        this.$refs.formData.resetFields();
      });
    }
  }
};
</script>
<style scoped>
.labelno >>> .el-form-item__content {
  margin-left: 0px !important;
}
.demo-table-expand {
  font-size: 0;
}

.demo-table-expand label {
  width: 50px;
  color: #99a9bf;
  float: left !important;
  height: 32px !important;
  line-height: 32px !important;
}

.el-form-items {
  margin-right: 0;
  margin-bottom: 0;
  width: calc((100% - 120px) / 4);
  float: left;
  display: flex;
  padding: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.el-form-items,
.addressSize {
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 14px;
}
.expandItem {
  position: relative;
  overflow: auto;
}
.expandItem:after {
  position: absolute;
  content: "";
  bottom: 0;
  left: 0;
  right: 0;
  height: 1px;
  background-color: #dcdcdc;
}
.expandItem:last-child:after {
  display: none;
}
</style>
