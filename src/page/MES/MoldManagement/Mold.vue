<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{
            $t("UI.添加")
          }}</el-button>
          <!-- <el-button @click="importExcel" style="margin-left:8px;" :disabled="DisabledBtn(suffix+'Add')">{{
          $t("UI.导入")
        }}</el-button> -->
          <el-button @click="exportExcel" style="margin-left:8px;" :loading="loadingERPSync">{{
          $t("UI.导出")
        }}</el-button>
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <newOptionInput v-model="searchData.optionValue" @search="toSearch" :optionData="optionData0" ref="newOptionInput1"></newOptionInput>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </el-row>
        </div>
      </div>
      <MoldList ref="moldlist1" @setMoldID0="setMoldId" type="1" :MoldOutputTypeList="MoldOutputTypeList" @handleEdit0="handleEdit" @handleShow0="handleShow" @handleMoldVita0="handleMoldVita"></MoldList>
    </div>
    <!-- 新增和编辑 -->
    <el-dialog :title="$t('UI.模具')" v-model="dialogAddVisible" :close-on-click-modal="false" class="dialog-medium" top="2vh">
      <div v-loading="loadingAdd">
        <el-row>
          <div class="upload-img" style="width:210px">
            <div v-show="ImageUrl != ''" class="upload-delete" v-if="canEdit">
              <i class="el-icon-delete" @click="handleRemove()"> </i>
            </div>
            <el-upload :disabled="!canEdit" class="avatar-uploader el-form-item__content" action="" :show-file-list="false" :on-change="onChange" accept=".jpg,.jpeg,.png,.x-icon" :before-upload="beforeUpload">
              <img v-if="ImageUrl!=''&&ImageUrl!=null" :src="ImageUrl" width="100" class="avatar" />
              <i v-else class="el-icon-plus avatar-uploader-icon"></i>
            </el-upload>
          </div>
          <div style="width: calc(100% - 210px) ">
            <el-form ref="form" :model="formData" label-width="130px" :rules="ruleForm">

              <el-row>
                <el-col :span="12">
                  <el-form-item :label="$t('UI.编码')" prop="MoldCode">
                    <el-input v-model="formData.MoldCode" :disabled="!canEdit" maxlength="25" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item :label="$t('UI.名称')" prop="MoldName">
                    <el-input v-model="formData.MoldName" :disabled="!canEdit" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
                  </el-form-item>
                </el-col>

                <el-col :span="12">
                  <el-form-item :label="$t('UI.产出类型')" prop="MoldOutputTypeId">
                    <el-select :disabled="!canEdit" v-model="formData.MoldOutputTypeId" filterable clearable :placeholder="$t('UI.请选择')">
                      <el-option v-for="item in MoldOutputTypeList" :key="item.MoldOutputTypeId" :value="item.MoldOutputTypeId" :label="item.MoldOutputTypeName"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item :label="$t('UI.模具类型')" prop="DigitalEntityTypeId">
                    <el-select :disabled="!canEdit" v-model="formData.DigitalEntityTypeId" filterable clearable :placeholder="$t('UI.请选择')" @change="changeDigitalEntityType">
                      <el-option v-for="item in DigitalEntityTypeList" :key="item.DigitalEntityTypeId" :value="item.DigitalEntityTypeId" :label="item.DigitalEntityTypeName"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>

                <el-col :span="12">
                  <el-form-item :label="$t('UI.制造商')">
                    <el-input v-model="formData.Manufacturer" :disabled="!canEdit" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item :label="$t('UI.生产日期')" prop="MfdDate">
                    <el-date-picker v-model="formData.MfdDate" :disabled="!canEdit" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :placeholder="$t('UI.输入日期')" autocomplete="off">
                    </el-date-picker>
                  </el-form-item>
                </el-col>

                <el-col :span="12">
                  <el-form-item :label="$t('UI.长度')">
                    <el-input-number v-model="formData.Depth" :disabled="!canEdit" :min="0" autocomplete="off" :placeholder="$t('UI.输入数字')"></el-input-number>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item :label="$t('UI.宽度')">
                    <el-input-number v-model="formData.Width" :disabled="!canEdit" :min="0" autocomplete="off" :placeholder="$t('UI.输入数字')"></el-input-number>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item :label="$t('UI.高度')">
                    <el-input-number v-model="formData.Height" :disabled="!canEdit" :min="0" autocomplete="off" :placeholder="$t('UI.输入数字')"></el-input-number>
                  </el-form-item>
                </el-col>
                <!-- <el-col :span="12">
                  <el-form-item :label="$t('UI.默认位置')">
                    <el-select :placeholder="$t('UI.请选择')" v-model="formData.MoldPositionId" filterable>
                      <el-option v-for="(item, index) in MoldPositionList" :key="index" :value="item.MoldPositionId" :label="item.MoldPositionCode">
                      </el-option>
                    </el-select>
                  </el-form-item>
                </el-col> -->

                <el-col :span="12">
                  <el-form-item :label="$t('UI.标准工作次数')">
                    <el-input-number v-model="formData.StandardWorkTimes" :disabled="!canEdit" :min="0" :precision="0" autocomplete="off" :placeholder="$t('UI.输入数字')"></el-input-number>
                  </el-form-item>
                </el-col>
                <!-- <el-col :span="12">
                  <el-form-item :label="$t('UI.生产累计模数(次)')">
                    <el-input-number v-model="formData.CurrentWorkTimes" :disabled="!canEdit" :min="0" :precision="0" autocomplete="off" :placeholder="$t('UI.输入数字')"></el-input-number>
                  </el-form-item>
                </el-col> -->
              </el-row>
              <el-row>
                <el-col :span="12">
                  <el-form-item :label="$t('UI.穴数')" prop="CavityCount">
                    <el-input-number v-model="formData.CavityCount" :disabled="!canEdit" :min="0" :precision="0" autocomplete="off" :placeholder="$t('UI.输入数字')"></el-input-number>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item :label="$t('UI.有用穴数')" prop="UsefulCavityCount">
                    <el-input-number v-model="formData.UsefulCavityCount" :disabled="!canEdit" :min="0" :precision="0" autocomplete="off" :placeholder="$t('UI.输入数字')"></el-input-number>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="24">
                  <el-form-item :label="$t('UI.备注')">
                    <el-input type="textarea" autosize v-model="formData.Memo" :disabled="!canEdit" autocomplete="off" :placeholder="$t('UI.输入备注')"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
            </el-form>
          </div>
        </el-row>
        <el-tabs v-model="activeName" v-if="false">
          <el-tab-pane name="first" :label="$t('UI.产品列表')">
            <el-table :data="formData.MoldInventory" max-height="210" :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header">
              <el-table-column prop="InventoryCode" :label="$t('UI.产品编码')">

                <template #header>
                  <span style="color:#f56c6c;margin-right:4px">*</span>
                  <span @click="getInventory">{{ $t('UI.产品编码') }}<i class="el-icon-refresh" style="cursor: pointer"></i></span>
                </template>
                <template #default="scope">
                  <newOptionList :ref="'listSelect'+scope.$index" :disabled="!canEdit" :modelValue="scope.row.InventoryId" placeholder="" :filterable="true" :optionData="InventoryList" value="InventoryId" :inputArray="InventoryInputList" :labelArray="InventoryLabelList" listPosition="right" :loading="loadingInventory" @changeSelect="InventoryId => { selectInventory(InventoryId, scope.$index) }"></newOptionList>
                </template>
                <!-- <template #default="scope">
                  <el-select :disabled="!canEdit" v-model="scope.row.InventoryId" filterable clearable :placeholder="$t('UI.请选择')" @change="selectInventory(scope.row.InventoryId, scope.$index)">
                    <el-option v-for="(item, index) in InventoryList" :key="index" :value="item.InventoryId" :label="
                          item.InventoryCode +
                            '【 ' +
                            item.InventoryName +
                            ' 】【 ' +
                            item.InventoryExternalCode +
                            ' 】【 ' +  item.InventorySpc+
                          ' 】【'+ item.InventoryProp +' 】'
                        ">
                    </el-option>
                  </el-select>
                </template> -->
              </el-table-column>
              <el-table-column prop="InventoryName" :label="$t('UI.产品名称')">
              </el-table-column>
              <el-table-column prop="InventoryExternalCode" :label="$t('UI.产品外编码')">
              </el-table-column>
              <el-table-column prop="InventorySpc" :label="$t('UI.产品规格')">
              </el-table-column>
              <el-table-column align="center" width="100">
                <template #header>
                  <el-tooltip :content="$t('UI.添加')" placement="right">
                    <el-button v-show="canEdit" circle icon="el-icon-plus" @click="addDetail()"></el-button>
                  </el-tooltip>
                </template>
                <template #default="scope">
                  <el-tooltip :content="$t('UI.删除')" placement="right">
                    <el-button v-show="canEdit" circle class="itemBtn" icon="el-icon-delete" @click="handleDelete(scope.$index, scope.row)"></el-button>
                  </el-tooltip>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
        </el-tabs>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveSubmit" class="dialog-footer-sure" v-if="canEdit" :loading="edit_loading">{{ $t("UI.确定") }}</el-button>
          <el-button @click="dialogAddVisible = false" class="btn-close">{{
            $t("UI.关闭")
          }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 模具履历 -->
    <el-dialog :title="$t('UI.模具履历')" v-model="dialogMoldVitaVisible" :close-on-click-modal="false" class="dialog-medium" top="10vh">
      <el-table :data="MoldUsedRecordData" :max-height="$store.state.maxTableHeight-200 " :empty-text="$t('UI.没有数据')" :row-style="rowStyle">

        <el-table-column prop="OperateDateTime" :label="$t('UI.操作时间')" :formatter="DateTimeFormatHMS">
        </el-table-column>
        <el-table-column prop="OperateUserName" :label="$t('UI.操作人')">
        </el-table-column>
        <el-table-column prop="ResumeType" :label="$t('UI.操作类型')">
          <template #default="scope">
            <div>
              <span v-show="scope.row.ResumeType=='WorkIn'">{{ $t('UI.上模') }}</span>
              <span v-show="scope.row.ResumeType=='WorkOut'">{{ $t('UI.下模') }}</span>
              <span v-show="scope.row.ResumeType=='StockIn'">{{ $t('UI.入库') }}</span>
              <span v-show="scope.row.ResumeType=='StockOut'">{{ $t('UI.出库') }}</span>
              <span v-show="scope.row.ResumeType=='MoldRepairRequisition'">{{ $t('UI.维修申请') }}</span>
              <span v-show="scope.row.ResumeType=='MoldRepair'">{{ $t('UI.维修') }}</span>
              <span v-show="scope.row.ResumeType=='MoldMaintenance'">{{ $t('UI.保养') }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="ResumeName" label="">
          <template #default="scope">
            <div>
              <span v-show="scope.row.ResumeType=='WorkIn'||scope.row.ResumeType=='WorkOut'">{{ $t('UI.设备') }}：{{scope.row.ResumeName}}</span>
              <span v-show="scope.row.ResumeType=='StockIn'||scope.row.ResumeType=='StockOut'">{{ $t('UI.位置') }}：{{scope.row.ResumeName}}</span>
              <span v-show="scope.row.ResumeType=='MoldRepairRequisition'||scope.row.ResumeType=='MoldRepair'||scope.row.ResumeType=='MoldMaintenance'">{{ $t('UI.单据号') }}：{{scope.row.ResumeName}}</span>
            </div>
          </template>
        </el-table-column>
      </el-table>
      <el-form :model="Image" label-width="80px" v-show="false">
        <el-tabs type="border-card" v-model="activeName1" style="position:relative;margin:20px">
          <el-tab-pane :label="$t('UI.模具运行状态')" name="moldRunningStatus">
            <el-table :data="MoldRunningStatus" max-height="400" :empty-text="$t('UI.没有数据')" :row-style="rowStyle">
              <!-- <el-table-column prop="" label="">
                <template v-slot="scope">
                  {{scope.$index==0?$t('UI.当前'):''}}
                </template>
              </el-table-column> -->
              <el-table-column prop="MoldRunningStatus" :label="$t('UI.模具状态')">
                <template v-slot="scope">
                  <el-tag :type="scope.row.MoldRunningStatus === '100' ? 'primary' :scope.row.MoldRunningStatus === '200' ? 'success' :scope.row.MoldRunningStatus === '300' ? 'danger' :scope.row.MoldRunningStatus === '400' ? 'warning':'info' " disable-transitions>{{scope.row.MoldRunningStatus === '100'? $t('UI.等待') : scope.row.MoldRunningStatus === '200' ? $t('UI.运行') : scope.row.MoldRunningStatus === '300' ? $t('UI.故障') : scope.row.MoldRunningStatus === '400' ? $t('UI.锁定') : $t('UI.报废')}}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="ChangeDateTime" :label="$t('UI.改变')" :formatter="DateTimeFormat">
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <!-- <el-tab-pane :label="$t('UI.模具使用记录')" name="moldUsedRecord">
            <el-table :data="MoldUsedRecordData" max-height="400" :empty-text="$t('UI.没有数据')" :row-style="rowStyle">
              <el-table-column prop="" label="">
                <template v-slot="scope">
                  {{scope.$index==0?$t('UI.当前'):''}}
                </template>
              </el-table-column>
              <el-table-column prop="StartDate" :label="$t('UI.开始时间')" :formatter="DateTimeFormat">
              </el-table-column>
              <el-table-column prop="EndDate" :label="$t('UI.结束时间')" :formatter="DateTimeFormat">
              </el-table-column>
              <el-table-column prop="CumulativeTimes" :label="$t('UI.使用次数')">
              </el-table-column>
            </el-table>
          </el-tab-pane> -->
          <!-- <el-tab-pane :label="$t('UI.模具上/下模记录')" name="moldCheckInOut">
            <el-table :data="MoldCheckInOutData" max-height="400" :empty-text="$t('UI.没有数据')" :row-style="rowStyle">
              <el-table-column prop="" label="">
                <template v-slot="scope">
                  {{scope.$index==0?$t('UI.当前'):''}}
                </template>
              </el-table-column>
              <el-table-column prop="CheckType" :label="$t('UI.类型')">
                <template v-slot="scope">
                  {{scope.row.CheckType=="MoldCheckInRecord"?$t('UI.上模'):$t('UI.下模')}}
                </template>
              </el-table-column>
              <el-table-column prop="ManufacturingOrderNO" :label="$t('UI.工单号')">
              </el-table-column>
              <el-table-column prop="WorkGroupName" :label="$t('UI.组名')">
              </el-table-column>
              <el-table-column prop="WorkShiftName" :label="$t('UI.班次')">
              </el-table-column>
              <el-table-column prop="OperatorName" :label="$t('UI.操作人')">
              </el-table-column>
            </el-table>
          </el-tab-pane> -->
          <!-- <el-tab-pane :label="$t('UI.模具维修记录')" name="moldRepairOrder">
            <el-table :data="MoldRepairOrderData" max-height="400" :empty-text="$t('UI.没有数据')" :row-style="rowStyle">
            
              <el-table-column prop="OrderNO" :label="$t('UI.单据号')">
              </el-table-column>
              <el-table-column prop="OrderDate" :label="$t('UI.单据日期')" :formatter="DateTimeFormat">
              </el-table-column>
              <el-table-column prop="StartDateTime" :label="$t('UI.开始时间')" :formatter="DateTimeFormatHMS">
              </el-table-column>
              <el-table-column prop="EndDateTime" :label="$t('UI.结束时间')" :formatter="DateTimeFormatHMS">
              </el-table-column>
              <el-table-column prop="IsDone" :label="$t('UI.维修成功')">
                <template v-slot="scope">
                  {{scope.row.RepairResult==true?$t('UI.是'):$t('UI.否')}}
                </template>
              </el-table-column>
              <el-table-column prop="Memo" :label="$t('UI.维修说明')">
              </el-table-column>
            </el-table>
          </el-tab-pane> -->
          <!-- <el-tab-pane :label="$t('UI.模具保养记录')" name="moldMaintenanceRecord">
            <el-table :data="MoldMaintenanceRecordData" max-height="400" :empty-text="$t('UI.没有数据')" :row-style="rowStyle">
          
              <el-table-column prop="MoldMaintenanceSpecName" :label="$t('UI.保养规程')">
              </el-table-column>
              <el-table-column prop="OrderDate" :label="$t('UI.保养单日期')" :formatter="DateTimeFormat">
              </el-table-column>
              <el-table-column prop="HandleUserName" :label="$t('UI.操作人')">
              </el-table-column>
            </el-table>
          </el-tab-pane> -->
        </el-tabs>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <!-- <el-button type="info" @click="dialogMoldVitaVisible = false" class="dialog-footer-sure" v-if="canEdit">{{ $t("UI.确定") }}</el-button> -->
          <el-button @click="dialogMoldVitaVisible = false" class="btn-close">{{
            $t("UI.关闭")
          }}</el-button>
        </span>
      </template>
    </el-dialog>
    <dialogImport ref="uploadExcel" v-model:visible="importVisible" :loading="loadingExcel" @submitImport="submitImport"></dialogImport>
  </div>
</template>
<script>
import dialogImport from "../../../components/common/dialogImport.vue";
import MoldList from "./MoldList.vue";
export default {
  name: "Mold",
  data() {
    return {
      suffix: 'MLD.Mold.',
      loadingERPSync: false,
      edit_loading: false,
      MoldRunningStatus: [],
      MoldCheckInOutData: [],
      MoldRepairOrderData: [],
      MoldMaintenanceRecordData: [],
      MoldUsedRecordData: [],
      dialogMoldVitaVisible: false,
      importType: "",
      importVisible: false,
      file: "",
      ruleForm: {
        MoldOutputTypeId: [
          { required: true, message: this.$t('UI.请选择产出类型'), trigger: "change" }
        ],
        DigitalEntityTypeId: [
          { required: true, message: this.$t('UI.请选择模具类型'), trigger: "change" }
        ],
        MoldCode: [
          { required: true, message: this.$t('UI.请填写编码'), trigger: "change" }
        ],
        MoldName: [
          { required: true, message: this.$t('UI.请填写名称'), trigger: "change" }
        ],
        MfdDate: [
          { required: true, message: this.$t('UI.请填写生产日期'), trigger: "change" }
        ],
        CavityCount: [
          { required: true, message: this.$t('UI.请填写穴数'), trigger: "change" }
        ],
        UsefulCavityCount: [
          { required: true, message: this.$t('UI.请填写有用穴数'), trigger: "change" }
        ],
      },
      formData: {},
      ImageUrl: "",
      canEdit: true,
      dialogAddVisible: false,
      optionData0: [
        {
          label: this.$t('UI.编码'),
          value: "MoldCode"
        },
        {
          label: this.$t('UI.名称'),
          value: "MoldName"
        }
      ],
      activeName: "first",
      activeName1: "",
      searchData: {
        optionValue: "MoldCode", //默认显示的下拉
        PageIndex: 1,
        PageSize: 20
      },
      MoldOutputTypeList: [],
      loadingAdd: false,
      CopyMoldId: 0,
      loadingInventory: true,
      loadingExcel: false,
      InventoryList: [],
      InventoryLabelList: ["InventoryCode", " [ ", "InventoryName", " ] ", " [ ", "InventoryExternalCode", " ] ", " [ ", "InventorySpc", " ] "],
      InventoryInputList: ["InventoryCode"],
      MoldPositionList: [],
      DigitalEntityTypeList: [],
      ParamList: []
    };
  },
  created() { },
  computed: {
  },

  mounted() {
    this.getMoldType()
    this.getDigitalEntityTypes()
    this.getInventory()
    // this.getMoldPosition()
    // this.$bus.$on('refreshAllInventory', this.getInventory)
  },
  beforeUnmount() {
    // this.$bus.$off("refreshAllInventory", this.getInventory)
  },
  components: { MoldList, dialogImport },
  methods: {

    changeDigitalEntityType() {
      return new Promise(resolve => {
        if (this.formData.DigitalEntityTypeId) {
          this.$http.post("/api/DigitalEntity/GeDigitalEntityParamTmplByType?digitalEntityTypeId=" + this.formData.DigitalEntityTypeId).then(res => {
            if (res.status == 200) {
              let result = JSON.parse(res.data)
              this.ParamList = result
              resolve()
            }
          })
        } else {
          resolve()
        }
      })

    },
    //设备类型
    getDigitalEntityTypes() {
      let sortFilter = {
        filterConditions: [{
          FieldName: "DigitalEntityBizType",
          FieldValues: [3], //0,Other; 1,Equipment; 2,Meter;3,Mold,
          Operator: "Equals"
        }]
      }
      this.$http.post("/api/DigitalEntity/GetDigitalEntityTypeList", JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection;
          this.DigitalEntityTypeList = result;

        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      })
    },
    getMoldPosition() {
      var doc = this;
      var url = "/api/MoldPosition/GetList";
      var sortFilter = {};
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection;
          let arr = []
          result.forEach(a => {
            a.MoldPosition.forEach(b => {
              arr.push({
                MoldPositionId: b.MoldPositionId,
                MoldPositionCode: "【" + a.MoldShelvesCode + "】" + b.MoldPositionCode

              })
            })
          })
          doc.MoldPositionList = arr
        }
      });
    },
    addDetail() {
      var d = {
        InventoryId: "",
        InventoryCode: "",
        InventoryName: "",
        InventoryExternalCode: "",
        InventorySpc: "",
      };
      this.formData.MoldInventory.push(d);
    },
    handleDelete(index, r) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.MoldInventory.splice(index, 1);
      });
    },
    selectInventory(InventoryId, index) {
      let isselect = this.formData.MoldInventory.filter(a => {
        return a.InventoryId == InventoryId
      })
      if (isselect.length > 1) {
        this.$message.warning(this.$t('UI.产品列表不能添加重复产品，请重新选择'));
        this.formData.MoldInventory[index].InventoryName = "";
        this.formData.MoldInventory[index].InventoryCode = "";
        this.formData.MoldInventory[index].InventoryId = "";
        this.formData.MoldInventory[index].InventoryExternalCode = "";
        this.formData.MoldInventory[index].InventorySpc = "";
        return false;
      }
      var Inventory = this.InventoryList.filter(function (a) {
        return a.InventoryId == InventoryId;
      });
      if (Inventory.length > 0) {
        this.formData.MoldInventory[index].InventoryName = Inventory[0].InventoryName;
        this.formData.MoldInventory[index].InventoryId = Inventory[0].InventoryId;
        this.formData.MoldInventory[index].InventoryCode = Inventory[0].InventoryCode;
        this.formData.MoldInventory[index].InventoryExternalCode = Inventory[0].InventoryExternalCode;
        this.formData.MoldInventory[index].InventorySpc = Inventory[0].InventorySpc;
      } else {
        this.formData.MoldInventory[index].InventoryName = "";
        this.formData.MoldInventory[index].InventoryCode = "";
        this.formData.MoldInventory[index].InventoryId = "";
        this.formData.MoldInventory[index].InventoryExternalCode = "";
        this.formData.MoldInventory[index].InventorySpc = "";
      }
    },
    getInventory() {
      var doc = this;
      var url = "/api/MasterData/GetInventoryList";
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: "IsSelf", FieldValues: [true], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.loadingInventory = true;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        this.loadingInventory = false;
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection;
          let arr = []
          result.forEach(items => {
            if (items.InventoryPropItem) {
              const names = items.InventoryPropItem.map(item0 => item0.InventoryPropName + ":" + item0.InventoryPropValue).join(', ');
              items.InventoryProp = names
            }
            arr.push(items)
          })
          doc.InventoryList = arr
        }
      });
    },
    getMoldType() {
      var url = "/api/MoldOutPutType/getList";
      this.$http.post(url, "{}").then(res => {
        if (res.status == 200) {
          this.MoldOutputTypeList = JSON.parse(res.data).Collection;

        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    setMoldId(CopyMoldId) {
      this.CopyMoldId = CopyMoldId;
    },
    rowStyle: function ({ row, rowIndex }) {
      // if (rowIndex == 0) {
      //   return 'background:#f0f9eb'
      // }
    },
    //模具履历
    handleMoldVita(index, row) {
      this.activeName1 = 'moldRunningStatus';
      this.getMoldResume(row.MoldId)
      // this.GetMoldRunningStatus(row.MoldId);
      // this.GetMoldCheckInOut(row.MoldId);
      // this.GetMoldMaintenanceRecord(row.MoldId);
      // this.GetMoldRepairOrder(row.MoldId);
      // this.GetMoldUsedRecord(row.MoldId);
      this.dialogMoldVitaVisible = true;
    },
    getMoldResume(MoldId) {
      var doc = this;
      var url = '/api/Mold/GetResume';
      var sortFilter = {
        // sortConditions: [{ FieldName: "ChangeDateTime", Operator: "DESC" }],
      };
      var filters = [{ FieldName: 'MoldId', FieldValues: [MoldId], Operator: 'Equals' }];
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection;
          console.log(result)
          this.MoldUsedRecordData = result
        }
      });
    },
    GetMoldRunningStatus: function (MoldId) {
      var doc = this;
      var url = '/api/MoldRunningStatus/GetList';
      var sortFilter = {
        sortConditions: [{ FieldName: "ChangeDateTime", Operator: "DESC" }],
      };
      var filters = [{ FieldName: 'MoldId', FieldValues: [MoldId], Operator: 'Equals' }];
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.MoldRunningStatus = JSON.parse(res.data).Collection;
        }
      });
    },
    GetMoldCheckInOut: function (MoldId) {
      var doc = this;
      var url = '/api/Mold/GetMoldCheckInOutRecordById?id=' + MoldId;
      this.$http.get(url, "").then(res => {
        if (res.status == 200) {
          doc.MoldCheckInOutData = JSON.parse(res.data);
        }
      });
    },
    GetMoldRepairOrder: function (MoldId) {
      var doc = this;
      var sortFilter = {
        sortConditions: [{ FieldName: "OrderDate", Operator: "DESC" }],
      };
      var filters = [];
      filters.push({ FieldName: 'MoldId', FieldValues: [MoldId], Operator: 'Equals' });
      filters.push({ FieldName: 'OrderStatus', FieldValues: ['200'], Operator: 'Equals' });
      sortFilter.filterConditions = filters;
      var url = '/api/MoldRepairOrder/GetList';
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.MoldRepairOrderData = JSON.parse(res.data).Collection;
        }
      });
    },
    GetMoldMaintenanceRecord: function (MoldId) {
      var doc = this;
      var sortFilter = {
        sortConditions: [{ FieldName: "MoldMaintenanceOrderId", Operator: "ASC" }],
      };
      var filters = [];
      filters.push({ FieldName: 'MoldId', FieldValues: [MoldId], Operator: 'Equals' });
      filters.push({ FieldName: 'OrderStatus', FieldValues: [200], Operator: 'Equals' });
      sortFilter.filterConditions = filters;
      var url = '/api/MoldMaintenanceOrder/GetList';
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.MoldMaintenanceRecordData = JSON.parse(res.data).Collection;
        }
      });
      // var url = '/api/Mold/GetMoldMaintenanceRecordById?id=' + MoldId;
      // this.$http.get(url, "").then(res => {
      //   if (res.status == 200) {
      //     doc.MoldMaintenanceRecordData = JSON.parse(res.data);
      //   }
      // });
    },
    // GetMoldUsedRecord: function (MoldId) {
    //   var doc = this;
    //   var sortFilter = {};
    //   sortFilter.Sortings = { ["StartDate"]: "DESC" };
    //   var filters = [];
    //   filters.push({ FieldName: 'MoldId', Value: MoldId, Operator: 'Equals' });
    //   sortFilter.filterConditions = filters;
    //   var url = '/api/Mold/GetMoldUsedRecordSortedList';
    //   this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
    //     if (res.status == 200) {
    //       doc.MoldUsedRecordData = JSON.parse(res.data);
    //     }
    //   });
    // },
    refreshSearch() {
      let v1 = this.searchData.optionValue;
      let v2 = this.$refs.newOptionInput1.inputSearch;
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.$refs.moldlist1.searchData = JSON.parse(JSON.stringify(this.searchData));
      this.$refs.moldlist1.searchData.PageIndex = 1;
      this.$refs.moldlist1.getData();
    },
    //触发搜索
    toSearch(v1, v2) {
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.$refs.moldlist1.searchData = JSON.parse(JSON.stringify(this.searchData));
      this.$refs.moldlist1.getData();
    },
    getData() { },
    handleAdd() {
      this.deleteImgs = [];
      this.file = "";
      this.ImageUrl = "";
      this.canEdit = true;
      this.dialogAddVisible = true;
      this.$nextTick(function () {
        this.$refs.form.resetFields();
      });
      this.formData = {}
      this.formData.Manufacturer = "";
      this.formData.MoldCoreMaterial = "";
      this.formData.MoldBaseMaterial = ""
      this.formData.Memo = "";
      this.formData.MoldInventory = []
      let doc = this
      if (this.CopyMoldId) {//复制模具
        doc.loadingAdd = true;
        var url = "/api/Mold/GetById";
        this.$http.get(url, { id: this.CopyMoldId }).then(res => {
          this.CopyMoldId = 0
          doc.loadingAdd = false;
          if (res.status == 200) {
            doc.formData = JSON.parse(res.data);
            delete doc.formData.MoldId
            doc.formData.CurrentWorkTimes = 0
            if (doc.formData.MoldDefaultPosition && doc.formData.MoldDefaultPosition.length > 0) {
              doc.formData.MoldPositionId = doc.formData.MoldDefaultPosition[0].MoldPositionId
            }
            doc.formData.MoldCode = JSON.parse(res.data).MoldCode + "-COPY";
            doc.formData.MoldName = JSON.parse(res.data).MoldName + "-COPY";
            if (doc.formData.MoldImage.length > 0) {
              doc.formData.OperationImageContent =
                doc.formData.MoldImage[0].ServerPath;
              doc.ImageUrl = doc.$getPathByFile(doc.formData.MoldImage[0])
            } else {
              doc.ImageUrl = ""
              doc.formData.OperationImageContent = "";
            }
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }
    },
    guid() {
      return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (
        c
      ) {
        var r = (Math.random() * 16) | 0,
          v = c == "x" ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      });
    },

    beforeUpload(file) {
      const ispng = file.type == "image/png";
      const isjpg = file.type == "image/jpg";
      const isjpeg = file.type == "image/jpeg";
      const isicon = file.type == "image/x-icon";
      const isLt2M = file.size / 1024 / 1024 < 2;
      if (!ispng && !isjpg && !isjpeg && !isicon) {
        this.ImageUrl = "";
        this.file = "";
        this.$message.warning(this.$t("UI.上传图片格式必须为png,jpg,icon,bmp!"));
        return false;
      }
      if (!isLt2M) {
        this.ImageUrl = "";
        this.file = "";
        this.$message.warning(this.$t("UI.上传图片大小不能超过 2MB!"));
        return false;
      }
      return true;
    },
    //上传图片
    onChange(file, fileList) {
      this.ImageUrl = URL.createObjectURL(file.raw);
      this.file = file;
    },

    // 提交的时候上传图片
    submitUpload(file) {
      return new Promise((resolve, reject) => {
        this.$uploadAttachment(file, "mold").then(res => {
          resolve(res)
        }).catch(() => {
          this.$message.error(this.$t('UI.上传失败，请重新上传'));
          reject()
        })
      });
    },
    //删除图片
    handleRemove() {
      this.file = "";
      this.ImageUrl = "";
      this.formData.OperationImageContent = "";
      this.formData.MoldImage = [];
    },

    handleEdit(index, row) {
      this.deleteImgs = [];
      this.canEdit = true;
      this.getById(row);
    },
    handleShow(index, row) {
      this.deleteImgs = [];
      this.canEdit = false;
      this.getById(row);
    },
    getById(row) {
      var doc = this;
      doc.dialogAddVisible = true;
      doc.loadingAdd = true;
      doc.file = "";
      doc.ImageUrl = "";
      var url = "/api/Mold/GetById";
      this.$http.get(url, { id: row.MoldId }).then(res => {
        doc.loadingAdd = false;
        if (res.status == 200) {
          doc.formData = JSON.parse(res.data);
          if (doc.formData.MoldDefaultPosition && doc.formData.MoldDefaultPosition.length > 0) {
            doc.formData.MoldPositionId = doc.formData.MoldDefaultPosition[0].MoldPositionId
          }
          if (doc.formData.MoldImage.length > 0) {
            doc.formData.OperationImageContent =
              doc.formData.MoldImage[0].ServerPath;
            doc.ImageUrl = doc.$getPathByFile(doc.formData.MoldImage[0])
          } else {
            doc.ImageUrl = ""
            doc.formData.OperationImageContent = "";
          }
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    //提交
    saveSubmit() {
      var doc = this;
      this.$refs["form"].validate(valid => {
        if (!valid) {
          return;
        }
        if (
          this.formData.CavityCount == undefined ||
          this.formData.CavityCount == 0
        ) {
          doc.$message.warning(this.$t('UI.穴数必须大于0'));
          return;
        }
        if (
          this.formData.UsefulCavityCount == undefined ||
          this.formData.UsefulCavityCount == 0
        ) {
          doc.$message.warning(this.$t('UI.有用穴数必须大于0'));
          return;
        }
        if (
          this.formData.UsefulCavityCount > this.formData.CavityCount
        ) {
          doc.$message.warning(this.$t('UI.有用穴数不能大于穴数'));
          return;
        }
        if (this.formData.MoldInventory) {
          for (var i = 0; i < this.formData.MoldInventory.length; i++) {
            if (this.formData.MoldInventory[i].InventoryId == "") {
              this.$message.warning(this.$t('UI.请选择产品'));
              return false;
            }
            let arr = this.formData.MoldInventory.filter(a => {
              return a.InventoryId == this.formData.MoldInventory[i].InventoryId
            })
            if (arr.length > 1) {
              this.$message.warning(this.$t('UI.产品列表不能添加重复产品，请重新选择'));
              return false;
            }
          }
        }
        if (this.formData.MoldPositionId) {
          this.formData.MoldDefaultPosition = [{
            MoldPositionId: this.formData.MoldPositionId
          }]
        } else {
          this.formData.MoldDefaultPosition = []
        }
        if (this.formData.MoldId) {
          //编辑
          if (doc.file != "") {
            doc.submitUpload(doc.file).then(r => {
              if (r) {
                var images = [];
                var imgJson = {};
                imgJson.ServerPath = r;
                images.push(imgJson);
                doc.formData.MoldImage = images;
              } else {
                doc.formData.MoldImage = [];
              }
              let url = "/api/Mold/Update";
              let formData = JSON.parse(JSON.stringify(doc.formData))
              formData.Depth = formData.Depth ? formData.Depth : 0
              formData.Width = formData.Width ? formData.Width : 0
              formData.Height = formData.Height ? formData.Height : 0
              formData.StandardWorkTimes = formData.StandardWorkTimes ? formData.StandardWorkTimes : 0
              formData.CurrentWorkTimes = formData.CurrentWorkTimes ? formData.CurrentWorkTimes : 0
              doc.$http.post(url, JSON.stringify(formData)).then(res => {
                if (res.status == 200) {
                  doc.$refs.moldlist1.getData();
                  doc.$message.success(doc.$t("UI.保存成功"));
                  doc.dialogAddVisible = false;
                  doc.CopyMoldId = 0
                } else {
                  doc.$message.error(doc.resMessage(res));
                }
              });
            });
          } else {
            let url = "/api/Mold/Update";
            let formData = JSON.parse(JSON.stringify(doc.formData))
            formData.Depth = formData.Depth ? formData.Depth : 0
            formData.Width = formData.Width ? formData.Width : 0
            formData.Height = formData.Height ? formData.Height : 0
            formData.StandardWorkTimes = formData.StandardWorkTimes ? formData.StandardWorkTimes : 0
            formData.CurrentWorkTimes = formData.CurrentWorkTimes ? formData.CurrentWorkTimes : 0
            doc.$http.post(url, JSON.stringify(formData)).then(res => {
              if (res.status == 200) {
                doc.$message.success(doc.$t("UI.保存成功"));
                doc.dialogAddVisible = false;
                doc.CopyMoldId = 0
                doc.$refs.moldlist1.getData();
              } else {
                doc.$message.error(doc.resMessage(res));
              }
            });
          }
        } else {
          if (doc.file != "") {
            if (doc.edit_loading) {
              return
            }
            doc.edit_loading = true
            doc.submitUpload(doc.file).then(r => {
              if (r) {
                var images = [];
                var imgJson = {};
                imgJson.ServerPath = r;
                images.push(imgJson);
                doc.formData.MoldImage = images;
              } else {
                doc.formData.MoldImage = [];
              }
              let url = "/api/Mold/Create";
              let formData = JSON.parse(JSON.stringify(doc.formData))
              formData.Depth = formData.Depth ? formData.Depth : 0
              formData.Width = formData.Width ? formData.Width : 0
              formData.Height = formData.Height ? formData.Height : 0
              formData.StandardWorkTimes = formData.StandardWorkTimes ? formData.StandardWorkTimes : 0
              formData.CurrentWorkTimes = formData.CurrentWorkTimes ? formData.CurrentWorkTimes : 0
              doc.$http.post(url, JSON.stringify(formData)).then(res => {
                doc.edit_loading = false
                if (res.status == 200) {
                  doc.CopyMoldId = 0
                  doc.$message.success(doc.$t("UI.保存成功"));
                  doc.dialogAddVisible = false;
                  doc.$refs.moldlist1.searchData.PageIndex = 1;
                  doc.$refs.moldlist1.getData();
                } else {
                  doc.$message.error(doc.resMessage(res));
                }
              }).catch(() => {

                doc.edit_loading = false
              });
            }).catch(() => {
              doc.edit_loading = false
            });
          } else {
            let url = "/api/Mold/Create";
            if (doc.edit_loading) {
              return
            }
            doc.edit_loading = true
            let formData = JSON.parse(JSON.stringify(doc.formData))
            formData.Depth = formData.Depth ? formData.Depth : 0
            formData.Width = formData.Width ? formData.Width : 0
            formData.Height = formData.Height ? formData.Height : 0
            formData.StandardWorkTimes = formData.StandardWorkTimes ? formData.StandardWorkTimes : 0
            formData.CurrentWorkTimes = formData.CurrentWorkTimes ? formData.CurrentWorkTimes : 0
            doc.$http.post(url, JSON.stringify(formData)).then(res => {
              doc.edit_loading = false;
              if (res.status == 200) {
                doc.CopyMoldId = 0
                doc.$message.success(doc.$t("UI.保存成功"));
                doc.dialogAddVisible = false;
                doc.$refs.moldlist1.getData();
              } else {
                doc.$message.error(doc.resMessage(res));
              }
            }).catch(() => {
              doc.edit_loading = false;
            });
          }
        }
      });
    },

    getMoldTypeItem(item) {
      if (item.MoldType && this.MoldOutputTypeList) {
        let arr = this.MoldOutputTypeList.filter(a => { return a.key == item.MoldType })
        if (arr.length > 0) {
          return arr[0].value
        }
      }
    },
    //导入
    importExcel() {
      this.importVisible = true;
    },
    submitImport(excelData) {
      var doc = this;
      var newExcelData = [];
      for (var i = 1; i < excelData.length; i++) {
        let MoldTypeItem = this.MoldOutputTypeList.find(a => {
          return a.value == excelData[i].MoldType
        })
        if (MoldTypeItem) {
          excelData[i].MoldType = MoldTypeItem.key
        } else {
          excelData[i].MoldType = 0
        }
        newExcelData.push(excelData[i]);
      }
      var url = "/api/mold/CreateList";
      this.loadingExcel = true
      this.$http.post(url, JSON.stringify(newExcelData)).then(res => {
        this.loadingExcel = false
        if (res.status == 200) {
          doc.$message.success(doc.$t("UI.导入成功"))
          doc.importVisible = false;
          doc.refreshSearch();
        } else {
          doc.$message.error(doc.resMessage(res));
          doc.$refs.uploadExcel.clearFiles();
        }
      });
    },

    getPercent(item) {
      let num = item.StandardWorkTimes - item.CurrentWorkTimes <= 0 ? 0 : item.StandardWorkTimes - item.CurrentWorkTimes
      let percent = item.StandardWorkTimes == 0 ? 0 : parseFloat(((num / item.StandardWorkTimes) * 100).toFixed(0))
      return percent <= 100 ? percent : 100
    },
    exportExcel() {
      var doc = this;
      var url = "/api/Mold/GetList";
      var sortFilter = {
        sortConditions: [{ FieldName: "MoldCode", Operator: "ASC" }],
      };
      var filters = [];
      if (doc.searchData.MoldCode && doc.searchData.MoldCode != "") {
        filters.push({
          FieldName: "MoldCode",
          FieldValues: [doc.searchData.MoldCode],
          Operator: "Contains"
        });
      }
      if (doc.searchData.MoldName && doc.searchData.MoldName != "") {
        filters.push({
          FieldName: "MoldName",
          FieldValues: [doc.searchData.MoldName],
          Operator: "Contains"
        });
      }
      sortFilter.filterConditions = filters;
      this.loadingERPSync = true
      this.$message.success(doc.$t("UI.导出成功"))
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = JSON.parse(res.data).Collection;
          var aoa = [
            ['MoldCode', 'MoldName', 'DigitalEntityTypeName', 'Manufacturer', 'MfdDate', 'StandardWorkTimes', 'Depth', 'Width', 'Height', 'CavityCount', 'UsefulCavityCount', ''],
            [this.$t('UI.编码'), this.$t('UI.名称'), this.$t('UI.模具类型'), this.$t('UI.制造商'), this.$t('UI.生产日期'), this.$t('UI.标准工作次数'), this.$t('UI.长'), this.$t('UI.宽'), this.$t('UI.高'), this.$t('UI.穴数'), this.$t('UI.有用穴数'), this.$t('UI.寿命')]
          ];
          for (var i = 0; i < result.length; i++) {
            // result[i].MoldPositionName = result[i].MoldDefaultPosition && result[i].MoldDefaultPosition.length > 0 ? result[i].MoldDefaultPosition[0].MoldPositionCode : ""
            // let MoldRunningStatus = result[i].MoldRunningStatus == 100 ? this.$t('UI.等待') : result[i].MoldRunningStatus == 200 ? this.$t('UI.运行') : result[i].MoldRunningStatus == 300 ? this.$t('UI.故障') : result[i].MoldRunningStatus == 310 ? this.$t('UI.保养') : result[i].MoldRunningStatus == 500 ? this.$t('UI.报废') : "-"
            let arr = [result[i].MoldCode, result[i].MoldName, result[i].DigitalEntityTypeName, result[i].Manufacturer, this.$moment(result[i].MfdDate).format("YYYY-MM-DD"), result[i].StandardWorkTimes, result[i].Depth, result[i].Width, result[i].Height, result[i].CavityCount, result[i].UsefulCavityCount, this.getPercent(result[i])]
            aoa.push(arr)
          }
          var sheet = this.XLSX.utils.aoa_to_sheet(aoa);
          let excelNmae = this.$t('UI.模具') + this.$moment(Date.now()).format("YYYYMMDDHHmmss") + '.xlsx'
          this.openDownloadDialog(this.sheet2blob(sheet), excelNmae);
          this.loadingERPSync = false
        } else {
          this.loadingERPSync = false
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
  }
};
</script>
<style scoped>
>>> .upload-img {
  width: 210px;
}
>>> .upload-img:hover .upload-delete {
  display: inline-flex;
}
>>> .upload-img .upload-delete {
  display: none;
  background: rgba(0, 0, 0, 0.5);
  z-index: 10;
  width: 210px;
  height: 210px;
  top: 1px;
  left: 1px;
  position: absolute;
  border-radius: 6px;
  text-align: center;
  align-content: center;
}
>>> .upload-img .upload-delete i {
  font-size: 25px;
  cursor: pointer;
  color: #fff;
  margin: auto;
  height: 25px;
}

>>> .avatar-uploader .el-upload {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  width: 210px;
  height: 210px;
  display: flex;
  align-items: center;
  justify-content: center;
}

>>> .avatar-uploader .el-upload:hover {
  border-color: var(--color-theme2);
}

>>> .avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 210px;
  height: 210px;
  line-height: 210px;
  text-align: center;
}

>>> .avatar {
  /*width: 178px;
        height: 178px;*/
  width: 100%;
  display: block;
}
</style>
