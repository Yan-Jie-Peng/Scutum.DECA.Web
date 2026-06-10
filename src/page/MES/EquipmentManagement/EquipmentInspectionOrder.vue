<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
          <!-- <el-button @click="exportExcel">导出</el-button> -->

          <el-row class="t-search-container">
            <!-- <div class="t-search-out1">
              <newOption v-model="searchData.WorkCenterId" filterable placeholder="生产中心" :optionData="WorkCenterList" value="WorkCenterId" label="WorkCenterName" @changeSelect="changeDate"></newOption>
            </div> -->
            <div class="t-search-out2">
              <newOption v-model="searchData.EquipmentId" filterable :placeholder="$t('UI.设备')" :optionData="EquipmentList" value="EquipmentId" :labelArray="['EquipmentCode', ' ', 'EquipmentName']" @changeSelect="changeDate"></newOption>
            </div>
            <div class="t-search-out2">
              <el-date-picker v-model="searchData.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.点检开始日期')" :end-placeholder="$t('UI.点检结束日期')" @change="changeDate">
              </el-date-picker>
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
          <el-table-column prop="OrderNO" :label="$t('UI.单据号')">
          </el-table-column>
          <el-table-column prop="OrderDate" :formatter="DateTimeFormat" :label="$t('UI.单据日期')">
          </el-table-column>
          <!-- <el-table-column prop="WorkCenterName" label="生产中心">
          </el-table-column> -->
          <el-table-column prop="EquipmentCode" :label="$t('UI.设备编码')">
          </el-table-column>
          <el-table-column prop="EquipmentName" :label="$t('UI.设备名称')">
          </el-table-column>
          <el-table-column prop="OrderStatus" :label="$t('UI.状态')">
            <template #default="scope">
              <el-tag :type="orderStatusTagType(scope.row.OrderStatus)" disable-transitions>{{ orderStatusText(scope.row.OrderStatus) }}</el-tag>
            </template>
          </el-table-column>
          <!-- <el-table-column prop="EquipmentInspectionSpcName" :label="$t('UI.标准检验规程')">
          </el-table-column> -->

          <el-table-column :label="$t('UI.操作')" fixed="right" width="80" align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="show($index, row)">{{$t('UI.查看')}}</el-button>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                    {{$t('UI.编辑')}}</el-button>
                  <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">
                    {{$t('UI.删除')}}</el-button>
                  <el-button text class="main-operation-button" v-show="StartVisiable(row)" @click="startRow($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.开始')}}</el-button>
                  <el-button text class="main-operation-button" v-show="CompleteVisiable(row)" @click="completeRow($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.完成')}}</el-button>
                  <el-button text class="main-operation-button" v-show="CloseVisiable(row)" @click="closeRow($index, row)" v-has="suffix+'Audit'">
                    {{$t('UI.关闭')}}</el-button>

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
            <el-form-item :label="$t('UI.单据号')+':'" prop="OrderNO">
              <el-input v-model="formData.OrderNO" style="height: 30px; line-height:30px;" :placeholder="$t('UI.输入文本')" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8" v-if="canWatch">
            <el-form-item :label="$t('UI.设备分类')+':'" prop="EqClassId">
              <el-select @change="changeEquipmentGroup(formData.EqClassId || formData.EquipmentGroupId)" v-model="formData.EqClassId" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canWatch">
                <el-option v-for="item in eqClassList" :value="item.EqClassId" :key="item.EqClassId" :label="item.EqClassName">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.设备')+':'" prop="EquipmentId">
              <el-input class="input-with-select" v-if="canWatch">
                <template #prepend>
                  <el-select v-model="formData.EquipmentId" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canWatch" v-if="canWatch">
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
            <el-form-item :label="$t('UI.点检规格书') + ':'" prop="EquipmentInspectionSpecificationId">
              <el-select v-model="formData.EquipmentInspectionSpecificationId" filterable clearable :placeholder="$t('UI.请选择')" v-on:change="SelectInspectionSpc(formData.EquipmentInspectionSpecificationId)" :disabled="!canWatch">
                <el-option v-for="item in InspectionSpcList" :value="item.EquipmentInspectionSpecificationId" :key="item.EquipmentInspectionSpecificationId" :label="item.InspectionSpcName"></el-option>
              </el-select>
              <!-- <el-input v-else v-model="formData.EquipmentInspectionSpcName" disabled></el-input> -->
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.单据日期')+':'" prop="OrderDate">
              <!-- :placeholder="$t('UI.输入日期')" -->
              <el-date-picker disabled v-model="formData.OrderDate" type="date" value-format="YYYY-MM-DD" format="YYYY-MM-DD">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.备注')+':'">
              <el-input :disabled="!canEdit" v-model="formData.Memo" type="textarea" autosize :placeholder="$t('UI.输入备注')">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs v-model="activeName">
        <el-tab-pane :label="$t('UI.明细')" name="first">
          <el-table :data="DetailItems" border class="table" ref="multipleTable" header-cell-class-name="table-header" v-if="editVisible" v-loading="tableLoading">
            <el-table-column prop="SN" :label="$t('UI.序号')">
              <template #default="scope">
                <el-input-number v-model="scope.row.SN" :placeholder="$t('UI.输入数字')" :controls="false" :min="0" disabled></el-input-number>
              </template>
            </el-table-column>
            <el-table-column prop="ParameterName" :label="$t('UI.参数名称')">
              <template #default="scope">
                <el-input v-model="scope.row.ParameterName" :placeholder="$t('UI.输入文本')" disabled></el-input>
              </template>
            </el-table-column>
            <!-- <el-table-column prop="ValuePrecision" :label="$t('UI.值精度')">
              <template #default="scope">
                <el-input-number v-model="scope.row.ValuePrecision" :placeholder="$t('UI.输入数字')" :controls="false" :min="0" disabled>
                </el-input-number>
              </template>
            </el-table-column> -->
            <!-- <el-table-column prop="ParameterDataType" :label="$t('UI.参数类型')">
              <template #default="scope">
                <el-select v-model="scope.row.ParameterDataType" filterable clearable @change="
                      SelectParamDataType(scope.row.ParameterDataType, scope.$index,scope.row)
                    " disabled>
                  <el-option v-for="(item, index) in ParamDataTypeList" :key="index" :value="item" :label="item"></el-option>
                </el-select>
              </template>
            </el-table-column> -->
            <el-table-column prop="StandardValue" :label="$t('UI.标准值')">
              <template #default="scope">
                <el-input v-model="scope.row.StandardValue" v-if="scope.row.ParameterDataType != '布尔'" autocomplete="off" :placeholder="$t('UI.输入文本')" disabled></el-input>
                <el-checkbox true-label="1" false-label="0" v-model="scope.row.StandardValue" v-else-if="scope.row.ParameterDataType == '布尔'" disabled></el-checkbox>
              </template>
            </el-table-column>
            <el-table-column prop="MinimalValue" label="固定误差-">
              <template #default="scope">
                <el-input disabled v-model="scope.row.MinimalValue" autocomplete="off" :placeholder="$t('UI.输入文本')" v-if="scope.row.ParameterDataType == '范围' "></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="MaximumValue" label="固定误差+">
              <template #default="scope">
                <el-input disabled v-model="scope.row.MaximumValue" autocomplete="off" :placeholder="$t('UI.输入文本')" v-if="scope.row.ParameterDataType == '范围' "></el-input>
              </template>
            </el-table-column>
            <!-- <el-table-column prop="ParameterDataSource" :label="$t('UI.数据值来源')">
              <template #default="scope">
                <el-input disabled v-model="scope.row.ParameterDataSource" :placeholder="$t('UI.输入文本')"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="IsRequired" :label="$t('UI.必填')">
              <template #default="scope">
                <el-Checkbox disabled v-model="scope.row.IsRequired">
                </el-Checkbox>
              </template>
            </el-table-column> -->
            <el-table-column prop="Memo" :label="$t('UI.说明')">
              <template #default="scope">
                <el-input disabled v-model="scope.row.Memo" value="" :placeholder="$t('UI.输入备注')"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="ParameterResult" :label="$t('UI.点检结果值')">
              <template #default="scope">
                <el-input :disabled="!canEdit" v-model="scope.row.ParameterResult"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="ParameterValue" :label="$t('UI.点检结果')" width="200px">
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
import { getEqClassList } from '@/api/equipment/eqClass'
import { getEqList } from '@/api/equipment/eq'
import {
  getEqInspSpecList, getEqInspSpecById,
  getEqInspOrderList, getEqInspOrderById,
  createEqInspOrder, updateEqInspOrder, deleteEqInspOrderById,
  startEqInspOrder, completeEqInspOrder, closeEqInspOrder,
} from '@/api/equipment/maint'
import { fromEqDto } from '@/api/equipment/fieldMap'
import { fromEqInspOrderDto, toEqInspOrderDto, mapEqInspSpecItemsToOrderDetails, EQ_SPEC_STATUS } from '@/api/equipment/fieldMap'

