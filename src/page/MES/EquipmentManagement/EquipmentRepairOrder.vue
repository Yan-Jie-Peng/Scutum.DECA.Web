<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.维修单')" :showQuick="false" :popoverWidth="560" @apply="handleFilterApply" @reset="resetSearch" @refresh="refreshSearch">
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchData.RepairOrderNO" :placeholder="$t('UI.维修单据号')" clearable />
          </div>
          <div class="t-search-out1">
            <newOption :filterable="true" v-model="searchData.EquipmentId" :placeholder="$t('UI.设备')" :optionData="EquipmentList" value="EquipmentId" label="EquipmentCode"></newOption>
          </div>
          <div class="t-search-out1">
            <el-date-picker v-model="searchData.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" style="width:100%"></el-date-picker>
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="RepairOrderNO" :label="$t('UI.维修单据号')">
          </el-table-column>
          <el-table-column prop="RepairOrderStatus" :label="$t('UI.单据状态')">
            <template #default="scope">
              <el-tag :type="scope.row.RepairOrderStatus === '100' ? 'success' :scope.row.RepairOrderStatus === '200' ? 'warning' :scope.row.RepairOrderStatus === '300' ? 'danger':'info' " disable-transitions>{{$t(scope.row.RepairOrderStatus === '100'? 'UI.新建' : scope.row.RepairOrderStatus === '200' ? 'UI.审核' : scope.row.RepairOrderStatus === '300' ? 'UI.完成' : 'UI.关闭')}}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="EquipmentCode" :label="$t('UI.设备')">
          </el-table-column>
          <el-table-column prop="RepairOrderDate" :formatter="DateTimeFormat" :label="$t('UI.维修日期')">
          </el-table-column>

          <el-table-column prop="StartTime" :formatter="DateTimeFormat" :label="$t('UI.开始时间')">
          </el-table-column>
          <el-table-column prop="EndTime" :formatter="DateTimeFormat" :label="$t('UI.结束时间')">
          </el-table-column>

          <el-table-column prop="Memo" :label="$t('UI.备注')">
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" fixed="right" width="80" align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="show($index, row)">{{$t('UI.查看')}}</el-button>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                    {{$t('UI.编辑')}}</el-button>
                  <el-button text class="main-operation-button" v-show="StartVisiable(row)" @click="startRow($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.开始')}}</el-button>
                  <el-button text class="main-operation-button" v-show="CompleteVisiable(row)" @click="completeRow($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.完成')}}</el-button>
                  <el-button text class="main-operation-button" v-show="CloseVisiable(row)" @click="closeRow($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.关闭')}}</el-button>
                  <!-- <el-button text  class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.撤审')}}</el-button> -->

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
        <el-form ref="form" :model="formData" label-width="120px" :rules="ruleForm">
          <el-row>
            <el-col :span="12">
              <el-form-item :label="$t('UI.维修单据号')" prop="RepairOrderNO">
                <el-input v-model="formData.RepairOrderNO" autocomplete="off" :placeholder="$t('UI.输入文本')" disabled></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.维修日期')" prop="RepairOrderDate">
                <el-date-picker :disabled="!canEdit" v-model="formData.RepairOrderDate" type="date" :placeholder="$t('UI.输入日期')" value-format="YYYY-MM-DD" format="YYYY-MM-DD">
                </el-date-picker>
              </el-form-item>
            </el-col>

          </el-row>
          <el-row>
            <el-col :span="12">
              <el-form-item :label="$t('UI.业务类型')" prop="BusinessType">
                <el-select v-model="formData.BusinessType" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit">
                  <el-option v-for="item in BusinessTypeList" :key="item.DictionaryKey" :value="item.DictionaryKey" :label="item.DictionaryValue"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.申请单号')" prop="RequisitionOrderNO">
                <el-input :disabled="!canEdit" :placeholder="$t('UI.请选择')" v-model="formData.RequisitionOrderNO" readonly>
                  <template #append v-if="canEdit">
                    <el-button @click="showRequisitionOrder" icon="el-icon-search"></el-button>

                  </template>
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="12">
              <el-form-item :label="$t('UI.维修说明')" prop="EquipmentRepairContent">
                <el-input :disabled="!canEdit" v-model="formData.EquipmentRepairContent" autocomplete="off" :placeholder="$t('UI.输入维修说明')"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.设备编码')">
                <el-input v-model="formData.EquipmentCode" autocomplete="off" disabled :placeholder="$t('UI.输入文本')"> </el-input>
              </el-form-item>
            </el-col>

          </el-row>
          <el-row>
            <el-col :span="12">
              <el-form-item :label="$t('UI.开始时间')" prop="StartTime">
                <el-date-picker :disabled="!canEdit" v-model="formData.StartTime" type="date" :placeholder="$t('UI.输入日期')" value-format="YYYY-MM-DD" format="YYYY-MM-DD">
                </el-date-picker>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.结束时间')" prop="EndTime">
                <el-date-picker :disabled="!canEdit" v-model="formData.EndTime" type="date" :placeholder="$t('UI.输入日期')" value-format="YYYY-MM-DD" format="YYYY-MM-DD">
                </el-date-picker>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>

            <el-col :span="12">
              <el-form-item :label="$t('UI.备注')">
                <el-input :disabled="!canEdit" v-model="formData.Memo" autocomplete="off" :placeholder="$t('UI.输入备注')"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
        <el-tabs v-model="activeName">
          <el-tab-pane :label="$t('UI.设备维修单消耗记录')" name="first">
            <el-table :data="DetailItems" border class="table" ref="multipleTable" header-cell-class-name="table-header" v-if="editVisible">
              <el-table-column :label="$t('UI.零件编码')">
                <template #default="scope">
                  <el-select v-model="scope.row.SparePartsId" filterable clearable @change="
                      SelectProduct( scope.$index,scope.row)
                    " :disabled="!canEdit">
                    <el-option v-for="(item, index) in SparePartsFilterList" :key="index" :value="item.SparePartsId" :label="item.SparePartsCode"></el-option>
                  </el-select>
                </template>
              </el-table-column>

              <el-table-column :label="$t('UI.零件名称')">
                <template #default="scope">
                  {{scope.row.SparePartsName}}
                </template>
              </el-table-column>

              <el-table-column :label="$t('UI.批号')">
                <template #default="scope">
                  <el-input v-model="scope.row.LotNO" :disabled="!canEdit"></el-input>
                </template>
              </el-table-column>
              <el-table-column :label="$t('UI.数量')">
                <template #default="scope">
                  <el-input-number :controls="false" v-model="scope.row.Quantity" :min="0" :disabled="!canEdit"></el-input-number>
                </template>
              </el-table-column>
              <el-table-column :label="$t('UI.备注')">
                <template #default="scope">
                  <el-input v-model="scope.row.Memo" :disabled="!canEdit"></el-input>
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
          <el-tab-pane name="image" :label="$t('UI.图样资料')">
            <el-row>
              <UploadCardList :disabled="!canEdit" v-model:fileList="formData.Attachment"></UploadCardList>
              <el-col v-if="
                formData.Attachment && formData.Attachment.length == 0&&!canEdit
              ">{{ $t('UI.暂无拍照信息') }}</el-col>
            </el-row>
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
          <el-button type="info" @click="saveEdit" :loading="edit_loading" :disabled="dialogLoadingImg" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 引入维修申请单 -->
    <el-dialog v-model="dialogRequisitionVisible" :close-on-click-modal="false" class="dialog-large" :append-to-body="false" :title="$t('UI.维修申请单')" top="5vh">
      <el-form label-width="100px" v-loading="loadingR">
        <!--@*引用内容*@-->
        <div class="border">
          <!--@*明细列表*@-->
          <el-table :data="EquipmentRepairRequisitionOrderList" @selection-change="MoldRepairRequisitionOrderChange" ref="refTable" :empty-text="$t('UI.没有数据')" class="moTable">
            <el-table-column type="selection" width="55">
            </el-table-column>
            <el-table-column prop="EquipmentRequistionOrderNO" :label="$t('UI.单据号')">
            </el-table-column>
            <el-table-column prop="EquipmentRequistionOrderDate" :label="$t('UI.单据日期')" :formatter="DateTimeFormat">
            </el-table-column>
            <el-table-column prop="EquipmentCode" :label="$t('UI.设备')">
            </el-table-column>
            <el-table-column prop="EquipmentFailureName" :label="$t('UI.设备故障')">
            </el-table-column>

          </el-table>
        </div>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="ReferenceSubmit" v-if="canEdit " class="dialog-footer-sure">{{ $t("UI.引用") }}</el-button>
          <el-button @click="dialogRequisitionVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { getEqList } from '@/api/equipment/eq'

