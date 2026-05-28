<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar title="SIP" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div style="margin-right:10px;display:flex;align-items:center;">
            <el-checkbox-group v-model="CheckListList" style="display:inline-block;margin-left:30px;margin-right:10px" class="chart-check">
              <el-checkbox label="100" class="checkItem-status checkItem-status-green">{{ $t('UI.新建') }}</el-checkbox>
              <el-checkbox label="200" class="checkItem-status checkItem-status-blue">{{ $t('UI.审核') }}</el-checkbox>
            </el-checkbox-group>
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.SipCode" :placeholder="$t('UI.编码')" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.SipName" :placeholder="$t('UI.名称')" clearable />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{
            $t("UI.添加")
          }}</el-button>
        </template>
      </SearchToolbar>

      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="SipTypeName" :label="$t('UI.类型')">
            <template #default="{row}">{{getSipType(row.SipType)}}</template>
          </el-table-column>
          <el-table-column prop="InspTypeName" :label="$t('UI.检验类型')" min-width="100px">
            <template #default="{row}">{{getInspType(row.InspType)}}</template>
          </el-table-column>
          <el-table-column prop="SipCode" :label="$t('UI.编码')">
          </el-table-column>
          <el-table-column prop="SipName" :label="$t('UI.名称')" min-width="120px">
          </el-table-column>
          <el-table-column prop="SipStatus" :label="$t('UI.状态')">
            <template #default={row}>
              <div v-show="row.SipStatus=='100'" class="tag-status tag-status-green">{{ $t('UI.新建') }}</div>
              <div v-show="row.SipStatus=='200'" class="tag-status tag-status-blue">{{ $t('UI.审核') }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="SipVersion" :label="$t('UI.版本')">
          </el-table-column>
          <el-table-column prop="InventoryName" :label="$t('UI.产品')" min-width="140px">
          </el-table-column>
          <el-table-column prop="SamplingIntervalType" :label="$t('UI.抽检间隔类型')" min-width="110px">
            <template #default="{row}">
              {{getSamplingIntervalType(row.SamplingIntervalType)}}
            </template>
          </el-table-column>
          <el-table-column prop="SamplingInterval" :label="$t('UI.抽检间隔')" min-width="100px">
          </el-table-column>
          <el-table-column prop="SamplingSize" :label="$t('UI.样本数量')" min-width="100px">
          </el-table-column>
          <!-- <el-table-column prop="Aql" label="Aql">
          </el-table-column> -->
          <!-- <el-table-column prop="OpUserName" label="操作人" width="100px">
          </el-table-column>
          <el-table-column prop="OpDateTime" label="操作时间" :formatter="DateTimeFormat" width="140px">
          </el-table-column> -->
          <el-table-column :label="$t('UI.操作')" width="80" fixed="right" align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="show($index, row)" :disabled="DisabledBtn(suffix+'View')">{{$t('UI.查看')}}</el-button>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                    {{$t('UI.编辑')}}</el-button>
                  <el-button text class="main-operation-button" v-show="CheckVisiable(row)" @click="check($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.审核')}}</el-button>
                  <el-button text class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.撤审')}}</el-button>
                  <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">
                    {{$t('UI.删除')}}</el-button>
                  <el-button text class="main-operation-button" @click="copyRow($index, row)" :disabled="DisabledBtn(suffix+'Edit')">{{ $t('UI.复制') }}</el-button>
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
    <!-- 新增和编辑 -->
    <el-dialog :title="$t('UI.质检规格书')" v-model="dialogAddVisible" :close-on-click-modal="false" class="dialog-large" top="5vh">
      <div v-loading="loadingEdit" style="overflow:auto">
        <div style="display: flex;">
          <div style="width: 70%; margin-right:20px;">
            <el-tabs>
              <el-tab-pane :label="$t('UI.主信息')">
                <el-form ref="formData" :model="formData" label-width="110px" :rules="ruleForm">
                  <el-row>
                    <el-col :span="8">
                      <el-form-item :label="$t('UI.类型')" prop="SipType">
                        <el-select v-model="formData.SipType" :disabled="!canEdit" filterable clearable :placeholder="$t('UI.请选择')">
                          <el-option v-for="(item, index) in SipTypeList" :key="index" :value="item.EnumValue" :label="item.DisplayName"></el-option>
                        </el-select>
                      </el-form-item>
                    </el-col>
                    <el-col :span="8">
                      <el-form-item :label="$t('UI.检验类型')" prop="InspType">
                        <el-select v-model="formData.InspType" :disabled="!canEdit" filterable clearable :placeholder="$t('UI.请选择')">
                          <el-option v-for="(item, index) in InspTypeList" :key="index" :value="item.EnumValue" :label="item.DisplayName"></el-option>
                        </el-select>
                      </el-form-item>
                    </el-col>
                    <el-col :span="8">
                      <el-form-item :label="$t('UI.编码')" prop="SipCode">
                        <el-input v-model="formData.SipCode" :disabled="!canEdit" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
                      </el-form-item>
                    </el-col>
                    <el-col :span="8">
                      <el-form-item :label="$t('UI.名称')" prop="SipName">
                        <el-input v-model="formData.SipName" :disabled="!canEdit" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
                      </el-form-item>
                    </el-col>
                    <el-col :span="8">
                      <el-form-item :label="$t('UI.版本')" prop="SipVersion">
                        <el-input v-model="formData.SipVersion" :disabled="!canEdit" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
                      </el-form-item>
                    </el-col>
                    <el-col :span="8">
                      <el-form-item :label="$t('UI.产品')" prop="InventoryId">
                        <inventory-select v-model="formData.InventoryId" :name="formData.InventoryName" :disabled="!canEdit" :filters="filters" :placeholder="$t('UI.请选择')"></inventory-select>
                      </el-form-item>
                    </el-col>
                    <el-col :span="8">
                      <el-form-item :label="$t('UI.抽检间隔类型')" prop="SamplingIntervalType">
                        <el-select v-model="formData.SamplingIntervalType" :disabled="!canEdit" filterable clearable :placeholder="$t('UI.请选择')" @change="changeSamplingIntervalType">
                          <el-option v-for="(item, index) in SamplingIntervalTypeList" :key="index" :value="item.EnumValue" :label="item.DisplayName"></el-option>
                        </el-select>
                      </el-form-item>
                    </el-col>
                    <el-col :span="8">
                      <el-form-item :label="$t('UI.抽检间隔')" prop="SamplingInterval">
                        <el-input-number :disabled="!canEdit" v-model="formData.SamplingInterval" :controls="false" :placeholder="$t('UI.输入数字')"></el-input-number>
                      </el-form-item>
                    </el-col>
                    <el-col :span="8">
                      <el-form-item :label="$t('UI.样本数量')" prop="SamplingSize">
                        <el-input-number :disabled="!canEdit" v-model="formData.SamplingSize" :controls="false" :placeholder="$t('UI.输入数字')"></el-input-number>
                      </el-form-item>
                    </el-col>
                    <el-col :span="8">
                      <el-form-item :label="$t('UI.备注')">
                        <el-input type="textarea" :disabled="!canEdit" autosize v-model="formData.Memo" :placeholder="$t('UI.输入备注')"></el-input>
                      </el-form-item>
                    </el-col>
                  </el-row>
                </el-form>
              </el-tab-pane>
            </el-tabs>
          </div>
          <div style="width: 30%;">
            <el-tabs>
              <el-tab-pane :label="$t('UI.属性')">
                <el-table max-height="210px" :data="formData.SipProp" :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header">
                  <el-table-column prop="PropName" :label="$t('UI.属性')">
                    <template #default="scope">
                      <el-select :disabled="!canEdit" v-model="scope.row.PropId" filterable clearable :placeholder="$t('UI.请选择')">
                        <el-option v-for="(item, index) in PropList" :key="index" :value="item.PropId" :label="item.PropName"></el-option>
                      </el-select>
                    </template>
                  </el-table-column>
                  <el-table-column prop="IsKey" :label="$t('UI.是否关键')" width="80px">
                    <template #default="scope">
                      <el-checkbox :disabled="!canEdit" v-model="scope.row.IsKey"></el-checkbox>
                    </template>
                  </el-table-column>
                  <el-table-column prop="DefaultPropValue" :label="$t('UI.默认值')">
                    <template #default="scope">
                      <el-input :disabled="!canEdit" v-model="scope.row.DefaultPropValue" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
                    </template>
                  </el-table-column>
                  <el-table-column align="center" width="100" fixed="right">
                    <template #header>
                      <el-tooltip :content="$t('UI.添加')" placement="right">
                        <el-button v-show="canEdit" circle icon="el-icon-plus" @click="addSipProp()"></el-button>
                      </el-tooltip>
                    </template>
                    <template #default="scope">
                      <el-tooltip :content="$t('UI.删除')" placement="right">
                        <el-button v-show="canEdit" circle class="ItemBtn" icon="el-icon-delete" @click="deleteSipProp(scope.$index, scope.row)"></el-button>
                      </el-tooltip>
                    </template>
                  </el-table-column>
                </el-table>
              </el-tab-pane>
            </el-tabs>
          </div>
        </div>
        <el-tabs>
          <el-tab-pane :label="$t('UI.检验项目')">
            <div class="border" style="margin-top: 10px;">
              <el-table :max-height="$store.state.maxTableHeight -400" :data="formData.SipInspItem" :empty-text="$t('UI.没有数据')" @row-click="ClickRowDetails" header-cell-class-name="table-header">
                <el-table-column prop="InspItemSn" :label="$t('UI.序号')">
                  <template #default="scope">
                    <el-input-number :disabled="!canEdit" v-model="scope.row.InspItemSn" :controls="false" :placeholder="$t('UI.输入数字')"></el-input-number>
                  </template>
                </el-table-column>
                <el-table-column prop="InspItemId" :label="$t('UI.检验项目')">
                  <template #default="scope">
                    <el-select :disabled="!canEdit" v-model="scope.row.InspItemId" filterable clearable :placeholder="$t('UI.请选择')" @change="changeInspItem(scope.row)">
                      <el-option v-for="(item, index) in InspItemList" :key="index" :value="item.InspItemId" :label="item.InspItemName"></el-option>
                    </el-select>
                  </template>
                </el-table-column>
                <el-table-column prop="NominalValue" :label="$t('UI.目标值')">
                  <template #default="scope">
                    <el-checkbox :disabled="!canEdit" v-model="scope.row.NominalValue" v-if="scope.row.ValueType==1000" :true-label="'1'" :false-label="'0'" />
                    <el-input-number v-model="scope.row.NominalValue" :disabled="!canEdit" v-else-if="scope.row.ValueType==2000" :precision="scope.row.ValuePrecision?scope.row.ValuePrecision:0" :controls="false" :placeholder="$t('UI.输入数字')"></el-input-number>
                    <el-input v-model="scope.row.NominalValue" :disabled="!canEdit" v-else :placeholder="$t('UI.输入文本')"></el-input>
                  </template>
                </el-table-column>
                <el-table-column prop="LslValue" :label="$t('UI.下限LSL')">
                  <template #default="scope">
                    <el-input v-if="scope.row.ValueType==2000" :disabled="!canEdit" v-model="scope.row.LslValue" autocomplete="off" :placeholder="$t('UI.输入数字')"></el-input>
                    <el-input v-else :disabled="!canEdit" v-model="scope.row.LslValue" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
                  </template>
                </el-table-column>
                <el-table-column prop="UslValue" :label="$t('UI.上限USL')">
                  <template #default="scope">
                    <el-input v-if="scope.row.ValueType==2000" :disabled="!canEdit" v-model="scope.row.UslValue" autocomplete="off" :placeholder="$t('UI.输入数字')"></el-input>
                    <el-input v-else :disabled="!canEdit" v-model="scope.row.UslValue" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
                  </template>
                </el-table-column>
                <el-table-column prop="InspMethodDesc" :label="$t('UI.检验方法描述')">
                  <template #default="scope">
                    <el-input :disabled="!canEdit" v-model="scope.row.InspMethodDesc" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
                  </template>
                </el-table-column>
                <!-- <el-table-column prop="InspLevel" label="检验等级">
                  <template #default="scope">
                    <el-select :disabled="!canEdit" v-model="scope.row.InspLevel" filterable clearable :placeholder="$t('UI.请选择')">
                      <el-option v-for="(item, index) in InspLevelList" :key="index" :value="item.EnumValue" :label="item.DisplayName"></el-option>
                    </el-select>
                  </template>
                </el-table-column>
                <el-table-column prop="AqlValue" label="AQL值">
                  <template #default="scope">
                    <el-input-number :disabled="!canEdit" v-model="scope.row.AqlValue" :controls="false" :placeholder="$t('UI.输入数字')"></el-input-number>
                  </template>
                </el-table-column>
                <el-table-column prop="AcceptPoint" label="接受限">
                  <template #default="scope">
                    <el-input :disabled="!canEdit" v-model="scope.row.AcceptPoint" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
                  </template>
                </el-table-column>
                <el-table-column prop="RejectPoint" label="拒收限">
                  <template #default="scope">
                    <el-input :disabled="!canEdit" v-model="scope.row.RejectPoint" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
                  </template>
                </el-table-column> -->
                <el-table-column prop="IsSpcItem" :label="$t('UI.是否过程控制项目')">
                  <template #default="scope">
                    <el-checkbox :disabled="!canEdit" v-model="scope.row.IsSpcItem"></el-checkbox>
                  </template>
                </el-table-column>
                <el-table-column prop="Memo" :label="$t('UI.备注')">
                  <template #default="scope">
                    <el-input :disabled="!canEdit" v-model="scope.row.Memo" :placeholder="$t('UI.输入备注')"></el-input>
                  </template>
                </el-table-column>
                <el-table-column align="center" width="100" fixed="right">
                  <template #header>
                    <el-tooltip :content="$t('UI.添加')" placement="right">
                      <el-button v-show="canEdit" circle icon="el-icon-plus" @click="addSipInspItem()"></el-button>
                    </el-tooltip>
                    <el-tooltip :content="$t('UI.检查')" placement="right">
                      <el-button v-show="canEdit" circle icon="el-icon-refresh-left" @click="resetSipInspItem()"></el-button>
                    </el-tooltip>
                  </template>
                  <template #default="scope">
                    <el-tooltip :content="$t('UI.删除')" placement="right">
                      <el-button v-show="canEdit" circle class="ItemBtn" icon="el-icon-delete" @click="deleteSipInspItem(scope.$index, scope.row)"></el-button>
                    </el-tooltip>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveSubmit" class="dialog-footer-sure" v-if="canEdit" :loading="edit_loading">{{ $t("UI.确定") }}</el-button>
          <el-button @click="dialogAddVisible = false" class="btn-close">{{ $t("UI.关闭") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: "Sip",
  data() {
    return {
      filters: [{ FieldName: 'IsSelf', FieldValues: [true], Operator: 'Equals' }],
      visibleInventory: false,
      suffix: 'QCM.Sip.',
      edit_loading: false,
      loading: false,
      loadingEdit: false,
      CopySipId: 0,
      SelRowDetail: {},
      // ruleForm: {
      //   InventoryId: [{ required: true, message: this.$t('UI.请选择产品'), trigger: "change" }],
      //   SipType: [{ required: true, message: this.$t('UI.请选择类型'), trigger: "change" }],
      //   InspType: [{ required: true, message: this.$t('UI.请选择检验类型'), trigger: "change" }],
      //   SipCode: [{ required: true, message: this.$t('UI.请填写编码'), trigger: "change" }],
      //   SipName: [{ required: true, message: this.$t('UI.请填写名称'), trigger: "change" }],
      //   SipVersion: [{ required: true, message: this.$t('UI.请填写版本'), trigger: "change" }],
      //   SamplingIntervalType: [{ required: true, message: this.$t('UI.请选择抽检间隔类型'), trigger: "change" }],
      //   SamplingInterval: [{ 
      // validator: (rule, value, callback) => {
      //   // 当选择“无”时，不校验
      //   if (this.formData.SamplingIntervalType === 0) {
      //     callback();
      //   } else if (!value) {
      //     callback(new Error(this.$t('UI.请填写抽检间隔')));
      //   } else {
      //     callback();
      //   }
      // }, trigger: "change" }],
      //   SamplingSize: [{ required: true, message: this.$t('UI.请填写样本数量'), trigger: "change" }],
      // },
      canEdit: true,
      ProcessList: [],
      ProcessStageList: [],
      formData: {},
      dialogAddVisible: false,
      activeName: "first",
      searchData: {
        QuickKeyword: "",
        SipCode: "",
        SipName: "",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      TotalCount: 0,
      InspItemList: [],
      PropList: [],
      InspDefectList: [],
      SipTypeList: [],
      InspTypeList: [],
      SamplingIntervalTypeList: [],
      InspLevelList: [],
      CheckListList: ["100", "200"],
      ruleForm: {
        InventoryId: [{ required: true, message: this.$t('UI.请选择产品'), trigger: "change" }],
        SipType: [{ required: true, message: this.$t('UI.请选择类型'), trigger: "change" }],
        InspType: [{ required: true, message: this.$t('UI.请选择检验类型'), trigger: "change" }],
        SipCode: [{ required: true, message: this.$t('UI.请填写编码'), trigger: "change" }],
        SipName: [{ required: true, message: this.$t('UI.请填写名称'), trigger: "change" }],
        SipVersion: [{ required: true, message: this.$t('UI.请填写版本'), trigger: "change" }],
        SamplingIntervalType: [{ required: true, message: this.$t('UI.请选择抽检间隔类型'), trigger: "change" }],
        SamplingSize: [{ required: true, message: this.$t('UI.请填写样本数量'), trigger: "change" }],
        SamplingInterval: [{ required: false, message: this.$t('UI.请填写抽检间隔'), trigger: "change" }],
      }
    };
  },
  created() { },
  computed: {
    // ruleForm() {
    //   const baseRules = {
    //     InventoryId: [{ required: true, message: this.$t('UI.请选择产品'), trigger: "change" }],
    //     SipType: [{ required: true, message: this.$t('UI.请选择类型'), trigger: "change" }],
    //     InspType: [{ required: true, message: this.$t('UI.请选择检验类型'), trigger: "change" }],
    //     SipCode: [{ required: true, message: this.$t('UI.请填写编码'), trigger: "change" }],
    //     SipName: [{ required: true, message: this.$t('UI.请填写名称'), trigger: "change" }],
    //     SipVersion: [{ required: true, message: this.$t('UI.请填写版本'), trigger: "change" }],
    //     SamplingIntervalType: [{ required: true, message: this.$t('UI.请选择抽检间隔类型'), trigger: "change" }],
    //     SamplingSize: [{ required: true, message: this.$t('UI.请填写样本数量'), trigger: "change" }],
    //   };

    //   // ✅ 根据类型决定是否必填
    //   if (this.formData.SamplingIntervalType !== 0) {
    //     baseRules.SamplingInterval = [
    //       { required: true, message: this.$t('UI.请填写抽检间隔'), trigger: "change" }
    //     ];
    //   } else {
    //     baseRules.SamplingInterval = [];
    //   }

    //   return baseRules;
    // }
  },
  components: {},
  mounted() {
    this.OBSUrl = this.$store.state.OBSUrl;
    this.getInspItem();
    this.getProp();
    this.getInspDefect();
    this.getSipTypeList()
    this.getInspTypeList()
    this.getSamplingIntervalTypeList()
    // this.getInspLevelList()
    this.getData()
  },
  methods: {
    changeSamplingIntervalType() {
      if (this.formData.SamplingIntervalType !== 0) {
        this.ruleForm.SamplingInterval[0].required = true
      } else {
        this.ruleForm.SamplingInterval[0].required = false
      }
    },
    selectSipType() {
      this.formData.InspType = ""
      this.InspTypeList = []
      if (this.formData.SipType) {
        this.getInspTypeList().then(() => {
          if (this.InspTypeList.length == 1) {
            this.formData.InspType = this.InspTypeList[0].InspType
          }
        })
      }
    },
    getSipType(type) {
      let obj = this.SipTypeList.find(a => {
        return a.EnumValue == type
      })
      if (obj) {
        return obj.DisplayName
      }
    },
    getInspType(type) {
      let obj = this.InspTypeList.find(a => {
        return a.EnumValue == type
      })
      if (obj) {
        return obj.DisplayName
      }
    },
    getSamplingIntervalType(type) {
      let obj = this.SamplingIntervalTypeList.find(a => {
        return a.EnumValue == type
      })
      if (obj) {
        return obj.DisplayName
      }
    },
    getInspLevel(level) {
      let obj = this.InspLevelList.find(a => {
        return a.EnumValue == level
      })
      if (obj) {
        return obj.DisplayName
      }
    },
    setCopySipId(CopySipId) {
      this.CopySipId = CopySipId;
    },
    getInspItem: function () {
      var doc = this;
      var url = "/api/QualityMgmt/GetInspItemList";
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: "IsEnable", FieldValues: [true], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = JSON.parse(res.data).Collection;
          this.InspItemList = result
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    getProp() {
      var doc = this;
      var url = "/api/DigitalEntity/GetPropList";
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: "PropBizType", FieldValues: [1010], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = JSON.parse(res.data).Collection;
          this.PropList = result
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    getInspDefect() {
      var doc = this;
      var url = "/api/QualityMgmt/GetInspDefectList";
      var sortFilter = {};
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = JSON.parse(res.data).Collection;
          this.InspDefectList = result
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    getSipTypeList() {
      this.$http.post("/api/QualityMgmt/GetSipTypeList").then(res => {
        if (res.status == 200) {
          this.SipTypeList = JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    getInspTypeList() {
      this.$http.post("/api/QualityMgmt/GetInspTypeList").then(res => {
        if (res.status == 200) {
          this.InspTypeList = JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    getSamplingIntervalTypeList() {
      this.$http.post("/api/QualityMgmt/GetSamplingIntervalTypeList").then(res => {
        if (res.status == 200) {
          this.SamplingIntervalTypeList = JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    getInspLevelList() {
      this.InspLevelList = [{
        EnumValue: 1000,
        DisplayName: "A"
      }, {
        EnumValue: 2000,
        DisplayName: "B"
      }, {
        EnumValue: 3000,
        DisplayName: "C"
      }]
      // this.$http.post("/api/QualityMgmt/GetInspLevelList").then(res => {
      //   if (res.status == 200) {
      //     this.InspLevelList = JSON.parse(res.data);
      //   } else {
      //     this.$message.error(this.resMessage(res));
      //   }
      // });
    },
    handleAdd() {
      let doc = this;
      this.canEdit = true;
      this.activeName = "first";
      this.SelRowDetail = {};
      this.dialogAddVisible = true;

      this.$nextTick(function () {
        this.formData = {
          SipInspItem: [],
          SipProp: [],
          Memo: "",
          SamplingIntervalType: 0,
          SamplingInterval: 0
        }
        this.$refs.formData.resetFields();
        if (doc.CopySipId != 0) {
          var url = "/api/QualityMgmt/GetSipById";
          this.$http.get(url, { id: doc.CopySipId }).then(res => {
            if (res.status == 200) {
              doc.CopySipId = 0
              doc.formData = JSON.parse(res.data);

              delete doc.formData.SipId

              doc.formData.SipCode = JSON.parse(res.data).SipCode + "-COPY";
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });


    },
    changeInspItem(row) {
      let obj = this.InspItemList.find(a => {
        return a.InspItemId == row.InspItemId
      })
      if (obj) {
        row.ValueType = obj.ValueType
        row.ValuePrecision = obj.ValuePrecision
        row.NominalValue = obj.ValueDefault
        if (obj.ValueType == 2000) {
          row.LslValue = null
          row.UslValue = null
        }
      }
    },
    ClickRowDetails(obj) {
      this.SelRowDetail = obj;
    },
    //添加参数设置
    addSipInspItem() {
      var doc = this;
      if (doc.SelRowDetail.InspItemSn != undefined) {
        let currentPre = doc.SelRowDetail;
        var d = {
          // InspItemSn: currentPre.InspItemSn + 1,
          InspItemSn: this.formData.SipInspItem.length > 0 ? this.formData.SipInspItem[this.formData.SipInspItem.length - 1].InspItemSn + 1 : 1,
          InspItemId: this.InspItemList.length == 1 ? this.InspItemList[0].InspItemId : "",
          NominalValue: "",
          LslValue: "",
          UslValue: "",
          InspMethodDesc: "",
          InspLevel: "",
          AqlValue: "",
          AcceptPoint: "",
          RejectPoint: "",
          IsSpcItem: false,
          Memo: "",
        };

        this.formData.SipInspItem.push(d);
        this.formData.SipInspItem = this.formData.SipInspItem.sort(function (a, b) {
          return a.InspItemSn - b.InspItemSn;
        });

        return false;
      }
      if (this.formData.SipInspItem.length == 0) {
        let d = {
          InspItemSn: 1,
          InspItemId: this.InspItemList.length == 1 ? this.InspItemList[0].InspItemId : "",
          NominalValue: "",
          LslValue: "",
          UslValue: "",
          InspLevel: "",
          InspMethodDesc: "",
          AqlValue: "",
          AcceptPoint: "",
          RejectPoint: "",
          IsSpcItem: false,
          Memo: "",
        };
        this.formData.SipInspItem.push(d);
      } else {
        let currentPre = this.formData.SipInspItem[
          this.formData.SipInspItem.length - 1
        ];
        let d = {
          InspItemSn: currentPre.InspItemSn + 1,
          InspItemId: this.InspItemList.length == 1 ? this.InspItemList[0].InspItemId : "",
          NominalValue: "",
          LslValue: "",
          UslValue: "",
          InspLevel: "",
          InspMethodDesc: "",
          AqlValue: "",
          AcceptPoint: "",
          RejectPoint: "",
          IsSpcItem: false,
          Memo: "",
        };
        this.formData.SipInspItem.push(d);
      }
    },
    //删除
    deleteSipInspItem(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.SipInspItem.splice(index, 1);
        for (let i = 0; i < doc.formData.SipInspItem.length; i++) {
          doc.formData.SipInspItem[i].InspItemSn = i + 1
        }
        if (doc.formData.SipInspItem.length == 0) {
          doc.SelRowDetail = {};
        }
      });
    },
    //检查
    resetSipInspItem() {
      var InspItemSnS = [];
      var doc = this;
      for (var i = 0; i < this.formData.SipInspItem.length; i++) {
        InspItemSnS.push(this.formData.SipInspItem[i].InspItemSn);
      }
      var sortInspItemSnS = InspItemSnS.sort(function (a, b) {
        return a - b;
      });

      for (var j = 0; j < sortInspItemSnS.length; j++) {
        if (parseInt(sortInspItemSnS[j]) == parseInt(sortInspItemSnS[j + 1])) {
          this.$message.error(this.$t('UI.重复序号') + sortInspItemSnS[j]);
          return false;
        }
      }
      for (var k = 0; k < sortInspItemSnS.length; k++) {
        if (parseInt(sortInspItemSnS[k]) != k + 1) {
          this.$message.error(this.$t('UI.缺少序号') + (k + 1));
          return false;
        }
      }

      this.formData.SipInspItem = this.formData.SipInspItem.sort(function (a, b) {
        return a.InspItemSn - b.InspItemSn;
      });
    },
    addSipProp() {
      let d = {
        IsKey: false,
        DefaultPropValue: "",
      }
      this.formData.SipProp.push(d)
    },
    deleteSipProp(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.SipProp.splice(index, 1);
      });
    },
    //提交
    saveSubmit() {
      var doc = this;
      this.$refs["formData"].validate(valid => {
        if (valid) {
          this.formData.SamplingMethodDesc = ""
          this.formData.SamplingPlanNo = ""
          let InspItemIdList = []
          for (let i = 0; i < this.formData.SipInspItem.length; i++) {
            if (InspItemIdList.indexOf(this.formData.SipInspItem[i].InspItemId) > -1) {
              this.$message.warning(this.$t('UI.不能添加重复的检验项目'))
              return
            }
            if (this.formData.SipInspItem[i].ValueType == 2000 && this.formData.SipInspItem[i].LslValue && !this.$isStrictNumber(this.formData.SipInspItem[i].LslValue)) {
              this.$message.warning(this.$t('UI.第') + (i + 1) + this.$t('UI.行，下限LSL只能填数字类型'))
              return
            }
            if (this.formData.SipInspItem[i].ValueType == 2000 && this.formData.SipInspItem[i].UslValue && !this.$isStrictNumber(this.formData.SipInspItem[i].UslValue)) {
              this.$message.warning(this.$t('UI.第') + (i + 1) + this.$t('UI.行，上限USL只能填数字类型'))
              return
            }
            InspItemIdList.push(this.formData.SipInspItem[i].InspItemId)
            this.formData.SipInspItem[i].InspLevel = 0
            this.formData.SipInspItem[i].AqlValue = 0
            this.formData.SipInspItem[i].AcceptPoint = 0
            this.formData.SipInspItem[i].RejectPoint = 0
            if (!this.formData.SipInspItem[i].InspItemId) {
              this.$message.warning(this.$t('UI.请选择参数'));
              return;
            }
          }
          for (let i = 0; i < this.formData.SipProp.length; i++) {
            if (!this.formData.SipProp[i].PropId) {
              this.$message.warning(this.$t('UI.请选择属性'));
              return;
            }
          }
          //重新排序
          var InspItemSnS = [];
          for (let i = 0; i < this.formData.SipInspItem.length; i++) {
            InspItemSnS.push(this.formData.SipInspItem[i].InspItemSn);
          }
          var sortInspItemSnS = InspItemSnS.sort(function (a, b) {
            return a - b;
          });
          for (var j = 0; j < sortInspItemSnS.length; j++) {
            if (
              parseInt(sortInspItemSnS[j]) == parseInt(sortInspItemSnS[j + 1])
            ) {
              this.$message.error(this.$t('UI.重复序号') + sortInspItemSnS[j]);
              return false;
            }
          }
          for (var k = 0; k < sortInspItemSnS.length; k++) {
            if (parseInt(sortInspItemSnS[k]) != k + 1) {
              this.$message.warning(this.$t('UI.缺少序号') + (k + 1));
              return false;
            }
          }
          this.formData.SipInspItem = this.formData.SipInspItem.sort(function (
            a,
            b
          ) {
            return a.InspItemSn - b.InspItemSn;
          });
          doc.formData.OpUserId = doc.$store.state.UserId;
          doc.formData.OpDateTime = this.$moment().format(
            "YYYY-MM-DD HH:mm:ss"
          );
          let url = this.formData.SipId ? "/api/QualityMgmt/UpdateSip" : "/api/QualityMgmt/CreateSip"
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          doc.$http.post(url, JSON.stringify(doc.formData)).then(res => {
            this.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.dialogAddVisible = false;
              if (!doc.formData.SipId) {
                doc.searchData.PageIndex = 1;
              }
              doc.getData();
              doc.CopySipId = 0;
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          }).catch(() => {

            this.edit_loading = false
          });
        }
      });
    },
    //编辑时查看
    handleEdit(index, row) {
      this.loadingEdit = true
      this.dialogAddVisible = true;
      this.canEdit = true;
      this.activeName = "first";
      this.getById(row);
    },
    show(index, row) {
      this.loadingEdit = true
      this.dialogAddVisible = true;
      this.canEdit = false;
      this.activeName = "first";
      this.getById(row);
    },
    getById(row) {
      let doc = this
      var url = "/api/QualityMgmt/GetSipById";
      this.$http.get(url, { id: row.SipId }).then(res => {
        if (res.status == 200) {
          doc.$nextTick(function () {
            this.formData = JSON.parse(res.data);
            doc.formData.SipInspItem = doc.formData.SipInspItem.sort(function (a, b) {
              return a.InspItemSn - b.InspItemSn;
            });
            this.changeSamplingIntervalType()
            doc.$refs.formData.resetFields()
            doc.SelRowDetail = {};
            doc.$nextTick(function () {
              doc.loadingEdit = false
            })
          })
        } else {
          doc.loadingEdit = false
          doc.$message.error(doc.resMessage(res));
        }
      });
    },

    DefaultVisiable(row) {
      if (row.SipStatus == '200') return true;
      else return false;
    },
    EditVisiable(row) {
      if (row.SipStatus == '100') return true;
      else return false;
    },
    DeleteVisiable(row) {
      if (row.SipStatus == '100') return true;
      else return false;
    },
    CheckVisiable(row) {
      if (row.SipStatus == '100') return true;
      else return false;
    },
    UnCheckVisiable(row) {
      if (row.SipStatus == '200') return true;
      else return false;
    },
    //审核
    check: function (index, row) {
      var doc = this;
      doc.$confirmCheckMsg(function () {
        var url = '/api/QualityMgmt/ApproveSip';
        var user = doc.$store.state.UserId;
        doc.$http.get(url, { "id": row.SipId, "userId": user }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.审核成功"))
            doc.getData()
          } else {
            let str = doc.resMessage(res)
            doc.$message.error(str)
          }
        });
      })
    },
    // 撤审查
    uncheck: function (index, row) {
      var doc = this;
      doc.$confirmUnCheckMsg(function () {
        var url = '/api/QualityMgmt/UnApproveSip';
        var user = doc.$store.state.UserId;
        doc.$http.get(url, { "id": row.SipId, "userId": user }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.撤销审核成功"))
            doc.getData()
          } else {
            let str = doc.resMessage(res)
            doc.$message.error(str)
          }
        });
      })
    },
    //删除
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = '/api/QualityMgmt/DeleteSipById';
        doc.$http.get(url, { "id": row.SipId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"))
            doc.getData()
          } else {
            let str = doc.resMessage(res)
            doc.$message.error(str)
          }
        });
      })
    },
    // 复制
    copyRow(index, row) {
      var doc = this;
      doc.CopySipId = row.SipId;
      this.setCopySipId(row.SipId)
      doc.$message.success(doc.$t("UI.复制成功"))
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
    handleFilterApply() {
      this.searchData.QuickKeyword = "";
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.searchData.SipCode = "";
      this.searchData.SipName = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.SipCode = "";
      this.searchData.SipName = "";
      this.refreshSearch();
    },
    getData() {
      var sortFilter = {
        // sortConditions: [{ FieldName: "", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (this.searchData.SipCode && this.searchData.SipCode != "") {
          filters.push({
            FieldName: "SipCode",
            FieldValues: [this.searchData.SipCode],
            Operator: "Contains"
          });
        }
        if (this.searchData.SipName && this.searchData.SipName != "") {
          filters.push({
            FieldName: "SipName",
            FieldValues: [this.searchData.SipName],
            Operator: "Contains"
          });
        }
        if (this.CheckListList.length > 0) {
          filters.push({ FieldName: 'SipStatus', FieldValues: this.CheckListList, Operator: 'Or' })
        }
        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/QualityMgmt/GetSipList", JSON.stringify(sortFilter))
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
      }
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
  }
};
</script>
<style scoped>
</style>
