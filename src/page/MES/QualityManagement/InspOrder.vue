<template>
  <div v-dialogDrag>
    <!-- <vTips :content="$t('UI.这是说明内容')" @hiddenTips="hiddenTips"></vTips> -->
    <div class="container">
      <SearchToolbar :title="$t('UI.质检单')" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div style="margin-right:10px;display:flex;align-items:center;">
            <el-checkbox-group v-model="CheckListList" style="display:inline-block;margin-left:30px;margin-right:10px" class="chart-check">
              <el-checkbox label="100" class="checkItem-status checkItem-status-orange">{{ $t('UI.创建') }}</el-checkbox>
              <el-checkbox label="200" class="checkItem-status checkItem-status-purple">{{ $t('UI.检验') }}</el-checkbox>
              <el-checkbox label="300" class="checkItem-status checkItem-status-blue">{{ $t('UI.评审') }}</el-checkbox>
              <el-checkbox label="400" class="checkItem-status checkItem-status-green">{{ $t('UI.完成') }}</el-checkbox>
              <el-checkbox label="500" class="checkItem-status checkItem-status-gray">{{ $t('UI.关闭') }}</el-checkbox>
            </el-checkbox-group>
          </div>
          <div class="t-search-out1">
            <inventory-select v-model="searchData.InventoryId" v-model:keyword="searchData.InventoryCode" :filters="InventoryFilters"></inventory-select>
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.InspOrderNo" :placeholder="$t('UI.单据号')" clearable />
          </div>
          <div class="t-search-out1">
            <el-date-picker style="width:300px" v-model="searchData.DataRange" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" @change="changeDate">
            </el-date-picker>
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">

          <el-table-column prop="InspOrderNo" :label="$t('UI.单据号')">
          </el-table-column>
          <el-table-column prop="InspOrderDate" :label="$t('UI.质检日期')" :formatter="DateTimeFormat">
          </el-table-column>
          <el-table-column prop="InspOrderStatus" :label="$t('UI.状态')" width="80">
            <template #default="{row}">
              <div v-show="row.InspOrderStatus=='100'" class="tag-status tag-status-orange">{{ $t('UI.创建') }}</div>
              <div v-show="row.InspOrderStatus=='200'" class="tag-status tag-status-purple">{{ $t('UI.检验') }}</div>
              <div v-show="row.InspOrderStatus=='300'" class="tag-status tag-status-blue">{{ $t('UI.评审') }}</div>
              <div v-show="row.InspOrderStatus=='400'" class="tag-status tag-status-green">{{ $t('UI.完成') }}</div>
              <div v-show="row.InspOrderStatus=='500'" class="tag-status tag-status-gray">{{ $t('UI.关闭') }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="WorkOrderNo" :label="$t('UI.生产工单')"></el-table-column>
          <el-table-column prop="InventoryName" :label="$t('UI.产品')">
          </el-table-column>
          <el-table-column prop="Qty" :label="$t('UI.样本数量')">
          </el-table-column>
          <el-table-column prop="QualifiedQty" :label="$t('UI.质检合格数量')">
          </el-table-column>
          <el-table-column prop="SipName" :label="$t('UI.标准检验规程(Sip)')">
          </el-table-column>
          <el-table-column prop="OpUserName" :label="$t('UI.操作人')">
          </el-table-column>
          <!-- <el-table-column prop="OpDateTime" :label="$t('UI.操作时间')" :formatter="DateTimeFormat">
          </el-table-column> -->
          <el-table-column :label="$t('UI.操作')" fixed="right" width="80" align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="show($index, row)"  >{{$t('UI.查看')}}</el-button>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                    {{$t('UI.编辑')}}</el-button>
                  <el-button text class="main-operation-button" v-show="StartVisiable(row)" @click="start($index, row)" :disabled="DisabledBtn(suffix+'Start')">{{ $t('UI.启动') }}</el-button>
                  <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">
                    {{$t('UI.删除')}}</el-button>
                  <el-button text class="main-operation-button" v-show="SubmitVisiable(row)" @click="submit($index, row)" :disabled="DisabledBtn(suffix+'Submit')">{{ $t('UI.提交') }}</el-button>
                  <el-button text class="main-operation-button" v-show="UnSubmitVisiable(row)" @click="unSubmit($index, row)" :disabled="DisabledBtn(suffix+'UnSubmit')">{{ $t('UI.撤销') }}</el-button>
                  <el-button text class="main-operation-button" v-show="ReviewVisiable(row)" @click="review($index, row)" :disabled="DisabledBtn(suffix+'Review')">{{ $t('UI.评审') }}</el-button>
                  <el-button text class="main-operation-button" v-show="CloseVisiable(row)" @click="close($index, row)" :disabled="DisabledBtn(suffix+'Close')">{{ $t('UI.关闭') }}</el-button>
                </template>
                <div class="table-set-btn">
                  <el-button icon="el-icon-setting" text style="font-size:16px;"></el-button>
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
    <el-dialog class="dialog-medium" :title="dialogName" v-model="editVisible" :close-on-click-modal="false" top="5vh">
      <el-form ref="formData" :model="formData" label-width="150px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item :label="$t('UI.单据号') + ':'" prop="InspOrderNo">
              <el-input :placeholder="$t('UI.请选择')" v-model="formData.InspOrderNo" :disabled="!canEdit">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.质检日期') + ':'" prop="InspOrderDate">
              <el-date-picker v-model="formData.InspOrderDate" value-format="YYYY-MM-DD" format="YYYY-MM-DD" type="date" :placeholder="$t('UI.输入日期')" :disabled="!canEdit">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.生产工单') + ':'" prop="WorkOrderId">
              <WorkOrderSelect v-model="formData.WorkOrderId" :name="formData.WorkOrderNo" :filters="WorkOrderFilters" :width="1100" :placeholder="$t('UI.请选择')" :disabled="!canEdit" @change="SelectWorkOrder"></WorkOrderSelect>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.产品编码') + ':'" prop="InventoryCode">
              <el-input :placeholder="$t('UI.请选择')" v-model="formData.InventoryCode" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.产品名称') + ':'" prop="InventoryName">
              <el-input :placeholder="$t('UI.请选择')" v-model="formData.InventoryName" disabled>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.检验类型')" prop="InspType">
              <el-select @change="changeInspType" v-model="formData.InspType" :disabled="!canEdit" filterable clearable :placeholder="$t('UI.请选择')">
                <el-option v-for="(item, index) in InspTypeList" :key="index" :value="item.EnumValue" :label="item.DisplayName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.标准检验规程(Sip)') + ':'" prop="SipId">
              <el-input :class="canEdit?'input-with-select':'input-with-select input-with-select-disabled'" v-if="canEdit">
                <template #prepend>
                  <el-select v-if="loadingSip" v-model="formData.SipId" filterable clearable :placeholder="$t('UI.请选择规格书')" v-on:change="selectSip(formData.SipId)" :disabled="!canEdit">
                    <el-option v-for="item in SipList" :key="item.SipId" :value="item.SipId" :label="item.SipName" :disabled="item.disabled">
                    </el-option>
                  </el-select>
                  <span v-else>{{ $t('UI.正在加载规格书...') }}</span>
                </template>
                <template #append>
                  <el-button icon="el-icon-refresh" @click="getSipList" v-if="canEdit"></el-button>
                </template>
              </el-input>
              <el-input v-model="formData.SipName" v-else disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.样本数量') + ':'" prop="Qty">
              <el-input-number :min="0" v-model="formData.Qty" style="height:30px;line-height:30px;" :placeholder="$t('UI.输入数字')" :disabled="!canEdit"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.质检合格数量') + ':'" prop="QualifiedQty">
              <el-input-number :min="0" v-model="formData.QualifiedQty" :placeholder="$t('UI.输入数字')" :disabled="!canEdit"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" :autosize="{ minRows: 2}" v-model="formData.Memo" :readonly="!canEdit" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs v-if="formData.InspOrderPropItem&&formData.InspOrderPropItem.length>0">
        <el-tab-pane :label="$t('UI.属性')">
          <el-table :data="formData.InspOrderPropItem" class="table" ref="multipleTable" header-cell-class-name="table-header" :max-height="150">
            <el-table-column prop="PropId" :label="$t('UI.属性名称')">
              <template #default="scope">
                <el-input v-model="scope.row.PropName" disabled></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="IsKey" :label="$t('UI.是否关键')">
              <template #default="scope">
                <el-checkbox v-model="scope.row.IsKey" disabled></el-checkbox>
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
          </el-table>
        </el-tab-pane>
      </el-tabs>
      <el-tabs>
        <el-tab-pane :label="$t('UI.检验项目')">
          <el-table :data="formData.InspOrderItem" class="table" id="demoTable" ref="inspOrderItemTable" row-key="InspItemId" :expand-row-keys="expandKeys" @expand-change="handleInspOrderItemExpandChange" :cell-class-name="inspOrderItemCellClassName" header-cell-class-name="table-header" :max-height="350">
            <el-table-column type="expand">
              <template #default="props">
                <el-table :data="props.row.InspOrderDefect" border class="table" ref="multipleTable" header-cell-class-name="table-header" v-if="props.row.InspResult==-1">
                  <el-table-column :label="$t('UI.缺陷名称')" prop="InspDefectName">
                    <template #default="scope">
                      <el-select :disabled="!canEdit" v-model="scope.row.InspDefectId" filterable clearable :placeholder="$t('UI.请选择')" @change="changeInspDefect(props.row,scope.row)">
                        <el-option v-for="item in props.row.InspItemDefect" :key="item.InspDefectId" :value="item.InspDefectId" :label="item.InspDefectName"></el-option>
                      </el-select>
                    </template>
                  </el-table-column>
                  <el-table-column :label="$t('UI.建议措施')" prop="SuggestedAction">
                  </el-table-column>
                  <el-table-column :label="$t('UI.缺陷数量')" prop="InspDefectQty">
                    <template #default="scope">
                      <el-input-number :min="0" v-model="scope.row.InspDefectQty" :placeholder="$t('UI.输入数字')" :disabled="!canEdit"></el-input-number>
                    </template>
                  </el-table-column>
                  <el-table-column :label="$t('UI.操作')" align="center" width="100" fixed="right" v-if="canEdit">
                    <template #header>
                      <el-tooltip :content="$t('UI.添加缺陷')" placement="right">
                        <el-button circle class="ItemBtn" icon="el-icon-plus" @click="addInspDefect(props.row)"></el-button>
                      </el-tooltip>
                    </template>
                    <template #default="scope">
                      <el-tooltip :content="$t('UI.删除缺陷')" placement="right">
                        <el-button circle class="ItemBtn" icon="el-icon-delete" @click="deleteInspDefect(props.row,scope.$index)"></el-button>
                      </el-tooltip>
                    </template>
                  </el-table-column>
                </el-table>
              </template>
            </el-table-column>
            <el-table-column prop="InspItemName" :label="$t('UI.检验项目')">
            </el-table-column>
            <el-table-column prop="NominalValue" :label="$t('UI.标准值')"></el-table-column>
            <el-table-column prop="LslValue" :label="$t('UI.下限LSL')"></el-table-column>
            <el-table-column prop="UslValue" :label="$t('UI.上限USL')"></el-table-column>
            <el-table-column prop="IsSpcItem" :label="$t('UI.是否过程控制项目')">
              <template #default="scope">
                <el-checkbox v-model="scope.row.IsSpcItem" disabled></el-checkbox>
              </template>
            </el-table-column>
            <el-table-column prop="InspItemValue" :label="$t('UI.检验值')">
              <template #default="scope">
                <el-checkbox :disabled="!canEdit" v-model="scope.row.InspItemValue" v-if="scope.row.ValueType==1000" :true-label="'1'" :false-label="'0'" />
                <el-input-number v-model="scope.row.InspItemValue" :disabled="!canEdit" v-else-if="scope.row.ValueType==2000" :precision="scope.row.ValuePrecision?scope.row.ValuePrecision:0" :controls="false" @change="changeInspItemValue(scope.row)"></el-input-number>
                <el-input v-model="scope.row.InspItemValue" :disabled="!canEdit" v-else></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="InspResult" :label="$t('UI.检验结果')">
              <template #default="scope">
                <el-radio-group v-model="scope.row.InspResult" size="small" v-if="canEdit">
                  <el-radio :label="1" @click.stop="toggleInspResultByRadio(scope.row, 1)"><span style="color:green">{{ $t('UI.合格') }}</span></el-radio>
                  <el-radio :label="-1" @click.stop="toggleInspResultByRadio(scope.row, -1)"><span style="color:red">{{ $t('UI.不合格') }}</span></el-radio>
                </el-radio-group>
                <span v-else :style="{color:scope.row.InspResult==1?'green':scope.row.InspResult==-1?'red':'#000'}">{{ getInspResultText(scope.row.InspResult) }}</span>
              </template>
            </el-table-column>
            <!-- <el-table-column :label="$t('UI.操作')" align="center" width="100" fixed="right" v-if="canEdit">
              <template #default="scope">
                <el-tooltip :content="$t('UI.添加缺陷')" placement="right">
                  <el-button v-show="canEdit&&scope.row.InspResult==-1" circle class="ItemBtn" icon="el-icon-plus" @click="addInspDefect(scope.row)"></el-button>
                </el-tooltip>
              </template>
            </el-table-column> -->
          </el-table>
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t('UI.确 定') }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t('UI.取 消') }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import WorkOrderSelect from '../../../components/common/WorkOrderSelect.vue'
export default {
  name: "InspOrder",
  data() {
    return {
      WorkOrderFilters: [{ FieldName: "WorkOrderStatus", FieldValues: ["210"], Operator: "Equals" }],
      filters: [{ FieldName: 'IsSelf', FieldValues: [true], Operator: 'Equals' }],
      visibleInventory: false,
      loadingTable: false,
      suffix: 'QCM.InspOrder.',
      InventoryList: [],
      InventoryLabel: [
        "InventoryCode",
        " [ ",
        "InventoryName",
        " ] ",
      ],
      InventoryFilters: [
        { FieldName: "IsSelf", FieldValues: [true], Operator: "Equals" }
      ],
      canEdit: false, //是否可编辑
      loading: false,
      loadingSip: true, //刷新规格书
      MemberId: "",
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        QuickKeyword: "",
        InspOrderNo: "",
        InventoryId: "",
        InventoryCode: "",
        DataRange: null,
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      ruleForm: {
        InspOrderNo: [
          { required: true, message: this.$t('UI.请输入单据号'), trigger: "change" }
        ],
        InspOrderDate: [
          { required: true, message: this.$t('UI.请填写质检日期'), trigger: "change" }
        ],
        InspType: [
          { required: true, message: this.$t('UI.请选择检验类型'), trigger: "change" }
        ],
        SipId: [
          { required: true, message: this.$t('UI.请选择标准检验规程'), trigger: "change" }
        ],
        WorkOrderId: [
          { required: true, message: this.$t('UI.请选择生产工单'), trigger: "change" }
        ],
        Qty: [{ required: true, message: this.$t('UI.请填写数量'), trigger: "change" }],
        QualifiedQty: [{ required: true, message: this.$t('UI.请填写合格数量'), trigger: "change" }]
      },
      editVisible: false,
      InspTypeList: [],
      TotalCount: 0,
      formData: {},
      InspOrderNo: "",
      ProductId: "",
      dialogMOVisible: false,
      WorkOrderList: [],
      SipList: [],
      InspResultList: [],
      CheckListList: ["100", "200", "300"],
      // 控制展开行：仅“不合格(-1)”的检验项目可以展开
      expandKeys: [],
      InspDefect: [],
    };
  },
  created() { },
  components: {
    WorkOrderSelect
  },
  mounted() {
    // this.InitInventoryList();
    this.getInspTypeList()
    this.getData();
    this.getInspDefect();
  },
  methods: {
    changeInspType() {
      this.formData.SipId = ""
      this.getSipList().then(() => {
        if (this.SipList.length == 1) {
          this.formData.SipId = this.SipList[0].SipId;
          this.selectSip(this.formData.SipId);
        }
      });
    },
    getInspDefect() {
      this.$http.post("/api/QualityMgmt/GetDefectList", JSON.stringify({})).then(res => {
        if (res.status == 200) {
          this.InspDefect = res.data.Collection;
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    getInspTypeList() {
      this.$http.post("/api/QualityMgmt/GetInspTypeList").then(res => {
        if (res.status == 200) {
          this.InspTypeList = res.data;
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    changeInspDefect(item, row) {
      let arr = item.InspItemDefect.filter(item => item.InspDefectId == row.InspDefectId);
      if (arr.length > 0) {
        row.SuggestedAction = arr[0].SuggestedAction;
      }
    },
    addInspDefect(row) {
      if (!Array.isArray(row.InspOrderDefect)) {
        row.InspOrderDefect = [];
      }
      row.InspOrderDefect.push({
        InspDefectId: "",
        InspDefectQty: 1
      })
    },
    deleteInspDefect(row, index) {
      row.InspOrderDefect.splice(index, 1)
    },
    toInt(val) {
      if (val === null || val === undefined) return val;
      const n = typeof val === 'string' ? parseInt(val) : val;
      return Number.isNaN(n) ? val : n;
    },
    getInspResultText(val) {
      const v = this.toInt(val);
      if (v === 1) return this.$t('UI.合格');
      if (v === -1) return this.$t('UI.不合格');
      return '-';
    },
    onInspResultChange(row) {
      // 保证传值规则：0(不选)，1(合格)，-1(不合格)
      row.InspResult = this.toInt(row.InspResult);
      if (row.InspResult !== -1) {
        // 非不合格时不需要缺陷明细，直接清空以免影响保存
        row.InspOrderDefect = [];
      }
      this.syncExpandKeysFromInspOrderItem();
    },
    toggleInspResultByRadio(row, val) {
      // 目的：不显示“不选”radio，但允许“再次点击已选中radio => 取消选中(置0)”
      const cur = this.toInt(row.InspResult);
      if (cur === val) {
        // element-plus 点击已选中项时不会触发 change，这里强制在内部状态刷新后置为 0
        setTimeout(() => {
          row.InspResult = 0;
          this.onInspResultChange(row);
        }, 0);
      } else {
        row.InspResult = val;
        this.onInspResultChange(row);
      }
    },
    syncExpandKeysFromInspOrderItem() {
      const list = Array.isArray(this.formData && this.formData.InspOrderItem) ? this.formData.InspOrderItem : [];
      this.expandKeys = list
        .filter(item => this.toInt(item.InspResult) === -1)
        .map(item => item.InspItemId)
        .filter(v => v !== null && v !== undefined && v !== '');
    },
    handleInspOrderItemExpandChange(expandedRow, expanded) {
      // expandedRow: 行对象, expanded: 是否展开
      if (!expanded) return;
      if (this.toInt(expandedRow.InspResult) !== -1) {
        // 非不合格不允许展开
        this.expandKeys = this.expandKeys.filter(k => k !== expandedRow.InspItemId);
        this.$nextTick(() => {
          if (
            this.$refs.inspOrderItemTable &&
            typeof this.$refs.inspOrderItemTable.toggleRowExpansion === 'function'
          ) {
            this.$refs.inspOrderItemTable.toggleRowExpansion(expandedRow, false);
          }
        });
      }
    },
    inspOrderItemCellClassName({ row, column }) {
      // 非不合格时，隐藏展开列箭头
      if (column && column.type === 'expand' && this.toInt(row.InspResult) !== -1) {
        return 'hide-expand-arrow-cell';
      }
      return '';
    },
    changeDate() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    SelectWorkOrder(val) {
      if (val && val.WorkOrderId) {
        this.formData.WorkOrderId = val.WorkOrderId;
        this.formData.WorkOrderNo = val.WorkOrderNo;
        this.formData.InventoryId = val.ProductId;
        this.formData.InventoryCode = val.ProductCode;
        this.formData.InventoryName = val.ProductName;
        this.formData.InventoryModelNo = val.ProductModelNo;
        this.getSipList().then(() => {
          if (this.SipList.length == 1) {
            this.formData.SipId = this.SipList[0].SipId;
            this.selectSip(this.formData.SipId);
          }
        });
      } else {
        this.formData.WorkOrderId = "";
        this.formData.WorkOrderNo = "";
        this.formData.InventoryId = "";
        this.formData.InventoryCode = "";
        this.formData.InventoryName = "";
        this.formData.Qty = "";
        this.formData.SipId = "";
        this.SipList = [];
        this.formData.InspOrderPropItem = [];
        this.formData.InspOrderItem = [];
      }
    },

    changeInspItemValue(item) {
      let bool = true
      const hasLsl = item.LslValue !== "" && item.LslValue != null && !Number.isNaN(parseFloat(item.LslValue))
      const hasUsl = item.UslValue !== "" && item.UslValue != null && !Number.isNaN(parseFloat(item.UslValue))
      const InspItemValue = parseFloat(item.InspItemValue)
      if (hasLsl) {
        if (InspItemValue < parseFloat(item.LslValue)) {
          bool = false
        }
      }
      if (hasUsl) {
        if (InspItemValue > parseFloat(item.UslValue)) {
          bool = false
        }
      }
      if (!hasLsl && !hasUsl && item.NominalValue !== "" && item.NominalValue != null) {
        let NominalValue = parseFloat(item.NominalValue)
        if (NominalValue != InspItemValue) {
          bool = false
        }
      }
      if (!bool) {
        item.InspResult = -1
      } else {
        item.InspResult = 1
      }
      this.$nextTick(function () {
        this.onInspResultChange(item)

      })
    },
    getSipList: function () {
      var doc = this;
      return new Promise(function (resolve, reject) {

        var url = "/api/QualityMgmt/GetSipList";
        var sortFilter = {};
        var filters = [];
        if (!doc.formData.InspType || !doc.formData.InventoryId) {
          doc.loadingSip = true;
          doc.SipList = []
          resolve();
          return
        }
        filters.push({ FieldName: "SipStatus", FieldValues: [200], Operator: "Equals" });
        filters.push({ FieldName: "SipType", FieldValues: [2000], Operator: "Equals" });
        filters.push({ FieldName: "InspType", FieldValues: [doc.formData.InspType], Operator: "Equals" });
        filters.push({ FieldName: "InventoryId", FieldValues: [doc.formData.InventoryId], Operator: "Equals" });
        sortFilter.filterConditions = filters;
        doc.loadingSip = false;
        doc.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            doc.loadingSip = true;
            let result = res.data.Collection;
            doc.SipList = result
            resolve();
          } else {
            resolve();
          }
        });
      });
    },
    selectSip(SipId) {
      var doc = this;
      if (SipId == "") {
        this.formData.InspOrderPropItem = [];
        this.formData.InspOrderItem = [];
      } else {
        this.getSipById(SipId).then(res => {
          if (res.status == 200) {
            let result = res.data;
            this.formData.Qty = result.SamplingSize;
            this.formData.InspOrderPropItem = result.SipProp;
            this.formData.InspOrderItem = result.SipInspItem;
            this.formData.InspOrderPropItem.forEach(item => {
              item.PropValue = item.DefaultPropValue;
            })
            this.formData.InspOrderItem.forEach(item => {
              item.InspResult = 0;
              item.InspItemValue = "";
              item.InspOrderDefect = [];
              item.InspItemDefect = []
              item.InspItemDefect = this.InspDefect
              if (item.ValueType == 1000) { //布尔值
                item.InspResult = 1
                item.InspItemValue = '1'
              } else if (item.ValueType == 2000) { //数值
                item.InspItemValue = null
              }
              // app上用的所有的，先注释过滤的
              // this.getInspItem(item.InspItemId).then(res => {
              //   item.InspItemDefect = res.InspItemDefect;
              // })
            })
            this.expandKeys = [];
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      }
    },
    getSipById(SipId) {
      var url = "/api/QualityMgmt/GetSipById";
      return new Promise((resolve, reject) => {
        this.$http.get(url, { id: SipId }).then(res => {
          resolve(res);
        });
      })
    },
    show(index, row, type) {
      this.canEdit = false
      this.activeName = "first";
      this.dialogName = this.$t('UI.查看');
      this.getById(row)
    },
    EditVisiable(row) {
      if (row.InspOrderStatus == "100" || row.InspOrderStatus == "200") return true;
      else return false;
    },
    StartVisiable(row) {
      if (row.InspOrderStatus == "100") return true;
      else return false;
    },
    DeleteVisiable(row) {
      if (row.InspOrderStatus == "100") return true;
      else return false;
    },
    SubmitVisiable(row) {
      if (row.InspOrderStatus == "200") return true;
      else return false;
    },
    UnSubmitVisiable(row) {
      if (row.InspOrderStatus == "300") return true;
      else return false;
    },
    ReviewVisiable(row) {
      if (row.InspOrderStatus == "300") return true;
      else return false;
    },
    CloseVisiable(row) {
      if (row.InspOrderStatus == "200") return true;
      else return false;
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
      this.searchData.InspOrderNo = "";
      this.searchData.InventoryId = "";
      this.searchData.InventoryCode = "";
      this.searchData.DataRange = null;
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.InspOrderNo = "";
      this.searchData.InventoryId = "";
      this.searchData.InventoryCode = "";
      this.searchData.DataRange = null;
      this.refreshSearch();
    },
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "InspOrderId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (this.searchData.InventoryId && this.searchData.InventoryId != "") {
          filters.push({
            FieldName: "InventoryId",
            FieldValues: [this.searchData.InventoryId],
            Operator: "Equals"
          });
        } else if (this.searchData.InventoryCode && this.searchData.InventoryCode != "") {
          filters.push({
            FieldName: "InventoryCode",
            FieldValues: [this.searchData.InventoryCode],
            Operator: "Contains"
          });
        }
        if (this.searchData.InspOrderNo && this.searchData.InspOrderNo != "") {
          filters.push({
            FieldName: "InspOrderNo",
            FieldValues: [this.searchData.InspOrderNo],
            Operator: "Contains"
          });
        }
        if (this.searchData.DataRange && this.searchData.DataRange.length > 0) {
          filters.push({
            FieldName: "InspOrderDate",
            FieldValues: [this.$moment(this.searchData.DataRange[0]).format("YYYY-MM-DD")],
            Operator: "IsGreaterThanOrEqaulTo"
          });
          filters.push({
            FieldName: "InspOrderDate",
            FieldValues: [this.$moment(this.searchData.DataRange[1]).add(1, 'day').format("YYYY-MM-DD")],
            Operator: "IsLessThan"
          });
        }
        if (this.CheckListList.length > 0) {
          filters.push({ FieldName: 'InspOrderStatus', FieldValues: this.CheckListList, Operator: 'Or' })
        }
        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/QualityMgmt/GetInspOrderList", JSON.stringify(sortFilter))
          .then(res => {
            this.loading = false;
            if (res.status == 200) {
              let result = res.data;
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
    //添加
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.activeName = "first";
      this.dialogName = this.$t('UI.新增');
      this.$forceUpdate();
      this.$nextTick(function () {
        this.formData = {
          Memo: "",
          InspOrderPropItem: [],
          InspOrderItem: [],
          InspOrderDate: this.$moment().format("YYYY-MM-DD")
        };
        this.expandKeys = [];
        this.SipList = [];
        this.valuelen = 0;
        var url = "/api/SystemMgmt/GetOrderNo";
        this.$http.get(url, { orderType: 1040 }).then(res => {
          if (res.status == 200) {
            this.formData.InspOrderNo = res.data;
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
        this.$refs.formData.resetFields();
      });
    },
    start(index, row) {
      var doc = this;
      doc.$confirm(this.$t('UI.确定启动检验吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t("UI.确定"),
        cancelButtonText: this.$t("UI.取消"),
        type: 'warning'
      }).then(() => {
        var url = "/api/QualityMgmt/StartInspOrder";
        doc.$http.get(url, { id: row.InspOrderId, userId: this.$store.state.UserId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(this.$t('UI.启动检验成功'));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }).catch(() => {
      });
    },
    submit(index, row) {
      var doc = this;
      doc.$confirm(this.$t('UI.确定提交检验吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t("UI.确定"),
        cancelButtonText: this.$t("UI.取消"),
        type: 'warning'
      }).then(() => {
        var url = "/api/QualityMgmt/SubmitInspOrder";
        doc.$http.get(url, { id: row.InspOrderId, userId: this.$store.state.UserId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(this.$t('UI.提交检验成功'));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }).catch(() => {
      });
    },
    unSubmit(index, row) {
      var doc = this;
      doc.$confirm(this.$t('UI.确定撤销检验吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t("UI.确定"),
        cancelButtonText: this.$t("UI.取消"),
        type: 'warning'
      }).then(() => {
        var url = "/api/QualityMgmt/UnSubmitInspOrder";
        doc.$http.get(url, { id: row.InspOrderId, userId: this.$store.state.UserId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(this.$t('UI.撤销检验成功'));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }).catch(() => {
      });
    },
    review(index, row) {
      var doc = this;
      doc.$confirm(this.$t('UI.确定评审检验吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t("UI.确定"),
        cancelButtonText: this.$t("UI.取消"),
        type: 'warning'
      }).then(() => {
        var url = "/api/QualityMgmt/ReviewInspOrder";
        doc.$http.get(url, { id: row.InspOrderId, userId: this.$store.state.UserId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(this.$t('UI.评审检验成功'));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }).catch(() => {
      });
    },
    close(index, row) {
      var doc = this;
      doc.$confirm(this.$t('UI.确定关闭检验吗？'), this.$t('UI.提示'), {
        confirmButtonText: this.$t("UI.确定"),
        cancelButtonText: this.$t("UI.取消"),
        type: 'warning'
      }).then(() => {
        var url = "/api/QualityMgmt/CloseInspOrder";
        doc.$http.get(url, { id: row.InspOrderId, userId: this.$store.state.UserId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(this.$t('UI.关闭检验成功'));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }).catch(() => {
      });
    },
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/QualityMgmt/DeleteInspOrderById";
        doc.$http.get(url, { id: row.InspOrderId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },

    // 触发搜索按钮
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },

    // 编辑操作
    handleEdit(index, row) {
      this.canEdit = true;
      this.activeName = "first";
      this.getById(row)
      this.dialogName = this.$t('UI.编辑');
    },
    getById(row) {
      this.$nextTick(function () {
        var url = "/api/QualityMgmt/GetInspOrderById";
        var doc = this;
        this.$http.get(url, { id: row.InspOrderId }).then(async (res) => {
          if (res.status == 200) {
            let result = res.data;
            console.log(res.data)
            doc.formData = result;
            // forEach + async 不会等待；用 Promise.all 保证每条 InspOrderItem 的 getInspItem 完成后再走 getSipList / getSipById
            try {
              await Promise.all(
                doc.formData.InspOrderItem.map(async (item) => {

                  // let InspItem = await doc.getInspItem(item.InspItemId);
                  // item.InspItemDefect = InspItem.InspItemDefect;
                  item.InspItemDefect = this.InspDefect
                  item.InspResult = doc.toInt(item.InspResult);
                  if (!Array.isArray(item.InspOrderDefect)) {
                    item.InspOrderDefect = [];
                  }
                })
              );
            } catch (e) {
              return;
            }
            doc.getSipList();
            doc.getSipById(doc.formData.SipId).then((sipRes) => {
              if (sipRes.status == 200) {
                let sipResult = sipRes.data;

                doc.formData.InspOrderItem.forEach((item) => {
                  sipResult.SipInspItem.forEach((item1) => {
                    if (item.InspItemId == item1.InspItemId) {
                      if (item1.ValueType == 2000 && item.InspItemValue == '') {
                        item.InspItemValue = null//数字输入框
                      }
                      item.NominalValue = item1.NominalValue;
                      item.LslValue = item1.LslValue;
                      item.UslValue = item1.UslValue;
                      item.IsSpcItem = item1.IsSpcItem;
                      item.ValueType = item1.ValueType;
                      item.ValuePrecision = item1.ValuePrecision;
                      item.InspOrderDefect.forEach((item2) => {
                        item.InspItemDefect.forEach((item3) => {
                          if (item3.InspDefectId == item2.InspDefectId) {
                            item2.SuggestedAction = item3.SuggestedAction;
                          }
                        });
                      });
                    }
                  });
                });
                doc.formData.InspOrderPropItem.forEach((item) => {
                  sipResult.SipProp.forEach((item1) => {
                    if (item.PropId == item1.PropId) {
                      item.IsKey = item1.IsKey;
                    }
                  });
                });
                doc.syncExpandKeysFromInspOrderItem();
              }
            });
            doc.editVisible = true;
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      });
    },
    getInspItem(InspItemId) {
      var doc = this;
      var url = "/api/QualityMgmt/GetInspItemById";
      return new Promise(function (resolve, reject) {
        doc.$http.get(url, { id: InspItemId }).then(res => {
          if (res.status == 200) {
            let result = res.data;
            resolve(result);
          } else {
            let str = doc.resMessage(res);
            doc.$message.error(str);
            reject();
          }
        });
      });
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          if (doc.formData.Qty == 0) {
            doc.$message.warning(doc.$t("UI.总量不能为零"));
            return;
          }
          for (let i = 0; i < this.formData.InspOrderItem.length; i++) {
            this.formData.InspOrderItem[i].InspItemValue = this.formData.InspOrderItem[i].InspItemValue == null ? "" : this.formData.InspOrderItem[i].InspItemValue
            // if (!this.formData.InspOrderItem[i].InspItemValue && this.formData.InspOrderItem[i].IsSpcItem) {
            //   this.$message.warning(this.$t('UI.明细第') + (i + 1) + this.$t('UI.行，过程控制项目检验值不能为空'))
            //   return
            // }
            if (this.formData.InspOrderItem[i].InspResult != -1) {
              this.formData.InspOrderItem[i].InspOrderDefect = []
            } else {
              for (let j = 0; j < this.formData.InspOrderItem[i].InspOrderDefect.length; j++) {
                if (!this.formData.InspOrderItem[i].InspOrderDefect[j].InspDefectQty || this.formData.InspOrderItem[i].InspOrderDefect[j].InspDefectQty == 0) {
                  this.$message.warning(this.$t('UI.明细第') + (i + 1) + this.$t('UI.行，缺陷数量不能为空或为0'))
                  return
                }
              }
            }
          }
          // for (let i = 0; i < this.formData.InspOrderPropItem.length; i++) {
          //   if (!this.formData.InspOrderPropItem[i].PropValue && this.formData.InspOrderPropItem[i].IsKey) {
          //     this.$message.warning(this.$t('UI.属性第') + (i + 1) + this.$t('UI.行，关键属性值不能为空'))
          //     return
          //   }
          // }

          doc.formData.CreatedBy = this.$store.state.UserId;
          doc.formData.CreatedAt = this.$moment().format(
            "YYYY-MM-DD HH:mm:ss"
          );
          let url1 = this.formData.InspOrderId ? "/api/QualityMgmt/UpdateInspOrder" : "/api/QualityMgmt/CreateInspOrder";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          doc.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            this.edit_loading = false;
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              if (!doc.formData.InspOrderId) {
                doc.searchData.PageIndex = 1;
                var url = "/api/QualityMgmt/StartInspOrder";
                doc.$http.get(url, { id: res.data, userId: this.$store.state.UserId }).then(res => {
                  if (res.status == 200) {
                    doc.getData();
                  } else {
                    doc.getData();
                    doc.$message.error(doc.resMessage(res));
                  }
                });
              } else {
                doc.getData();
              }
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          }).catch(() => {

            this.edit_loading = false;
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
    }
  }
};
</script>
<style scoped>
.labelno >>> .el-form-item__content {
  margin-left: 0px !important;
}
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

.el-radio-group {
  display: flex;
  justify-content: space-between;
}
.el-radio {
  display: flex;
  flex-flow: row;
  margin-right: 0;
}
:deep(.el-radio__label) {
  padding-left: 10px;
}
:deep(.el-radio.el-radio--small) {
  height: 30px;
}
:deep(.el-table__header-wrapper .el-checkbox) {
  display: none;
}
:deep(.hide-expand-arrow-cell .el-table__expand-icon) {
  visibility: hidden;
  pointer-events: none;
}
</style>
