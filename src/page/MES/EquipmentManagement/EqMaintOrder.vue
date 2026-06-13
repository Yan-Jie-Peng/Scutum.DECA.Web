<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.维保单')" :showQuick="false" :popoverWidth="520" @apply="handleFilterApply" @reset="resetSearch" @refresh="refreshSearch">
        <template #filters>
          <div class="t-search-out1">
            <newOption v-model="searchData.EquipmentId" filterable :placeholder="$t('UI.设备')" :optionData="EquipmentList" value="EquipmentId" :labelArray="['EquipmentCode', ' ', 'EquipmentName']"></newOption>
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
          <el-table-column prop="OrderNO" :label="$t('UI.单据号')">
          </el-table-column>
          <el-table-column prop="OrderDate" :label="$t('UI.单据日期')" :formatter="DateTimeFormat">
          </el-table-column>
          <!-- <el-table-column prop="WorkCenterName" label="生产中心">
          </el-table-column> -->
          <el-table-column prop="EquipmentCode" :label="$t('UI.设备编码')">
          </el-table-column>
          <el-table-column prop="EquipmentName" :label="$t('UI.设备名称')">
          </el-table-column>
          <el-table-column prop="OrderStatus" :label="$t('UI.单据状态')">
            <template #default="scope">
              <el-tag :type="orderStatusTagType(scope.row.OrderStatus)" disable-transitions>{{ orderStatusText(scope.row.OrderStatus) }}</el-tag>
            </template>
          </el-table-column>
          <!-- <el-table-column prop="MaintenanceSpcName" :label="$t('UI.维保规格书')">
          </el-table-column> -->
          <el-table-column prop="Memo" :label="$t('UI.备注')">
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
                  <el-button text class="main-operation-button" v-show="StartVisiable(row)" @click="startRow($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.开始')}}</el-button>
                  <el-button text class="main-operation-button" v-show="CompleteVisiable(row)" @click="completeRow($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.完成')}}</el-button>
                  <el-button text class="main-operation-button" v-show="CloseVisiable(row)" @click="closeMaintRow($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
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
      <div v-loading="dialogLoading">
        <el-form ref="form" :model="formData" label-width="90px" :rules="ruleForm">
          <el-row>
            <el-col :span="8">
              <el-form-item :label="$t('UI.单据号')">
                <el-input v-model="formData.OrderNO" disabled>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8" v-if="canWatch">
              <el-form-item :label="$t('UI.设备组')+':'" prop="EquipmentGroupId">
                <el-select @change="changeEquipmentGroup(formData.EquipmentGroupId)" v-model="formData.EquipmentGroupId" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canWatch">
                  <el-option v-for="item in EquipmentGroupList" :value="item.EquipmentGroupId" :key="item.EquipmentGroupId" :label="item.EquipmentGroupName">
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
                <el-input v-else :disabled="!canWatch" v-model="formData.EquipmentCode"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8" v-if="canWatch">
              <el-form-item :label="$t('UI.维保规格书')" prop="EquipmentMaintenanceSpecificationId">
                <el-select v-model="formData.EquipmentMaintenanceSpecificationId" filterable clearable :placeholder="$t('UI.请选择')" v-on:change="SelectMaintenanceSpecification(formData.EquipmentMaintenanceSpecificationId)" :disabled="!canWatch">
                  <el-option v-for="item in EquipmentMaintenanceSpecificationList" :value="item.EquipmentMaintenanceSpecificationId" :key="item.EquipmentMaintenanceSpecificationId" :label="item.InspectionSpcName"></el-option>
                </el-select>
                <!-- <el-input v-else v-model="formData.MaintenanceSpcName" disabled></el-input> -->
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item :label="$t('UI.单据日期')" prop="OrderDate">
                <el-date-picker disabled v-model="formData.OrderDate" type="date" :placeholder="$t('UI.输入日期')" value-format="YYYY-MM-DD" format="YYYY-MM-DD">
                </el-date-picker>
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
            <el-row :gutter="20">
              <!-- 左侧 -->
              <el-col :span="12">
                <el-table :data="EquipmentMaintenanceOrderDetail" border class="table" ref="multipleTable" header-cell-class-name="table-header" v-if="editVisible" v-loading="loading1">
                  <el-table-column :label="$t('UI.部件编码')">
                    <template #default="scope">
                      {{scope.row.SparePartsCode}}
                    </template>
                  </el-table-column>

                  <el-table-column :label="$t('UI.部件名称')">
                    <template #default="scope">
                      {{scope.row.SparePartsName}}
                    </template>
                  </el-table-column>
                  <el-table-column :label="$t('UI.项目方法')">
                    <template #default="scope">
                      {{scope.row.MaintenanceItemMethod}}
                    </template>
                  </el-table-column>
                  <el-table-column :label="$t('UI.项目内容')">
                    <template #default="scope">
                      {{scope.row.MaintenanceItemContent}}
                    </template>
                  </el-table-column>

                </el-table>
              </el-col>
              <!-- 右侧 -->
              <el-col :span="12">
                <el-table :data="EquipmentMaintenanceOrderConsumeRecord" border class="table" ref="multipleTable" header-cell-class-name="table-header" v-if="editVisible">
                  <el-table-column :label="$t('UI.零件编码')">
                    <template #default="scope">
                      <el-select v-model="scope.row.SparePartsId" filterable clearable @change="
                      SelectProduct( scope.$index,scope.row)
                    " :disabled="!canEdit">
                        <el-option v-for="(item, index) in InventoryFilterList" :key="index" :value="item.SparePartsId" :label="item.SparePartsCode"></el-option>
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
                  <el-table-column align="center" width="60" v-if="canEdit" fixed="right">
                    <template #header>
                      <el-tooltip :content="$t('UI.添加')" placement="right">
                        <el-button circle icon="el-icon-plus" @click="addDetail()"></el-button>
                      </el-tooltip>
                    </template>
                    <template #default="scope">
                      <el-tooltip :content="$t('UI.删除')" placement="right">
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
import { getEqClassList } from '@/api/equipment/eqClass'
import { getEqList } from '@/api/equipment/eq'

