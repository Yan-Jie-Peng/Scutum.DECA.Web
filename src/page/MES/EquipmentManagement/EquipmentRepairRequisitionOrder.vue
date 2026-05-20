<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">添加</el-button>
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <newOptionInput v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
            </div>
            <div :class="
                showMoreSearch
                  ? 't-moreSearch t-moreSearch-show'
                  : 't-moreSearch'
              " @click="setShowMore">
              <div class="t-moreSearchText">高级搜索</div>
              <i :class="
                  showMoreSearch
                    ? 's-icon-gengduo1-show s-icon-gengduo1 s-iconfont'
                    : 's-icon-gengduo1 s-iconfont'
                "></i>
            </div>

            <div class="t-refresh-out" @click="refreshSearch">
              查询
            </div>
          </el-row>
          <el-row class="t-search-container-more" v-show="showMoreSearch">
            <div class="t-search-out1">
              <newOption :filterable="true" v-model="searchData.EquipmentId" placeholder="设备" :optionData="EquipmentList" value="EquipmentId" label="EquipmentCode" @changeSelect="refreshSearch"></newOption>
            </div>
            <div style="margin-right:8px">
              <el-date-picker v-model="searchData.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" @change="refreshSearch">
              </el-date-picker>
            </div>
            <div class="m-more-action-row">
              <el-button @click="refreshSearch">搜索</el-button>
              <el-button @click="resetSearch">重置</el-button>
            </div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.Ctl_NO_Title')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="EquipmentRequistionOrderNO" :label="$t('UI.Ctl_RepairRequisitionOrderNO')">
          </el-table-column>
          <el-table-column prop="EquipmentRequistionOrderDate" :formatter="DateTimeFormat" :label="$t('UI.Ctl_RepairRequisitionOrderDate')">
          </el-table-column>
          <el-table-column prop="EquipmentCode" :label="$t('UI.Ctl_Equipment_Title')">
          </el-table-column>
          <el-table-column prop="EquipmentFailureName" :label="$t('UI.Ctl_EquipmentFailure_Title')">
          </el-table-column>

          <el-table-column prop="EquipmentRequistionOrderStatus" :label="$t('UI.Ctl_RepairRequisitionOrderStatus')">
            <template #default="scope">
              <el-tag :type="scope.row.EquipmentRequistionOrderStatus === '100' ? 'success' :scope.row.EquipmentRequistionOrderStatus === '200' ? 'warning' :scope.row.EquipmentRequistionOrderStatus === '300' ? 'danger':'info' " disable-transitions>{{$t(scope.row.EquipmentRequistionOrderStatus === '100'? 'UI.Ctl_Create_Title' : scope.row.EquipmentRequistionOrderStatus === '200' ? 'UI.Ctl_Check_Title' : scope.row.EquipmentRequistionOrderStatus === '300' ? 'UI.Ctl_Complete_Title' : 'UI.Ctl_Close_Title')}}</el-tag>
            </template>
          </el-table-column>

          <el-table-column label="功能" width="80" fixed="right" align="center">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleRepair($index, row)" class="table-btn" :disabled="DisabledBtn(suffixOrder+'Add')" v-if="!row.IsDone&&row.EquipmentRequistionOrderStatus === '200'">维修</el-button>
                <span v-else-if="row.IsDone" style="color:#8076a3">已维修</span>
              </div>
            </template>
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
                  <el-button text class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.Func_UnCheck_Title')}}</el-button>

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
    <el-dialog class="dialog-mini" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="140px" :rules="ruleForm" v-loading="dialogLoading">
        <el-form-item :label="$t('UI.Ctl_RepairRequisitionOrderNO')" prop="EquipmentRequistionOrderNO">
          <el-input v-model="formData.EquipmentRequistionOrderNO" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')" disabled></el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.Ctl_RepairRequisitionOrderDate')" prop="EquipmentRequistionOrderDate">
          <el-date-picker :disabled="!canEdit" v-model="formData.EquipmentRequistionOrderDate" type="date" :placeholder="$t('UI.Ctl_InputDate_Title')" value-format="YYYY-MM-DD" format="YYYY-MM-DD">
          </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('UI.Ctl_Equipment_Title')" prop="EquipmentId">
          <el-select :disabled="!canEdit" v-model="formData.EquipmentId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
            <el-option :disabled="item.disabled" v-for="item in EquipmentList" :key="item.EquipmentId" :value="item.EquipmentId" :label="item.EquipmentCode+'    '+item.EquipmentName">
              <span style="float: left">{{ item.EquipmentCode }}</span>
              <span style="float: right; color: #8492a6; font-size: 13px">{{ item.EquipmentName }}</span>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('UI.Ctl_EquipmentFailureCode_Title')" prop="EquipmentFailureId">
          <el-select :disabled="!canEdit" v-model="formData.EquipmentFailureId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
            <el-option v-for="item in EquipmentFailureList" :key="item.EquipmentFailureId" :value="item.EquipmentFailureId" :label="item.EquipmentFailureCode">
              <span style="float: left">{{ item.EquipmentFailureCode }}</span>
              <span style="float: right; color: #8492a6; font-size: 13px">{{ item.EquipmentFailureName }}</span>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="故障描述">
          <el-input :disabled="!canEdit" v-model="formData.EquipmentFailureContent" autocomplete="off"></el-input>
        </el-form-item>
        <el-form-item :label="$t('UI.Ctl_Memo_Title')">
          <el-input :disabled="!canEdit" type="textarea" :autosize='{minRows: 3}' v-model="formData.Memo" autocomplete="off" :placeholder="$t('UI.Ctl_InputMemo_Title')"></el-input>
        </el-form-item>
      </el-form>
      <el-tabs v-model="activeName">
        <el-tab-pane name="image" label="图样资料">
          <el-row>
            <UploadCardList :disabled="!canEdit" v-model:fileList="formData.Attachment"></UploadCardList>
            <el-col v-if="
                formData.Attachment && formData.Attachment.length == 0&&!canEdit
              ">暂无拍照信息</el-col>
          </el-row>
        </el-tab-pane>
        <!-- <el-tab-pane name="first" label="单据日志" v-if="!canEdit">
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
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 设备维修单 -->
    <el-dialog class="dialog-medium" :append-to-body="false" title="维修单" v-model="repairVisible" :close-on-click-modal="false">
      <div>
        <el-form ref="formRepair" :model="formDataRepair" label-width="90px" :rules="ruleFormRepair">
          <el-row>
            <el-col :span="12">
              <el-form-item :label="$t('UI.Ctl_RepairOrderNO')" prop="RepairOrderNO">
                <el-input v-model="formDataRepair.RepairOrderNO" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')" disabled></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.Ctl_RepairOrderDate')" prop="RepairOrderDate">
                <el-date-picker v-model="formDataRepair.RepairOrderDate" type="date" :placeholder="$t('UI.Ctl_InputDate_Title')" value-format="YYYY-MM-DD" format="YYYY-MM-DD">
                </el-date-picker>
              </el-form-item>
            </el-col>

          </el-row>
          <el-row>
            <el-col :span="12">
              <el-form-item label="业务类型" prop="BusinessType">
                <el-select v-model="formDataRepair.BusinessType" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                  <el-option v-for="item in BusinessTypeList" :key="item.DictionaryKey" :value="item.DictionaryKey" :label="item.DictionaryValue"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.Ctl_RepairRequisitionOrderNO')" prop="EquipmentRequistionOrderNO">
                <el-input :placeholder="$t('UI.Ctl_Select_Title')" v-model="formDataRepair.EquipmentRequistionOrderNO" readonly>
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="12">
              <el-form-item label="维修说明" prop="EquipmentRepairContent">
                <el-input v-model="formDataRepair.EquipmentRepairContent" autocomplete="off" placeholder="输入维修说明"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.Ctl_EquipmentCode')">
                <el-input v-model="formDataRepair.EquipmentCode" autocomplete="off" disabled :placeholder="$t('UI.Ctl_InputText_Title')"> </el-input>
              </el-form-item>
            </el-col>

          </el-row>
          <el-row>
            <el-col :span="12">
              <el-form-item :label="$t('UI.Ctl_StartTime')" prop="StartTime">
                <el-date-picker v-model="formDataRepair.StartTime" type="date" :placeholder="$t('UI.Ctl_InputDate_Title')" value-format="YYYY-MM-DD" format="YYYY-MM-DD">
                </el-date-picker>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.Ctl_EndTime')" prop="EndTime">
                <el-date-picker v-model="formDataRepair.EndTime" type="date" :placeholder="$t('UI.Ctl_InputDate_Title')" value-format="YYYY-MM-DD" format="YYYY-MM-DD">
                </el-date-picker>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>

            <el-col :span="12">
              <el-form-item :label="$t('UI.Ctl_Memo_Title')">
                <el-input v-model="formDataRepair.Memo" autocomplete="off" :placeholder="$t('UI.Ctl_InputMemo_Title')"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
        <el-tabs v-model="activeNameRepair">
          <el-tab-pane label="设备维修单消耗记录" name="first">
            <el-table :data="DetailItems" border class="table" ref="multipleTable" header-cell-class-name="table-header" v-if="repairVisible">
              <el-table-column label="零件编码">
                <template #default="scope">
                  <el-select v-model="scope.row.SparePartsId" filterable clearable @change="
                      SelectProduct( scope.$index,scope.row)
                    ">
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
                  <el-input v-model="scope.row.LotNO"></el-input>
                </template>
              </el-table-column>
              <el-table-column label="数量">
                <template #default="scope">
                  <el-input-number :controls="false" v-model="scope.row.Quantity" :min="0"></el-input-number>
                </template>
              </el-table-column>
              <el-table-column label="备注">
                <template #default="scope">
                  <el-input v-model="scope.row.Memo"></el-input>
                </template>
              </el-table-column>
              <el-table-column align="center" width="60">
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
        </el-tabs>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveRepair" :loading="repair_loading" class="dialog-footer-sure">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button @click="repairVisible = false" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'EquipmentRepairRequisitionOrder',
  data() {
    return {
      suffixOrder: 'Equipment.EquipmentRepairOrder.',
      suffix: 'Equipment.EquipmentRepairRequisitionOrder.',
      SparePartsFilterList: [],
      BusinessTypeList: [],
      activeNameRepair: "first",
      formDataRepair: {},
      formDataRepair2: {},
      ruleFormRepair: {
        RepairOrderNO: [
          { required: true, message: "请输入维修单据号", trigger: "change" }
        ],
        RepairOrderDate: [
          { required: true, message: "请选择维修日期", trigger: "change" }
        ],
        BusinessType: [
          { required: true, message: "请选择业务类型", trigger: "change" }
        ],
        EquipmentRequistionOrderNO: [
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
      repairVisible: false,
      repair_loading: false,
      OrderProcessingRecord: [],
      resetCode: true,
      code0: "",
      EquipmentFailureList: [],
      SparePartsList: [],
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [
        {
          label: "单据号",
          value: "RepairRequisitionOrderNO"
        }
      ],
      EquipmentList: [],
      WorkShiftList: [],
      ProductList: [],
      MemberId: "",
      edit_loading: false, //防止重复提交
      dialogName: "维修申请单",
      importVisible: false, //数据导入
      activeName: "image",
      searchData: {
        optionValue: "RepairRequisitionOrderNO",
        PageIndex: 1,
        PageSize: 20,
        DataRangeList: []
      },
      DetailItems: [],
      rolePageIndex: 1,
      rolePageSize: 5,
      childTotalCount: 0,
      tableData: [],
      ruleForm: {
        EquipmentRequistionOrderNO: [
          { required: true, message: "申请单号不能为空", trigger: "change" }
        ],
        EquipmentRequistionOrderDate: [
          { required: true, message: "请填写单据日期", trigger: "change" }
        ],
        EquipmentId: [
          { required: true, message: "请选择设备", trigger: "change" }
        ],
        EquipmentFailureId: [
          { required: true, message: "请选择故障", trigger: "change" }
        ],
      },

      editVisible: false,
      TotalCount: 0,
      formData: {},
      OrderNO: "",
      ProductId: "",
      StartHandleDateTime: "",
      EndHandleDateTime: "",
      dialogMOVisible: false,
      ManufacturingOrderList: [],
      ManufacturingOrderSelection: [],
      dialogLoading: false,
    }
  },
  created() { },
  computed: {},
  mounted() {
    this.getEquipmentList()
    this.getEquipmentFailureList()
    this.getData()
    this.getBusinessTypeList()
    this.InitSparePartsListFilter()
  },
  methods: {
    handleRepair(index, row) {
      this.repairVisible = true;
      this.repair_loading = false
      this.DetailItems = []
      this.$forceUpdate();
      this.formDataRepair = {
        EquipmentFailureId: row.EquipmentFailureId,
        EquipmentRepairRequisitionOrderId: row.EquipmentRepairRequisitionOrderId,
        EquipmentRequistionOrderNO: row.EquipmentRequistionOrderNO,
        EquipmentId: row.EquipmentId,
        EquipmentCode: row.EquipmentCode,
        RepairOrderStatus: "",
        Memo: ""
      };
      this.$nextTick(function () {
        this.$refs["formRepair"].resetFields();
      });
      var url = '/api/SystemMgmt/GetOrderNo';
      this.$http.get(url, { 'businessType': 'EquipmentRepairOrder' }).then(res => {
        if (res.status == 200) {
          this.formDataRepair.RepairOrderNO = JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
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
    getBusinessTypeList() {

      var doc = this;
      var url = "/api/Dictionary/GetByIndexCode";
      this.$http.get(url, { indexCode: "EquipmentRepairOrderType" }).then(res => {
        if (res.status == 200) {
          doc.BusinessTypeList = JSON.parse(res.data);
        }
      });
    },
    saveRepair() {
      this.$refs["formRepair"].validate(valid => {
        if (valid) {
          let doc = this;
          if (this.$moment(this.formDataRepair.StartTime).diff(this.$moment(this.formDataRepair.EndTime)) > 0) {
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
          this.formDataRepair.EquipmentRepairOrderConsumeRecord = this.DetailItems
          let url1 = "/api/EquipmentRepairOrder/Create"
          if (this.repair_loading) {
            return
          }
          this.repair_loading = true
          doc.formDataRepair.HandleUserId = this.$store.state.UserId;
          doc.formDataRepair.HandleDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss");
          // doc.formDataRepair.LastUpdateUserName = this.$store.state.UserName;
          // doc.formDataRepair.LastUpdateDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss");
          this.$http.post(url1, JSON.stringify(doc.formDataRepair)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.repairVisible = false;
              doc.getData();
            } else {
              doc.repair_loading = false
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
    //重置
    resetSearch() {
      this.searchData.optionValue = "RepairRequisitionOrderNO";
      this.searchData.EquipmentId = "";
      this.searchData.RepairRequisitionOrderNO = "";
      this.searchData.DataRangeList = [];
      this.$refs.newOptionInput1.deleteInput();
    },
    EditVisiable(row) {
      if (row.EquipmentRequistionOrderStatus != '200') return true;
      else return false;
    },
    DeleteVisiable(row) {
      if (row.EquipmentRequistionOrderStatus != '200') return true;
      else return false;
    },
    CheckVisiable(row) {
      if (row.EquipmentRequistionOrderStatus != '200') return true;
      else return false;
    },
    UnCheckVisiable(row) {
      if (row.EquipmentRequistionOrderStatus == '200') return true;
      else return false;
    },
    getEquipmentList() {

      var doc = this;
      var url = "/api/Equipment/GetList";
      var sortFilter = {}
      let filters = []
      filters.push({ FieldName: 'EqClassCode', FieldValues: [this.$store.state.ProductionLineClass], Operator: 'DoesNotEqual' });
      filters.push({ FieldName: "IsEnable", FieldValues: [true], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.EquipmentList = JSON.parse(res.data).Collection;
          doc.EquipmentList.forEach(a => {
            if (a.EquipmentCurrentStatus == 200 || a.EquipmentCurrentStatus == 500) {
              a.disabled = true
            }
          })
        }
      });
    },
    getEquipmentFailureList() {
      var doc = this;
      var url = "/api/EquipmentFailure/GetList";
      var sortFilter = {};
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.EquipmentFailureList = JSON.parse(res.data).Collection;
        }
      });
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
      this.activeName = "image"
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false
      this.$forceUpdate();

      this.$nextTick(function () {
        this.$refs["form"].resetFields();
      });
      this.formData = {
        EquipmentRequistionOrderStatus: "",
        EquipmentFailureContent: "",
        Memo: ""
      };
      if (this.resetCode) {
        var url = '/api/SystemMgmt/GetOrderNo';
        this.$http.get(url, { 'businessType': 'EquipmentRepairRequisitionOrder' }).then(res => {
          if (res.status == 200) {
            this.formData.EquipmentRequistionOrderNO = JSON.parse(res.data);
            this.code0 = JSON.parse(res.data)
            this.resetCode = false
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      } else if (this.code0 != '') {
        this.$nextTick(function () {
          this.formData.EquipmentRequistionOrderNO = this.code0

        });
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
      //查询条件
      var sortFilter = {
        sortConditions: [{ FieldName: "EquipmentRepairRequisitionOrderId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.DataRangeList && this.searchData.DataRangeList.length > 0) {
        filters.push({ FieldName: 'EquipmentRequistionOrderDate', FieldValues: [this.$moment(this.searchData.DataRangeList[0]).format("YYYY-MM-DD")], Operator: 'IsGreaterThanOrEqaulTo' })
        filters.push({ FieldName: 'EquipmentRequistionOrderDate', FieldValues: [this.$moment(this.searchData.DataRangeList[1]).add(1, 'day').format("YYYY-MM-DD")], Operator: 'IsLessThan' })
      }
      if (this.searchData.RepairRequisitionOrderNO && this.searchData.RepairRequisitionOrderNO != "") {
        filters.push({
          FieldName: "EquipmentRequistionOrderNO",
          FieldValues: [this.searchData.RepairRequisitionOrderNO],
          Operator: "Contains"
        });
      }
      if (this.searchData.EquipmentId && this.searchData.EquipmentId != "") {
        filters.push({
          FieldName: "EquipmentId",
          FieldValues: [this.searchData.EquipmentId],
          Operator: "Equals"
        });
      }

      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/EquipmentRepairRequisitionOrder/GetList", JSON.stringify(sortFilter))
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
          let url1 = doc.formData.EquipmentRepairRequisitionOrderId
            ? "/api/EquipmentRepairRequisitionOrder/Update"
            : "/api/EquipmentRepairRequisitionOrder/Create";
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
              if (!doc.formData.EquipmentRepairRequisitionOrderId) {
                doc.resetCode = true
                doc.code0 = ""
              }
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.editVisible = false;
              if (!doc.formData.EquipmentMaintenanceOrderId) {
                doc.searchData.PageIndex = 1;
              }
              doc.getData();

              // 判断是否自动审核
              // this.GetValueByName("AutoCheckERRO", JSON.parse(res.data))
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
      this.activeName = "image"
      this.canEdit = false;
      this.getById(row)

    },
    handleEdit(index, row) {
      this.activeName = "image"
      this.canEdit = true;
      this.DetailItems = []
      this.getById(row)
    },
    // GetValueByName(keyName, resData) {
    //   return this.$http
    //     .get('/api/SystemSetting/GetNamingArgs')
    //     .then(res => {
    //       if (res.status == 200) {
    //         let result = JSON.parse(res.data)
    //         var AutoCheckERRO = result[keyName] ? result[keyName] : false;
    //         if (AutoCheckERRO) {
    //           this.check("", resData, 'true');
    //         } else {
    //           this.edit_loading = false
    //           this.getData();
    //         }
    //       }
    //     })
    // },
    //审核
    check: function (index, row, isAutoChecked) {
      var doc = this;
      if (row.HandlerId == undefined || row.HandlerId == null || row.HandlerId == '0') {
        // 判断是否自动审核
        if (isAutoChecked) {
          var url = '/api/EquipmentRepairRequisitionOrder/Check';
          doc.$http.get(url, { "id": row.EquipmentRepairRequisitionOrderId, "handlerId": doc.$store.state.UserId }).then(res => {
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
            var url = '/api/EquipmentRepairRequisitionOrder/Check';
            doc.$http.get(url, { "id": row.EquipmentRepairRequisitionOrderId, "handlerId": doc.$store.state.UserId }).then(res => {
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
        var url = '/api/EquipmentRepairRequisitionOrder/UnCheck';
        doc.$http.get(url, { "id": row.EquipmentRepairRequisitionOrderId, "unhandlerId": doc.$store.state.UserId }).then(res => {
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
        var url = "/api/EquipmentRepairRequisitionOrder/DeleteById";
        doc.$http.get(url, { id: row.EquipmentRepairRequisitionOrderId }).then(res => {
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
      var url = '/api/EquipmentRepairRequisitionOrder/GetById';
      this.$http.get(url, { "id": row.EquipmentRepairRequisitionOrderId }).then(res => {
        this.dialogLoading = false
        if (res.status == 200) {
          doc.formData = JSON.parse(res.data);
          // doc.GetOrderProcessingRecord(doc.formData.EquipmentRepairRequisitionOrderId);
          this.EquipmentMaintenanceOrderConsumeRecords = doc.formData.EquipmentMaintenanceOrderConsumeRecords
          this.EquipmentMaintenanceOrderDetails = doc.formData.EquipmentMaintenanceOrderDetails
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },

    GetOrderProcessingRecord(EquipmentRepairRequisitionOrderId) {
      var doc = this;
      var url = '/api/OrderProcessingRecord/GetList';
      var sortFilter = {
        sortConditions: [{ FieldName: "OperationDateTime", Operator: "DESC" }],
      };
      var filters = [];
      filters.push({ FieldName: 'OrderId', FieldValues: [EquipmentRepairRequisitionOrderId], Operator: 'Equals' });
      filters.push({ FieldName: 'OrderType', FieldValues: ['EquipmentRepairRequisitionOrder'], Operator: 'Equals' })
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

