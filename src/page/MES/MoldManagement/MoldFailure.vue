<template>
  <div v-dialogDrag>
    <div class="container">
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
      <div class="table-main" :style="{ height: $store.state.maxTableHeight  + 'px' }">
        <el-table :height="$store.state.maxTableHeight " :data="dataList" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column type="index" :label="$t('UI.Ctl_NO_Title')" min-width="20%">
          </el-table-column>
          <el-table-column prop="MoldFailureCode" :label="$t('UI.Ctl_WorkCenter_Code_Title')">
          </el-table-column>
          <el-table-column prop="MoldFailureName" :label="$t('UI.Ctl_WorkCenter_Name_Title')">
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
    <!-- 弹出框 -->
    <el-dialog class="dialog-mini" :append-to-body="false" title="模具故障" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
        <el-form-item :label="$t('UI.Ctl_WorkCenter_Code_Title') " prop="MoldFailureCode">
          <el-input v-model="formData.MoldFailureCode" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.Ctl_WorkCenter_Name_Title') " prop="MoldFailureName">
          <el-input v-model="formData.MoldFailureName" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
        </el-form-item>
        <el-form-item prop="Memo" label="备注">
          <el-input v-model="formData.Memo" type="textarea" :autosize="{ minRows: 1 }">
          </el-input>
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
  name: 'moldfailure',
  data() {
    return {
      suffix: 'MLD.MoldFailure.',
      edit_loading: false,
      ruleForm: {
        MoldFailureCode: [
          { required: true, message: "请输入编码", trigger: "change" }
        ],
        MoldFailureName: [
          { required: true, message: "请填写名称", trigger: "change" }
        ]
      },
      editVisible: false,
      formData: {},
      TotalCount: 0,
      dataList: [],
      loading: false,
      optionData0: [
        {
          label: "编码",
          value: "MoldFailureCode"
        },
        {
          label: "名称",
          value: "MoldFailureName"
        }
      ],
      searchData: {
        optionValue: "MoldFailureCode", //默认显示的下拉
        PageIndex: 1,
        PageSize: 20
      },
    }
  },
  created() { },
  computed: {},
  mounted() {
    this.InitData();
  },
  methods: {

    InitData: function () {
      //查询条件
      let v1 = this.searchData.optionValue;
      let v2 = this.$refs.newOptionInput1.inputSearch;
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      var doc = this;
      doc.loading = true;
      var url = "/api/MoldFailure/GetList";
      var sortFilter = {
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (doc.searchData.MoldFailureCode && doc.searchData.MoldFailureCode != "") {
        filters.push({
          FieldName: "MoldFailureCode",
          FieldValues: [doc.searchData.MoldFailureCode],
          Operator: "Contains"
        });
      }
      if (doc.searchData.MoldFailureName && doc.searchData.MoldFailureName != "") {
        filters.push({
          FieldName: "MoldFailureName",
          FieldValues: [doc.searchData.MoldFailureName],
          Operator: "Contains"
        });
      }
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        doc.loading = false;
        if (res.status == 200) {
          doc.TotalCount = JSON.parse(res.data).TotalCount;
          doc.dataList = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/MoldFailure/DeleteById";
        doc.$http.get(url, { id: row.MoldFailureId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
            doc.InitData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    //保存
    saveEdit() {
      let doc = this;
      this.$refs["form"].validate(validate => {
        if (validate) {
          let URL = this.formData.MoldFailureId
            ? "/api/MoldFailure/Update"
            : "/api/MoldFailure/Create";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(URL, JSON.stringify(this.formData)).then(res => {
            this.edit_loading = false;
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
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
    handleAdd() {
      this.editVisible = true;
      this.$nextTick(function () {
        this.formData = {
          Memo: ""
        }
        this.$refs.form.resetFields();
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
    // 编辑操作
    handleEdit(index, row) {
      this.editVisible = true;
      this.formData = JSON.parse(JSON.stringify(row));
    },

    //搜索
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.InitData();
    },

    toSearch(v1, v2) {
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.InitData();
    },
  }
}
</script>

