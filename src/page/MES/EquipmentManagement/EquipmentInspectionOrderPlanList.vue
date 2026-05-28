<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <newOption v-model="searchData.EquipmentGroupId" :placeholder="$t('UI.设备组')" :optionData="EquipmentGroupList" value="EquipmentGroupId" label="EquipmentGroupName" @changeSelect="changeDate"></newOption>
            </div>
            <div class="t-search-out2">
              <el-date-picker v-model="searchData.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.点检计划开始日期')" :end-placeholder="$t('UI.点检计划结束日期')" @change="changeDate">
              </el-date-picker>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{ height: isComponent?$store.state.maxTableHeight - 40+'px':$store.state.maxTableHeight + 'px' }">
        <el-table :height="isComponent?$store.state.maxTableHeight - 40:$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="OrderNO" :label="$t('UI.点检计划单号')">
          </el-table-column>
          <el-table-column prop="OrderDate" :formatter="DateTimeFormat" :label="$t('UI.点检计划日期')">
          </el-table-column>
          <el-table-column prop="EquipmentGroupName" :label="$t('UI.设备组')">
          </el-table-column>
          <el-table-column prop="EquipmentInspectionSpecificationName" :label="$t('UI.点检规格书')">
          </el-table-column>
          <el-table-column prop="Memo" :label="$t('UI.备注')">
          </el-table-column>
          <el-table-column :label="$t('UI.点检结果')">
            <template #default="scope">
              <div class="InspectionResult">
                <div class="InspectionResultItem" :style="{background:item.status==-1?'#cfcfcf':item.status==2?'#06c406':item.status==1?'red':'none'}" v-for="(item,index) in scope.row.EquipmentInspectionOrder" :key="index"></div>
              </div>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" fixed="right" width="80" align="center">
            <template #default="scope">
              <el-popover placement="left" trigger="hover" width="200">
                <el-tooltip :content="$t('UI.查看')" placement="top">
                  <el-button circle class="itemBtn" icon="el-icon-view" @click="show(scope.$index, scope.row)"></el-button>
                </el-tooltip>
                <el-tooltip :content="$t('UI.编辑')" placement="top">
                  <el-button :disabled="DisabledBtn(suffix+'Edit')" circle class="itemBtn" icon="el-icon-edit" v-show="EditVisiable(scope.row)" @click="handleEdit(scope.$index, scope.row)"></el-button>
                </el-tooltip>
                <el-tooltip :content="$t('UI.删除')" placement="top">
                  <el-button :disabled="DisabledBtn(suffix+'Delete')" circle class="itemBtn" icon="el-icon-delete" v-show="DeleteVisiable(scope.row)" @click.prevent="deleteRow(scope.$index, scope.row)"></el-button>
                </el-tooltip>
                <template #reference>
                  <div class="table-set-btn">
                    <el-button icon="el-icon-setting" type="text" style="fontSize:16px;"></el-button>
                  </div>
                </template>
              </el-popover>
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
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm" v-loading="dialogLoading">
        <el-row>
          <el-col :span="8">
            <el-form-item :label="$t('UI.点检计划单号') + ':'" prop="OrderNO">
              <el-input v-model="formData.OrderNO" style="height: 30px; line-height:30px;" :placeholder="$t('UI.输入文本')" disabled></el-input>
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item :label="$t('UI.设备组') + ':'" prop="EquipmentGroupId">
              <el-select @change="changeEquipmentGroup(formData.EquipmentGroupId)" v-model="formData.EquipmentGroupId" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit">
                <el-option v-for="item in EquipmentGroupList" :value="item.EquipmentGroupId" :key="item.EquipmentGroupId" :label="item.EquipmentGroupCode+'    '+item.EquipmentGroupName">
                  <span style="float: left">{{ item.EquipmentGroupCode }}</span>
                  <span style="float: right; color: #8492a6; font-size: 13px">{{ item.EquipmentGroupName }}</span>
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.点检规格书') + ':'" prop="EquipmentInspectionSpecificationId">
              <el-select v-model="formData.EquipmentInspectionSpecificationId" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit">
                <el-option v-for="item in InspectionSpcList" :value="item.EquipmentInspectionSpecificationId" :key="item.EquipmentInspectionSpecificationId" :label="item.InspectionSpcName">
                  <span style="float: left;">{{ item.InspectionSpcName }}</span>
                  <span style="float: right; color: #8492a6; font-size: 13px; margin-left: 20px" v-show="item.IsDefault">{{ $t('UI.默认') }}</span>
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <el-form-item :label="$t('UI.点检计划日期') + ':'" prop="OrderDate">
              <el-date-picker :disabled="!canEdit" v-model="formData.OrderDate" type="date" :placeholder="$t('UI.输入日期')" value-format="YYYY-MM-DD" format="YYYY-MM-DD">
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
export default {
  name: "EquipmentInspectionPlanOrder",
  data() {
    return {
      suffix: 'Equipment:EquipmentInspectionOrderPlan:',
      WorkCenterIDValue: '',
      resetCode: true,
      code0: "",
      InspectionSpcList: [],
      EquipmentList: [],
      ParamDataTypeList: [this.$t('UI.布尔'), this.$t('UI.数值'), this.$t('UI.范围'), this.$t('UI.枚举'), this.$t('UI.字符串')],
      OrderProcessingRecord: [],
      DetailItems: [],
      canEdit: false, //是否可编辑
      loading: false,
      dialogLoading: false,
      edit_loading: false, //防止重复提交
      dialogName: this.$t('UI.点检计划单'),
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        DataRangeList: [],
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      ruleForm: {
        EquipmentGroupId: [
          { required: true, message: this.$t('UI.请选择设备组'), trigger: "change" }
        ],
        OrderNO: [
          { required: true, message: this.$t('UI.请填写点检计划单号'), trigger: "change" }
        ],
        EquipmentInspectionSpecificationId: [
          { required: true, message: this.$t('UI.请选择点检规格书'), trigger: "change" }
        ],
        OrderDate: [
          { required: true, message: this.$t('UI.请选择点检计划日期'), trigger: "change" }
        ]
      },
      editVisible: false,
      TotalCount: 0,
      formData: {}
    };
  },
  props: ['isComponent', 'EquipmentGroupList', 'WorkCenterId'],
  created() { },
  mounted() {
    this.WorkCenterIDValue = this.WorkCenterId
    let data0 = this.$moment()
      .add(-15, "days")
      .format("YYYY-MM-DD");
    let data1 = this.$moment()
      .add(15, "days")
      .format("YYYY-MM-DD");
    this.searchData.DataRangeList = [data0, data1];
    this.getData();
    // this.InitEquipmentGroupList();
  },
  methods: {
    changeEquipmentGroup(EquipmentGroupId, type) {
      if (type != 'show' && this.formData.EquipmentInspectionSpecificationId) {
        this.formData.EquipmentInspectionSpecificationId = ""
      }
      this.InspectionSpcList = []
      if (EquipmentGroupId != "") {
        this.InitInspectionSpcList(EquipmentGroupId)
      }
    },
    EditVisiable(row) {
      if (row.InspectionPlanOrderStatus == '100') return true;
      else return false;
    },
    DeleteVisiable(row) {
      if (row.InspectionPlanOrderStatus == '100') return true;
      else return false;
    },

    InitInspectionSpcList: function (Groupid, type) {
      var doc = this;
      var url = '/api/EquipmentInspectionSpecification/GetList';
      var sortFilter = {}
      var filters = [];
      filters.push({ FieldName: 'InspectionSpcStatus', FieldValues: ["200"], Operator: 'Equals' });
      filters.push({ FieldName: 'EquipmentGroupId', FieldValues: [Groupid], Operator: 'Equals' });
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            resolve();
            doc.InspectionSpcList = JSON.parse(res.data).Collection;
            if (type != "show") {
              doc.InspectionSpcList.forEach(a => {
                if (a.IsDefault) {
                  this.formData.EquipmentInspectionSpecificationId = a.EquipmentInspectionSpecificationId
                }
              })
            }
          } else {
            reject();
            doc.$message.error(doc.resMessage(res));
          }
        });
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

    getData() {
      //查询条件

      var sortFilter = {
        sortConditions: [{ FieldName: "EquipmentInspectionPlanOrderId", Operator: "DESC" }],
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
      if (this.searchData.EquipmentGroupId && this.searchData.EquipmentGroupId != "") {
        filters.push({
          FieldName: "EquipmentGroupId",
          FieldValues: [this.searchData.EquipmentGroupId],
          Operator: "Equals"
        });
      }
      // filters.push({
      //   FieldName: "WorkCenterId",
      //   FieldValues: [this.WorkCenterIDValue],
      //   Operator: "Equals"
      // });
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/EquipmentInspectionPlanOrder/GetList", JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.TotalCount = result.TotalCount;
            this.tableData = result.Collection;
            this.tableData.forEach(a => {
              let EquipmentInspectionOrder = a.EquipmentInspectionOrder
              EquipmentInspectionOrder.forEach(b => {
                let EquipmentInspectionOrderDetail = b.EquipmentInspectionOrderDetail
                if (EquipmentInspectionOrderDetail.length == 0) {//未做点检单
                  b.status = -1
                } else {
                  let r = true
                  EquipmentInspectionOrderDetail.forEach(c => {
                    if (c.ParameterValue != "√") {
                      r = false
                    }
                  })
                  if (r) {
                    b.status = 2//结果全部是√
                  } else {
                    b.status = 1//结果又不是√的
                  }
                }


              })
              if (a.Equipment.length > EquipmentInspectionOrder.length) {
                let num = a.Equipment.length - EquipmentInspectionOrder.length
                for (let i = 0; i < num; i++) {
                  EquipmentInspectionOrder.push({ status: -1 })
                }
              }
            })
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
        var url = "/api/EquipmentInspectionPlanOrder/DeleteById";
        doc.$http.get(url, { id: row.EquipmentInspectionPlanOrderId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData();
            doc.$emit("updateList")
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
          let url1 = "/api/EquipmentInspectionPlanOrder/Update"
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          doc.formData.OperatorId = this.$store.state.UserId;
          doc.formData.OperationDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss");
          doc.formData.LastUpdateUserName = this.$store.state.UserName;
          doc.formData.LastUpdateDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss");
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              if (!doc.formData.EquipmentInspectionPlanOrderId) {
                doc.searchData.PageIndex = 1;
              }
              doc.getData();
              doc.$emit("updateList")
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

    //详情展示
    show(index, row) {
      this.canEdit = false;
      this.getById(row)

    },
    handleEdit(index, row) {
      this.canEdit = true;
      this.getById(row)
    },

    getById(row) {
      this.editVisible = true;
      this.edit_loading = false
      this.dialogLoading = true
      var doc = this;
      doc.DetailItems = [];
      var url = '/api/EquipmentInspectionPlanOrder/GetById';
      this.$http.get(url, { "id": row.EquipmentInspectionPlanOrderId }).then(res => {
        if (res.status == 200) {
          doc.formData = JSON.parse(res.data);
          doc.InitInspectionSpcList(doc.formData.EquipmentGroupId, 'show').then(() => {
            doc.dialogLoading = false
          })
        } else {
          doc.dialogLoading = false
          doc.$message.error(doc.resMessage(res));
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
  padding-top: 0;
}
.InspectionResult {
  display: flex;
}
.InspectionResultItem {
  width: 10px;
  height: 20px;
  border: 1px solid #fff;
}
</style>
