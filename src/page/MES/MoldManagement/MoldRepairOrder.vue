<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{
          $t("UI.添加")
        }}</el-button>
          <el-button @click="exportExcel" style="margin-left:8px;">{{ $t('UI.导出') }}</el-button>
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <el-input :placeholder="$t('UI.单据号')" v-model="searchData.OrderNO"></el-input>
              <!-- <newOptionInput v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput> -->
            </div>
            <div class="t-search-out2">
              <newOption v-model="searchData.MoldId" :placeholder="$t('UI.模具')" :filterable="true" :optionData="MoldList" value="MoldId" label="MoldName"></newOption>
            </div>
            <div class="t-search-out2">
              <newOption v-model="searchData.MoldFailureId" :placeholder="$t('UI.模具故障')" :optionData="MoldFailureList" value="MoldFailureId" label="MoldFailureName"></newOption>
            </div>
            <div class="t-search-out2">
              <el-date-picker v-model="searchData.DataRangeChart" value-format="YYYY-MM-DD" type="daterange" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.订单开始日期')" :end-placeholder="$t('UI.订单结束日期')">
              </el-date-picker>
            </div>
            <!-- <div :class="showMoreSearch?'t-moreSearch t-moreSearch-show':'t-moreSearch'" @click="setShowMore">
              <div class='t-moreSearchText'>高级搜索</div>
              <i :class="showMoreSearch?'s-icon-gengduo1-show s-icon-gengduo1 s-iconfont':'s-icon-gengduo1 s-iconfont' "></i>
            </div> -->
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </el-row>
          <!-- <el-row class="t-search-container-more" v-show="showMoreSearch">
            <div class="t-search-out2">
              <newOption v-model="searchData.MoldId" placeholder="模具" :filterable="true" :optionData="MoldList" value="MoldId" label="MoldName" @changeSelect="changeSelect0"></newOption>
            </div>
            <div class="t-search-out2">
              <newOption v-model="searchData.MoldFailureId" placeholder="模具故障" :optionData="MoldFailureList" value="MoldFailureId" label="MoldFailureName" @changeSelect="changeSelect0"></newOption>
            </div>
            <div class="t-search-out2">
              <el-date-picker v-model="searchData.DataRangeChart" value-format="YYYY-MM-DD" type="daterange" format="YYYY-MM-DD" range-separator="至" start-placeholder="订单开始日期" end-placeholder="订单结束日期" @change="changeSelect0">
              </el-date-picker>
            </div>
            <div class="m-more-action-row">
              <el-button @click="refreshSearch">搜索</el-button>
              <el-button @click="resetSearch">重置</el-button>
            </div>
          </el-row> -->
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight  + 'px' }">
        <el-table :height="$store.state.maxTableHeight " :data="dataList" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column type="index" :label="$t('UI.序号')" width="100px">
          </el-table-column>
          <el-table-column prop="OrderNO" :label="$t('UI.单据号')" width="180px">
          </el-table-column>
          <el-table-column prop="OrderDate" :label="$t('UI.单据日期')" :formatter="DateTimeFormat">
          </el-table-column>
          <el-table-column prop="OrderStatus" :label="$t('UI.单据状态')">
            <template #default="scope">
              <el-tag :type="scope.row.OrderStatus === '100' ? 'success' :scope.row.OrderStatus === '200' ? 'warning':'info' " disable-transitions>{{scope.row.OrderStatus === '100'? '新建' : scope.row.OrderStatus === '200' ? '审核' : '关闭'}}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="MoldName" :label="$t('UI.模具')">
          </el-table-column>
          <el-table-column prop="MoldFailureName" :label="$t('UI.模具故障')">
          </el-table-column>
          <el-table-column prop="StartDateTime" :label="$t('UI.开始时间')" :formatter="DateTimeFormatHM">
          </el-table-column>
          <el-table-column prop="EndDateTime" :label="$t('UI.结束时间')" :formatter="DateTimeFormatHM">
          </el-table-column>
          <el-table-column prop="RepairResult" :label="$t('UI.维修结果')">
            <template #default="scope">
              <el-tag :type="scope.row.RepairResult == 1 ? 'success' : 'danger'" disable-transitions>{{scope.row.RepairResult == true ? "维修成功" : "维修失败"}}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="HandleUserName" :label="$t('UI.操作人')">
          </el-table-column>
          <el-table-column prop="HandleDateTime" :label="$t('UI.操作时间')" :formatter="DateTimeFormatHM" width="140px">
          </el-table-column>
          <el-table-column prop="AuditUserName" :label="$t('UI.审核人')">
          </el-table-column>
          <el-table-column prop="AuditDateTime" :label="$t('UI.审核时间')" :formatter="DateTimeFormatHM" width="140px">
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="80" fixed="right" align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="show($index, row)">
                    {{$t('UI.查看')}}</el-button>
                  <el-button text class="main-operation-button" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')" v-show="EditVisiable(row)">
                    {{$t('UI.编辑')}}</el-button>
                  <el-button text class="main-operation-button" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')" v-show="DeleteVisiable(row)">
                    {{$t('UI.删除')}}</el-button>
                  <el-button text class="main-operation-button" @click="check($index, row)" v-show="CheckVisiable(row)" :disabled="DisabledBtn(suffix+'Audit')">
                    {{$t('UI.审核')}}</el-button>
                  <el-button text class="main-operation-button" @click="uncheck($index, row)" :disabled="DisabledBtn(suffix+'Audit')" v-show="UnCheckVisiable(row)">
                    {{$t('UI.撤审')}}</el-button>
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
    <!-- 弹出框 -->
    <el-dialog class="dialog-medium" :append-to-body="false" :title="$t('UI.维修单')" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm" v-loading="loadingEdit">
        <el-row>
          <el-col :span="12">
            <el-form-item :label="$t('UI.维修申请单')" prop="MoldRepairRequisitionOrderNO">
              <el-input :placeholder="$t('UI.请选择')" v-model="formData.MoldRepairRequisitionOrderNO" readonly :disabled="!canEdit">
                <template #append v-if="canEdit">
                  <el-button @click="showRequisitionOrder" icon="el-icon-search"></el-button>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item :label="$t('UI.模具')" prop="MoldId">
              <!-- <el-select v-model="formData.MoldId" filterable clearable placeholder="请选择" :disabled="!canEdit">
                <el-option v-for="(item,index) in MoldList" :key="index" :value="item.MoldId" :label="item.MoldName"></el-option>
              </el-select> -->
              <el-input :placeholder="$t('UI.请选择')" v-model="formData.MoldName" readonly :disabled="!canEdit||formData.MoldRepairRequisitionOrderNO">
                <template #append>
                  <el-button @click="showProduct" icon="el-icon-search"></el-button>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.模具故障')" prop="MoldFailureId">
              <el-select v-model="formData.MoldFailureId" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit">
                <el-option v-for="(item,index) in MoldFailureList" :key="index" :value="item.MoldFailureId" :label="item.MoldFailureName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.单据号')" prop="OrderNO">
              <el-input v-model="formData.OrderNO" :placeholder="$t('UI.输入文本')" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.单据日期')" prop="OrderDate">
              <el-date-picker v-model="formData.OrderDate" type="date" :placeholder="$t('UI.输入日期')" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :disabled="!canEdit">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.开始时间')" prop="StartDateTime">
              <el-date-picker v-model="formData.StartDateTime" type="datetime" :placeholder="$t('UI.输入日期')" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" :disabled="!canEdit">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.结束时间')" prop="EndDateTime">
              <el-date-picker v-model="formData.EndDateTime" type="datetime" :placeholder="$t('UI.输入日期')" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" :disabled="!canEdit">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.维修结果')" prop="RepairResult">
              <el-select v-model="formData.RepairResult" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit">
                <el-option :value="true" :label="$t('UI.维修成功')"></el-option>
                <el-option :value="false" :label="$t('UI.维修失败')"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.备注')">
              <el-input type="textarea" autosize v-model="formData.Memo" autocomplete="off" :placeholder="$t('UI.输入备注')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>

      </el-form>
      <el-tabs v-model="activeNameDtl" v-if="handleType == 'show'&&formData.Attachment&&formData.Attachment.length>0">
        <el-tab-pane name="image" :label="$t('UI.图样资料')" v-if="handleType == 'show'">
          <el-row>
            <el-col v-if="
                formData.Attachment && formData.Attachment.length == 0
              ">{{ $t('UI.暂无拍照信息') }}</el-col>
            <div :span="6" v-for="(item, index) in formData.Attachment" :key="index" style="padding:10px">
              <el-image style="width: 100px; height: 100px" :src="$getPathByFile(item)" :zoom-rate="1.2" :max-scale="7" :min-scale="0.2" :preview-src-list="getSrcList(formData.Attachment)" :initial-index="index" fit="cover" />
            </div>
          </el-row>
        </el-tab-pane>
        <!-- 单据日志 -->
        <!-- <el-tab-pane name="orderProcessing" label="单据日志" v-if="handleType == 'show'">
          <el-table :data="OrderProcessingRecord" :empty-text="$t('UI.没有数据')">
            <el-table-column prop="OperationDateTime" label="操作时间" :formatter="DateTimeFormat">
            </el-table-column>
            <el-table-column prop="OrderProcess" label="单据进程">
              <template #default="scope">
                <el-tag :type="ProcessType(scope.row.OrderProcess)" disable-transitions>{{ ProcessLabel(scope.row.OrderProcess) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="OperatorName" label="操作人">
            </el-table-column>
          </el-table>
        </el-tab-pane> -->
      </el-tabs>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" class="dialog-footer-sure" v-if="canEdit" :loading="edit_loading">{{
            $t("UI.确定")
          }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 引入维修申请单 -->
    <el-dialog v-model="dialogRequisitionVisible" :close-on-click-modal="false" class="dialog-medium" :append-to-body="false" :title="$t('UI.维修申请单')" top="5vh">
      <el-form label-width="100px" v-loading="loadingR">
        <!--@*引用内容*@-->
        <div class="border">
          <!--@*明细列表*@-->
          <el-table :data="MoldRepairRequisitionOrderList" @selection-change="MoldRepairRequisitionOrderChange" ref="refTable" :empty-text="$t('UI.没有数据')" class="moTable">
            <el-table-column type="selection" width="55">
            </el-table-column>
            <el-table-column prop="OrderNO" :label="$t('UI.单据号')">
            </el-table-column>
            <el-table-column prop="OrderDate" :label="$t('UI.单据日期')" :formatter="DateTimeFormat">
            </el-table-column>
            <el-table-column prop="OrderStatus" :label="$t('UI.单据状态')">
              <template #default="scope">
                <el-tag :type="scope.row.OrderStatus === '100' ? 'success' :scope.row.OrderStatus === '200' ? 'warning':'info' " disable-transitions>{{scope.row.OrderStatus === '100'? '新建' : scope.row.OrderStatus === '200' ? '审核' : '关闭'}}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="MoldName" :label="$t('UI.模具名称')">
            </el-table-column>
            <el-table-column prop="MoldFailureName" :label="$t('UI.模具故障名称')">
            </el-table-column>
            <el-table-column prop="Memo" :label="$t('UI.备注')">
            </el-table-column>
          </el-table>
        </div>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="ReferenceSubmit" v-if="canEdit || handleType == 'split'" class="dialog-footer-sure">{{ $t("UI.引用") }}</el-button>
          <el-button @click="dialogRequisitionVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <dialogMold v-model:visible="visibleMold" @setMold="
    setMold"></dialogMold>
  </div>
</template>
<script>
export default {
  name: 'moldrepaireorder',
  data() {
    return {
      suffix: 'MLD.MoldRepairOrder.',
      edit_loading: false,
      visibleMold: false,
      MoldRepairRequisitionOrderSelection: [],
      MoldRepairRequisitionOrderList: [],
      dialogRequisitionVisible: false,
      OrderProcessingRecord: [],
      handleType: "",
      activeNameDtl: "first",
      loadingEdit: false,
      canEdit: true,
      optionData0: [
        {
          label: this.$t('UI.单据号'),
          value: "OrderNO"
        }
      ],
      MoldFailureList: [],
      MoldList: [],
      loadingMold: true,
      ruleForm: {
        OrderNO: [
          { required: true, message: this.$t('UI.请填写单据号'), trigger: "change" }
        ],
        MoldFailureId: [
          { required: true, message: this.$t('UI.请选择模具故障'), trigger: "change" }
        ],
        MoldId: [
          { required: true, message: this.$t('UI.请选择模具'), trigger: "change" }
        ],
        OrderDate: [
          { required: true, message: this.$t('UI.请选择单据日期'), trigger: "change" }
        ],
        StartDateTime: [
          { required: true, message: this.$t('UI.请选择开始时间'), trigger: "blur" }
        ],
        EndDateTime: [
          { required: true, message: this.$t('UI.请选择结束时间'), trigger: "blur" }
        ],
        RepairResult: [
          { required: true, message: this.$t('UI.请选择维修结果'), trigger: "change" }
        ],
      },
      editVisible: false,
      formData: {},
      TotalCount: 0,
      dataList: [],
      loading: false,
      loadingR: false,
      firstLoad: true,
      searchData: {
        OrderNO: "",
        optionValue: "OrderNO",
        DataRangeChart: [],
        MoldId: "",
        MoldFailureId: "",
        PageIndex: 1,
        PageSize: 20
      },
    }
  },
  created() { },
  computed: {},
  mounted() {
    this.InitData();
    this.InitMold()
    this.InitMoldFailure()
    this.$bus.$on("UpdateMoldRepairOrder", r => {
      this.InitData();
    })
  },
  methods: {
    showProduct() {
      this.visibleMold = true
    },
    setMold(val) {
      if (val && val.length > 0) {
        this.formData.MoldId = val[0].MoldId
        this.formData.MoldName = val[0].MoldName
      }
    },
    getSrcList(list) {
      let doc = this
      return list.map(function (item) {
        return doc.$getPathByFile(item)
      })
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
    //搜索
    refreshSearch(type) {
      this.searchData.PageIndex = 1;
      this.InitData();
    },
    //重置
    resetSearch() {
      this.searchData = {
        optionValue: "OrderNO",
        PageIndex: 1,
        PageSize: 20,
        MoldFailureId: "",
        MoldId: "",
        MoldStatus: "",
        DataRangeList: []
      };
      // this.$refs.newOptionInput1.deleteInput();
    },
    InitMoldFailure: function () {
      var doc = this;
      return new Promise((resolve, reject) => {
        var url = '/api/MoldFailure/GetList';
        var sortFilter = {};
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            doc.MoldFailureList = JSON.parse(res.data).Collection;
          }
          resolve()
        });
      })

    },
    changeSelect0(value, label) {
      this.searchData.PageIndex = 1;
      this.InitData();
    },
    InitMold: function () {
      var doc = this;
      var url = '/api/Mold/GetList';
      var sortFilter = {};
      this.loadingMold = false
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        this.loadingMold = true
        if (res.status == 200) {
          doc.MoldList = JSON.parse(res.data).Collection;
        }
      });
    },
    InitData: function () {
      //查询条件
      // let v1 = this.searchData.optionValue;
      // let v2 = this.$refs.newOptionInput1.inputSearch;
      // this.optionData0.forEach(item => {
      //   this.searchData[item.value] = "";
      // });
      // this.searchData[v1] = v2;
      var doc = this;
      doc.loading = true;
      var url = "/api/MoldRepairOrder/GetList";
      var sortFilter = {
        sortConditions: [{ FieldName: "MoldRepairOrderId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (doc.searchData.MoldId && doc.searchData.MoldId != "") {
        filters.push({
          FieldName: "MoldId",
          FieldValues: [doc.searchData.MoldId],
          Operator: "Equals"
        });
      }
      if (doc.searchData.MoldFailureId != "") {
        filters.push({ FieldName: 'MoldFailureId', FieldValues: [doc.searchData.MoldFailureId], Operator: 'Equals' });
      }
      if (doc.searchData.OrderNO != "") {
        filters.push({ FieldName: 'OrderNO', FieldValues: [doc.searchData.OrderNO], Operator: 'Contains' });
      }
      if (doc.searchData.DataRangeChart && doc.searchData.DataRangeChart.length > 0) {
        filters.push({ FieldName: 'OrderDate', FieldValues: [this.$moment(doc.searchData.DataRangeChart[0]).format("YYYY-MM-DD")], Operator: 'IsGreaterThanOrEqaulTo' });
        filters.push({ FieldName: 'OrderDate', FieldValues: [this.$moment(doc.searchData.DataRangeChart[1]).add(1, 'day').format("YYYY-MM-DD")], Operator: 'IsLessThanOrEqaulTo' });
      }
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        doc.loading = false;
        if (res.status == 200) {
          doc.TotalCount = JSON.parse(res.data).TotalCount;
          doc.dataList = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/MoldRepairOrder/DeleteById";
        doc.$http.get(url, { id: row.MoldRepairOrderId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.InitData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    // GetValueByName(keyName, resData) {
    //   return this.$http
    //     .get('/api/SystemSetting/GetNamingArgs')
    //     .then(res => {
    //       if (res.status == 200) {
    //         let result = JSON.parse(res.data)
    //         var AutoCheckMRO = result[keyName] ? result[keyName] : false;
    //         if (AutoCheckMRO) {
    //           this.check("", resData, 'true');
    //         } else {
    //           this.edit_loading = false
    //           this.InitData();
    //         }
    //       }
    //     })
    // },
    check: function (index, row, isAutoChecked) {
      var doc = this;
      if (isAutoChecked) {
        var url = '/api/MoldRepairOrder/Check';
        doc.$http.get(url, { 'id': row.MoldRepairOrderId, 'handlerId': doc.$store.state.UserId }).then(res => {
          if (res.status == 200) {
            doc.editVisible = false;
            doc.$message.success(doc.$t("UI.审核成功"));
            doc.InitData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      } else {
        doc.$confirmCheckMsg(function () {
          var url = '/api/MoldRepairOrder/Check';
          doc.$http.get(url, { 'id': row.MoldRepairOrderId, 'handlerId': doc.$store.state.UserId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.审核成功"));
              doc.InitData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        })
      }
    },
    uncheck: function (index, row) {
      var doc = this;
      doc.$confirmUnCheckMsg(function () {
        var url = '/api/MoldRepairOrder/UnCheck';
        doc.$http.get(url, { 'id': row.MoldRepairOrderId, 'UnhandlerId': doc.$store.state.UserId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.撤销审核成功"));
            doc.InitData();
          }
          else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      })
    },
    //保存
    saveEdit() {
      let doc = this;
      this.$refs["form"].validate(validate => {
        if (validate) {
          if (this.$moment(this.formData.StartDateTime).isAfter(this.$moment(this.formData.EndDateTime))) {
            this.$message.warning(this.$t('UI.开始时间不能大于结束时间'))
            return
          }
          let URL = this.formData.MoldRepairOrderId
            ? "/api/MoldRepairOrder/Update"
            : "/api/MoldRepairOrder/Create";
          doc.formData.HandleUserId = doc.$store.state.UserId;
          doc.formData.HandleDateTime = doc.$moment().format("YYYY-MM-DD HH:mm:ss");
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(URL, JSON.stringify(this.formData)).then(res => {
            this.edit_loading = false;
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              doc.InitData();

              // 判断是否自动审核 
              // this.GetValueByName("AutoCheckMRO", JSON.parse(res.data))
            } else {
              doc.$message.error(this.resMessage(res));
            }
          }).catch(() => {

            this.edit_loading = false;
          });
        }
      });
    },
    handleAdd() {
      let doc = this
      this.activeNameDtl = "first"
      this.handleType = "add"
      this.editVisible = true;
      this.canEdit = true
      this.$nextTick(function () {
        this.$refs.form.resetFields();
        this.formData = {
          OrderStatus: "",
          Memo: "",
          OrderDate: this.$moment().format("YYYY-MM-DD")
        }
      })
      var url = '/api/SystemMgmt/GetOrderNo';
      this.$http.get(url, { 'businessType': 'MoldRepairOrder' }).then(res => {
        if (res.status == 200) {
          doc.formData.OrderNO = JSON.parse(res.data);
        } else {
          doc.$message.error(this.resMessage(res));
        }
      });
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.InitData();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.searchData.PageIndex = val;
      this.InitData();
    },
    // 编辑操作
    handleEdit(index, row) {
      this.activeNameDtl = "image"
      this.handleType = "edit"
      this.editVisible = true;
      this.canEdit = true
      this.getById(row)
    },
    show(index, row) {
      this.activeNameDtl = "image"
      this.handleType = "show"
      this.editVisible = true;
      this.canEdit = false
      this.getById(row)
    },
    getById(row) {
      this.$nextTick(function () {
        this.$refs.form.resetFields();
      });
      let doc = this
      let url = '/api/MoldRepairOrder/GetById';
      this.loadingEdit = true
      this.$http.get(url, { 'id': row.MoldRepairOrderId }).then(res => {
        this.loadingEdit = false
        if (res.status == 200) {
          doc.formData = JSON.parse(res.data);
          if (doc.formData.MoldRepairToRequisition.length > 0) {
            doc.formData.MoldRepairRequisitionOrderNO = doc.formData.MoldRepairToRequisition[0].MoldRepairRequisitionOrderNO
          }

          // if (doc.handleType == 'show') {
          //   doc.GetOrderProcessingRecord(doc.formData.MoldRepairOrderId);

          // }
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },

    GetOrderProcessingRecord(MoldRepairOrderId) {
      var doc = this;
      var url = '/api/OrderProcessingRecord/GetList';
      var sortFilter = {
        sortConditions: [{ FieldName: "OperationDateTime", Operator: "DESC" }],
      };
      var filters = [];
      filters.push({ FieldName: 'OrderId', FieldValues: [MoldRepairOrderId], Operator: 'Equals' });
      filters.push({ FieldName: 'OrderType', FieldValues: ['MoldRepairOrder'], Operator: 'Equals' })
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.OrderProcessingRecord = JSON.parse(res.data).Collection;
        }
      });
    },
    toSearch(v1, v2) {
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.InitData();
    },

    showRequisitionOrder() {
      this.loadingR = true
      this.InitMoldRepairRequisitionOrder(0);
      this.dialogRequisitionVisible = true;
    },
    InitMoldRepairRequisitionOrder: function (n) {
      var doc = this;
      var url = '/api/MoldRepairRequisitionOrder/GetList';
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: 'OrderStatus', FieldValues: ['200'], Operator: 'Equals' });
      sortFilter.filterConditions = filters;
      return new Promise((resolve) => {
        doc.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          doc.loadingR = false
          if (res.status == 200) {
            doc.MoldRepairRequisitionOrderList = JSON.parse(res.data).Collection;
            resolve(JSON.parse(res.data))
          }
        });
      })

    },
    MoldRepairRequisitionOrderChange(val) {
      this.MoldRepairRequisitionOrderSelection = val;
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
        let MoldRepairToRequisition = [{
          MoldRepairRequisitionOrderId: doc.MoldRepairRequisitionOrderSelection[0].MoldRepairRequisitionOrderId
        }]
        doc.formData.MoldRepairRequisitionOrderNO = doc.MoldRepairRequisitionOrderSelection[0].OrderNO;
        doc.formData.MoldId = doc.MoldRepairRequisitionOrderSelection[0].MoldId;
        doc.formData.MoldName = doc.MoldRepairRequisitionOrderSelection[0].MoldName;
        doc.formData.MoldFailureId = doc.MoldRepairRequisitionOrderSelection[0].MoldFailureId;
        doc.formData.MoldRepairToRequisition = MoldRepairToRequisition
        this.dialogRequisitionVisible = false;
      }
    },
    //导出
    exportExcel() {
      var doc = this;
      var url = '/api/MoldRepairOrder/GetList';
      // let v1 = this.searchData.optionValue;
      // let v2 = this.$refs.newOptionInput1.inputSearch;
      // this.optionData0.forEach(item => {
      //   this.searchData[item.value] = "";
      // });
      // this.searchData[v1] = v2;
      var sortFilter = {};
      var filters = [];
      if (doc.searchData.MoldId && doc.searchData.MoldId != "") {
        filters.push({
          FieldName: "MoldId",
          Value: [doc.searchData.MoldId],
          Operator: "Equals"
        });
      }
      if (doc.searchData.MoldFailureId != "") {
        filters.push({ FieldName: 'MoldFailureId', FieldValues: [doc.searchData.MoldFailureId], Operator: 'Equals' });
      }
      if (doc.searchData.OrderNO != "") {
        filters.push({ FieldName: 'OrderNO', FieldValues: [doc.searchData.OrderNO], Operator: 'Contains' });
      }
      if (doc.searchData.DataRangeChart && doc.searchData.DataRangeChart.length > 0) {
        filters.push({ FieldName: 'OrderDate', FieldValues: [this.$moment(doc.searchData.DataRangeChart[0]).format("YYYY-MM-DD")], Operator: 'IsGreaterThanOrEqaulTo' });
        filters.push({ FieldName: 'OrderDate', FieldValues: [this.$moment(doc.searchData.DataRangeChart[1]).add(1, 'day').format("YYYY-MM-DD")], Operator: 'IsLessThanOrEqaulTo' });
      }
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = JSON.parse(res.data).Collection;
          let arr0 = ['OrderNO', 'OrderDate', 'MoldName', 'MoldFailureName', 'StartDateTime', 'EndDateTime', 'RepairResult', 'Memo']
          var aoa = [arr0,
            [this.$t('UI.单据号'), this.$t('UI.单据日期'), this.$t('UI.模具名称'), this.$t('UI.模具故障'), this.$t('UI.开始时间'), this.$t('UI.结束时间'), this.$t('UI.维修结果'), this.$t('UI.备注')],
          ];
          for (var i = 0; i < result.length; i++) {
            let arr = []
            for (let j = 0; j < arr0.length; j++) {
              if (arr0[j] == "OrderDate") {
                arr.push(result[i][arr0[j]] ? this.$moment(result[i][arr0[j]]).format("YYYY-MM-DD") : '')
              }
              else if (arr0[j] == "StartDateTime" || arr0[j] == "EndDateTime") {
                arr.push(result[i][arr0[j]] ? this.$moment(result[i][arr0[j]]).format("YYYY-MM-DD HH:mm:ss") : '')
              }
              else if (arr0[j] == "RepairResult") {
                arr.push(result[i][arr0[j]] == true ? this.$t('UI.维修成功') : this.$t('UI.维修失败'))
              } else {
                arr.push(result[i][arr0[j]])
              }
            }
            aoa.push(arr)
          }
          var sheet = this.XLSX.utils.aoa_to_sheet(aoa);
          let excelNmae = this.$t('UI.模具维修单') + this.$moment(Date.now()).format("YYYYMMDDHHmmss") + '.xlsx'
          this.openDownloadDialog(this.sheet2blob(sheet), excelNmae);
        } else {
          doc.$message.error(doc.resMessage(res))
        }
        doc.loadingTagItem = false;
      });

    },
  }
}
</script>
<style scoped>
>>> .el-table__header-wrapper .el-checkbox {
  display: none;
}
</style>