const MM = '/api/MaintMgmt'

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
      EquipmentList: [],
      edit_loading: false, //防止重复提交
      dialogName: this.$t('UI.维修单'),
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        RepairOrderNO: "",
        EquipmentId: "",
        DataRangeList: [],
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      ruleForm: {
        RepairOrderNO: [
          { required: true, message: this.$t('UI.请输入维修单据号'), trigger: "change" }
        ],
        RepairOrderDate: [
          { required: true, message: this.$t('UI.请选择维修日期'), trigger: "change" }
        ],
        BusinessType: [
          { required: true, message: this.$t('UI.请选择业务类型'), trigger: "change" }
        ],
        RequisitionOrderNO: [
          { required: true, message: this.$t('UI.请选择维修申请单号'), trigger: "change" }
        ],
        EquipmentRepairContent: [
          { required: true, message: this.$t('UI.请输入维修说明'), trigger: "change" }
        ],
        StartTime: [
          { required: true, message: this.$t('UI.请选择开始时间'), trigger: "change" }
        ],
        EndTime: [
          { required: true, message: this.$t('UI.请选择结束时间'), trigger: "change" }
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
    this.getEquipmentList()
    this.getBusinessTypeList()
    this.InitSparePartsListFilter()
  },
  methods: {
    postMaintAction(action, params) {
      const qs = Object.keys(params).map(k => `${k}=${encodeURIComponent(params[k])}`).join('&')
      return this.$http.post(`${MM}/${action}?${qs}`)
    },
    fromEqDto(dto) {
      if (!dto) return {}
      return { ...dto, EquipmentId: dto.EqId, EquipmentCode: dto.EqCode, EquipmentName: dto.EqName }
    },
    fromEqRepairReqDto(dto) {
      if (!dto) return {}
      return {
        ...dto,
        EquipmentRepairRequisitionOrderId: dto.EqRepairReqId,
        EquipmentRequistionOrderNO: dto.EqRepairReqNO,
        EquipmentRequistionOrderStatus: String(dto.EqRepairReqStatus),
        EquipmentRequistionOrderDate: dto.CreatedAt,
        EquipmentId: dto.EqId,
        EquipmentCode: dto.EqCode,
        EquipmentName: dto.EqName,
        EquipmentFailureId: dto.EqFailureId,
        EquipmentFailureContent: dto.EqFailureDesc,
        EquipmentFailureName: dto.EqFailureName,
      }
    },
    fromEqRepairOrderDto(dto) {
      if (!dto) return {}
      return {
        ...dto,
        EquipmentRepairOrderId: dto.EqRepairOrderId,
        EquipmentRepairOrderNO: dto.EqRepairOrderNO,
        OrderNO: dto.EqRepairOrderNO,
        EquipmentRepairOrderStatus: String(dto.EqRepairOrderStatus),
        EquipmentRepairRequisitionOrderId: dto.EqRepairReqId,
        EquipmentId: dto.EqId,
        EquipmentCode: dto.EqCode,
        EquipmentName: dto.EqName,
        OrderDate: dto.CreatedAt,
      }
    },
    toEqRepairOrderDto(form, userId) {
      return {
        EqRepairOrderId: form.EqRepairOrderId || form.EquipmentRepairOrderId || 0,
        EqRepairOrderNO: form.EqRepairOrderNO || form.OrderNO || form.EquipmentRepairOrderNO || '',
        EqRepairReqId: form.EqRepairReqId || form.EquipmentRepairRequisitionOrderId || 0,
        EqId: form.EqId || form.EquipmentId || 0,
        EqRepairOrderStatus: form.EqRepairOrderStatus || form.EquipmentRepairOrderStatus || 100,
        Memo: form.Memo || '',
        OpUserId: userId || 0,
        CreatedBy: userId || 0,
      }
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
    MoldRepairRequisitionOrderChange(val) {
      this.MoldRepairRequisitionOrderSelection = val;
    },
    showRequisitionOrder() {
      this.loadingR = true
      this.InitEquipmentRepairRequisitionOrder();
      this.dialogRequisitionVisible = true;
    },

    InitEquipmentRepairRequisitionOrder() {
      const sortFilter = {
        filterConditions: [{ FieldName: 'EqRepairReqStatus', FieldValues: [200], Operator: 'Equals' }],
      }
      return this.$http.post(`${MM}/GetEqRepairReqList`, JSON.stringify(sortFilter)).then(res => {
        this.loadingR = false
        if (res.status == 200) {
          this.EquipmentRepairRequisitionOrderList = (JSON.parse(res.data).Collection || []).map(d => this.fromEqRepairReqDto(d))
          return JSON.parse(res.data)
        }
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
    EditVisiable(row) { return Number(row.EquipmentRepairOrderStatus || row.RepairOrderStatus) === 100 },
    StartVisiable(row) { return Number(row.EquipmentRepairOrderStatus || row.RepairOrderStatus) === 100 },
    CompleteVisiable(row) { return Number(row.EquipmentRepairOrderStatus || row.RepairOrderStatus) === 200 },
    CloseVisiable(row) { return Number(row.EquipmentRepairOrderStatus || row.RepairOrderStatus) === 300 },
    _repairAction(action, row) {
      const id = row.EqRepairOrderId || row.EquipmentRepairOrderId
      this.postMaintAction(action, { id, userId: this.$store.state.UserId }).then(res => {
        if (res.status == 200) {
          this.$message.success(this.$t('UI.操作成功'))
          this.getData()
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
    startRow(i, row) { this.$confirmCheckMsg(() => this._repairAction('StartEqRepairOrder', row)) },
    completeRow(i, row) { this.$confirmMsg(() => this._repairAction('CompleteEqRepairOrder', row)) },
    closeRow(i, row) { this.$confirmCloseMsg(() => this._repairAction('CloseEqRepairOrder', row)) },
    getEquipmentList() {
      getEqList({
        filterConditions: [{ FieldName: "IsEnable", FieldValues: [true], Operator: "Equals" }],
      }).then(res => {
        if (res.status == 200) {
          this.EquipmentList = (JSON.parse(res.data).Collection || []).map(d => this.fromEqDto(d))
        }
      });
    },
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleFilterApply() {
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.RepairOrderNO = "";
      this.searchData.EquipmentId = "";
      this.searchData.DataRangeList = [];
      this.refreshSearch();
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
        doc.$message.warning(this.$t("UI.只能选择一条记录"));
        return;
      }
      if (doc.MoldRepairRequisitionOrderSelection.length == 0) {
        doc.$message.warning(this.$t('UI.请选择维修申请单'))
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
      var sortFilter = {
        sortConditions: [{ FieldName: "EqRepairOrderId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.DataRangeList && this.searchData.DataRangeList.length > 0) {
        filters.push({ FieldName: 'RepairOrderDate', FieldValues: [this.$moment(this.searchData.DataRangeList[0]).format("YYYY-MM-DD")], Operator: 'IsGreaterThanOrEqaulTo' })
        filters.push({ FieldName: 'RepairOrderDate', FieldValues: [this.$moment(this.searchData.DataRangeList[1]).add(1, 'day').format("YYYY-MM-DD")], Operator: 'IsLessThan' })
      }
      if (this.searchData.RepairOrderNO) {
        filters.push({ FieldName: "EqRepairOrderNO", FieldValues: [this.searchData.RepairOrderNO], Operator: "Contains" });
      }
      if (this.searchData.EquipmentId) {
        filters.push({ FieldName: "EqId", FieldValues: [this.searchData.EquipmentId], Operator: "Equals" });
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http.post(`${MM}/GetEqRepairOrderList`, JSON.stringify(sortFilter)).then(res => {
        this.loading = false;
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.TotalCount = result.TotalCount;
          this.tableData = (result.Collection || []).map(d => this.fromEqRepairOrderDto(d));
        } else {
          this.$message.error(this.resMessage(res));
        }
      }).catch(() => { this.loading = false });
    },

    // 保存编辑
    saveEdit() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          let doc = this;
          if (this.$moment(this.formData.StartTime).diff(this.$moment(this.formData.EndTime)) > 0) {
            this.$message.warning(this.$t('UI.开始时间不能晚于结束时间'))
            return
          }
          if (doc.DetailItems.length > 0) {
            for (let i = 0; i < doc.DetailItems.length; i++) {
              if (!doc.DetailItems[i].SparePartsId) {
                this.$message.warning(this.$t('UI.请选择零件编码'))
                return
              }
            }
          }
          const orderId = doc.formData.EqRepairOrderId || doc.formData.EquipmentRepairOrderId
          if (!orderId) {
            this.$message.warning(this.$t('UI.请从维修申请单创建维修单'))
            return
          }
          if (this.edit_loading) return
          this.edit_loading = true
          const dto = this.toEqRepairOrderDto(doc.formData, this.$store.state.UserId)
          this.$http.post(`${MM}/UpdateEqRepairOrder`, JSON.stringify(dto)).then(res => {
            this.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              doc.getData();
            } else {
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

    getById(row) {
      this.editVisible = true;
      this.edit_loading = false
      this.dialogLoading = true
      this.DetailItems = []
      this.MoldRepairRequisitionOrderSelection = []
      const id = row.EqRepairOrderId || row.EquipmentRepairOrderId
      this.$http.get(`${MM}/GetEqRepairOrderById`, { id }).then(res => {
        this.dialogLoading = false
        if (res.status == 200) {
          this.formData = this.fromEqRepairOrderDto(JSON.parse(res.data));
          this.formData.RepairOrderNO = this.formData.EqRepairOrderNO || this.formData.RepairOrderNO
          this.DetailItems = this.formData.EquipmentRepairOrderConsumeRecord || []
        } else {
          this.$message.error(this.resMessage(res));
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