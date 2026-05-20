<template>
  <div v-dialogDrag>
    <div :class="FilterId?'':'container'">
      <SearchToolbar title="" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchData.StorageZoneCode" placeholder="编码" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.StorageZoneName" placeholder="名称" clearable />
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
          <el-table-column prop="StorageZoneCode" label="编码">
          </el-table-column>
          <el-table-column prop="StorageZoneName" label="名称">
          </el-table-column>
          <el-table-column prop="HasStorageUnit" label="是否有存储单元">
            <template #default="{row}">
              <el-tag v-if="row.HasStorageUnit" class="trueTag">·</el-tag>
              <el-tag v-else class="falseTag">·</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="AreaName" label="区域">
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
    <el-dialog class="dialog-mini" :append-to-body="false" title="存储区" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="120px" :rules="ruleForm">
        <el-col :span="24">
          <el-form-item label="区域:" prop="AreaId">
            <el-select v-model="formData.AreaId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
              <el-option v-for="(item, index) in AreaList" :key="index" :value="item.AreaId" :label="item.AreaName"></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item label="编码:" prop="StorageZoneCode">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formData.StorageZoneCode">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item label="名称:" prop="StorageZoneName">
              <el-input v-model="formData.StorageZoneName" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item label="是否有存储单元:" prop="HasStorageUnit">
              <el-switch v-model="formData.HasStorageUnit">
              </el-switch>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Memo_Title') + ':'" prop="Memo">
              <el-input type="textarea" autosize v-model="formData.Memo"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" class="dialog-footer-sure">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>

  </div>
</template>

<script>
import bus from '@/assets/js/bus'
export default {
  name: 'StorageZone',
  data() {
    return {
      suffix: 'BAS.PhysicalModel.',
      loading: true,
      editVisible: false,
      DetailItems: [],
      activeName: "0",
      searchData: {
        QuickKeyword: "",
        StorageZoneCode: "",
        StorageZoneName: "",
        PageIndex: 1,
        PageSize: 20
      },
      edit_loading: false,
      formData: {},
      ruleForm: {
        AreaId: [
          { required: true, message: "请选择区域", trigger: "change" }
        ],
        StorageZoneCode: [
          { required: true, message: "请输入编码", trigger: "change" }
        ],
        StorageZoneName: [
          { required: true, message: "请输入名称", trigger: "change" }
        ],
      },
      tableData: [],
      AreaList: [],
      TotalCount: 0,
    }
  },
  props: ["FilterId", "MaxHeight"],
  created() { },
  computed: {},
  mounted() {
    this.getAreaList()
    this.getData()
  },
  methods: {
    getAreaList() {
      this.$http
        .post("/api/FactoryModel/GetAreaList", JSON.stringify({}))
        .then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.AreaList = result.Collection;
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
      this.searchData.StorageZoneCode = "";
      this.searchData.StorageZoneName = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.StorageZoneCode = "";
      this.searchData.StorageZoneName = "";
      this.refreshSearch();
    },

    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "StorageZoneCode", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (
          this.searchData.StorageZoneName &&
          this.searchData.StorageZoneName != ""
        ) {
          filters.push({
            FieldName: "StorageZoneName",
            FieldValues: [this.searchData.StorageZoneName],
            Operator: "Contains"
          });
        }
        if (
          this.searchData.StorageZoneCode &&
          this.searchData.StorageZoneCode != ""
        ) {
          filters.push({
            FieldName: "StorageZoneCode",
            FieldValues: [this.searchData.StorageZoneCode],
            Operator: "Contains"
          });
        }

        if (this.FilterId) {
          filters.push({
            FieldName: "AreaId",
            FieldValues: [this.FilterId],
            Operator: "Equals"
          });
        }
        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http.post("/api/FactoryModel/GetStorageZoneList", JSON.stringify(sortFilter)).then(res => {
          this.loading = false
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.TotalCount = result.TotalCount;
            this.tableData = result.Collection;
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      }
    },
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/FactoryModel/DeleteStorageZoneById";
        doc.$http.get(url, { id: row.StorageZoneId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
            doc.getData();
            doc.$emit("updateList", 'StorageZone' + row.StorageZoneId)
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
      this.dialogName = this.FilterId ? '存储区' : this.$t('UI.Func_Update_Title');
      this.editVisible = true;
      this.edit_loading = false
      this.$nextTick(function () {
        doc.formData = JSON.parse(JSON.stringify(row));
      });
    },
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = doc.formData.StorageZoneId ? '/api/FactoryModel/UpdateStorageZone' : '/api/FactoryModel/CreateStorageZone';
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            doc.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.editVisible = false;
              doc.getData();
              doc.$emit("updateList")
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
      this.edit_loading = false
      this.activeName = "first";
      this.dialogName = this.FilterId ? '存储区' : this.$t('UI.Func_Add_Title');
      this.$forceUpdate();

      this.$nextTick(function () {
        this.formData = {
          AreaId: this.FilterId,
          HasStorageUnit: false,
          Memo: ""
        };
        this.$refs.formData.resetFields();
      });
    }
  },
}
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
.setBtn {
  position: absolute;
  right: 30px;
  top: 26px;
  font-size: 24px !important;
  cursor: pointer;
}
.setBtn >>> .el-icon-setting,
.setBtn >>> .el-icon-setting {
  font-size: 24px;
  color: #333333;
}
.container1 >>> .el-tabs__header {
  padding-right: 40px;
}
</style>

