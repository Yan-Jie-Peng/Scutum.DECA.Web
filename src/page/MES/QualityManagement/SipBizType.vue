<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <newOptionInput selectWidth="140" v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border highlight-current-row ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="SipTypeName" :label="$t('UI.类型')">
            <template #default="{row}">{{getSipType(row.SipType)}}</template>
          </el-table-column>
          <el-table-column prop="SipBizTypeCode" :label="$t('UI.业务类型编码')">
          </el-table-column>
          <el-table-column prop="SipBizTypeName" :label="$t('UI.业务类型名称')">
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
      <el-form ref="form" :model="formData" label-width="120px" :rules="ruleForm">
        <el-row>
          <el-col :span="24">
            <el-form-item :label="$t('UI.类型')" prop="SipType">
              <el-select v-model="formData.SipType" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="(item, index) in SipTypeList" :key="index" :value="item.Key" :label="item.Description"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.业务类型编码')" prop="SipBizTypeCode">
              <el-input v-model="formData.SipBizTypeCode" autocomplete="off" :placeholder="$t('UI.业务类型编码')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.业务类型名称')" prop="SipBizTypeName">
              <el-input v-model="formData.SipBizTypeName" autocomplete="off" :placeholder="$t('UI.业务类型名称')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注')">
              <el-input type="textarea" autosize v-model="formData.Memo" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<script>
export default {
  name: "SipBizType",
  data() {
    return {
      suffix: 'QCM.SipBizType.',
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [
        {
          label: this.$t('UI.业务类型编码'),
          value: "SipBizTypeCode"
        }, {
          label: this.$t('UI.业务类型名称'),
          value: "SipBizTypeName"
        }
      ],
      edit_loading: false, //防止重复提交
      dialogName: this.$t('UI.质检业务类型'),
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "SipBizTypeCode",
        PageIndex: 1,
        PageSize: 20
      },

      tableData: [],
      ruleForm: {
        SipType: [
          { required: true, message: this.$t('UI.请选择类型'), trigger: "change" }
        ],
        SipBizTypeCode: [
          { required: true, message: this.$t('UI.请输入业务类型编码'), trigger: "change" }
        ],
        SipBizTypeName: [
          { required: true, message: this.$t('UI.请输入业务类型名称'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      SipTypeList: [],
    };
  },
  created() { },
  mounted() {
    this.getData();
    this.getSipTypeList()
  },
  methods: {
    getSipType(type) {
      let obj = this.SipTypeList.find(a => {
        return a.Key == type
      })
      if (obj) {
        return obj.Description
      }
    },
    getSipTypeList() {
      var doc = this;
      var url = "/api/SystemMgmt/GetDictionaryByEnumType";
      var filter = { type: "SipType" };
      this.$http.get(url, filter).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.SipTypeList = result
          this.SipTypeList.forEach(item => {
            item.Key = parseInt(item.Key)
          })
        }
      });
    },
    addDetail() {
      var d = {
        SipBizTypeCode: "",
        SipBizTypeName: "",
        Memo: "",
      };
      this.formData.SipBizType.push(d);
    },
    handleDelete(index, r) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.SipBizType.splice(index, 1);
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
        // sortConditions: [{ FieldName: "", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.SipBizTypeCode && this.searchData.SipBizTypeCode != "") {
        filters.push({
          FieldName: "SipBizTypeCode",
          FieldValues: [this.searchData.SipBizTypeCode],
          Operator: "Contains"
        });
      }
      if (this.searchData.SipBizTypeName && this.searchData.SipBizTypeName != "") {
        filters.push({
          FieldName: "SipBizTypeName",
          FieldValues: [this.searchData.SipBizTypeName],
          Operator: "Contains"
        });
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/QualityMgmt/GetSipBizTypeList", JSON.stringify(sortFilter))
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
        var url = "/api/QualityMgmt/DeleteSipBizTypeById";
        doc.$http.get(url, { id: row.SipBizTypeId }).then(res => {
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
      this.edit_loading = false
      var url = "/api/QualityMgmt/GetSipBizTypeById";
      this.$http.get(url, { id: row.SipBizTypeId }).then(res => {
        if (res.status == 200) {
          this.formData = JSON.parse(res.data)
        }
      })
    },
    // 保存编辑
    saveEdit() {
      let doc = this;
      this.$refs["form"].validate(valid => {
        if (valid) {
          let url = doc.formData.SipBizTypeId
            ? "/api/QualityMgmt/UpdateSipBizType"
            : "/api/QualityMgmt/CreateSipBizType";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          doc.$http.post(url, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              if (!doc.formData.SipBizTypeId) {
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

      this.$nextTick(function () {
        this.$refs["form"].resetFields();
      });
    }
  }
};
</script>
<style scoped>
</style>
