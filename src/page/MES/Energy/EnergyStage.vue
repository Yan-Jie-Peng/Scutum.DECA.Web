<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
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
          <el-table-column :label="$t('UI.序号')" min-width="20%">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="EnergyStageCode" :label="$t('UI.编码')">
          </el-table-column>
          <el-table-column prop="EnergyStageName" :label="$t('UI.名称')">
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
            <el-form-item :label="$t('UI.编码') + ':'" prop="EnergyStageCode">
              <el-input v-model="formData.EnergyStageCode" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.名称') + ':'" prop="EnergyStageName">
              <el-input v-model="formData.EnergyStageName" clearable></el-input>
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
        <el-tab-pane :label="$t('UI.阶段仪表')" name="first">
          <el-table :data="formData.EnergyStageMeter" max-height="300" :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header">
            <el-table-column :label="$t('UI.仪表编码')">
              <template #default="scope">
                <el-select :disabled="!canEdit" v-model="scope.row.MeterId" filterable clearable :placeholder="$t('UI.请选择')">
                  <el-option v-for="item in MeterList" :key="item.MeterId" :value="item.MeterId" :label="item.MeterCode"></el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column :label="$t('UI.仪表名称')">
              <template #default="scope">
                {{getMeterName(scope.row)}}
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
  name: "EnergyStage",
  data() {
    return {
      suffix: 'Energy:EnergyStage:',
      activeName: "first",
      canEdit: false, //是否可编辑
      loading: false,
      MeterList: [],
      optionData0: [
        {
          label: this.$t('UI.编码'),
          value: "EnergyStageCode"
        },
        {
          label: this.$t('UI.名称'),
          value: "EnergyStageName"
        },
      ],
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "EnergyStageCode",
        PageIndex: 1,
        PageSize: 20,

      },
      rolePageIndex: 1,
      rolePageSize: 5,
      childTotalCount: 0,
      tableData: [],
      ruleForm: {
        EnergyStageCode: [
          { required: true, message: this.$t('UI.请填写编码'), trigger: "change" }
        ],
        EnergyStageName: [
          { required: true, message: this.$t('UI.请填写名称'), trigger: "change" }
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
    getRowMeters(row) {

    },
    getMeterName(row) {
      let obj = this.MeterList.find(a => {
        return a.MeterId == row.MeterId
      })
      if (obj) {
        return obj.MeterName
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
      this.formData.EnergyStageMeter.push({
      })
    },
    delete1(index) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.EnergyStageMeter.splice(index, 1); //从替代料列表移除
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
        sortConditions: [{ FieldName: "EnergyStageId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (
        this.searchData.EnergyStageCode &&
        this.searchData.EnergyStageCode != ""
      ) {
        filters.push({
          FieldName: "EnergyStageCode",
          FieldValues: [this.searchData.EnergyStageCode],
          Operator: "Contains"
        });
      }
      if (
        this.searchData.EnergyStageName &&
        this.searchData.EnergyStageName != ""
      ) {
        filters.push({
          FieldName: "EnergyStageName",
          FieldValues: [this.searchData.EnergyStageName],
          Operator: "Contains"
        });
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/EnergyStage/GetList", JSON.stringify(sortFilter))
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
        var url = "/api/EnergyStage/DeleteById";
        doc.$http.get(url, { id: row.EnergyStageId }).then(res => {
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
        console.log(row)
        var url = "/api/EnergyStage/GetById";
        this.$http.get(url, { id: this.formData.EnergyStageId }).then((res) => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            console.log(result)
          }
        });
      });
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          if (this.formData.EnergyStageMeter.length == 0) {
            this.$message.warning(this.$t('UI.仪表不能为空'))
            return
          }
          let arrIDs = []
          for (let i = 0; i < this.formData.EnergyStageMeter.length; i++) {
            if (!this.formData.EnergyStageMeter[i].MeterId) {
              this.$message.warning(this.$t('UI.详情第') + (i + 1) + this.$t('UI.行请选择仪表'))
              return
            }
            arrIDs.push(this.formData.EnergyStageMeter[i].MeterId)
          }
          if (new Set(arrIDs).size !== arrIDs.length) {
            this.$message.warning(this.$t('UI.不能添加重复的仪表'))
            return
          }
          let url1 = doc.formData.EnergyStageId
            ? "/api/EnergyStage/Update"
            : "/api/EnergyStage/Create";
          if (doc.edit_loading) {
            return
          }
          doc.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              if (!doc.formData.EnergyStageId) {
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
          EnergyStageMeter: [],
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