export default {
  name: "EquipmentInspectionOrder",
  data() {
    return {
      eqClassList: [],
      suffix: 'EQP.EquipmentInspectionOrder.',
      srcList: [],
      OBSUrl: "",
      WorkCenterList: [],
      resetCode: true,
      code0: "",
      InspectionSpcList: [],
      Equipment: [],
      EquipmentList: [],
      ParamDataTypeList: [this.$t('UI.布尔'), this.$t('UI.数值'), this.$t('UI.范围'), this.$t('UI.枚举'), this.$t('UI.字符串')],
      OrderProcessingRecord: [],
      DetailItems: [],
      EquipmentGroupList: [],
      canEdit: false, //是否可编辑
      canWatch: false,
      loading: false,
      edit_loading: false, //防止重复提交
      tableLoading: false,
      dialogName: this.$t('UI.点检单'),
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
          { required: true, message: this.$t('UI.请选择设备'), trigger: "change" }
        ],
        OrderNO: [
          { required: true, message: this.$t('UI.请填写点检单号'), trigger: "change" }
        ],
        EquipmentInspectionSpecificationId: [
          { required: true, message: this.$t('UI.请选择点检规格书'), trigger: "change" }
        ],
        OrderDate: [
          { required: true, message: this.$t('UI.请选择点检日期'), trigger: "change" }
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
    this.initEqClassList();
    this.loadSearchEqList();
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
    orderStatusTagType(s) {
      const n = Number(s)
      if (n === 100) return 'info'
      if (n === 200) return 'warning'
      if (n === 300) return 'success'
      if (n === 400) return ''
      return 'info'
    },
    orderStatusText(s) {
      const map = { 100: 'UI.建立', 200: 'UI.执行中', 300: 'UI.已完成', 400: 'UI.已关闭' }
      return this.$t(map[Number(s)] || String(s))
    },
    EditVisiable(row) { return Number(row.OrderStatus) === 100 },
    DeleteVisiable(row) { return Number(row.OrderStatus) === 100 },
    StartVisiable(row) { return Number(row.OrderStatus) === 100 },
    CompleteVisiable(row) { return Number(row.OrderStatus) === 200 },
    CloseVisiable(row) { return Number(row.OrderStatus) === 300 },
    initEqClassList() {
      getEqClassList({}).then(res => {
        if (res.status == 200) {
          this.eqClassList = JSON.parse(res.data).Collection || []
          this.EquipmentGroupList = this.eqClassList.map(c => ({
            EquipmentGroupId: c.EqClassId,
            EquipmentGroupName: c.EqClassName,
          }))
        }
      })
    },
    loadSearchEqList() {
      getEqList({}).then(res => {
        if (res.status == 200) {
          this.EquipmentList = (JSON.parse(res.data).Collection || []).map(fromEqDto)
        }
      })
    },
    InitInspectionSpcList(eqClassId) {
      const sortFilter = {
        filterConditions: [
          { FieldName: 'EqInspSpecStatus', FieldValues: [EQ_SPEC_STATUS.RELEASE], Operator: 'Equals' },
          { FieldName: 'EqClassId', FieldValues: [eqClassId], Operator: 'Equals' },
        ],
      }
      getEqInspSpecList(sortFilter).then(res => {
        if (res.status == 200) {
          const list = JSON.parse(res.data).Collection || []
          this.InspectionSpcList = list.map(s => ({
            ...s,
            EquipmentInspectionSpecificationId: s.EqInspSpecId,
            InspectionSpcName: s.EqInspSpecName,
          }))
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
    InitEquipmentList(eqClassId) {
      getEqList({
        filterConditions: [{ FieldName: 'EqClassId', FieldValues: [eqClassId], Operator: 'Equals' }],
      }).then(res => {
        if (res.status == 200) {
          this.EquipmentList = (JSON.parse(res.data).Collection || []).map(fromEqDto)
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
    SelectInspectionSpc(specId) {
      this.DetailItems = []
      if (!specId) return
      getEqInspSpecById(specId).then(res => {
        if (res.status == 200) {
          this.tableLoading = false
          const data = JSON.parse(res.data)
          this.DetailItems = mapEqInspSpecItemsToOrderDetails(data.EqInspItem)
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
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
        case this.$t('UI.字符串'):
          this.DetailItems[index].StandardValue = "";
          break;
        case this.$t('UI.数值'):
          this.DetailItems[index].StandardValue = "";
          break;
        case this.$t('UI.布尔'):
          this.DetailItems[index].StandardValue = true;
          break;
        case this.$t('UI.枚举'):
          this.DetailItems[index].StandardValue = "";
          break;
        case this.$t('UI.范围'):
          this.DetailItems[index].MinimalValue = "";
          this.DetailItems[index].MaximumValue = "";
          break;
      }
    },
    getData() {
      //查询条件

      var sortFilter = {
        sortConditions: [{ FieldName: "EqInspOrderId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.DataRangeList && this.searchData.DataRangeList.length > 0) {
        filters.push({ FieldName: 'PlanDate', FieldValues: [this.$moment(this.searchData.DataRangeList[0]).format("YYYY-MM-DD")], Operator: 'IsGreaterThanOrEqaulTo' })
        filters.push({ FieldName: 'PlanDate', FieldValues: [this.$moment(this.searchData.DataRangeList[1]).add(1, 'day').format("YYYY-MM-DD")], Operator: 'IsLessThan' })
      }
      if (this.searchData.EquipmentId && this.searchData.EquipmentId != "") {
        filters.push({
          FieldName: "EqId",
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
      getEqInspOrderList(sortFilter).then(res => {
        this.loading = false;
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.TotalCount = result.TotalCount;
          this.tableData = (result.Collection || []).map(fromEqInspOrderDto);
        } else {
          this.$message.error(this.resMessage(res));
        }
      }).catch(() => { this.loading = false });
    },
    _orderAction(fn, row) {
      const id = row.EqInspOrderId || row.EquipmentInspectionOrderId
      const userId = this.$store.state.UserId
      fn(id, userId).then(res => {
        if (res.status == 200) {
          this.$message.success(this.$t('UI.操作成功'))
          this.getData()
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
    deleteRow(index, row) {
      this.$confirmMsg(() => {
        deleteEqInspOrderById(row.EqInspOrderId || row.EquipmentInspectionOrderId).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t("UI.删除成功"));
            this.getData();
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      });
    },
    startRow(index, row) {
      this.$confirmCheckMsg(() => this._orderAction(startEqInspOrder, row))
    },
    completeRow(index, row) {
      this.$confirmMsg(() => this._orderAction(completeEqInspOrder, row))
    },
    closeRow(index, row) {
      this.$confirmCloseMsg(() => this._orderAction(closeEqInspOrder, row))
    },
    // 触发搜索按钮
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },

    saveEdit() {
      this.$refs["form"].validate(valid => {
        if (!valid) return
        if (this.edit_loading) return
        if (this.DetailItems.length > 0) {
          for (const item of this.DetailItems) {
            if (!item.ParameterValue) {
              this.$message.warning(this.$t('UI.序号为') + item.SN + this.$t('UI.的点检结果未填写'))
              return
            }
          }
        }
        this.edit_loading = true
        const dto = toEqInspOrderDto({ ...this.formData, DetailItems: this.DetailItems }, this.$store.state.UserId)
        const req = dto.EqInspOrderId ? updateEqInspOrder(dto) : createEqInspOrder(dto)
        req.then(res => {
          this.edit_loading = false
          if (res.status == 200) {
            if (!dto.EqInspOrderId) {
              this.resetCode = true
              this.code0 = ""
            }
            this.$message.success(this.$t("UI.保存成功"));
            this.editVisible = false;
            if (!dto.EqInspOrderId) this.searchData.PageIndex = 1;
            this.getData();
          } else {
            this.$message.error(this.resMessage(res));
          }
        })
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

    getById(row) {
      this.tableLoading = true
      this.editVisible = true;
      this.edit_loading = false
      this.activeName = "first";
      this.DetailItems = [];
      const id = row.EqInspOrderId || row.EquipmentInspectionOrderId
      getEqInspOrderById(id).then(res => {
        if (res.status == 200) {
          this.tableLoading = false
          const mapped = fromEqInspOrderDto(JSON.parse(res.data))
          this.formData = mapped
          this.DetailItems = mapped.DetailItems || []
          this.srcList = []
        } else {
          this.$message.error(this.resMessage(res));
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
