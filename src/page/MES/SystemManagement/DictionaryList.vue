<template>
  <div v-dialogDrag style="height:100%">
    <div class="t-search-box">
      <div class="t-search-input-box t-search-input-box-2-btn ">
        <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{
          $t("UI.Func_Create_Title")
        }}</el-button>
        <el-row class="t-search-container">
          <div class="t-search-out2">
            <newOptionInput v-model="searchData.optionValue" @search="toSearch" :optionData="optionData0" ref="newOptionInput1"></newOptionInput>
          </div>
          <!-- <div :class="showMoreSearch?'t-moreSearch t-moreSearch-show':'t-moreSearch'" @click="setShowMore">
              <div class='t-moreSearchText'>高级搜索</div>
              <i :class="showMoreSearch?'s-icon-gengduo1-show s-icon-gengduo1 s-iconfont':'s-icon-gengduo1 s-iconfont' "></i>
            </div> -->
          <div class="t-refresh-out" @click="refreshSearch">
            查询
          </div>
        </el-row>
        <!-- <el-row class="t-search-container-more" v-show="showMoreSearch">
            <div class="t-search-more-item">
              <newOption v-model="aaa" placeholder="" :disabled='false' filterable :optionData="optionData0"></newOption>
            </div>
            <div class="t-search-more-item">
              <el-input v-model="aaa" clearable></el-input>
            </div>
            <div class="m-more-action-row">
              <el-button>搜索</el-button>
              <el-button>重置</el-button>
            </div>
          </el-row> -->
      </div>
    </div>
    <div class="table-main" :style="{ height: $store.state.maxTableHeight - 60 + 'px' }">
      <el-table :height="$store.state.maxTableHeight - 60" :data="dataList" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
        <el-table-column type="index" :label="$t('UI.Ctl_NO_Title')" width="50px">
        </el-table-column>
        <el-table-column prop="DictionaryIndexId" :formatter="formatName" :label="$t('UI.Ctl_Dictionary_Index_Title')">
        </el-table-column>
        <el-table-column prop="DictionaryKey" :label="$t('UI.Ctl_Dictionary_Key_Title')">
        </el-table-column>
        <el-table-column prop="DictionaryValue" :label="$t('UI.Ctl_Dictionary_Value_Title')">
        </el-table-column>
        <el-table-column :label="$t('UI.Ctl_Operation_Title')" width="100" align="center">

          <template #default="scope">
            <div class="table-set-btn">
              <el-button text class="table-btn" @click="handleEdit(scope.$index, scope.row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.Ctl_Device_EditGroup_Title") }}</el-button>
              <el-button text class="table-del table-btn" @click="handleDelete(scope.$index, scope.row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.Ctl_Delete_Title") }}</el-button>
            </div>

          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="pagination">
      <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
    </div>

    <!-- 弹出框 -->
    <el-dialog class="dialog-small" :append-to-body="false" :title="$t('UI.Ctl_Dictionary_Title')" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
        <el-form-item :label="$t('UI.Ctl_Dictionary_Index_Title') + ':'" prop="DictionaryIndexId">
          <el-select v-model="formData.DictionaryIndexId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')" disabled>
            <el-option v-for="(item, index) in DictionaryIndexList" :key="index" :value="item.DictionaryIndexId" :label="item.DictionaryIndexName"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('UI.Ctl_Dictionary_Key_Title') + ':'" prop="DictionaryKey">
          <el-input v-model="formData.DictionaryKey" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.Ctl_Dictionary_Value_Title') + ':'" prop="DictionaryValue">
          <el-input v-model="formData.DictionaryValue" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" class="dialog-footer-sure" :loading="edit_loading">{{
            $t("UI.Func_Save_Title")
          }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: "",
  data() {
    return {
      suffix: 'SYS.Dictionary.',
      edit_loading: false,
      // DictionaryIndexList: [],
      ruleForm: {
        DictionaryIndexId: [
          { required: true, message: "请选择分类", trigger: "change" }
        ],
        DictionaryKey: [
          { required: true, message: "请填写key", trigger: "change" }
        ],
        DictionaryValue: [
          { required: true, message: "请填写value", trigger: "change" }
        ]
      },
      importVisible: false,
      optionData0: [
        {
          label: "Key",
          value: "DictionaryKey"
        },
        {
          label: "Value",
          value: "DictionaryValue"
        }
      ],
      InventoryId: "",
      SearchInvList: [],
      SearchParamsList: [],
      loading: true,
      searchData: {
        optionValue: "DictionaryKey", //默认显示的下拉
        PageIndex: 1,
        PageSize: 20
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      InventoryClassList: [],
      dataList: [],
      classItems: []
    };
  },
  props: ["DictionaryIndexId", "$store.state.maxTableHeight", "DictionaryIndexList"],
  created() { },
  computed: {},
  mounted() {
    this.InitData();
  },
  watch: {},
  methods: {
    formatName: function (row, column) {
      var dictionaryIndex = this.DictionaryIndexList.filter(function (a) {
        return a.DictionaryIndexId == row.DictionaryIndexId;
      });
      if (dictionaryIndex.length > 0) {
        return dictionaryIndex[0].DictionaryIndexName;
      }
    },
    //保存
    saveEdit() {
      let doc = this;
      this.$refs["form"].validate(validate => {
        if (validate) {
          let URL = this.formData.DictionaryId
            ? "/api/Dictionary/Update"
            : "/api/Dictionary/Create";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(URL, JSON.stringify(this.formData)).then(res => {
            this.edit_loading = false;
            if (res.status == 200) {
              doc.editVisible = false;
              doc.InitData();
            } else {
              doc.$message.error(this.resMessage(res));
            }
          }).catch(() => {
            this.edit_loading = false;

          });
        }
      });
    },
    handleDelete(index, row) {
      let doc = this;
      doc.$confirmMsg(function () {
        if (row.DictionaryIndexId) {
          var url = "/api/Dictionary/DeleteById";
          doc.$http.get(url, { id: row.DictionaryId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
              doc.InitData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        } else {
          doc.DetailItems.splice(index, 1);
        }
      });
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.InitData();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.searchData.PageIndex = val;
      this.InitData();
    },
    handleAdd() {
      this.editVisible = true;
      this.$nextTick(function () {
        this.formData = {};
        this.formData.DictionaryIndexId = this.DictionaryIndexId;
        this.$refs.form.resetFields();
      });
    },
    //编辑
    handleEdit(index, row) {
      this.editVisible = true;
      this.formData = JSON.parse(JSON.stringify(row));
    },

    //触发搜索
    toSearch(v1, v2) {
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.InitData();
    },
    //搜索
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.InitData();
    },

    InitData: function () {
      //查询条件
      let v1 = this.searchData.optionValue;
      let v2 = this.$refs.newOptionInput1.inputSearch;
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      var doc = this;
      doc.loading = true;
      var url = "/api/Dictionary/GetList";
      var sortFilter = {
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filter = [];
      if (doc.searchData.DictionaryKey && doc.searchData.DictionaryKey != "") {
        filter.push({
          FieldName: "DictionaryKey",
          FieldValues: [doc.searchData.DictionaryKey],
          Operator: "Contains"
        });
      }
      if (
        doc.searchData.DictionaryValue &&
        doc.searchData.DictionaryValue != ""
      ) {
        filter.push({
          FieldName: "DictionaryValue",
          FieldValues: [doc.searchData.DictionaryValue],
          Operator: "Contains"
        });
      }

      if (doc.DictionaryIndexId != "") {
        filter.push({
          FieldName: "DictionaryIndexId",
          FieldValues: [doc.DictionaryIndexId],
          Operator: "Equals"
        });
      }
      sortFilter.filterConditions = filter;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        doc.loading = false;
        if (res.status == 200) {
          doc.TotalCount = JSON.parse(res.data).TotalCount;
          doc.dataList = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res));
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
