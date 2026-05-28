<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.仪表')" v-model:quickValue="searchDataRight.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchDataRight.MeterCode" :placeholder="$t('UI.仪表编码')" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchDataRight.MeterName" :placeholder="$t('UI.仪表名称')" clearable />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAddRight" :disabled="DisabledBtn(suffix+'Add')">{{$t('UI.添加')}}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{height:$store.state.maxTableHeight+'px'}">
        <el-table :height="$store.state.maxTableHeight" :data="rightData" border highlight-current-row ref="rightTable" header-cell-class-name="table-header" v-loading="loadingRight">
          <el-table-column :label="$t('UI.序号')" width="80">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column :label="$t('UI.能源介质')" prop="EnergyName"> </el-table-column>
          <el-table-column :label="$t('UI.仪表类型')" prop="DigitalEntityTypeName"> </el-table-column>
          <el-table-column :label="$t('UI.仪表编码')" prop="MeterCode"> </el-table-column>
          <el-table-column :label="$t('UI.仪表名称')" prop="MeterName"> </el-table-column>
          <el-table-column :label="$t('UI.是否手动')" prop="IsManual">
            <template #default="{row}">
              <el-tag v-if="row.IsManual" type="success">{{ $t('UI.是') }}</el-tag>
              <el-tag v-if="!row.IsManual" type="danger">{{ $t('UI.否') }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.是否虚拟')" prop="IsVirtual">
            <template #default="{row}">
              <el-tag v-if="row.IsVirtual" type="success">{{ $t('UI.是') }}</el-tag>
              <el-tag v-if="!row.IsVirtual" type="danger">{{ $t('UI.否') }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.是否可用')" prop="IsEnable">
            <template #default="{row}">
              <el-tag v-if="row.IsEnable" type="success">{{ $t('UI.是') }}</el-tag>
              <el-tag v-if="!row.IsEnable" type="danger">{{ $t('UI.否') }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="150" fixed="right" align="center">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleEditRight($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.编辑") }}</el-button>
                <el-button text @click="deleteRowRight($index, row)" class="table-del table-btn" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.删除") }}</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div class="pagination">
        <el-pagination @size-change=" handleSizeChangeRight" @current-change="handleCurrentChangeRight" :current-page="searchDataRight.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchDataRight.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCountRight">
        </el-pagination>
      </div>
    </div>
    <!-- 仪表编辑弹出框 -->
    <el-dialog class="dialog-medium" :append-to-body="false" :title="dialogNameRight" v-model="editVisibleRight" :close-on-click-modal="false" top="5vh">
      <el-form ref="formRight" :model="formDataRight" label-width="120px" :rules="ruleFormRight">
        <el-row>
          <el-col :span="12">
            <el-form-item :label="$t('UI.仪表类型') + ':'" prop="DigitalEntityTypeId">
              <el-select :disabled="!canEdit" v-model="formDataRight.DigitalEntityTypeId" filterable clearable :placeholder="$t('UI.请选择')" @change="changeDigitalEntityType">
                <el-option v-for="item in DigitalEntityTypeList" :key="item.DigitalEntityTypeId" :value="item.DigitalEntityTypeId" :label="item.DigitalEntityTypeName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.编码') + ':'" prop="MeterCode">
              <el-input v-model="formDataRight.MeterCode" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.名称') + ':'" prop="MeterName">
              <el-input v-model="formDataRight.MeterName" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.能源介质') + ':'" prop="EnergyId">
              <el-select :disabled="!canEdit" v-model="formDataRight.EnergyId" filterable clearable :placeholder="$t('UI.请选择')" @change="changeEnergy()">
                <el-option v-for="item in EnergyList" :key="item.EnergyId" :value="item.EnergyId" :label="item.EnergyName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.归属') + ':'" prop="PhysicalModelType">
              <el-select :disabled="!canEdit" v-model="formDataRight.PhysicalModelType" filterable clearable :placeholder="$t('UI.请选择')" @change="selectPhysicalModelType">
                <el-option v-for="item in PhysicalModelTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="PhysicalModelIDLabel+':'" prop="PhysicalModelId" v-if="formDataRight.PhysicalModelType">
              <el-select v-if="formDataRight.PhysicalModelType==1003" :disabled="!canEdit" v-model="formDataRight.PhysicalModelId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="item in WorkUnitList" :key="item.WorkUnitId" :value="item.WorkUnitId" :label="item.WorkUnitName"></el-option>
              </el-select>
              <el-select v-else-if="formDataRight.PhysicalModelType==1002" :disabled="!canEdit" v-model="formDataRight.PhysicalModelId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="item in WorkCenterList" :key="item.WorkCenterId" :value="item.WorkCenterId" :label="item.WorkCenterName"></el-option>
              </el-select>
              <el-select v-else-if="formDataRight.PhysicalModelType==1001" :disabled="!canEdit" v-model="formDataRight.PhysicalModelId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="item in AreaList" :key="item.AreaId" :value="item.AreaId" :label="item.AreaName"></el-option>
              </el-select>
              <el-select v-else-if="formDataRight.PhysicalModelType==1000" :disabled="!canEdit" v-model="formDataRight.PhysicalModelId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="item in SiteList" :key="item.SiteId" :value="item.SiteId" :label="item.SiteName"></el-option>
              </el-select>
              <el-select v-else :disabled="!canEdit" v-model="formDataRight.PhysicalModelId" filterable clearable :placeholder="$t('UI.请选择')">
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.父级仪表') + ':'" prop="ParentMeterId">
              <el-select :disabled="!canEdit" v-model="formDataRight.ParentMeterId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="item in filterMeterList()" :key="item.MeterId" :value="item.MeterId" :label="item.MeterName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.能源阶段') + ':'" prop="EnergyStageId">
              <el-select :disabled="!canEdit" v-model="formDataRight.EnergyStageId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="item in EnergyStageList" :key="item.EnergyStageId" :value="item.EnergyStageId" :label="item.EnergyStageName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <!-- <el-col :span="12">
            <el-form-item label="标准值:" prop="StdValue">
              <el-input-number :disabled="!canEdit" v-model="formDataRight.StdValue" :placeholder="$t('UI.输入数字')"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="报警值:" prop="AlmValue">
              <el-input-number :disabled="!canEdit" v-model="formDataRight.AlmValue" :placeholder="$t('UI.输入数字')"></el-input-number>
            </el-form-item>
          </el-col> -->
          <el-col :span="6">
            <el-form-item :label="$t('UI.是否手动') + ':'" prop="IsManual">
              <el-switch :disabled="!canEdit" v-model="formDataRight.IsManual"></el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.是否虚拟') + ':'" prop="IsVirtual">
              <el-switch :disabled="!canEdit" v-model="formDataRight.IsVirtual"></el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('UI.是否可用') + ':'" prop="IsEnable">
              <el-switch :disabled="!canEdit" v-model="formDataRight.IsEnable"></el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="6">
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.供应商') + ':'" prop="SupplierId">
              <el-select :disabled="!canEdit" v-model="formDataRight.SupplierId" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="item in SupplierList" :key="item.SupplierId" :value="item.SupplierId" :label="item.SupplierName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formDataRight.Memo" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>

      </el-form>
      <el-tabs v-model="activeName" style="position:relative;margin-top:16px">
        <el-tab-pane :label="$t('UI.仪表属性')" name="first" v-if="false">
          <el-table :data="formDataRight.MeterPropItem" max-height="360px" :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header">
            <el-table-column prop="PropId" :label="$t('UI.属性名称')">
              <template #default="scope">
                <el-input v-model="scope.row.PropName" disabled></el-input>
                <!-- <el-select :disabled="!canEdit" v-model="scope.row.MeterPropId" filterable clearable :placeholder="$t('UI.请选择')">
                  <el-option v-for="item in MeterPropList" :key="item.MeterPropId" :value="item.MeterPropId" :label="item.MeterPropName"></el-option>
                </el-select> -->
              </template>
            </el-table-column>
            <el-table-column prop="PropValue" :label="$t('UI.属性值')">
              <template #default="scope">
                <el-select :disabled="!canEdit" v-model="scope.row.PropValue" filterable clearable :placeholder="$t('UI.请选择')" v-if="scope.row.DataSrcType=='Enum'" style="width:100%">
                  <el-option v-for="item in scope.row.PropDict" :key="item.PropDictValue" :value="item.PropDictValue" :label="item.PropDictValue"></el-option>
                </el-select>
                <div v-else>
                  <!-- 布尔类型 -->
                  <el-checkbox :disabled="!canEdit" v-model="scope.row.PropValue" v-if="scope.row.ValueType==1210" :true-label="'1'" :false-label="'0'" />
                  <!-- Int,Int16,UInt,Word,Dword -->
                  <el-input-number v-model="scope.row.PropValue" :disabled="!canEdit" v-else-if="scope.row.ValueType==1220||scope.row.ValueType==1221||scope.row.ValueType==1222||scope.row.ValueType==1223||scope.row.ValueType==1224" :precision="0"></el-input-number>
                  <!-- Float,Double -->
                  <el-input-number v-model="scope.row.PropValue" :disabled="!canEdit" v-else-if="scope.row.ValueType==1230||scope.row.ValueType==1231"></el-input-number>
                  <!-- String 1290-->
                  <el-input v-model="scope.row.PropValue" :disabled="!canEdit" v-else></el-input>
                </div>
              </template>
            </el-table-column>
            <!-- <el-table-column align="center" width="80" v-if="canEdit" fixed="right">
              <template #header>
                <el-tooltip content="添加" placement="left">
                  <el-button circle icon="el-icon-plus" @click="add1"></el-button>
                </el-tooltip>
              </template>
              <template #default="{row,$index}">
                <el-tooltip content="删除" placement="left">
                  <el-button circle icon="el-icon-delete" @click="delete1($index,row)"></el-button>
                </el-tooltip>
              </template>
            </el-table-column> -->
          </el-table>
        </el-tab-pane>
        <el-tab-pane :label="$t('UI.仪表参数')" name="first">
          <el-table :data="ParamList" :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header">
            <el-table-column prop="ParamName" :label="$t('UI.参数名称')">
            </el-table-column>
            <el-table-column prop="TagName" :label="$t('UI.点位')">
              <template #default="scope">
                <el-select :placeholder="$t('UI.点位')" v-model="scope.row.TagId" clearable :disabled="!canEdit">
                  <el-option v-for="(item) in TagList" :key="item.TagId" :value="item.TagId" :label="item.TagFullName">
                  </el-option>
                </el-select>
              </template>
            </el-table-column>
            <!-- <el-table-column align="center" width="80" v-if="canEdit" fixed="right">
              <template #header>
                <el-tooltip content="添加" placement="left">
                  <el-button circle icon="el-icon-plus" @click="add2"></el-button>
                </el-tooltip>
              </template>
              <template #default="{row,$index}">
                <el-tooltip content="删除" placement="left">
                  <el-button circle icon="el-icon-delete" @click="delete2($index,row)"></el-button>
                </el-tooltip>
              </template>
            </el-table-column> -->
          </el-table>
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEditRight" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t('UI.确 定') }}</el-button>
          <el-button @click="editVisibleRight = false" class="dialog-footer-cancel">{{ $t('UI.取 消') }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<script>
export default {
  name: 'Meter',
  data() {
    return {
      suffix: 'ENM.Meter.',
      activeName: "first",
      edit_loading: false,
      loadingTab1: false,
      lang: localStorage.lang == 'en' ? 'en' : 'zh-CN',
      ParentData: [],
      TotalCountRight: 0,
      DigitalEntityTypeList: [],
      loading: false,
      loadingRight: false,
      tableData: [],
      rightData: [],
      searchData: {
        optionValue: "",
        PageIndex: 1,
        PageSize: 20,
      },
      dialogName: "",
      editVisible: false,
      formData: {},
      searchDataRight: {
        QuickKeyword: "",
        MeterCode: "",
        MeterName: "",
        PageIndex: 1,
        PageSize: 20,
      },
      filterDigitalEntityTypeId: "",
      ruleForm: {
        EnergyAreaCode: [
          { required: true, message: this.$t('UI.请填写区域编码'), trigger: "change" }
        ],
        EnergyAreaName: [
          { required: true, message: this.$t('UI.请填写区域名称'), trigger: "change" }
        ],
      },
      EnergyList: [],
      ValueTypeList: [],
      EquipmentList: [],
      MeterParamList: [],
      MeterPropList: [],
      TagList: [],
      dialogNameRight: "",
      editVisibleRight: false,
      formDataRight: {},
      ruleFormRight: {
        MeterName: [
          { required: true, message: this.$t('UI.请填写名称'), trigger: "change" }
        ],
        MeterCode: [
          { required: true, message: this.$t('UI.请填写编码'), trigger: "change" }
        ],
        DigitalEntityTypeId: [
          { required: true, message: this.$t('UI.请选择仪表类型'), trigger: "change" }
        ],
        EnergyId: [
          { required: true, message: this.$t('UI.请选择能源介质'), trigger: "change" }
        ],
        StdValue: [
          { required: true, message: this.$t('UI.请填写标准值'), trigger: "change" }
        ],
        AlmValue: [
          { required: true, message: this.$t('UI.请填写报警值'), trigger: "change" }
        ],
        PhysicalModelType: [
          { required: true, message: this.$t('UI.请选择归属'), trigger: "change" }
        ],
        PhysicalModelId: [
          { required: true, message: this.$t('UI.请选择'), trigger: "change" }
        ]
      },
      PhysicalModelIDLabel: "",
      PhysicalModelTypeList: [],
      WorkCenterList: [],
      WorkUnitList: [],
      AreaList: [],
      SiteList: [],
      EnergyStageList: [],
      ParamList: [],
      SupplierList: []
    }
  },
  mounted() {
    this.getRight()
    this.getEnergyList()
    this.getDigitalEntityTypes()
    this.getWorkCenter()
    this.getWorkUnit()
    this.getArea()
    this.getSite()
    this.getTagList()
    this.getEnergyStage()
    this.getPhysicalModelType()
  },
  methods: {
    changeEnergy() {
      this.SupplierList = []
      if (this.formDataRight.EnergyId) {
        this.getSupplier()
      }
    },
    getSupplier() {
      let sortFilter = {
        FilterConditions: [{
          FieldName: 'EnergyId',
          FieldValues: [this.formDataRight.EnergyId],
          Operator: 'equals'
        }]
      }
      this.$http.post("/api/EnergyMgmt/GetEnergyPriceList", JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection
          let SupplierIDs = []
          let SupplierArr = []
          result.forEach(a => {
            if (SupplierIDs.indexOf(a.SupplierId) < 0) {
              SupplierIDs.push(a.SupplierId)
              SupplierArr.push(a)
            }
          })
          this.SupplierList = SupplierArr
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    },
    filterMeterList() {
      if (this.formDataRight.MeterId) {
        let json = this.rightData.filter(a => { return a.MeterId != this.formDataRight.MeterId })
        return json
      } else {
        return this.rightData
      }
    },
    selectPhysicalModelType() {
      this.formDataRight.PhysicalModelId = ""
      let obj = this.PhysicalModelTypeList.find(a => {
        return a.EnumValue == this.formDataRight.PhysicalModelType
      })
      this.PhysicalModelIDLabel = obj.DisplayName
    },
    getWorkCenter() {
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetWorkCenterList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.WorkCenterList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getWorkUnit() {
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetWorkUnitList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.WorkUnitList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getArea() {
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetAreaList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.AreaList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getSite() {
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: "SiteId", FieldValues: [this.$store.state.defaultSiteId], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetSiteList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.SiteList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getTagList() {
      var url = "/api/Iot/GetTagList";
      this.$http.post(url, "{}").then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection;
          this.TagList = result
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    add1() {
      this.formDataRight.MeterPropItem.push({
      })
    },
    delete1(index) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formDataRight.MeterPropItem.splice(index, 1); //从替代料列表移除
      });
    },
    add2() {
      this.ParamList.push({
      })
    },
    delete2(index) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.ParamList.splice(index, 1); //从替代料列表移除
      });
    },
    changeDigitalEntityType() {
      if (this.filterDigitalEntityTypeId != this.formDataRight.DigitalEntityTypeId) {
        this.ParamList = []
      }
      this.filterDigitalEntityTypeId = this.formDataRight.DigitalEntityTypeId
      this.getDigitalEntityParamTmplByType()
    },
    getDigitalEntityParamTmplByType() {
      return new Promise(resolve => {
        if (this.formDataRight.DigitalEntityTypeId) {
          this.$http.post("/api/DigitalEntity/GeDigitalEntityParamTmplByType?DigitalEntityTypeId=" + this.formDataRight.DigitalEntityTypeId).then(res => {
            if (res.status == 200) {
              let result = JSON.parse(res.data)
              this.ParamList = result
              resolve()
            }
          })
        }
      })
    },
    //仪表类型
    getDigitalEntityTypes() {
      var url = "/api/DigitalEntity/GetDigitalEntityTypeList";
      let sortFilter = {
        filterConditions: [{
          FieldName: "DigitalEntityBizType",
          FieldValues: [2], //0,Other; 1,Equipment; 2,Meter;3,Mold,
          Operator: "Equals"
        }]
      }
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection;
          this.DigitalEntityTypeList = result
        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      });
    },
    getEnergyList() {
      var doc = this;
      var url = '/api/EnergyMgmt/GetEnergyList';
      var sortFilter = {}
      var filters = [];
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.EnergyList = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });

    },
    getEnergyStage() {
      var doc = this;
      var url = "/api/EnergyMgmt/GetEnergyStageList";
      var filter = {};
      this.$http.post(url, filter).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection;
          this.EnergyStageList = result
        }
      });
    },
    getPhysicalModelType() {
      var doc = this;
      return new Promise((resolve, reject) => {
        var url = "/api/FactoryModel/GetPhysicalModelTypeList";
        this.$http.post(url).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.PhysicalModelTypeList = result
            resolve()
          }
        });
      })
    },
    refreshSearch() {
      this.searchDataRight.PageIndex = 1;
      this.getRight();
    },
    handleFilterApply() {
      this.searchDataRight.QuickKeyword = "";
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.searchDataRight.MeterCode = "";
      this.searchDataRight.MeterName = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchDataRight.MeterCode = "";
      this.searchDataRight.MeterName = "";
      this.refreshSearch();
    },
    handleSizeChangeRight(val) {
      this.searchDataRight.PageSize = val;
      this.searchDataRight.PageIndex = 1;
      this.getRight();
    },
    // 分页导航
    handleCurrentChangeRight(val) {
      this.searchDataRight.PageIndex = val;
      this.getRight();
    },
    getRight() {
      let doc = this
      var url = "/api/EnergyMgmt/GetMeterList";
      this.loadingRight = true
      this.rightData = [];
      var sortFilter = {
        pageCondition: {
          PageIndex: this.searchDataRight.PageIndex,
          PageSize: this.searchDataRight.PageSize
        }
      }
      var filters = [];
      if (this.searchDataRight.QuickKeyword && this.searchDataRight.QuickKeyword !== "") {
        this.loadingRight = false;
      } else {
        if (
          this.searchDataRight.MeterCode &&
          this.searchDataRight.MeterCode != ""
        ) {
          filters.push({
            FieldName: "MeterCode",
            FieldValues: [this.searchDataRight.MeterCode],
            Operator: "Contains"
          });
        }
        if (
          this.searchDataRight.MeterName &&
          this.searchDataRight.MeterName != ""
        ) {
          filters.push({
            FieldName: "MeterName",
            FieldValues: [this.searchDataRight.MeterName],
            Operator: "Contains"
          });
        }
        sortFilter.filterConditions = filters;
        doc.$http.post(url, JSON.stringify(sortFilter)).then((res) => {
          this.loadingRight = false
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.rightData = result.Collection
            this.TotalCountRight = result.TotalCount
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        });
      }
    },

    handleAddRight() {
      this.dialogNameRight = this.$t("UI.新增");
      this.canEdit = true;
      this.editVisibleRight = true;
      this.activeName = "first"
      this.$forceUpdate();
      this.$nextTick(function () {
        this.formDataRight = {

          MeterPropItem: [],
          MeterParamItem: [],
          "IsManual": false,
          "IsVirtual": false,
          "IsEnable": false,
          Memo: ""
        };
        this.ParamList = []
        this.$refs.formRight.resetFields();
      });
    },
    //编辑
    handleEditRight(index, row) {
      this.dialogNameRight = this.$t("UI.编辑");
      var doc = this;
      doc.canEdit = true;
      this.activeName = "first"
      doc.editVisibleRight = true;
      var url = "/api/EnergyMgmt/GetMeterById";
      doc.$http.get(url, { id: row.MeterId }).then((res) => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          doc.formDataRight = JSON.parse(res.data);
          this.getSupplier()
          if (doc.formDataRight.MeterToSupplier.length > 0) {
            this.formDataRight.SupplierId = this.formDataRight.MeterToSupplier[0].SupplierId
          }
          this.getDigitalEntityParamTmplByType().then(res => {
            if (result.DigitalEntityParamItem.length > 0) {
              this.ParamList.forEach(item => {
                let obj = result.DigitalEntityParamItem.find(a => {
                  return a.ParamId == item.ParamId
                })
                if (obj) {
                  item.TagId = obj.TagId
                  item.TagName = obj.TagName
                  item.TagFullName = obj.TagFullName
                  item.DigitalEntityParamItemId = obj.DigitalEntityParamItemId
                }
              })
            }
          })
          // if (this.formDataRight.MeterPhysicalRel.length > 0) {
          //   this.formDataRight.PhysicalModelType = this.formDataRight.MeterPhysicalRel[0].PhysicalModelType
          //   this.formDataRight.PhysicalModelId = this.formDataRight.MeterPhysicalRel[0].PhysicalModelId
          // } else {
          //   this.formDataRight.PhysicalModelType = ""
          //   this.formDataRight.PhysicalModelId = ""
          // }
          if (this.formDataRight.MeterSiteAsgmt.length > 0) {
            this.formDataRight.PhysicalModelType = 1000
            this.formDataRight.PhysicalModelId = this.formDataRight.MeterSiteAsgmt[0].SiteId
          }
          if (this.formDataRight.MeterAreaAsgmt.length > 0) {
            this.formDataRight.PhysicalModelType = 1001
            this.formDataRight.PhysicalModelId = this.formDataRight.MeterAreaAsgmt[0].AreaId
          }
          if (this.formDataRight.MeterCenterAsgmt.length > 0) {
            this.formDataRight.PhysicalModelType = 1002
            this.formDataRight.PhysicalModelId = this.formDataRight.MeterCenterAsgmt[0].WorkCenterId
          }
          let obj = this.PhysicalModelTypeList.find(a => {
            return a.EnumValue == this.formDataRight.PhysicalModelType
          })
          this.PhysicalModelIDLabel = obj.DisplayName
          if (this.formDataRight.MeterHierarchyRelParentMeter.length > 0) {
            this.formDataRight.ParentMeterId = this.formDataRight.MeterHierarchyRelParentMeter[0].ParentMeterId
          } else {
            this.formDataRight.ParentMeterId = ""
          }
          if (this.formDataRight.EnergyStageMeter.length > 0) {
            this.formDataRight.EnergyStageId = this.formDataRight.EnergyStageMeter[0].EnergyStageId
          }
          // if (this.formDataRight.MeterPerfSetting.length > 0) {
          //   this.formDataRight.StdValue = this.formDataRight.MeterPerfSetting[0].StdValue
          //   this.formDataRight.AlmValue = this.formDataRight.MeterPerfSetting[0].AlmValue
          // }
        }
      });
    },

    deleteRowRight(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/EnergyMgmt/DeleteMeterById";
        doc.$http.get(url, { id: row.MeterId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getRight()
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    saveEditRight() {
      this.$refs["formRight"].validate((valid) => {
        if (valid) {
          var doc = this;
          var url = this.formDataRight.MeterId
            ? "/api/EnergyMgmt/UpdateMeter"
            : "/api/EnergyMgmt/CreateMeter";
          // for (let i = 0; i < this.formDataRight.MeterPropItem.length; i++) {
          //   if (this.formDataRight.MeterPropItem[i].IsKey && this.formDataRight.MeterPropItem[i].PropValue == "") {
          //     this.$message.warning(this.$t('UI.仪表属性第') + (i + 1) + this.$t('UI.行属性值不能为空'))
          //     return
          //   }
          // }
          if (this.edit_loading) {
            return;
          }
          this.edit_loading = true;
          let formDataRight = JSON.parse(JSON.stringify(this.formDataRight))
          let arrParam = this.ParamList.filter(a => {
            return a.TagId
          })
          formDataRight.DigitalEntityParamItem = arrParam
          formDataRight.MeterSiteAsgmt = []
          formDataRight.MeterAreaAsgmt = []
          formDataRight.MeterCenterAsgmt = []
          if (this.formDataRight.PhysicalModelType && this.formDataRight.PhysicalModelId) {
            if (this.PhysicalModelType == 1000) {
              formDataRight.MeterSiteAsgmt = [{ SiteId: this.formDataRight.PhysicalModelId }]
            }
            if (this.PhysicalModelType == 1001) {
              formDataRight.MeterAreaAsgmt = [{ AreaId: this.formDataRight.PhysicalModelId }]
            }
            if (this.PhysicalModelType == 1002) {
              formDataRight.MeterCenterAsgmt = [{ WorkCenterId: this.formDataRight.PhysicalModelId }]
            }
          }
          if (this.formDataRight.ParentMeterId && this.formDataRight.ParentMeterId) {
            formDataRight.MeterHierarchyRelParentMeter = [{ ParentMeterId: this.formDataRight.ParentMeterId }]
          } else {
            formDataRight.MeterHierarchyRelParentMeter = []
          }
          if (this.formDataRight.EnergyStageId) {
            formDataRight.EnergyStageMeter = [{ EnergyStageId: this.formDataRight.EnergyStageId }]
          } else {
            formDataRight.EnergyStageMeter = []
          }
          if (this.formDataRight.SupplierId) {
            formDataRight.MeterToSupplier = [{
              SupplierId: this.formDataRight.SupplierId,
            }]
          }
          // if (this.formDataRight.StdValue && this.formDataRight.AlmValue) {
          //   formDataRight.MeterPerfSetting = [{ StdValue: this.formDataRight.StdValue, AlmValue: this.formDataRight.AlmValue }]
          // } else {
          //   formDataRight.MeterPerfSetting = []
          // }
          this.$http
            .post(url, JSON.stringify(formDataRight))
            .then((res) => {
              this.edit_loading = false;
              if (res.status == 200) {
                doc.$message.success(doc.$t("UI.保存成功"));
                doc.editVisibleRight = false
                doc.getRight()
              } else {
                doc.$message.error(this.resMessage(res));
              }
            })
            .catch(() => {
              this.edit_loading = false;
            });
        }
      });
    },
  }
}
</script>