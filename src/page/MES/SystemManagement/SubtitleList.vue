<template>
  <div v-dialogDrag>
    <!-- class="container" -->
    <div>
      <SearchToolbar title="系统公告" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchData.SubtitleType" :placeholder="$t('UI.Ctl_Subtitle_SubtitleType_Title')" clearable />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.Func_Create_Title') }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <!-- <el-table-column label="" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column> -->
          <el-table-column prop="SubtitleSN" :label="$t('UI.Ctl_Subtitle_SubtitleSN_Title')" width="55">
          </el-table-column>
          <el-table-column prop="SubtitleTypeId" :label="$t('UI.Ctl_Subtitle_SubtitleType_Title')" :formatter="formatName">
          </el-table-column>
          <el-table-column prop="SubtitleContext" :label="$t('UI.Ctl_Subtitle_SubtitleContext_Title')" min-width="350px" show-overflow-tooltip>
          </el-table-column>
          <el-table-column prop="IsEnable" :label="$t('UI.Ctl_Subtitle_IsEnable_Title')">
            <template #default="{row}">
              {{row.IsEnable==1?$t('UI.Ctl_Yes_Title'):$t('UI.Ctl_No_Title')}}
            </template>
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
        <el-form-item :label="$t('UI.Ctl_Subtitle_SubtitleSN_Title')" prop="SubtitleSN">
          <el-input-number v-model="formData.SubtitleSN" :placeholder="$t('UI.Ctl_InputNumber_Title')" :min="0"></el-input-number>
        </el-form-item>
        <el-form-item :label="$t('UI.Ctl_Subtitle_SubtitleType_Title')" prop="SubtitleTypeId">
          <el-input class="input-with-select">
            <template #prepend>
              <el-select v-model="formData.SubtitleTypeId" :placeholder="$t('UI.Ctl_Select_Title')" filterable clearable>
                <el-option v-for="item,index in SubtitleTypeList" :value="item.SubtitleTypeId" :label="item.SubtitleTypeName" :key="index"></el-option>
              </el-select>
            </template>
            <template #append>
              <el-button @click="showSubtitleType">配置</el-button>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.Ctl_Subtitle_SubtitleContext_Title')" prop="SubtitleContext">
          <el-input type="textarea" :autosize="{ minRows: 3 }" v-model="formData.SubtitleContext" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.Ctl_Subtitle_IsEnable_Title')" prop="IsEnable">
          <el-switch v-model="formData.IsEnable"></el-switch>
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
export default {
  name: "Subtitle",
  data() {
    return {
      suffix: 'SYS.Subtitle.',
      canEdit: false, //是否可编辑
      loading: false,
      ProductList: [],
      MemberId: "",
      edit_loading: false, //防止重复提交
      dialogName: this.$t('UI.Ctl_Subtitle_Title'),
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        QuickKeyword: '',
        SubtitleType: '',
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      ruleForm: {
        SubtitleSN: [
          { required: true, message: this.$t('UI.Msg_Subtitle_SubtitleSN'), trigger: "change" }
        ],
        SubtitleTypeId: [
          { required: true, message: this.$t('UI.Msg_Subtitle_SubtitleType'), trigger: "change" }
        ],
        SubtitleContext: [
          { required: true, message: this.$t('UI.Msg_Subtitle_SubtitleContext'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {}
    };
  },
  props: ["SubtitleTypeId", "SubtitleTypeList"],
  created() { },
  mounted() {
    this.getData();
  },
  methods: {
    showSubtitleType() {
      this.$emit("showSubtitleType")
    },
    formatName: function (row, column) {
      var SubtitleType = this.SubtitleTypeList.filter(function (a) {
        return a.SubtitleTypeId == row.SubtitleTypeId;
      });
      if (SubtitleType.length > 0) {
        return SubtitleType[0].SubtitleTypeName;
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
    handleFilterApply() {
      this.searchData.QuickKeyword = "";
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.searchData.SubtitleType = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.SubtitleType = "";
      this.refreshSearch();
    },
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "SubtitleSN", Operator: "ASC" }, { FieldName: "IsEnable", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (this.searchData.SubtitleType && this.searchData.SubtitleType != "") {
          filters.push({
            FieldName: "SubtitleType",
            FieldValues: [this.searchData.SubtitleType],
            Operator: "Contains"
          });
        }

        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/Dashboard/GetSubtitleList", JSON.stringify(sortFilter))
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
        var url = "/api/Dashboard/DeleteSubtitleById";
        doc.$http.get(url, { id: row.SubtitleId }).then(res => {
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
          let url1 = doc.formData.SubtitleId
            ? "/api/Dashboard/UpdateSubtitle"
            : "/api/Dashboard/CreateSubtitle";
          if (!doc.formData.SubtitleForeColor) {
            doc.formData.SubtitleForeColor = ""
          }
          if (!doc.formData.SubtitleBackColor) {
            doc.formData.SubtitleBackColor = ""
          }
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.editVisible = false;
              if (!doc.formData.SubtitleId) {
                doc.searchData.PageIndex = 1;
              }
              doc.getData();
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
        SubtitleTypeId: "",
        SubtitleCyclicFrequency: "",
        SubtitleForeColor: "",
        SubtitleBackColor: "",
        IsEnable: false,
      };
      if (this.SubtitleTypeList.length == 1) {
        this.formData.SubtitleTypeId = this.SubtitleTypeList[0].SubtitleTypeId
      }
      this.$nextTick(function () {
        this.$refs["form"].resetFields();
      });
    }
  }
};
</script>
<style scoped>
>>> .el-input-group__prepend {
  width: calc(100% - 67px);
}
</style>
