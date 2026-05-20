<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">添加</el-button>
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <newOptionInput selectWidth="140" v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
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
          <el-table-column prop="EquipmentGroupName" :label="$t('UI.Ctl_EquipmentGroup_Title')">
          </el-table-column>

          <el-table-column prop="MaintenanceSpcCode" :label="$t('UI.Ctl_MaintenanceSpcCode')">
          </el-table-column>
          <el-table-column prop="MaintenanceSpcName" :label="$t('UI.Ctl_MaintenanceSpcName')">
          </el-table-column>
          <el-table-column prop="MaintenanceSpcVersion" :label="$t('UI.Ctl_MaintenanceSpcVersion')">
          </el-table-column>

          <el-table-column prop="MaintenanceSpcStatus" :label="$t('UI.Ctl_MaintenanceSpcStatus')">
            <template #default="scope">
              <el-tag :type="scope.row.MaintenanceSpcStatus === '100' ? 'success' : 'warning' " disable-transitions>{{$t(scope.row.MaintenanceSpcStatus === '100'? 'UI.Ctl_Create_Title' : 'UI.Ctl_Execute_Title')}}</el-tag>
            </template>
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
        <el-form ref="form" :model="formData" label-width="70px" :rules="ruleForm">
          <el-row>

            <el-col :span="8">
              <el-form-item :label="$t('UI.Ctl_EquipmentGroup_Title')" prop="EquipmentGroupId">
                <el-select v-model="formData.EquipmentGroupId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')" :disabled="!canEdit">
                  <el-option v-for="item in EquipmentGroupList" :key="item.EquipmentGroupId" :value="item.EquipmentGroupId" :label="item.EquipmentGroupName"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('UI.Ctl_MaintenanceSpcCode')" prop="MaintenanceSpcCode">
                <el-input v-model="formData.MaintenanceSpcCode" style="height: 30px; line-height: 30px;" :placeholder="$t('UI.Ctl_InputText_Title')" :disabled="!canEdit"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('UI.Ctl_MaintenanceSpcName')" prop="MaintenanceSpcName">
                <el-input v-model="formData.MaintenanceSpcName" :placeholder="$t('UI.Ctl_InputText_Title')" :disabled="!canEdit">
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="8">
              <el-form-item :label="$t('UI.Ctl_MaintenanceSpcVersion')" prop="MaintenanceSpcVersion">
                <el-input v-model="formData.MaintenanceSpcVersion" :placeholder="$t('UI.Ctl_InputText_Title')" :disabled="!canEdit">
                </el-input>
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
                <el-table :data="DetailItems" border class="table" ref="multipleTable" header-cell-class-name="table-header" v-if="editVisible" :cell-class-name="tableCellClassName" @cell-click="cellClick">
                  <el-table-column label="零件编码">
                    <template #default="scope">
                      <el-select v-model="scope.row.SparePartsId" filterable clearable @change="
                      SelectProduct( scope.$index,scope.row)
                    " :disabled="!canEdit">
                        <el-option v-for="(item, index) in InventoryList" :key="index" :value="item.SparePartsId" :label="item.SparePartsCode"></el-option>
                      </el-select>
                    </template>
                  </el-table-column>

                  <el-table-column label="零件名称">
                    <template #default="scope">
                      {{scope.row.SparePartsName}}
                    </template>
                  </el-table-column>
                  <!-- <el-table-column label="规格">
                    <template #default="scope">
                      {{scope.row.InventorySpc}}
                    </template>
                  </el-table-column> -->
                  <el-table-column label="备注">
                    <template #default="scope">
                      <el-input v-model="scope.row.Memo"></el-input>
                    </template>
                  </el-table-column>
                  <el-table-column align="center" width="60" v-if="canEdit">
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
              <!-- 右侧 -->
              <el-col :span="12">
                <el-table :data="DetailItems[indexDetail]?DetailItems[indexDetail].EquipmentMaintenanceItem:[]" border class="table" ref="multipleTable" header-cell-class-name="table-header" v-if="editVisible">
                  <el-table-column label="方法">
                    <template #default="scope">
                      <el-input v-model="scope.row.MaintenanceItemMethod"></el-input>
                    </template>
                  </el-table-column>
                  <el-table-column label="内容">
                    <template #default="scope">
                      <el-input v-model="scope.row.MaintenanceItemContent"></el-input>
                    </template>
                  </el-table-column>
                  <el-table-column align="center" width="60" v-if="canEdit&&DetailItems.length>0">
                    <template #header>
                      <el-tooltip content="添加" placement="right">
                        <el-button circle icon="el-icon-plus" @click="addDetailChild()"></el-button>
                      </el-tooltip>
                    </template>
                    <template #default="scope">
                      <el-tooltip :content="$t('UI.Func_Delete_Title')" placement="right">
                        <el-button circle class="itemBtn" icon="el-icon-delete" @click="handleDeleteChild(scope.$index, scope.row)"></el-button>
                      </el-tooltip>
                    </template>
                  </el-table-column>
                </el-table>
              </el-col>
            </el-row>

          </el-tab-pane>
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
  name: "EquipmentMaintenanceSpecification",
  data() {
    return {
      suffix: 'EQP.EquipmentMaintenanceSpecification.',
      indexDetail: 0,
      InventoryList: [],
      dialogLoading: false,
      OrderProcessingRecord: [],
      DetailItems: [],
      EquipmentGroupList: [],
      canEdit: false, //是否可编辑
      loading: false,
      optionData0: [
        {
          label: "名称",
          value: "MaintenanceSpcName"
        },
        {
          label: "编码",
          value: "MaintenanceSpcCode"
        }
      ],
      edit_loading: false, //防止重复提交
      dialogName: "维保规格书",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "MaintenanceSpcName",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      ruleForm: {
        EquipmentGroupId: [
          { required: true, message: "请选择设备组", trigger: "change" }
        ],
        MaintenanceSpcCode: [
          { required: true, message: "请输入编码", trigger: "change" }
        ],
        MaintenanceSpcName: [
          { required: true, message: "请输入名称", trigger: "change" }
        ],
        MaintenanceSpcVersion: [
          { required: true, message: "请输入版本", trigger: "change" }
        ]
      },
      editVisible: false,
      TotalCount: 0,
      formData: {}
    };
  },
  created() { },
  mounted() {
    this.getData();
    this.InitEquipmentGroupList();
    this.InitInventoryList()
  },
  methods: {
    //产品
    InitInventoryList: function () {
      var doc = this;
      return new Promise((resolve, reject) => {
        var url = "/api/Spareparts/GetList";
        var sortFilter = {};
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            doc.InventoryList = JSON.parse(res.data).Collection;
            resolve();
          } else {
            reject();
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    EditVisiable(row) {
      if (row.MaintenanceSpcStatus == '100') return true;
      else return false;
    },
    DeleteVisiable(row) {
      if (row.MaintenanceSpcStatus == '100') return true;
      else return false;
    },
    CheckVisiable(row) {
      if (row.MaintenanceSpcStatus == '100') return true;
      else return false;
    },
    UnCheckVisiable(row) {
      if (row.MaintenanceSpcStatus == '200') return true;
      else return false;
    },
    tableCellClassName({ row, column, rowIndex, columnIndex }) {
      //注意这里是解构
      //利用单元格的 className 的回调方法，给行列索引赋值
      row.index = rowIndex;
      column.index = columnIndex;
    },
    cellClick(row, column, cell, event) {
      this.indexDetail = row.index
    },
    addDetail: function () {
      var d = {
        "SparePartsId": "",
        "SparePartsCode": "",
        "SparePartsName": "",
        "Memo": "",
        EquipmentMaintenanceItem: []
      };
      this.DetailItems.push(d);
    },
    addDetailChild() {
      let d = {
        MaintenanceItemMethod: "",
        MaintenanceItemContent: "",
        Memo: ""
      }
      this.DetailItems[this.indexDetail].EquipmentMaintenanceItem.push(d);
    },
    // 删除操作
    handleDelete(index, r) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.DetailItems.splice(index, 1);
        if (index == doc.indexDetail) {
          doc.indexDetail = 0
        }
      });
    },
    handleDeleteChild(index) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.DetailItems[doc.indexDetail].EquipmentMaintenanceItem.splice(index, 1);

      });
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
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.getData();
    },

    //选择数据类型
    SelectProduct(index, row) {
      this.DetailItems[index].InventoryName = ""
      this.DetailItems[index].InventorySpc = ""
      this.DetailItems[index].InventoryCode = ""

      this.InventoryList.forEach(item => {
        if (item.SparePartsId == row.SparePartsId) {
          this.DetailItems[index].SparePartsName = item.SparePartsName
          // this.DetailItems[index].InventorySpc = item.InventorySpc
          this.DetailItems[index].SparePartsCode = item.SparePartsCode

        }
      })

    },
    getData() {
      //查询条件
      let v1 = this.searchData.optionValue;
      let v2 = this.$refs.newOptionInput1.inputSearch;
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      var sortFilter = {
        sortConditions: [{ FieldName: "EquipmentMaintenanceSpecificationId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.MaintenanceSpcName && this.searchData.MaintenanceSpcName != "") {
        filters.push({
          FieldName: "MaintenanceSpcName",
          FieldValues: [this.searchData.MaintenanceSpcName],
          Operator: "Contains"
        });
      }
      if (
        this.searchData.MaintenanceSpcCode &&
        this.searchData.MaintenanceSpcCode != ""
      ) {
        filters.push({
          FieldName: "MaintenanceSpcCode",
          FieldValues: [this.searchData.MaintenanceSpcCode],
          Operator: "Contains"
        });
      }

      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/EquipmentMaintenanceSpecification/GetList", JSON.stringify(sortFilter))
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
        var url = "/api/EquipmentMaintenanceSpecification/DeleteById";
        doc.$http.get(url, { id: row.EquipmentMaintenanceSpecificationId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"));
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

    // 保存编辑
    saveEdit() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          let doc = this;
          if (doc.DetailItems.length > 0) {
            for (let i = 0; i < doc.DetailItems.length; i++) {
              if (!doc.DetailItems[i].SparePartsId) {
                this.$message.warning("请选择零件编码")
                return
              }
            }
          }
          let url1 = doc.formData.EquipmentMaintenanceSpecificationId
            ? "/api/EquipmentMaintenanceSpecification/Update"
            : "/api/EquipmentMaintenanceSpecification/Create";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          doc.formData.HandleUserId = this.$store.state.UserId;
          doc.formData.HandleDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss");
          // doc.formData.LastUpdateUserName = this.$store.state.UserName;
          // doc.formData.LastUpdateDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss");
          doc.formData.EquipmentMaintenanceComponent = doc.DetailItems;
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.editVisible = false;
              if (!doc.formData.EquipmentMaintenanceSpecificationId) {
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
      this.editVisible = true;
      this.edit_loading = false
      this.activeName = "first";
      this.$forceUpdate();
      this.DetailItems = []
      this.formData = {
        MaintenanceSpcStatus: "",
        Memo: '',
      };

      this.$nextTick(function () {
        this.$refs["form"].resetFields();
      });
    },

    //详情展示
    show(index, row) {
      this.canEdit = false;
      this.getById(row)

    },
    handleEdit(index, row) {
      this.canEdit = true;
      this.DetailItems = []
      this.getById(row)

    },

    //审核
    check: function (index, row) {
      var doc = this;
      if (row.HandlerId == undefined || row.HandlerId == null || row.HandlerId == '0') {
        doc.$confirmCheckMsg(function () {
          var url = '/api/EquipmentMaintenanceSpecification/Check';
          doc.$http.get(url, { "id": row.EquipmentMaintenanceSpecificationId, "handlerId": doc.$store.state.UserId }).then(res => {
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
      if (row.MaintenanceSpcStatus == undefined || row.MaintenanceSpcStatus == null || row.MaintenanceSpcStatus == '') {
        doc.$message.warning(this.$t("UI.Msg_NoNeedCheck"));
      } else {
        doc.$confirmUnCheckMsg(function () {
          var url = '/api/EquipmentMaintenanceSpecification/UnCheck';
          doc.$http.get(url, { "id": row.EquipmentMaintenanceSpecificationId, "unhandlerId": doc.$store.state.UserId }).then(res => {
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
      this.editVisible = true;
      this.edit_loading = false
      this.dialogLoading = true
      var doc = this;
      doc.DetailItems = [];
      var url = '/api/EquipmentMaintenanceSpecification/GetById';
      this.$http.get(url, { "id": row.EquipmentMaintenanceSpecificationId }).then(res => {
        this.dialogLoading = false
        if (res.status == 200) {
          doc.formData = JSON.parse(res.data);
          // doc.GetOrderProcessingRecord(doc.formData.EquipmentMaintenanceSpecificationId);
          doc.DetailItems = JSON.parse(res.data).EquipmentMaintenanceComponent;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },

    GetOrderProcessingRecord(EquipmentMaintenanceSpecificationId) {
      var doc = this;
      var url = '/api/OrderProcessingRecord/GetList';
      var sortFilter = {
        sortConditions: [{ FieldName: "OperationDateTime", Operator: "DESC" }],
      };
      var filters = [];
      filters.push({ FieldName: 'OrderId', FieldValues: [EquipmentMaintenanceSpecificationId], Operator: 'Equals' });
      filters.push({ FieldName: 'OrderType', FieldValues: ['EquipmentMaintenanceSpecification'], Operator: 'Equals' })
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.OrderProcessingRecord = JSON.parse(res.data).Collection;
        }
      });
    },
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
}
</style>
