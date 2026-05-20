<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">添加</el-button>
          <el-row class="t-search-container">
            <!-- <div class="t-search-out2">
              <newOptionInput selectWidth="140" v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
            </div> -->
            <!-- <div class="t-search-out1">
              <newOption v-model="searchData.WorkCenterId" filterable placeholder="生产中心" :optionData="WorkCenterList" value="WorkCenterId" label="WorkCenterName" @changeSelect="toSearch"></newOption>
            </div> -->
            <div class="t-search-out2">
              <newOption v-model="searchData.EquipmentId" filterable placeholder="设备" :optionData="EquipmentList" value="EquipmentId" :labelArray="['EquipmentCode', ' ', 'EquipmentName']" @changeSelect="toSearch"></newOption>
            </div>
            <div class="t-search-out2">
              <el-date-picker v-model="searchData.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" @change="toSearch">
              </el-date-picker>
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
          <el-table-column prop="OrderNO" :label="$t('UI.Ctl_OrderNO')">
          </el-table-column>
          <el-table-column prop="OrderDate" :label="$t('UI.Ctl_OrderDate')" :formatter="DateTimeFormat">
          </el-table-column>
          <!-- <el-table-column prop="WorkCenterName" label="生产中心">
          </el-table-column> -->
          <el-table-column prop="EquipmentCode" label="设备编码">
          </el-table-column>
          <el-table-column prop="EquipmentName" label="设备名称">
          </el-table-column>
          <el-table-column prop="OrderStatus" :label="$t('UI.Ctl_OrderStatus')">
            <template #default="scope">
              <el-tag :type="scope.row.OrderStatus === '100' ? 'success' :scope.row.OrderStatus === '200' ? 'warning' :scope.row.OrderStatus === '300' ? 'danger':'info' " disable-transitions>{{$t(scope.row.OrderStatus === '100'? 'UI.Ctl_Create_Title' : scope.row.OrderStatus === '200' ? 'UI.Ctl_Execute_Title' : scope.row.OrderStatus === '300' ? 'UI.Ctl_Complete_Title' : 'UI.Ctl_Close_Title')}}</el-tag>
            </template>
          </el-table-column>
          <!-- <el-table-column prop="MaintenanceSpcName" :label="$t('UI.Ctl_MaintenanceSpc_Title')">
          </el-table-column> -->
          <el-table-column prop="Memo" :label="$t('UI.Ctl_Memo_Title')">
          </el-table-column>

          <el-table-column :label="$t('UI.Ctl_Operation_Title')" fixed="right" width="80" align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="show($index, row)" :disabled="DisabledBtn(suffix+'View')">{{$t('UI.Func_ViewDetails_Title')}}</el-button>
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
    <el-dialog class="dialog-medium" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <div v-loading="dialogLoading">
        <el-form ref="form" :model="formData" label-width="90px" :rules="ruleForm">
          <el-row>
            <el-col :span="8">
              <el-form-item :label="$t('UI.Ctl_OrderNO')">
                <el-input v-model="formData.OrderNO" disabled>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8" v-if="canWatch">
              <el-form-item :label="$t('UI.Ctl_EquipmentGroup_Title')+':'" prop="EquipmentGroupId">
                <el-select @change="changeEquipmentGroup(formData.EquipmentGroupId)" v-model="formData.EquipmentGroupId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')" :disabled="!canWatch">
                  <el-option v-for="item in EquipmentGroupList" :value="item.EquipmentGroupId" :key="item.EquipmentGroupId" :label="item.EquipmentGroupName">
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('UI.Ctl_Equipment_Title')+':'" prop="EquipmentId">
                <el-input class="input-with-select" v-if="canWatch">
                  <template #prepend>
                    <el-select v-model="formData.EquipmentId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')" :disabled="!canWatch" v-if="canWatch">
                      <el-option v-for="item in EquipmentList" :value="item.EquipmentId" :key="item.EquipmentId" :label="item.EquipmentCode">
                      </el-option>
                    </el-select>
                  </template>
                  <template #append>
                    <el-button icon="el-icon-refresh" @click="InitEquipmentList(formData.EquipmentGroupId)"></el-button>
                  </template>
                </el-input>
                <el-input v-else :disabled="!canWatch" v-model="formData.EquipmentCode"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8" v-if="canWatch">
              <el-form-item label="维保规格书" prop="EquipmentMaintenanceSpecificationId">
                <el-select v-model="formData.EquipmentMaintenanceSpecificationId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')" v-on:change="SelectMaintenanceSpecification(formData.EquipmentMaintenanceSpecificationId)" :disabled="!canWatch">
                  <el-option v-for="item in EquipmentMaintenanceSpecificationList" :value="item.EquipmentMaintenanceSpecificationId" :key="item.EquipmentMaintenanceSpecificationId" :label="item.InspectionSpcName"></el-option>
                </el-select>
                <!-- <el-input v-else v-model="formData.MaintenanceSpcName" disabled></el-input> -->
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item :label="$t('UI.Ctl_OrderDate')" prop="OrderDate">
                <el-date-picker disabled v-model="formData.OrderDate" type="date" :placeholder="$t('UI.Ctl_InputDate_Title')" value-format="YYYY-MM-DD" format="YYYY-MM-DD">
                </el-date-picker>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('UI.Ctl_Memo_Title')">
                <el-input type="textarea" autosize v-model="formData.Memo" :placeholder="$t('UI.Ctl_InputMemo_Title')" :disabled="!canEdit">
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
        <el-tabs v-model="activeName">
          <el-tab-pane label="明细" name="first">
            <el-row :gutter="20">
              <!-- 左侧 -->
              <el-col :span="12">
                <el-table :data="EquipmentMaintenanceOrderDetail" border class="table" ref="multipleTable" header-cell-class-name="table-header" v-if="editVisible" v-loading="loading1">
                  <el-table-column label="部件编码">
                    <template #default="scope">
                      {{scope.row.SparePartsCode}}
                    </template>
                  </el-table-column>

                  <el-table-column label="部件名称">
                    <template #default="scope">
                      {{scope.row.SparePartsName}}
                    </template>
                  </el-table-column>
                  <el-table-column label="项目方法">
                    <template #default="scope">
                      {{scope.row.MaintenanceItemMethod}}
                    </template>
                  </el-table-column>
                  <el-table-column label="项目内容">
                    <template #default="scope">
                      {{scope.row.MaintenanceItemContent}}
                    </template>
                  </el-table-column>

                </el-table>
              </el-col>
              <!-- 右侧 -->
              <el-col :span="12">
                <el-table :data="EquipmentMaintenanceOrderConsumeRecord" border class="table" ref="multipleTable" header-cell-class-name="table-header" v-if="editVisible">
                  <el-table-column label="零件编码">
                    <template #default="scope">
                      <el-select v-model="scope.row.SparePartsId" filterable clearable @change="
                      SelectProduct( scope.$index,scope.row)
                    " :disabled="!canEdit">
                        <el-option v-for="(item, index) in InventoryFilterList" :key="index" :value="item.SparePartsId" :label="item.SparePartsCode"></el-option>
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
                  <el-table-column align="center" width="60" v-if="canEdit" fixed="right">
                    <template #header>
                      <el-tooltip content="添加" placement="right">
                        <el-button circle icon="el-icon-plus" @click="addDetail()"></el-button>
                      </el-tooltip>
                    </template>
                    <template #default="scope">
                      <el-tooltip :content="$t('UI.Func_Delete_Title')" placement="right">
                        <el-button circle class="itemBtn" icon="el-icon-delete" @click.stop="handleDelete(scope.$index, scope.row)"></el-button>
                      </el-tooltip>
                    </template>
                  </el-table-column>
                </el-table>
              </el-col>
            </el-row>

          </el-tab-pane>
          <!-- <el-tab-pane name="image" label="图样资料" v-if="!canEdit">
            <el-row>
              <el-col v-if="
                formData.EquipmentMaintenanceOrderImages && formData.EquipmentMaintenanceOrderImages.length == 0
              ">暂无拍照信息</el-col>
              <el-col :span="6" v-for="(item, index) in formData.EquipmentMaintenanceOrderImages" :key="index" style="padding:10px">
                <el-card :body-style="{ padding: '0px' }">
                  <div style="height:200px">
                    <el-image style="width: 100%; height: 100%" :src="OBSUrl + item.OriginalImage" :preview-src-list="srcList" fit="cover" :initial-index="index" />
                  </div>
                </el-card>
              </el-col>
            </el-row>
          </el-tab-pane> -->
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
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'EquipmentMaintenanceOrder',
  data() {
    return {
      suffix: 'EQP.EquipmentMaintenanceOrder.',
      srcList: [],
      OBSUrl: "",
      WorkCenterList: [],
      Equipment: [],
      loading1: false,
      resetCode: true,
      code0: "",
      loadingInv: false,
      InventoryList: [],
      InventoryFilterList: [],
      EquipmentMaintenanceSpecificationList: [],
      EquipmentList: [],
      OrderProcessingRecord: [],
      EquipmentMaintenanceOrderConsumeRecord: [],
      EquipmentMaintenanceOrderDetail: [],
      canEdit: false, //是否可编辑
      loading: false,
      canWatch: false,

      edit_loading: false, //防止重复提交
      dialogName: "维保单",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        DataRangeList: [],
        PageIndex: 1,
        PageSize: 20,
        optionValue: "OrderNO",
      },
      tableData: [],
      ruleForm: {
        EquipmentId: [
          { required: true, message: "请选择设备", trigger: "change" }
        ],
        OrderNO: [
          { required: true, message: "请填写维保编号", trigger: "change" }
        ],
        EquipmentMaintenanceSpecificationId: [
          { required: true, message: "请选择维保规格书", trigger: "change" }
        ],
        OrderDate: [
          { required: true, message: "请选择维保日期", trigger: "change" }
        ]
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      optionData0: [

        {
          label: "编码",
          value: "OrderNO"
        }
      ],
      dialogLoading: false,
    }
  },
  created() { },
  computed: {},
  mounted() {
    this.OBSUrl = this.$store.state.OBSUrl;
    let data0 = this.$moment()
      .add(-15, "days")
      .format("YYYY-MM-DD");
    let data1 = this.$moment()
      .add(15, "days")
      .format("YYYY-MM-DD");
    this.searchData.DataRangeList = [data0, data1];
    this.getData()
    this.InitEquipmentGroupList();
    this.InitInventoryListFilter()
    // this.InitEquipment()
    // this.InitEquipmentList()
    // this.InitWorkCenterList(); //生产中心
  },
  methods: {

    filterEquipment(Equipment) {
      if (Equipment) {
        let arr = []
        if (this.formData.WorkCenterId) {
          arr = Equipment.filter(a => {
            return a.WorkCenterId == this.formData.WorkCenterId
          })
        } else {
          arr = Equipment
        }
        return arr
      } else {
        return []
      }
    },
    //生产中心
    InitWorkCenterList: function () {
      var doc = this;
      var url = "/api/FactoryModel/GetWorkCenterList";
      var sortFilter = {};
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.WorkCenterList = JSON.parse(res.data).Collection;
        }
      });
    },
    changeWorkCenter() {
      let WorkCenterId = this.formData.WorkCenterId
      if (WorkCenterId && this.formData.EquipmentId) {
        let EquipmentWorkCenterId = this.Equipment.filter(a => {
          return a.EquipmentId == this.formData.EquipmentId
        })
        if (EquipmentWorkCenterId.length > 0) {
          if (EquipmentWorkCenterId[0].WorkCenterId != WorkCenterId) {
            this.formData.EquipmentId = ""
            this.EquipmentMaintenanceSpecificationList = []
            this.EquipmentMaintenanceOrderDetail = []
          }
        }
      } else {
        this.formData.EquipmentId = ""
        this.formData.MaintenanceSpcName = ""
        this.formData.EquipmentMaintenanceSpecificationId = ""
        this.EquipmentMaintenanceOrderDetail = []
      }
    },

    InitEquipmentGroupList: function () {
      var doc = this;
      var url = '/api/EquipmentGroup/GetList';
      var sortFilter = {};
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.EquipmentGroupList = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    changeEquipmentGroup(EquipmentGorupId) {
      this.formData.EquipmentId = ""
      this.formData.EquipmentMaintenanceSpecificationId = ""
      this.EquipmentList = []
      this.EquipmentMaintenanceSpecificationList = []
      if (EquipmentGorupId != "") {
        this.InitEquipmentList(EquipmentGorupId)
        this.InitEquipmentMaintenanceSpecificationList(EquipmentGorupId)
      }
    },
    InitEquipmentList(Groupid) {
      var doc = this;
      var url = "/api/EquipmentGroup/GetById";
      this.$http.get(url, { 'id': Groupid }).then(res => {
        if (res.status == 200) {
          doc.EquipmentList = JSON.parse(res.data).EquipmentGroupEquipment;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    InitEquipment() {
      var doc = this;
      var url = "/api/EquipmentMaintenanceOrder/GetNeedMaintenanceList?date=" + this.$moment().format("YYYY-MM-DD")
      this.$http.get(url).then(res => {
        if (res.status == 200) {
          doc.Equipment = JSON.parse(res.data);
        }
      });
    },
    //选择数据类型
    SelectProduct(index, row) {
      this.EquipmentMaintenanceOrderConsumeRecord[index].SparePartsName = ""
      this.EquipmentMaintenanceOrderConsumeRecord[index].InventorySpc = ""
      this.EquipmentMaintenanceOrderConsumeRecord[index].SparePartsCode = ""
      this.InventoryFilterList.forEach(item => {
        if (item.SparePartsId == row.SparePartsId) {
          this.EquipmentMaintenanceOrderConsumeRecord[index].SparePartsName = item.SparePartsName
          // this.EquipmentMaintenanceOrderConsumeRecord[index].InventorySpc = item.InventorySpc
          this.EquipmentMaintenanceOrderConsumeRecord[index].SparePartsCode = item.SparePartsCode

        }
      })

    },

    changeEquipment(val, type) {
      // if (val != "") {
      //   let arr = this.Equipment.filter(item => {
      //     return item.EquipmentId == val
      //   })

      //   this.formData.MaintenanceSpcName = arr[0].MaintenanceSpcName
      //   // 根据点检规格书name获取对应id
      //   this.formData.EquipmentMaintenanceSpecificationId = arr[0].EquipmentMaintenanceSpecificationId

      //   // 根据设备id获取对应name
      //   this.formData.EquipmentCode = arr[0].EquipmentCode
      //   this.formData.EquipmentMaintenancePlanOrderId = arr[0].EquipmentMaintenancePlanOrderId
      //   this.formData.MaintenanceSpcName = arr[0].MaintenanceSpcName
      //   this.SelectMaintenanceSpecification(arr[0].EquipmentMaintenanceSpecificationId)
      //   let EquipmentWorkCenterId = this.Equipment.filter(a => {
      //     return a.EquipmentId == this.formData.EquipmentId
      //   })
      //   if (EquipmentWorkCenterId.length > 0) {
      //     this.formData.WorkCenterId = EquipmentWorkCenterId[0].WorkCenterId

      //   }
      // } else {
      //   this.formData.MaintenanceSpcName = ""
      //   this.formData.EquipmentMaintenanceSpecificationId = ""
      //   this.EquipmentMaintenanceOrderDetail = []
      // }
    },
    SelectMaintenanceSpecification(val) {
      let doc = this
      doc.EquipmentMaintenanceOrderDetail = [];
      var url = '/api/EquipmentMaintenanceSpecification/GetById';
      doc.loading1 = true
      this.$http.get(url, { "id": val }).then(res => {
        doc.loading1 = false
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          let arr = []
          result.EquipmentMaintenanceComponent.forEach(item0 => {
            item0.EquipmentMaintenanceItem.forEach(item1 => {
              let json = {
                SparePartsId: item0.SparePartsId,
                SparePartsName: item0.SparePartsName,
                SparePartsCode: item0.SparePartsCode,
                EquipmentMaintenanceComponentId: item0.EquipmentMaintenanceComponentId,
                EquipmentMaintenanceItemId: item1.EquipmentMaintenanceItemId,
                IsDone: false,
                Memo: item0.Memo,
                MaintenanceItemContent: item1.MaintenanceItemContent,
                MaintenanceItemMethod: item1.MaintenanceItemMethod
              }
              arr.push(json)
            })

          })
          doc.EquipmentMaintenanceOrderDetail = arr

        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },

    //产品
    InitInventoryListFilter: function () {
      var doc = this;
      return new Promise((resolve, reject) => {
        var url = "/api/Spareparts/GetList";
        var filter = {};
        this.$http.post(url, JSON.stringify(filter)).then(res => {
          if (res.status == 200) {
            doc.InventoryFilterList = JSON.parse(res.data).Collection;
            resolve();
          } else {
            reject();
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    //维保规格书
    InitEquipmentMaintenanceSpecificationList(Groupid) {
      var doc = this;
      return new Promise((resolve, reject) => {
        var url = "/api/EquipmentMaintenanceSpecification/GetList";
        var sortFilter = {}
        var filters = [];
        filters.push({ FieldName: 'MaintenanceSpcStatus', FieldValues: ['200'], Operator: 'Equals' });
        filters.push({ FieldName: 'EquipmentGroupId', FieldValues: [Groupid], Operator: 'Equals' });
        sortFilter.filterConditions = filters;
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            doc.EquipmentMaintenanceSpecificationList = JSON.parse(res.data).Collection;
            resolve();
          } else {
            reject();
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    //添加
    handleAdd() {
      this.canEdit = true;
      this.canWatch = true;
      this.editVisible = true;
      this.edit_loading = false
      this.activeName = "first";
      this.$forceUpdate();
      this.EquipmentMaintenanceOrderConsumeRecord = []
      this.EquipmentMaintenanceOrderDetail = []
      this.EquipmentMaintenanceSpecificationList = []
      this.formData = {
        Memo: '',
        OrderStatus: "",
        OrderDate: this.$moment().format("YYYY-MM-DD")
      };

      this.$nextTick(function () {
        this.$refs["form"].resetFields();
      });
      if (this.resetCode) {
        var url = '/api/SystemMgmt/GetOrderNo';
        this.$http.get(url, { 'businessType': 'EquipmentMaintenanceOrder' }).then(res => {
          if (res.status == 200) {
            this.formData.OrderNO = JSON.parse(res.data);
            this.code0 = JSON.parse(res.data)
            this.resetCode = false
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      } else if (this.code0 != '') {
        this.$nextTick(function () {
          this.formData.OrderNO = this.code0

        });
      }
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

    addDetail: function () {
      var d = {
        "SparePartsId": "",
        "SparePartsCode": "",
        "SparePartsName": "",
        "Memo": "",
        LotNO: "",
        Quantity: 0
      };
      this.EquipmentMaintenanceOrderConsumeRecord.push(d);
    },
    // 删除操作
    handleDelete(index, r) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.EquipmentMaintenanceOrderConsumeRecord.splice(index, 1);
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
    getData() {
      //查询条件
      // let v1 = this.searchData.optionValue;
      // let v2 = this.$refs.newOptionInput1.inputSearch;
      // this.optionData0.forEach(item => {
      //   this.searchData[item.value] = "";
      // });
      // this.searchData[v1] = v2;
      //查询条件
      var sortFilter = {
        sortConditions: [{ FieldName: "EquipmentMaintenanceOrderId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.DataRangeList && this.searchData.DataRangeList.length > 0) {
        filters.push({ FieldName: 'OrderDate', FieldValues: [this.$moment(this.searchData.DataRangeList[0]).format("YYYY-MM-DD")], Operator: 'IsGreaterThanOrEqaulTo' })
        filters.push({ FieldName: 'OrderDate', FieldValues: [this.$moment(this.searchData.DataRangeList[1]).add(1, 'day').format("YYYY-MM-DD")], Operator: 'IsLessThan' })
      }
      if (this.searchData.OrderNO && this.searchData.OrderNO != "") {
        filters.push({
          FieldName: "OrderNO",
          FieldValues: [this.searchData.OrderNO],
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
      // if (this.searchData.WorkCenterId && this.searchData.WorkCenterId != "") {
      //   filters.push({
      //     FieldName: "WorkCenterId",
      //     FieldValues: [this.searchData.WorkCenterId],
      //     Operator: "Equals"
      //   });
      // }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/EquipmentMaintenanceOrder/GetList", JSON.stringify(sortFilter))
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
          if (doc.EquipmentMaintenanceOrderConsumeRecord.length > 0) {
            for (let i = 0; i < doc.EquipmentMaintenanceOrderConsumeRecord.length; i++) {
              if (!doc.EquipmentMaintenanceOrderConsumeRecord[i].SparePartsId) {
                this.$message.warning("请选择零件编码")
                return
              }
            }
          }
          this.formData.EquipmentMaintenanceOrderDetail = this.EquipmentMaintenanceOrderDetail
          this.formData.EquipmentMaintenanceOrderConsumeRecord = this.EquipmentMaintenanceOrderConsumeRecord
          let url1 = doc.formData.EquipmentMaintenanceOrderId
            ? "/api/EquipmentMaintenanceOrder/Update"
            : "/api/EquipmentMaintenanceOrder/Create";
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
              // doc.selfCheck(JSON.parse(res.data).EquipmentMaintenanceOrderId)
              if (!doc.formData.EquipmentMaintenanceOrderId) {
                doc.resetCode = true
                doc.code0 = ""
              }
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.editVisible = false;
              if (!doc.formData.EquipmentMaintenanceOrderId) {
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
    //自动审核
    selfCheck(EquipmentMaintenanceOrderId) {
      let doc = this
      var url = '/api/EquipmentMaintenanceOrder/Check';
      doc.$http.get(url, { "id": EquipmentMaintenanceOrderId, "handlerId": doc.$store.state.UserId }).then(res => {
        if (res.status == 200) {
          doc.$message.success(doc.$t("保存并审核成功"));
          doc.getData();
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    EditVisiable(row) {
      if (row.OrderStatus != '200') return true;
      else return false;
    },
    DeleteVisiable(row) {
      if (row.OrderStatus != '200') return true;
      else return false;
    },
    CheckVisiable(row) {
      if (row.OrderStatus != '200') return true;
      else return false;
    },
    UnCheckVisiable(row) {
      if (row.OrderStatus == '200') return true;
      else return false;
    },

    //详情展示
    show(index, row) {
      this.canEdit = false;
      this.canWatch = false;
      this.getById(row)

    },
    handleEdit(index, row) {
      this.canEdit = true;
      this.canWatch = false;
      this.getById(row)

    },

    //审核
    check: function (index, row) {
      var doc = this;
      if (row.HandlerId == undefined || row.HandlerId == null || row.HandlerId == '0') {
        doc.$confirmCheckMsg(function () {
          var url = '/api/EquipmentMaintenanceOrder/Check';
          doc.$http.get(url, { "id": row.EquipmentMaintenanceOrderId, "handlerId": doc.$store.state.UserId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_CheckSucess"));
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        })
      } else {
        doc.$message.warning(doc.$t("UI.Msg_Sales_HadCheck"));
        return;
      }
    },
    //撤销审核
    uncheck: function (index, row) {
      var doc = this;

      doc.$confirmUnCheckMsg(function () {
        var url = '/api/EquipmentMaintenanceOrder/UnCheck';
        doc.$http.get(url, { "id": row.EquipmentMaintenanceOrderId, "unhandlerId": doc.$store.state.UserId }).then(res => {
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
        var url = "/api/EquipmentMaintenanceOrder/DeleteById";
        doc.$http.get(url, { id: row.EquipmentMaintenanceOrderId }).then(res => {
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
      this.activeName = "first";
      this.EquipmentMaintenanceOrderConsumeRecord = []
      this.EquipmentMaintenanceOrderDetail = []
      var url = '/api/EquipmentMaintenanceOrder/GetById';
      this.$http.get(url, { "id": row.EquipmentMaintenanceOrderId }).then(res => {
        this.dialogLoading = false
        if (res.status == 200) {
          doc.formData = JSON.parse(res.data);
          // doc.changeEquipment(doc.formData.EquipmentId, 'show')
          // doc.remoteMethod(doc.formData.EquipmentCode);
          this.srcList = []
          // this.formData.EquipmentMaintenanceOrderImages.forEach(a => {
          //   this.srcList.push(this.OBSUrl + a.OriginalImage)
          // })
          // doc.GetOrderProcessingRecord(doc.formData.EquipmentMaintenanceOrderId);
          this.EquipmentMaintenanceOrderConsumeRecord = doc.formData.EquipmentMaintenanceOrderConsumeRecord
          this.EquipmentMaintenanceOrderDetail = doc.formData.EquipmentMaintenanceOrderDetail
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },

    GetOrderProcessingRecord(EquipmentMaintenanceOrderId) {
      var doc = this;
      var url = '/api/OrderProcessingRecord/GetList';
      var sortFilter = {
        sortConditions: [{ FieldName: "OperationDateTime", Operator: "DESC" }],
      };
      var filters = [];
      filters.push({ FieldName: 'OrderId', FieldValues: [EquipmentMaintenanceOrderId], Operator: 'Equals' });
      filters.push({ FieldName: 'OrderType', FieldValues: ['EquipmentMaintenanceOrder'], Operator: 'Equals' })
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

