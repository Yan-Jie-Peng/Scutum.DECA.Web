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
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="EqClassName" :label="$t('UI.设备分类')">
          </el-table-column>

          <el-table-column prop="EqMaintSpecCode" :label="$t('UI.编码')">
          </el-table-column>
          <el-table-column prop="EqMaintSpecName" :label="$t('UI.名称')">
          </el-table-column>
          <el-table-column prop="EqMaintSpecVersion" :label="$t('UI.版本')">
          </el-table-column>

          <el-table-column prop="EqMaintSpecStatus" :label="$t('UI.状态')">
            <template #default="scope">
              <el-tag :type="specStatusTagType(scope.row.EqMaintSpecStatus)" disable-transitions>{{ specStatusText(scope.row.EqMaintSpecStatus) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" fixed="right" width="80" align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="show($index, row)" :disabled="DisabledBtn(suffix+'View')">{{$t('UI.查看')}}</el-button>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                    {{$t('UI.编辑')}}</el-button>
                  <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">
                    {{$t('UI.删除')}}</el-button>
                  <el-button text class="main-operation-button" v-show="CheckVisiable(row)" @click="check($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.审核')}}</el-button>
                  <el-button text class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.撤审')}}</el-button>
                  <el-button text class="main-operation-button" v-show="ReleaseVisiable(row)" @click="releaseSpec($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.发布')}}</el-button>
                  <el-button text class="main-operation-button" v-show="UnReleaseVisiable(row)" @click="unReleaseSpec($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.取消发布')}}</el-button>
                  <el-button text class="main-operation-button" v-show="ObsoleteVisiable(row)" @click="obsoleteSpec($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.废止')}}</el-button>

                </template>
                <div class="table-set-btn">
                  <el-button icon="el-icon-setting" type="text" style="fontSize:16px;"></el-button>
                </div>
              </el-tooltip>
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
      <div v-loading="dialogLoading">
        <el-form ref="form" :model="formData" label-width="70px" :rules="ruleForm">
          <el-row>

            <el-col :span="8">
              <el-form-item :label="$t('UI.设备分类')" prop="EqClassId">
                <el-select v-model="formData.EqClassId" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit">
                  <el-option v-for="item in eqClassList" :key="item.EqClassId" :value="item.EqClassId" :label="item.EqClassName"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('UI.编码')" prop="EqMaintSpecCode">
                <el-input v-model="formData.EqMaintSpecCode" style="height: 30px; line-height: 30px;" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('UI.名称')" prop="EqMaintSpecName">
                <el-input v-model="formData.EqMaintSpecName" :placeholder="$t('UI.输入文本')" :disabled="!canEdit">
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="8">
              <el-form-item :label="$t('UI.版本')" prop="EqMaintSpecVersion">
                <el-input v-model="formData.EqMaintSpecVersion" :placeholder="$t('UI.输入文本')" :disabled="!canEdit">
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('UI.备注')">
                <el-input type="textarea" autosize v-model="formData.Memo" :placeholder="$t('UI.输入备注')" :disabled="!canEdit">
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
        <el-tabs v-model="activeName">
          <el-tab-pane :label="$t('UI.明细')" name="first">
            <el-table :data="DetailItems" border class="table" ref="multipleTable" header-cell-class-name="table-header" v-if="editVisible">
              <el-table-column prop="SN" :label="$t('UI.序号')">
                <template #default="scope">
                  <el-input-number v-model="scope.row.SN" :placeholder="$t('UI.输入数字')" :controls="false" :min="0" :disabled="!canEdit"></el-input-number>
                </template>
              </el-table-column>
              <el-table-column prop="ParameterName" :label="$t('UI.参数名称')">
                <template #default="scope">
                  <el-input v-model="scope.row.ParameterName" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
                </template>
              </el-table-column>
              <el-table-column prop="ParameterDataSource" :label="$t('UI.保养方法')">
                <template #default="scope">
                  <el-input :disabled="!canEdit" v-model="scope.row.ParameterDataSource" :placeholder="$t('UI.输入文本')"></el-input>
                </template>
              </el-table-column>
              <el-table-column prop="IsRequired" :label="$t('UI.必填')">
                <template #default="scope">
                  <el-Checkbox :disabled="!canEdit" v-model="scope.row.IsRequired"></el-Checkbox>
                </template>
              </el-table-column>
              <el-table-column prop="Memo" :label="$t('UI.备注')">
                <template #default="scope">
                  <el-input :disabled="!canEdit" v-model="scope.row.Memo" :placeholder="$t('UI.输入备注')"></el-input>
                </template>
              </el-table-column>
              <el-table-column align="center" width="60" v-if="canEdit">
                <template #header>
                  <el-tooltip :content="$t('UI.添加')" placement="right">
                    <el-button circle icon="el-icon-plus" @click="addDetail()"></el-button>
                  </el-tooltip>
                </template>
                <template #default="scope">
                  <el-tooltip :content="$t('UI.删除')" placement="right">
                    <el-button circle class="itemBtn" icon="el-icon-delete" @click="handleDelete(scope.$index, scope.row)"></el-button>
                  </el-tooltip>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <!-- <el-tab-pane name="orderProcessing" label="单据日志" v-if="!canEdit">
            <el-table :data="OrderProcessingRecord" :empty-text="$t('UI.没有数据')">
              <el-table-column prop="OperationDateTime" label="操作时间" :formatter="DateTimeFormat">
              </el-table-column>
              <el-table-column prop="OrderProcess" label="单据进程">
                <template #default="scope">
                  <el-tag :type="ProcessType(scope.row.OrderProcess)" disable-transitions>{{ProcessLabel(scope.row.OrderProcess)}}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="OperatorName" label="操作人">
              </el-table-column>
            </el-table>
          </el-tab-pane> -->
        </el-tabs>
      </div>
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
import eqSpecPageMixin from '@/mixins/eqSpecPageMixin'

export default {
  name: "EquipmentMaintenanceSpecification",
  mixins: [eqSpecPageMixin],
  data() {
    return {
      specType: 'maint',
      suffix: 'EQP.EquipmentMaintenanceSpecification.',
      InventoryList: [],
      dialogLoading: false,
      OrderProcessingRecord: [],
      DetailItems: [],
      EquipmentGroupList: [],
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [
        { label: this.$t('UI.名称'), value: "EqMaintSpecName" },
        { label: this.$t('UI.编码'), value: "EqMaintSpecCode" }
      ],
      edit_loading: false, //防止重复提交
      dialogName: this.$t('UI.维保规格书'),
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "EqMaintSpecName",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      ruleForm: {
        EqClassId: [
          { required: true, message: this.$t('UI.请选择设备分类'), trigger: "change" }
        ],
        EqMaintSpecCode: [
          { required: true, message: this.$t('UI.请输入编码'), trigger: "change" }
        ],
        EqMaintSpecName: [
          { required: true, message: this.$t('UI.请输入名称'), trigger: "change" }
        ],
        EqMaintSpecVersion: [
          { required: true, message: this.$t('UI.请输入版本'), trigger: "change" }
        ]
      },
      editVisible: false,
      TotalCount: 0,
      formData: {}
    };
  },
  created() { },
  mounted() {
    this.getData();
    this.initEqClassList();
    this.InitInventoryList()
  },
  methods: {
    EditVisiable(row) { return this.specEditVisible(row) },
    DeleteVisiable(row) { return this.specDeleteVisible(row) },
    CheckVisiable(row) { return this.specReviewVisible(row) },
    UnCheckVisiable(row) { return this.specUnReviewVisible(row) },
    ReleaseVisiable(row) { return this.specReleaseVisible(row) },
    UnReleaseVisiable(row) { return this.specUnReleaseVisible(row) },
    ObsoleteVisiable(row) { return this.specObsoleteVisible(row) },
    releaseSpec(i, row) { this.specRelease(row) },
    unReleaseSpec(i, row) { this.specUnRelease(row) },
    obsoleteSpec(i, row) { this.specObsolete(row) },
    InitInventoryList: function () {
      var doc = this;
      return new Promise((resolve, reject) => {
        var url = "/api/Spareparts/GetList";
        var sortFilter = {};
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            doc.InventoryList = JSON.parse(res.data).Collection;
            resolve();
          } else {
            reject();
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    addDetail() {
      this.DetailItems.push({
        SN: 0,
        ParameterName: '',
        ParameterDataSource: '',
        IsRequired: false,
        Memo: '',
      });
    },
    // 删除操作
    handleDelete(index, r) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.DetailItems.splice(index, 1);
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
        sortConditions: [{ FieldName: "EqMaintSpecId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.EqMaintSpecName) {
        filters.push({ FieldName: "EqMaintSpecName", FieldValues: [this.searchData.EqMaintSpecName], Operator: "Contains" });
      }
      if (this.searchData.EqMaintSpecCode) {
        filters.push({ FieldName: "EqMaintSpecCode", FieldValues: [this.searchData.EqMaintSpecCode], Operator: "Contains" });
      }

      sortFilter.filterConditions = filters;
      this.specFetchList(sortFilter);
    },
    deleteRow(index, row) {
      this.specDeleteRow(row);
    },
    // 触发搜索按钮
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },

    saveEdit() {
      this.formData.DetailItems = this.DetailItems;
      this.specSaveEdit();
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
      this.DetailItems = []
      this.formData = {
        EqMaintSpecStatus: "",
        Memo: '',
      };

      this.$nextTick(function () {
        this.$refs["form"].resetFields();
      });
    },

    //详情展示
    show(index, row) {
      this.canEdit = false;
      this.getById(row)

    },
    handleEdit(index, row) {
      this.canEdit = true;
      this.DetailItems = []
      this.getById(row)

    },

    check(index, row) { this.specReview(row) },
    uncheck(index, row) { this.specUnReview(row) },
    getById(row) {
      this.editVisible = true;
      this.edit_loading = false;
      this.DetailItems = [];
      this.specLoadById(row);
    },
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
