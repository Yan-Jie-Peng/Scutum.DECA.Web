<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
          <el-row class="t-search-container">
            <!-- <div class="t-search-out2">
              <newOptionInput v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
            </div> -->
            <div class="t-search-out2">
              <el-date-picker style="width:300px" v-model="searchData.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" @change="changeDate" :clearable="false">
              </el-date-picker>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" min-width="20%">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="MeterName" :label="$t('UI.仪表')">
          </el-table-column>
          <el-table-column prop="RecordDateTime" :label="$t('UI.时间')" :formatter="DateTimeFormatHMS">
          </el-table-column>

          <el-table-column :label="$t('UI.操作')" fixed="right" align="center" width="150">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.编辑") }}</el-button>
                <el-button text class="table-del table-btn" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.删除") }}</el-button>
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
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">

        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.仪表') + ':'" prop="MeterId">
              <el-select :disabled="!canEdit" v-model="formData.MeterId" filterable clearable :placeholder="$t('UI.请选择')" @change="changeMeter">
                <el-option v-for="item in MeterList" :key="item.MeterId" :value="item.MeterId" :label="item.MeterName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.时间') + ':'" prop="RecordDateTime">
              <el-date-picker value-format="YYYY-MM-DD HH:mm:ss" format="YYYY-MM-DD HH:mm:ss" type="datetime" :placeholder="$t('UI.输入日期')" v-model="formData.RecordDateTime">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注')">
              <el-input type="textarea" :autosize="{ minRows: 1 }" v-model="formData.Memo" clearable></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs v-model="activeName" style="position:relative;margin-top:16px">
        <el-tab-pane :label="$t('UI.详情')" name="first">
          <el-table :data="formData.MeterManualReadingRecordDetail" max-height="300" :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header">
            <el-table-column prop="MeterParamId" :label="$t('UI.参数')">
              <template #default="scope">
                <el-select :disabled="!canEdit" v-model="scope.row.MeterParamId" filterable clearable :placeholder="$t('UI.请选择')">
                  <el-option v-for="item in MeterParamList" :key="item.MeterParamId" :value="item.MeterParamId" :label="item.MeterParamName"></el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="MeterParamValue" :label="$t('UI.参数值')">
              <template #default="scope">
                <el-input v-model="scope.row.MeterParamValue"></el-input>
              </template>
            </el-table-column>
            <el-table-column align="center" width="80" v-if="canEdit" fixed="right">
              <template #header>
                <el-tooltip :content="$t('UI.添加')" placement="left">
                  <el-button circle icon="el-icon-plus" @click="add1"></el-button>
                </el-tooltip>
              </template>
              <template #default="{row,$index}">
                <el-tooltip :content="$t('UI.删除')" placement="left">
                  <el-button circle icon="el-icon-delete" @click="delete1($index,row)"></el-button>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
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
  name: "MeterManualReadingRecord",
  data() {
    return {
      suffix: 'ENM.MeterManualRecord.',
      activeName: "first",
      MeterParamList: [],
      canEdit: false, //是否可编辑
      loading: false,
      MeterList: [],
      optionData0: [
        {
          label: this.$t('UI.仪表'),
          value: "MeterName"
        },
      ],
      MemberId: "",
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "MeterName",
        PageIndex: 1,
        PageSize: 20,

        DataRangeList: [this.$moment().add(-7, "days").format("YYYY-MM-DD"), this.$moment().format("YYYY-MM-DD")],
      },
      rolePageIndex: 1,
      rolePageSize: 5,
      childTotalCount: 0,
      tableData: [],
      ruleForm: {
        MeterId: [
          { required: true, message: this.$t('UI.请选择仪表'), trigger: "change" }
        ],
        RecordDateTime: [
          { required: true, message: this.$t('UI.请选择时间'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {}
    };
  },
  created() { },
  components: {},
  mounted() {
    this.getData();
    this.getMeterList()
  },
  methods: {
    changeMeter() {
      this.formData.MeterManualReadingRecordDetail = []
      this.MeterParamList = []
      if (this.formData.MeterId) {
        var url = "/api/EnergyMgmt/GetMeterById";
        this.$http.get(url, { id: this.formData.MeterId }).then((res) => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.MeterParamList = result.MeterParamItem
          }
        });
      }
    },
    getMeterList() {

      var doc = this;
      var url = "/api/EnergyMgmt/GetMeterList";
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = JSON.parse(res.data).Collection;
          doc.MeterList = result
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    add1() {
      this.formData.MeterManualReadingRecordDetail.push({
      })
    },
    delete1(index) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.MeterManualReadingRecordDetail.splice(index, 1); //从替代料列表移除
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
      // let v1 = this.searchData.optionValue;
      // let v2 = this.$refs.newOptionInput1.inputSearch;
      // this.optionData0.forEach(item => {
      //   this.searchData[item.value] = "";
      // });
      // this.searchData[v1] = v2;
      var sortFilter = {
        sortConditions: [{ FieldName: "MeterManualReadingRecordId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];

      if (this.searchData.DataRangeList && this.searchData.DataRangeList.length > 0) {
        filters.push({ FieldName: 'RecordDateTime', FieldValues: [this.$moment(this.searchData.DataRangeList[0]).format("YYYY-MM-DD")], Operator: 'IsGreaterThanOrEqaulTo' })
        filters.push({ FieldName: 'RecordDateTime', FieldValues: [this.$moment(this.searchData.DataRangeList[1]).add(1, 'day').format("YYYY-MM-DD")], Operator: 'IsLessThan' })
      }

      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/MeterManualReadingRecord/GetList", JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            console.log(result)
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
        var url = "/api/MeterManualReadingRecord/Delete";
        doc.$http.get(url, { id: row.MeterManualReadingRecordId }).then(res => {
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
      this.dialogName = this.$t('UI.编辑');
      this.editVisible = true;
      this.edit_loading = false
      this.$nextTick(function () {
        doc.formData = JSON.parse(JSON.stringify(row));
        var url = "/api/EnergyMgmt/GetMeterById";
        this.$http.get(url, { id: this.formData.MeterId }).then((res) => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.MeterParamList = result.MeterParamItem
          }
        });
      });
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          if (this.formData.MeterManualReadingRecordDetail.length == 0) {
            this.$message.warning(this.$t('UI.详情不能为空'))
            return
          }
          for (let i = 0; i < this.formData.MeterManualReadingRecordDetail.length; i++) {
            if (!this.formData.MeterManualReadingRecordDetail[i].MeterParamValue) {
              this.$message.warning(this.$t('UI.详情第') + (i + 1) + this.$t('UI.行参数值不能为空'))
              return
            }
          }
          let url1 = doc.formData.MeterManualReadingRecordId
            ? "/api/MeterManualReadingRecord/Update"
            : "/api/MeterManualReadingRecord/Create";
          if (doc.edit_loading) {
            return
          }
          doc.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              if (!doc.formData.MeterManualReadingRecordId) {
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
      this.activeName = "first";
      this.dialogName = this.$t('UI.新增');
      this.$forceUpdate();

      this.$nextTick(function () {
        this.formData = {
          MeterManualReadingRecordDetail: [],
          Memo: ""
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