const MM = '/api/MaintMgmt'
const EQ_SPEC_STATUS = { RELEASE: 300 }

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
      eqClassList: [],
      EquipmentGroupList: [],
      OrderProcessingRecord: [],
      EquipmentMaintenanceOrderConsumeRecord: [],
      EquipmentMaintenanceOrderDetail: [],
      canEdit: false, //是否可编辑
      loading: false,
      canWatch: false,

      edit_loading: false, //防止重复提交
      dialogName: this.$t('UI.维保单'),
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        EquipmentId: "",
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
          { required: true, message: this.$t('UI.请填写维保编号'), trigger: "change" }
        ],
        EquipmentMaintenanceSpecificationId: [
          { required: true, message: this.$t('UI.请选择维保规格书'), trigger: "change" }
        ],
        OrderDate: [
          { required: true, message: this.$t('UI.请选择维保日期'), trigger: "change" }
        ]
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      dialogLoading: false,
    }
  },
  created() { },
  computed: {},
  mounted() {
    this.OBSUrl = this.$store.state.OBSUrl;
    this.searchData.DataRangeList = this.getDefaultDateRange();
    this.getData()
    this.initEqClassList();
    this.loadSearchEqList();
    this.InitInventoryListFilter()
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
    fromEqMaintItemDto(item) {
      return {
        ...item,
        SN: item.EqMaintItemSn,
        ParameterName: item.EqMaintItemName,
        StandardValue: item.NominalValue,
        MinimalValue: item.LslValue,
        MaximumValue: item.UslValue,
        ParameterDataSource: item.MaintMethodDesc,
        EquipmentMaintenanceParameterId: item.EqMaintItemId,
      }
    },
    mapEqMaintSpecItemsToOrderDetails(specItems) {
      return (specItems || []).map(item => {
        const row = this.fromEqMaintItemDto(item)
        return { ...row, IsDone: false }
      })
    },
    fromEqMaintDetailDto(item) {
      if (!item) return {}
      return {
        ...item,
        SN: item.EqMaintItemSn,
        ParameterName: item.EqMaintItemName,
        IsDone: !!item.IsDone,
        Memo: item.Remark || '',
      }
    },
    fromEqMaintOrderDto(dto) {
      if (!dto) return {}
      return {
        ...dto,
        EquipmentMaintenanceOrderId: dto.EqMaintOrderId,
        EquipmentMaintenanceOrderNO: dto.OrderNO,
        EquipmentId: dto.EqId,
        EquipmentCode: dto.EqCode,
        EquipmentName: dto.EqName,
        EquipmentMaintenanceSpecificationId: dto.EqMaintSpecId,
        EquipmentMaintenanceSpcName: dto.EqMaintSpecName,
        OrderStatus: String(dto.EqMaintOrderStatus),
        OrderDate: dto.PlanDate,
        DetailItems: (dto.EqMaintOrderDetail || []).map(item => this.fromEqMaintDetailDto(item)),
      }
    },
    toEqMaintDetailDto(item) {
      return {
        EqMaintOrderDetailId: item.EqMaintOrderDetailId || 0,
        EqMaintOrderId: item.EqMaintOrderId || 0,
        EqMaintItemId: item.EqMaintItemId || 0,
        EqMaintItemSn: item.EqMaintItemSn || item.SN || 0,
        EqMaintItemName: item.EqMaintItemName || item.ParameterName || '',
        IsDone: !!item.IsDone,
        Remark: item.Remark || item.Memo || '',
      }
    },
    toEqMaintOrderDto(form, userId) {
      const details = form.DetailItems || form.EquipmentMaintenanceOrderDetail || []
      return {
        EqMaintOrderId: form.EqMaintOrderId || form.EquipmentMaintenanceOrderId || 0,
        OrderNO: form.OrderNO || form.EquipmentMaintenanceOrderNO || '',
        EqId: form.EqId || form.EquipmentId || 0,
        EqMaintSpecId: form.EqMaintSpecId || form.EquipmentMaintenanceSpecificationId || 0,
        PlanDate: form.PlanDate || form.OrderDate,
        EqMaintOrderStatus: form.EqMaintOrderStatus || form.OrderStatus || 100,
        Memo: form.Memo || '',
        OpUserId: userId || 0,
        EqMaintOrderDetail: details.map(item => this.toEqMaintDetailDto(item)),
      }
    },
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
          this.EquipmentList = (JSON.parse(res.data).Collection || []).map(d => this.fromEqDto(d))
        }
      })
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
    InitEquipmentList(eqClassId) {
      getEqList({
        filterConditions: [{ FieldName: 'EqClassId', FieldValues: [eqClassId], Operator: 'Equals' }],
      }).then(res => {
        if (res.status == 200) {
          this.EquipmentList = (JSON.parse(res.data).Collection || []).map(d => this.fromEqDto(d))
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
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
      this.EquipmentMaintenanceOrderDetail = []
      if (!val) return
      this.loading1 = true
      this.$http.get(`${MM}/GetEqMaintSpecById`, { id: val }).then(res => {
        this.loading1 = false
        if (res.status == 200) {
          const data = JSON.parse(res.data)
          this.EquipmentMaintenanceOrderDetail = this.mapEqMaintSpecItemsToOrderDetails(data.EqMaintItem)
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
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
    InitEquipmentMaintenanceSpecificationList(eqClassId) {
      const sortFilter = {
        filterConditions: [
          { FieldName: 'EqMaintSpecStatus', FieldValues: [EQ_SPEC_STATUS.RELEASE], Operator: 'Equals' },
          { FieldName: 'EqClassId', FieldValues: [eqClassId], Operator: 'Equals' },
        ],
      }
      return this.$http.post(`${MM}/GetEqMaintSpecList`, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          const list = JSON.parse(res.data).Collection || []
          this.EquipmentMaintenanceSpecificationList = list.map(s => ({
            ...s,
            EquipmentMaintenanceSpecificationId: s.EqMaintSpecId,
            MaintenanceSpcName: s.EqMaintSpecName,
          }))
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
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
    getDefaultDateRange() {
      const data0 = this.$moment().add(-15, "days").format("YYYY-MM-DD");
      const data1 = this.$moment().add(15, "days").format("YYYY-MM-DD");
      return [data0, data1];
    },
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleFilterApply() {
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.EquipmentId = "";
      this.searchData.DataRangeList = this.getDefaultDateRange();
      this.refreshSearch();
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
      var sortFilter = {
        sortConditions: [{ FieldName: "EqMaintOrderId", Operator: "DESC" }],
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
      if (this.searchData.EquipmentId) {
        filters.push({ FieldName: "EqId", FieldValues: [this.searchData.EquipmentId], Operator: "Equals" });
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http.post(`${MM}/GetEqMaintOrderList`, JSON.stringify(sortFilter)).then(res => {
        this.loading = false;
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.TotalCount = result.TotalCount;
          this.tableData = (result.Collection || []).map(d => this.fromEqMaintOrderDto(d));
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
          if (doc.EquipmentMaintenanceOrderConsumeRecord.length > 0) {
            for (let i = 0; i < doc.EquipmentMaintenanceOrderConsumeRecord.length; i++) {
              if (!doc.EquipmentMaintenanceOrderConsumeRecord[i].SparePartsId) {
                this.$message.warning(this.$t('UI.请选择零件编码'))
                return
              }
            }
          }
          if (this.edit_loading) return
          this.edit_loading = true
          const dto = this.toEqMaintOrderDto({
            ...this.formData,
            DetailItems: this.EquipmentMaintenanceOrderDetail,
          }, this.$store.state.UserId)
          const req = dto.EqMaintOrderId
            ? this.$http.post(`${MM}/UpdateEqMaintOrder`, JSON.stringify(dto))
            : this.$http.post(`${MM}/CreateEqMaintOrder`, JSON.stringify(dto))
          req.then(res => {
            this.edit_loading = false
            if (res.status == 200) {
              if (!dto.EqMaintOrderId) {
                this.resetCode = true
                this.code0 = ""
              }
              this.$message.success(this.$t("UI.保存成功"));
              this.editVisible = false;
              if (!dto.EqMaintOrderId) this.searchData.PageIndex = 1;
              this.getData();
            } else {
              this.$message.error(this.resMessage(res));
            }
          })
        }
      });
    },
    EditVisiable(row) { return Number(row.OrderStatus) === 100 },
    DeleteVisiable(row) { return Number(row.OrderStatus) === 100 },
    StartVisiable(row) { return Number(row.OrderStatus) === 100 },
    CompleteVisiable(row) { return Number(row.OrderStatus) === 200 },
    CloseVisiable(row) { return Number(row.OrderStatus) === 300 },
    _maintOrderAction(action, row) {
      const id = row.EqMaintOrderId || row.EquipmentMaintenanceOrderId
      this.postMaintAction(action, { id, userId: this.$store.state.UserId }).then(res => {
        if (res.status == 200) {
          this.$message.success(this.$t('UI.操作成功'))
          this.getData()
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
    startRow(i, row) { this.$confirmCheckMsg(() => this._maintOrderAction('StartEqMaintOrder', row)) },
    completeRow(i, row) { this.$confirmMsg(() => this._maintOrderAction('CompleteEqMaintOrder', row)) },
    closeMaintRow(i, row) { this.$confirmCloseMsg(() => this._maintOrderAction('CloseEqMaintOrder', row)) },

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

    deleteRow(index, row) {
      this.$confirmMsg(() => {
        this.$http.get(`${MM}/DeleteEqMaintOrderById`, { id: row.EqMaintOrderId || row.EquipmentMaintenanceOrderId }).then(res => {
          if (res.status == 200) {
            this.$message.success(this.$t("UI.删除成功"));
            this.getData();
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      });
    },
    getById(row) {
      this.editVisible = true;
      this.edit_loading = false
      this.dialogLoading = true
      this.activeName = "first";
      this.EquipmentMaintenanceOrderConsumeRecord = []
      this.EquipmentMaintenanceOrderDetail = []
      const id = row.EqMaintOrderId || row.EquipmentMaintenanceOrderId
      this.$http.get(`${MM}/GetEqMaintOrderById`, { id }).then(res => {
        this.dialogLoading = false
        if (res.status == 200) {
          const mapped = this.fromEqMaintOrderDto(JSON.parse(res.data))
          this.formData = mapped
          this.srcList = []
          this.EquipmentMaintenanceOrderDetail = mapped.DetailItems || []
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
  },
}
</script>

