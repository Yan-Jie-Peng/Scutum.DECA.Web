<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">添加</el-button>
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <newOptionInput selectWidth="140" v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">
              查询
            </div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.Ctl_NO_Title')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="RepairOrderNO" :label="$t('UI.Ctl_RepairOrderNO')">
          </el-table-column>
          <el-table-column prop="RepairOrderStatus" :label="$t('UI.Ctl_RepairOrderStatus')">
            <template #default="scope">
              <el-tag :type="scope.row.RepairOrderStatus === '100' ? 'success' :scope.row.RepairOrderStatus === '200' ? 'warning' :scope.row.RepairOrderStatus === '300' ? 'danger':'info' " disable-transitions>{{$t(scope.row.RepairOrderStatus === '100'? 'UI.Ctl_Create_Title' : scope.row.RepairOrderStatus === '200' ? 'UI.Ctl_Check_Title' : scope.row.RepairOrderStatus === '300' ? 'UI.Ctl_Complete_Title' : 'UI.Ctl_Close_Title')}}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="EquipmentCode" :label="$t('UI.Ctl_Equipment_Title')">
          </el-table-column>
          <el-table-column prop="RepairOrderDate" :formatter="DateTimeFormat" :label="$t('UI.Ctl_RepairOrderDate')">
          </el-table-column>

          <el-table-column prop="StartTime" :formatter="DateTimeFormat" :label="$t('UI.Ctl_StartTime')">
          </el-table-column>
          <el-table-column prop="EndTime" :formatter="DateTimeFormat" :label="$t('UI.Ctl_EndTime')">
          </el-table-column>

          <el-table-column prop="Memo" :label="$t('UI.Ctl_Memo_Title')">
          </el-table-column>
          <el-table-column :label="$t('UI.Ctl_Operation_Title')" fixed="right" width="80" align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="show($index, row)">{{$t('UI.Func_ViewDetails_Title')}}</el-button>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                    {{$t('UI.Ctl_Edit_Title')}}</el-button>
                  <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">
                    {{$t('UI.Ctl_Delete_Title')}}</el-button>
                  <el-button text class="main-operation-button" v-show="CheckVisiable(row)" @click="check($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.Func_Check_Title')}}</el-button>
                  <!-- <el-button text  class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.Func_UnCheck_Title')}}</el-button> -->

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
        <el-form ref="form" :model="formData" label-width="90px" :rules="ruleForm">
          <el-row>
            <el-col :span="12">
              <el-form-item :label="$t('UI.Ctl_RepairOrderNO')" prop="RepairOrderNO">
                <el-input v-model="formData.RepairOrderNO" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')" disabled></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.Ctl_RepairOrderDate')" prop="RepairOrderDate">
                <el-date-picker :disabled="!canEdit" v-model="formData.RepairOrderDate" type="date" :placeholder="$t('UI.Ctl_InputDate_Title')" value-format="YYYY-MM-DD" format="YYYY-MM-DD">
                </el-date-picker>
              </el-form-item>
            </el-col>

          </el-row>
          <el-row>
            <el-col :span="12">
              <el-form-item label="业务类型" prop="BusinessType">
                <el-select v-model="formData.BusinessType" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')" :disabled="!canEdit">
                  <el-option v-for="item in BusinessTypeList" :key="item.DictionaryKey" :value="item.DictionaryKey" :label="item.DictionaryValue"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.Ctl_RepairRequisitionOrderNO')" prop="RequisitionOrderNO">
                <el-input :disabled="!canEdit" :placeholder="$t('UI.Ctl_Select_Title')" v-model="formData.RequisitionOrderNO" readonly>
                  <template #append v-if="canEdit">
                    <el-button @click="showRequisitionOrder" icon="el-icon-search"></el-button>

                  </template>
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="12">
              <el-form-item label="维修说明" prop="EquipmentRepairContent">
                <el-input :disabled="!canEdit" v-model="formData.EquipmentRepairContent" autocomplete="off" placeholder="输入维修说明"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.Ctl_EquipmentCode')">
                <el-input v-model="formData.EquipmentCode" autocomplete="off" disabled :placeholder="$t('UI.Ctl_InputText_Title')"> </el-input>
              </el-form-item>
            </el-col>

          </el-row>
          <el-row>
            <el-col :span="12">
              <el-form-item :label="$t('UI.Ctl_StartTime')" prop="StartTime">
                <el-date-picker :disabled="!canEdit" v-model="formData.StartTime" type="date" :placeholder="$t('UI.Ctl_InputDate_Title')" value-format="YYYY-MM-DD" format="YYYY-MM-DD">
                </el-date-picker>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.Ctl_EndTime')" prop="EndTime">
                <el-date-picker :disabled="!canEdit" v-model="formData.EndTime" type="date" :placeholder="$t('UI.Ctl_InputDate_Title')" value-format="YYYY-MM-DD" format="YYYY-MM-DD">
                </el-date-picker>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>

            <el-col :span="12">
              <el-form-item :label="$t('UI.Ctl_Memo_Title')">
                <el-input :disabled="!canEdit" v-model="formData.Memo" autocomplete="off" :placeholder="$t('UI.Ctl_InputMemo_Title')"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
        <el-tabs v-model="activeName">
          <el-tab-pane label="设备维修单消耗记录" name="first">
            <el-table :data="DetailItems" border class="table" ref="multipleTable" header-cell-class-name="table-header" v-if="editVisible">
              <el-table-column label="零件编码">
                <template #default="scope">
                  <el-select v-model="scope.row.SparePartsId" filterable clearable @change="
                      SelectProduct( scope.$index,scope.row)
                    " :disabled="!canEdit">
                    <el-option v-for="(item, index) in SparePartsFilterList" :key="index" :value="item.SparePartsId" :label="item.SparePartsCode"></el-option>
                  </el-select>
                </template>
              </el-table-column>

              <el-table-column label="零件名称">
                <template #default="scope">
                  {{scope.row.SparePartsName}}
                </template>
              </el-table-column>

              <el-table-column label="批号">
                <template #default="scope">
                  <el-input v-model="scope.row.LotNO" :disabled="!canEdit"></el-input>
                </template>
              </el-table-column>
              <el-table-column label="数量">
                <template #default="scope">
                  <el-input-number :controls="false" v-model="scope.row.Quantity" :min="0" :disabled="!canEdit"></el-input-number>
                </template>
              </el-table-column>
              <el-table-column label="备注">
                <template #default="scope">
                  <el-input v-model="scope.row.Memo" :disabled="!canEdit"></el-input>
                </template>
              </el-table-column>
              <el-table-column align="center" width="60" v-if="canEdit">
                <template #header>
                  <el-tooltip content="添加" placement="right">
                    <el-button circle icon="el-icon-plus" @click="addDetail()"></el-button>
                  </el-tooltip>
                </template>
                <template #default="scope">
                  <el-tooltip :content="$t('UI.Func_Delete_Title')" placement="right">
                    <el-button circle class="itemBtn" icon="el-icon-delete" @click="handleDelete(scope.$index, scope.row)"></el-button>
                  </el-tooltip>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <el-tab-pane name="image" label="图样资料">
            <el-row>
              <UploadCardList :disabled="!canEdit" v-model:fileList="formData.Attachment"></UploadCardList>
              <el-col v-if="
                formData.Attachment && formData.Attachment.length == 0&&!canEdit
              ">暂无拍照信息</el-col>
            </el-row>
          </el-tab-pane>
          <!-- <el-tab-pane name="orderProcessing" label="单据日志" v-if="!canEdit">
            <el-table :data="OrderProcessingRecord" :empty-text="$t('UI.Nav_System_NoRecord')">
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
          <el-button type="info" @click="saveEdit" :loading="edit_loading" :disabled="dialogLoadingImg" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 引入维修申请单 -->
    <el-dialog v-model="dialogRequisitionVisible" :close-on-click-modal="false" class="dialog-large" :append-to-body="false" title="维修申请单" top="5vh">
      <el-form label-width="100px" v-loading="loadingR">
        <!--@*引用内容*@-->
        <div class="border">
          <!--@*明细列表*@-->
          <el-table :data="EquipmentRepairRequisitionOrderList" @selection-change="MoldRepairRequisitionOrderChange" ref="refTable" :empty-text="$t('UI.Nav_System_NoRecord')" class="moTable">
            <el-table-column type="selection" width="55">
            </el-table-column>
            <el-table-column prop="EquipmentRequistionOrderNO" label="单据号">
            </el-table-column>
            <el-table-column prop="EquipmentRequistionOrderDate" label="单据日期" :formatter="DateTimeFormat">
            </el-table-column>
            <el-table-column prop="EquipmentCode" :label="$t('UI.Ctl_Equipment_Title')">
            </el-table-column>
            <el-table-column prop="EquipmentFailureName" :label="$t('UI.Ctl_EquipmentFailure_Title')">
            </el-table-column>

          </el-table>
        </div>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="ReferenceSubmit" v-if="canEdit " class="dialog-footer-sure">{{ $t("UI.Func_Reference_Title") }}</el-button>
          <el-button @click="dialogRequisitionVisible = false" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'EquipmentRepairOrder',
  data() {
    return {
      suffix: 'Equipment.EquipmentRepairOrder.',
      dialogLoadingImg: false,
      dialogVisible: false,
      dialogImageUrl: "",
      loading1: false,
      resetCode: true,
      SparePartsFilterList: [],
      dialogRequisitionVisible: false,
      MoldRepairRequisitionOrderSelection: [],
      BusinessTypeList: [],
      dialogLoading: false,
      OrderProcessingRecord: [],
      DetailItems: [],
      EquipmentGroupList: [],
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [

        {
          label: "单据号",
          value: "RepairOrderNO"
        }
      ],
      edit_loading: false, //防止重复提交
      dialogName: "维修单",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "RepairOrderNO",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      ruleForm: {
        RepairOrderNO: [
          { required: true, message: "请输入维修单据号", trigger: "change" }
        ],
        RepairOrderDate: [
          { required: true, message: "请选择维修日期", trigger: "change" }
        ],
        BusinessType: [
          { required: true, message: "请选择业务类型", trigger: "change" }
        ],
        RequisitionOrderNO: [
          { required: true, message: "请选择维修申请单号", trigger: "change" }
        ],
        EquipmentRepairContent: [
          { required: true, message: "请输入维修说明", trigger: "change" }
        ],
        StartTime: [
          { required: true, message: "请选择开始时间", trigger: "change" }
        ],
        EndTime: [
          { required: true, message: "请选择结束时间", trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      EquipmentRepairRequisitionOrderList: [],
      loadingR: true,
    }
  },
  created() { },
  computed: {},
  mounted() {
    this.getData()
    this.getBusinessTypeList()
    this.InitSparePartsListFilter()
  },
  methods: {
    //选择数据类型
    SelectProduct(index, row) {
      this.DetailItems[index].SparePartsName = ""
      this.DetailItems[index].SparePartsSpc = ""
      this.DetailItems[index].SparePartsCode = ""
      this.SparePartsFilterList.forEach(item => {
        if (item.SparePartsId == row.SparePartsId) {
          this.DetailItems[index].SparePartsName = item.SparePartsName
          this.DetailItems[index].SparePartsSpc = item.SparePartsSpc
          this.DetailItems[index].SparePartsCode = item.SparePartsCode

        }
      })

    },
    addDetail: function () {
      var d = {
        "SparePartsId": "",
        "SparePartsCode": "",
        "SparePartsName": "",
        "Memo": "",
        LotNO: "",
        Quantity: 0
      };
      this.DetailItems.push(d);
    },
    // 删除操作
    handleDelete(index, r) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.DetailItems.splice(index, 1);
      });
    },
    //产品
    InitSparePartsListFilter: function () {
      var doc = this;
      return new Promise((resolve, reject) => {
        var url = "/api/SpareParts/GetList";
        var sortFilter = {};
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            doc.SparePartsFilterList = JSON.parse(res.data).Collection;
            resolve();
          } else {
            reject();
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    MoldRepairRequisitionOrderChange(val) {
      this.MoldRepairRequisitionOrderSelection = val;
    },
    showRequisitionOrder() {
      this.loadingR = true
      this.InitEquipmentRepairRequisitionOrder();
      this.dialogRequisitionVisible = true;
    },

    InitEquipmentRepairRequisitionOrder: function () {
      var doc = this;
      var url = '/api/EquipmentRepairRequisitionOrder/GetList';
      var sortFilter = {}
      var filters = [];
      filters.push({ FieldName: 'EquipmentRequistionOrderStatus', FieldValues: ['200'], Operator: 'Equals' });
      filters.push({ FieldName: 'IsDone', FieldValues: [false], Operator: 'Equals' });
      sortFilter.filterConditions = filters;
      return new Promise((resolve) => {
        doc.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          doc.loadingR = false
          if (res.status == 200) {
            doc.EquipmentRepairRequisitionOrderList = JSON.parse(res.data).Collection;
            resolve(JSON.parse(res.data))
          }
        });
      })

    },
    getBusinessTypeList() {

      var doc = this;
      var url = "/api/Dictionary/GetByIndexCode";
      this.$http.get(url, { indexCode: "EquipmentRepairOrderType" }).then(res => {
        if (res.status == 200) {
          doc.BusinessTypeList = JSON.parse(res.data);
        }
      });
    },
    EditVisiable(row) {
      if (row.RepairOrderStatus != '200') return true;
      else return false;
    },
    DeleteVisiable(row) {
      if (row.RepairOrderStatus != '200') return true;
      else return false;
    },
    CheckVisiable(row) {
      if (row.RepairOrderStatus != '200') return true;
      else return false;
    },
    UnCheckVisiable(row) {
      if (row.RepairOrderStatus == '200') return true;
      else return false;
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

    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.searchData.PageIndex = val;
      this.getData();
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    //添加
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false
      this.activeName = "first";
      this.DetailItems = []
      this.MoldRepairRequisitionOrderSelection = []
      this.$forceUpdate();
      this.formData = {
        RepairOrderStatus: "",
        Memo: '',
        Attachment: []
      };

      this.$nextTick(function () {
        this.$refs["form"].resetFields();
      });
      if (this.resetCode) {
        var url = '/api/SystemMgmt/GetOrderNo';
        this.$http.get(url, { 'businessType': 'EquipmentRepairOrder' }).then(res => {
          if (res.status == 200) {
            this.formData.RepairOrderNO = JSON.parse(res.data);
            this.code0 = JSON.parse(res.data)
            this.resetCode = false
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      } else if (this.code0 != '') {
        this.$nextTick(function () {
          this.formData.RepairOrderNO = this.code0

        });
      }
    },

    ReferenceSubmit() {
      var doc = this;
      if (doc.MoldRepairRequisitionOrderSelection.length > 1) {
        doc.$message.warning(this.$t("UI.Msg_onlyOne"));
        return;
      }
      if (doc.MoldRepairRequisitionOrderSelection.length == 0) {
        doc.$message.warning("请选择维修申请单")
        return
      }
      if (doc.MoldRepairRequisitionOrderSelection.length == 1) {
        this.formData.EquipmentFailureId = doc.MoldRepairRequisitionOrderSelection[0].EquipmentFailureId
        doc.formData.EquipmentRepairRequisitionOrderId = doc.MoldRepairRequisitionOrderSelection[0].EquipmentRepairRequisitionOrderId;
        doc.formData.RequisitionOrderNO = doc.MoldRepairRequisitionOrderSelection[0].EquipmentRequistionOrderNO;
        doc.formData.EquipmentId = doc.MoldRepairRequisitionOrderSelection[0].EquipmentId;
        doc.formData.EquipmentCode = doc.MoldRepairRequisitionOrderSelection[0].EquipmentCode;
        this.dialogRequisitionVisible = false;
      }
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
        sortConditions: [{ FieldName: "EquipmentRepairOrderId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.RepairOrderNO && this.searchData.RepairOrderNO != "") {
        filters.push({
          FieldName: "RepairOrderNO",
          FieldValues: [this.searchData.RepairOrderNO],
          Operator: "Contains"
        });
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/EquipmentRepairOrder/GetList", JSON.stringify(sortFilter))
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

    // 保存编辑
    saveEdit() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          let doc = this;
          if (this.$moment(this.formData.StartTime).diff(this.$moment(this.formData.EndTime)) > 0) {
            this.$message.warning("开始时间不能晚于结束时间")
            return
          }
          if (doc.DetailItems.length > 0) {
            for (let i = 0; i < doc.DetailItems.length; i++) {
              if (!doc.DetailItems[i].SparePartsId) {
                this.$message.warning("请选择零件编码")
                return
              }
            }
          }
          this.formData.EquipmentRepairOrderConsumeRecord = this.DetailItems
          let url1 = doc.formData.EquipmentRepairOrderId
            ? "/api/EquipmentRepairOrder/Update"
            : "/api/EquipmentRepairOrder/Create";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          doc.formData.HandleUserId = this.$store.state.UserId;
          doc.formData.HandleDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss");
          // doc.formData.LastUpdateUserName = this.$store.state.UserName;
          // doc.formData.LastUpdateDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss");

          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              if (!doc.formData.EquipmentRepairOrderId) {
                doc.resetCode = true
                doc.code0 = ""
              }
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.editVisible = false;
              if (!doc.formData.EquipmentRepairOrderId) {
                doc.searchData.PageIndex = 1;
              }
              doc.getData();

              // 判断是否自动审核
              // this.GetValueByName("AutoCheckERO", JSON.parse(res.data))
            } else {
              doc.edit_loading = false
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },

    //详情展示
    show(index, row) {
      this.activeName = "first";
      this.canEdit = false;
      this.getById(row)

    },
    handleEdit(index, row) {
      this.activeName = "first";
      this.canEdit = true;
      this.DetailItems = []
      this.getById(row)

    },

    //审核
    check: function (index, row, isAutoChecked) {
      var doc = this;
      if (row.HandlerId == undefined || row.HandlerId == null || row.HandlerId == '0') {
        // 判断是否自动审核
        if (isAutoChecked) {
          var url = '/api/EquipmentRepairOrder/Check';
          doc.$http.get(url, { "id": row.EquipmentRepairOrderId, "handlerId": doc.$store.state.UserId }).then(res => {
            if (res.status == 200) {
              doc.edit_loading = false
              doc.$message.success(doc.$t("UI.Msg_System_CheckSucess"));
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        } else {
          doc.$confirmCheckMsg(function () {
            var url = '/api/EquipmentRepairOrder/Check';
            doc.$http.get(url, { "id": row.EquipmentRepairOrderId, "handlerId": doc.$store.state.UserId }).then(res => {
              if (res.status == 200) {
                doc.$message.success(doc.$t("UI.Msg_System_CheckSucess"));
                doc.getData();
              } else {
                doc.$message.error(doc.resMessage(res));
              }
            });
          })
        }
      } else {
        doc.$message.warning(doc.$t("UI.Msg_Sales_HadCheck"));
        return;
      }
    },
    //撤销审核
    uncheck: function (index, row) {
      var doc = this;

      doc.$confirmUnCheckMsg(function () {
        var url = '/api/EquipmentRepairOrder/UnCheck';
        doc.$http.get(url, { "id": row.EquipmentRepairOrderId, "unhandlerId": doc.$store.state.UserId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.Msg_System_UnCheckSucess"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      })
    },
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/EquipmentRepairOrder/DeleteById";
        doc.$http.get(url, { id: row.EquipmentRepairOrderId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    getById(row) {
      this.editVisible = true;
      this.edit_loading = false
      this.dialogLoading = true
      var doc = this;
      this.DetailItems = []
      this.MoldRepairRequisitionOrderSelection = []
      var url = '/api/EquipmentRepairOrder/GetById';
      this.$http.get(url, { "id": row.EquipmentRepairOrderId }).then(res => {
        this.dialogLoading = false
        if (res.status == 200) {
          doc.formData = JSON.parse(res.data);
          // doc.GetOrderProcessingRecord(doc.formData.EquipmentRepairOrderId);
          this.DetailItems = doc.formData.EquipmentRepairOrderConsumeRecord
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },

    GetOrderProcessingRecord(EquipmentRepairOrderId) {
      var doc = this;
      var url = '/api/OrderProcessingRecord/GetList';
      var sortFilter = {
        sortConditions: [{ FieldName: "OperationDateTime", Operator: "DESC" }],
      };
      var filters = [];
      filters.push({ FieldName: 'OrderId', FieldValues: [EquipmentRepairOrderId], Operator: 'Equals' });
      filters.push({ FieldName: 'OrderType', FieldValues: ['EquipmentRepairOrder'], Operator: 'Equals' })
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.OrderProcessingRecord = JSON.parse(res.data).Collection;
        }
      });
    },
  },
}
</script>

<style scoped>
>>> .el-table__header-wrapper .el-checkbox {
  display: none;
}
</style>