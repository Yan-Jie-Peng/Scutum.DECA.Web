<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">添加</el-button>
          <!-- <el-button @click="exportExcel">导出</el-button> -->

          <el-row class="t-search-container">
            <!-- <div class="t-search-out1">
              <newOption v-model="searchData.WorkCenterId" filterable placeholder="生产中心" :optionData="WorkCenterList" value="WorkCenterId" label="WorkCenterName" @changeSelect="changeDate"></newOption>
            </div> -->
            <div class="t-search-out2">
              <newOption v-model="searchData.EquipmentId" filterable placeholder="设备" :optionData="EquipmentList" value="EquipmentId" :labelArray="['EquipmentCode', ' ', 'EquipmentName']" @changeSelect="changeDate"></newOption>
            </div>
            <div class="t-search-out2">
              <el-date-picker v-model="searchData.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" range-separator="至" start-placeholder="点检开始日期" end-placeholder="点检结束日期" @change="changeDate">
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
          <el-table-column prop="OrderDate" :formatter="DateTimeFormat" :label="$t('UI.Ctl_OrderDate')">
          </el-table-column>
          <!-- <el-table-column prop="WorkCenterName" label="生产中心">
          </el-table-column> -->
          <el-table-column prop="EquipmentCode" label="设备编码">
          </el-table-column>
          <el-table-column prop="EquipmentName" label="设备名称">
          </el-table-column>
          <el-table-column prop="OrderStatus" :label="$t('UI.Ctl_InspectionSpcStatus')">
            <template #default="scope">
              <el-tag :type="scope.row.OrderStatus === '100' ? 'success' : scope.row.OrderStatus  ==='400'?'info':'warning' " disable-transitions>{{$t(scope.row.OrderStatus === '100'? 'UI.Ctl_Create_Title' :scope.row.OrderStatus === '400'? 'UI.Ctl_Close_Title' : 'UI.Ctl_Execute_Title')}}</el-tag>
            </template>
          </el-table-column>
          <!-- <el-table-column prop="EquipmentInspectionSpcName" :label="$t('UI.Ctl_InspectionSpec_Title')">
          </el-table-column> -->

          <el-table-column :label="$t('UI.Ctl_Operation_Title')" fixed="right" width="80" align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="show($index, row)">{{$t('UI.Func_ViewDetails_Title')}}</el-button>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                    {{$t('UI.Ctl_Edit_Title')}}</el-button>
                  <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">
                    {{$t('UI.Ctl_Delete_Title')}}</el-button>
                  <el-button text class="main-operation-button" v-show="CheckVisiable(row)" @click="checkRow($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.Func_Check_Title')}}</el-button>
                  <el-button text class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.Func_UnCheck_Title')}}</el-button>
                  <el-button text class="main-operation-button" v-show="CloseVisiable(row)" @click="closeRow($index, row)" v-has="suffix+'Audit'">
                    {{$t('UI.Ctl_Close_Title')}}</el-button>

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
      <el-form ref="form" :model="formData" label-width="90px" :rules="ruleForm">
        <el-row>
          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_OrderNO')+':'" prop="OrderNO">
              <el-input v-model="formData.OrderNO" style="height: 30px; line-height:30px;" :placeholder="$t('UI.Ctl_InputText_Title')" disabled></el-input>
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
              <el-input v-else disabled v-model="formData.EquipmentCode"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8" v-if="canWatch">
            <el-form-item label="点检规格书:" prop="EquipmentInspectionSpecificationId">
              <el-select v-model="formData.EquipmentInspectionSpecificationId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')" v-on:change="SelectInspectionSpc(formData.EquipmentInspectionSpecificationId)" :disabled="!canWatch">
                <el-option v-for="item in InspectionSpcList" :value="item.EquipmentInspectionSpecificationId" :key="item.EquipmentInspectionSpecificationId" :label="item.InspectionSpcName"></el-option>
              </el-select>
              <!-- <el-input v-else v-model="formData.EquipmentInspectionSpcName" disabled></el-input> -->
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_OrderDate')+':'" prop="OrderDate">
              <!-- :placeholder="$t('UI.Ctl_InputDate_Title')" -->
              <el-date-picker disabled v-model="formData.OrderDate" type="date" value-format="YYYY-MM-DD" format="YYYY-MM-DD">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_Memo_Title')+':'">
              <el-input :disabled="!canEdit" v-model="formData.Memo" type="textarea" autosize :placeholder="$t('UI.Ctl_InputMemo_Title')">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs v-model="activeName">
        <el-tab-pane label="明细" name="first">
          <el-table :data="DetailItems" border class="table" ref="multipleTable" header-cell-class-name="table-header" v-if="editVisible" v-loading="tableLoading">
            <el-table-column prop="SN" :label="$t('UI.Ctl_SN')">
              <template #default="scope">
                <el-input-number v-model="scope.row.SN" :placeholder="$t('UI.Ctl_InputNumber_Title')" :controls="false" :min="0" disabled></el-input-number>
              </template>
            </el-table-column>
            <el-table-column prop="ParameterName" :label="$t('UI.Ctl_ParameterName')">
              <template #default="scope">
                <el-input v-model="scope.row.ParameterName" :placeholder="$t('UI.Ctl_InputText_Title')" disabled></el-input>
              </template>
            </el-table-column>
            <!-- <el-table-column prop="ValuePrecision" :label="$t('UI.Ctl_ValuePrecision')">
              <template #default="scope">
                <el-input-number v-model="scope.row.ValuePrecision" :placeholder="$t('UI.Ctl_InputNumber_Title')" :controls="false" :min="0" disabled>
                </el-input-number>
              </template>
            </el-table-column> -->
            <!-- <el-table-column prop="ParameterDataType" :label="$t('UI.Ctl_ParameterDataType')">
              <template #default="scope">
                <el-select v-model="scope.row.ParameterDataType" filterable clearable @change="
                      SelectParamDataType(scope.row.ParameterDataType, scope.$index,scope.row)
                    " disabled>
                  <el-option v-for="(item, index) in ParamDataTypeList" :key="index" :value="item" :label="item"></el-option>
                </el-select>
              </template>
            </el-table-column> -->
            <el-table-column prop="StandardValue" label="标准值">
              <template #default="scope">
                <el-input v-model="scope.row.StandardValue" v-if="scope.row.ParameterDataType != '布尔'" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')" disabled></el-input>
                <el-checkbox true-label="1" false-label="0" v-model="scope.row.StandardValue" v-else-if="scope.row.ParameterDataType == '布尔'" disabled></el-checkbox>
              </template>
            </el-table-column>
            <el-table-column prop="MinimalValue" label="固定误差-">
              <template #default="scope">
                <el-input disabled v-model="scope.row.MinimalValue" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')" v-if="scope.row.ParameterDataType == '范围' "></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="MaximumValue" label="固定误差+">
              <template #default="scope">
                <el-input disabled v-model="scope.row.MaximumValue" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')" v-if="scope.row.ParameterDataType == '范围' "></el-input>
              </template>
            </el-table-column>
            <!-- <el-table-column prop="ParameterDataSource" :label="$t('UI.Ctl_ParameterDataSource')">
              <template #default="scope">
                <el-input disabled v-model="scope.row.ParameterDataSource" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="IsRequired" :label="$t('UI.Ctl_IsRequired')">
              <template #default="scope">
                <el-Checkbox disabled v-model="scope.row.IsRequired">
                </el-Checkbox>
              </template>
            </el-table-column> -->
            <el-table-column prop="Memo" label="说明">
              <template #default="scope">
                <el-input disabled v-model="scope.row.Memo" value="" :placeholder="$t('UI.Ctl_InputMemo_Title')"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="ParameterResult" label="点检结果值">
              <template #default="scope">
                <el-input :disabled="!canEdit" v-model="scope.row.ParameterResult"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="ParameterValue" label="点检结果" width="200px">
              <template #default="scope">
                <!-- <el-input :disabled="!canEdit" v-model="scope.row.ParameterValue" value=""></el-input> -->
                <el-radio-group v-model="scope.row.ParameterValue" :disabled="!canEdit">
                  <el-radio label="√">√</el-radio>
                  <el-radio label="×">×</el-radio>
                  <el-radio label="N/A" style="margin-right: 18px">N/A</el-radio>
                  <el-radio label="0">0</el-radio>
                </el-radio-group>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <!-- <el-tab-pane name="image" label="图样资料" v-if="!canEdit">
          <el-row>
            <el-col v-if="
                formData.EquipmentInspectionOrderImages && formData.EquipmentInspectionOrderImages.length == 0
              ">暂无拍照信息</el-col>
            <el-col :span="6" v-for="(item, index) in formData.EquipmentInspectionOrderImages" :key="index" style="padding:10px">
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
  name: "EquipmentInspectionOrder",
  data() {
    return {
      suffix: 'EQP.EquipmentInspectionOrder.',
      srcList: [],
      OBSUrl: "",
      WorkCenterList: [],
      resetCode: true,
      code0: "",
      InspectionSpcList: [],
      Equipment: [],
      EquipmentList: [],
      ParamDataTypeList: ["布尔", "数值", "范围", "枚举", "字符串"],
      OrderProcessingRecord: [],
      DetailItems: [],
      EquipmentGroupList: [],
      canEdit: false, //是否可编辑
      canWatch: false,
      loading: false,
      edit_loading: false, //防止重复提交
      tableLoading: false,
      dialogName: "点检单",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        DataRangeList: [],
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      ruleForm: {
        EquipmentId: [
          { required: true, message: "请选择设备", trigger: "change" }
        ],
        OrderNO: [
          { required: true, message: "请填写点检单号", trigger: "change" }
        ],
        EquipmentInspectionSpecificationId: [
          { required: true, message: "请选择点检规格书", trigger: "change" }
        ],
        OrderDate: [
          { required: true, message: "请选择点检日期", trigger: "change" }
        ]
      },
      editVisible: false,
      TotalCount: 0,
      formData: {}
    };
  },
  created() { },
  mounted() {
    this.OBSUrl = this.$store.state.OBSUrl;
    let data0 = this.$moment()
      .add(-15, "days")
      .format("YYYY-MM-DD");
    let data1 = this.$moment()
      .add(15, "days")
      .format("YYYY-MM-DD");
    this.searchData.DataRangeList = [data0, data1];
    this.getData();
    this.InitEquipmentGroupList();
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
      var filter = {};
      this.$http.post(url, JSON.stringify(filter)).then(res => {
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
            this.DetailItems = [];
          }
        }
      } else {
        this.formData.EquipmentId = ""
        this.formData.EquipmentInspectionSpcName = ""
        this.formData.EquipmentInspectionSpecificationId = ""
        this.DetailItems = [];
      }
    },
    changeEquipmentGroup(EquipmentGorupId) {
      this.formData.EquipmentId = ""
      this.formData.EquipmentInspectionSpecificationId = ""
      this.EquipmentList = []
      this.InspectionSpcList = []
      if (EquipmentGorupId != "") {
        this.InitEquipmentList(EquipmentGorupId)
        this.InitInspectionSpcList(EquipmentGorupId)
      }
    },
    changeEquipment(EquipmentId) {
      // this.tableLoading = true
      // if (EquipmentId != "") {
      //   let arr = this.Equipment.filter(item => {
      //     return item.EquipmentId == EquipmentId
      //   })

      //   this.formData.EquipmentInspectionSpcName = arr[0].EquipmentInspectionSpcName

      //   // 根据点检规格书name获取对应id
      //   this.formData.EquipmentInspectionSpecificationId = arr[0].EquipmentInspectionSpecificationId

      //   // 根据设备id获取对应name
      //   this.formData.EquipmentCode = arr[0].EquipmentCode
      //   this.formData.EquipmentInspectionPlanOrderId = arr[0].EquipmentInspectionPlanOrderId

      //   this.SelectInspectionSpc(this.formData.EquipmentInspectionSpecificationId)

      //   let EquipmentWorkCenterId = this.Equipment.filter(a => {
      //     return a.EquipmentId == this.formData.EquipmentId
      //   })
      //   if (EquipmentWorkCenterId.length > 0) {
      //     this.formData.WorkCenterId = EquipmentWorkCenterId[0].WorkCenterId

      //   }
      // } else {
      //   this.formData.EquipmentInspectionSpcName = ""
      //   this.formData.EquipmentInspectionSpecificationId = ""
      //   this.tableLoading = false
      //   this.DetailItems = [];
      // }
    },
    EditVisiable(row) {
      if (row.OrderStatus == '100') return true;
      else return false;
    },
    DeleteVisiable(row) {
      if (row.OrderStatus == '100') return true;
      else return false;
    },
    CheckVisiable(row) {
      if (row.OrderStatus == '100') return true;
      else return false;
    },
    UnCheckVisiable(row) {
      if (row.OrderStatus == '200') return true;
      else return false;
    },
    CloseVisiable(row) {
      if (row.OrderStatus == '100') return true;
      else return false;
    },


    InitInspectionSpcList: function (Groupid) {
      var doc = this;
      var url = '/api/EquipmentInspectionSpecification/GetList';
      var sortFilter = {}
      var filters = [];
      filters.push({ FieldName: 'InspectionSpcStatus', FieldValues: ["200"], Operator: 'Equals' });
      filters.push({ FieldName: 'EquipmentGroupId', FieldValues: [Groupid], Operator: 'Equals' });
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.InspectionSpcList = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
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
      var url = "/api/EquipmentInspectionOrder/GetNeedInspectionList?date=" + this.$moment().format("YYYY-MM-DD")
      this.$http.get(url).then(res => {
        if (res.status == 200) {
          doc.Equipment = JSON.parse(res.data);
        }
      });
    },
    SelectInspectionSpc: function (EquipmentInspectionSpecificationId) {
      var doc = this;
      doc.DetailItems = [];
      if (EquipmentInspectionSpecificationId != '') {
        var url = '/api/EquipmentInspectionSpecification/GetById';
        this.$http.get(url, { "id": EquipmentInspectionSpecificationId }).then(res => {
          if (res.status == 200) {
            this.tableLoading = false
            doc.DetailItems = JSON.parse(res.data).EquipmentInspectionParameter;
            doc.DetailItems.forEach(item => {
              item.ParameterValue = ""
              item.ParameterResult = ""
            })
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }
    },
    InitEquipmentGroupList: function () {
      var doc = this;
      var url = '/api/EquipmentGroup/GetList';
      var filter = {};
      this.$http.post(url, JSON.stringify(filter)).then(res => {
        if (res.status == 200) {
          doc.EquipmentGroupList = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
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

      this.searchData.PageIndex = 1;
      this.getData();
    },

    //选择数据类型
    SelectParamDataType(ParamDataType, index) {

      switch (ParamDataType) {
        case "字符串":
          this.DetailItems[index].StandardValue = "";
          break;
        case "数值":
          this.DetailItems[index].StandardValue = "";
          break;
        case "布尔":
          this.DetailItems[index].StandardValue = true;
          break;
        case "枚举":
          this.DetailItems[index].StandardValue = "";
          break;
        case "范围":
          this.DetailItems[index].MinimalValue = "";
          this.DetailItems[index].MaximumValue = "";
          break;
      }
    },
    getData() {
      //查询条件

      var sortFilter = {
        sortConditions: [{ FieldName: "EquipmentInspectionOrderId", Operator: "DESC" }],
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
        .post("/api/EquipmentInspectionOrder/GetList", JSON.stringify(sortFilter))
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
        var url = "/api/EquipmentInspectionOrder/DeleteById";
        doc.$http.get(url, { id: row.EquipmentInspectionOrderId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    closeRow(index, row) {
      var doc = this;
      doc.$confirmCloseMsg(function () {
        var url = '/api/EquipmentInspectionOrder/Close';
        doc.$http.get(url, { 'id': row.EquipmentInspectionOrderId, 'closerId': doc.$store.state.UserId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.Msg_System_CloseSucess"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      })
    },
    // 触发搜索按钮
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },

    // 保存编辑
    saveEdit() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = doc.formData.EquipmentInspectionOrderId
            ? "/api/EquipmentInspectionOrder/Update"
            : "/api/EquipmentInspectionOrder/Create";
          if (this.edit_loading) {
            return
          }
          if (doc.DetailItems.length > 0) {
            for (let i in doc.DetailItems) {
              if (!doc.DetailItems[i].ParameterValue) {
                this.$message.warning("序号为" + doc.DetailItems[i].SN + "的点检结果未填写")
                return
              }
            }
          }
          this.edit_loading = true
          doc.formData.HandleUserId = this.$store.state.UserId;
          doc.formData.HandleDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss");
          // doc.formData.LastUpdateUserName = this.$store.state.UserName;
          // doc.formData.LastUpdateDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss");
          doc.formData.EquipmentInspectionOrderDetail = doc.DetailItems;
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              // let resData = JSON.parse(res.data)
              // doc.check(resData.EquipmentInspectionOrderId)
              if (!doc.formData.EquipmentInspectionOrderId) {
                doc.resetCode = true
                doc.code0 = ""
              }
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.editVisible = false;
              if (!doc.formData.EquipmentInspectionOrderId) {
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
      this.canWatch = true;
      this.editVisible = true;
      this.edit_loading = false
      this.InspectionSpcList = []
      this.DetailItems = []
      this.activeName = "first";
      this.$forceUpdate();

      this.$nextTick(function () {
        this.formData = {
          OrderStatus: "",
          OrderDate: this.$moment().format("YYYY-MM-DD"),
          Memo: '',
        };
        this.$refs["form"].resetFields();
      });

      if (this.resetCode) {
        var url = '/api/SystemMgmt/GetOrderNo';
        this.$http.get(url, { 'businessType': 'EquipmentInspectionOrder' }).then(res => {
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

    // 行内审核
    checkRow: function (index, row) {
      var doc = this;
      if (row.HandlerId == undefined || row.HandlerId == null || row.HandlerId == '0') {
        doc.$confirmCheckMsg(function () {
          var url = '/api/EquipmentInspectionOrder/Check';
          doc.$http.get(url, { "id": row.EquipmentInspectionOrderId, "handlerId": doc.$store.state.UserId }).then(res => {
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
    // 自动审核
    check(EquipmentInspectionOrderId) {
      var doc = this;
      var url = '/api/EquipmentInspectionOrder/Check';
      doc.$http.get(url, { "id": EquipmentInspectionOrderId, "handlerId": doc.$store.state.UserId }).then(res => {
        if (res.status == 200) {
          doc.$message.success(doc.$t("保存并审核成功"));
          doc.getData();
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    //撤销审核
    uncheck: function (index, row) {
      var doc = this;
      if (row.OrderStatus == undefined || row.OrderStatus == null || row.OrderStatus == '') {
        doc.$message.warning(this.$t("UI.Msg_NoNeedCheck"));
      } else {
        doc.$confirmUnCheckMsg(function () {
          var url = '/api/EquipmentInspectionOrder/UnCheck';
          doc.$http.get(url, { "id": row.EquipmentInspectionOrderId, "unhandlerId": doc.$store.state.UserId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_UnCheckSucess"));
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        })
      }
    },
    getById(row) {
      this.tableLoading = true
      this.editVisible = true;
      this.edit_loading = false
      this.activeName = "first";
      var doc = this;
      doc.DetailItems = [];
      var url = '/api/EquipmentInspectionOrder/GetById';
      this.$http.get(url, { "id": row.EquipmentInspectionOrderId }).then(res => {
        if (res.status == 200) {
          this.tableLoading = false
          doc.formData = JSON.parse(res.data);
          this.srcList = []
          // this.formData.EquipmentInspectionOrderImages.forEach(a => {
          //   this.srcList.push(this.OBSUrl + a.OriginalImage)
          // })
          // doc.changeEquipment(doc.formData.EquipmentId, 'show')
          // doc.GetOrderProcessingRecord(doc.formData.EquipmentInspectionOrderId);
          doc.DetailItems = JSON.parse(res.data).EquipmentInspectionOrderDetail;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },

    GetOrderProcessingRecord(EquipmentInspectionOrderId) {
      var doc = this;
      var url = '/api/OrderProcessingRecord/GetList';
      var sortFilter = {
        sortConditions: [{ FieldName: "OperationDateTime", Operator: "DESC" }],
      };
      var filters = [];
      filters.push({ FieldName: 'OrderId', FieldValues: [EquipmentInspectionOrderId], Operator: 'Equals' });
      filters.push({ FieldName: 'OrderType', FieldValues: ['EquipmentInspectionOrder'], Operator: 'Equals' })
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.OrderProcessingRecord = JSON.parse(res.data).Collection;
        }
      });
    },

    //导出
    exportExcel() {
    }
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
  padding-top: 0;
}
.el-select-dropdown__item {
  padding: 0 12px 0 20px !important;
}
</style>
