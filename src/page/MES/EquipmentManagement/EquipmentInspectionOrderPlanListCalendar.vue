<template>
  <div>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加计划') }}</el-button>
          <span style="margin:0 15px;color:#999">|</span>
          <el-button :type="showType == 'chart' ? 'primary' : 'default'" @click="setShowType('chart')">
            <el-icon>
              <Calendar />
            </el-icon><span>{{ $t('UI.日历视图') }}</span>
          </el-button>
          <el-button icon="el-icon-notebook" :type="showType == 'list' ? 'primary' : 'default'" @click="setShowType('list')">{{ $t('UI.列表视图') }}</el-button>
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-calendar v-show="showType=='chart'" v-loading="loading">
          <template #dateCell="{data}">
            <div @click="showList(data.day)" :class="dateAll.indexOf(data.day)>-1?'calendar-cell':''">
              {{data.day.split('-').slice(1).join('-')}}
              <div style="max-height:38px;overflow:hidden;margin-top:10px">
                <div v-for="(item,index) in tableData" :key="index">
                  <span v-if="item.date==data.day">
                    <el-tag type="danger" class="device">{{item.EquipmentGroupName}}</el-tag>
                  </span>
                </div>
              </div>
              <div class="detail" v-if="dateAll.indexOf(data.day)>-1">
              </div>
            </div>

          </template>
        </el-calendar>
        <div v-show="showType=='list'">
          <EquipmentInspectionOrderPlanList ref="EquipmentInspectionOrder" :isComponent="true" :EquipmentGroupList="EquipmentGroupList" :WorkCenterId="WorkCenterId" @updateList="toUpdateList"></EquipmentInspectionOrderPlanList>
        </div>
      </div>
    </div>

    <!-- 详细弹出框 -->
    <el-dialog class="dialog-medium" :append-to-body="false" :title="$t('UI.点检计划列表')" v-model="showVisible" :close-on-click-modal="false">
      <div v-loading="dialogLoading">
        <el-table :data="dialogDetailItems" border class="table" ref="multipleTable" header-cell-class-name="table-header" v-if="showVisible">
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
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-medium" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row>
          <!-- <el-col :span="8">
            <el-form-item :label="$t('UI.点检单号')+':'" prop="InspectionOrderNO">
              <el-input v-model="formData.InspectionOrderNO" style="height: 30px; line-height:30px;" :placeholder="$t('UI.输入文本')" disabled></el-input>
            </el-form-item>
          </el-col> -->
          <el-col :span="8" v-if="IsEditDialog">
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
          <el-col :span="8" v-if="IsEditDialog">
            <el-form-item :label="$t('UI.点检计划日期') + ':'" prop="OrderDate">
              <el-date-picker v-model="formData.OrderDate" type="date" format="YYYY-MM-DD" value-format="YYYY-MM-DD" :placeholder="$t('UI.输入日期')" :disabled="!canEdit">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.备注')+':'">
              <el-input :disabled="!canEdit" v-model="formData.Memo" type="textarea" autosize :placeholder="$t('UI.输入备注')">
              </el-input>
            </el-form-item>
          </el-col>
          <!-- <el-row style="margin-bottom:20px;margin-top:10px;padding-left:28px">
          <el-button :disabled="!canEdit" :type="setPlanType == 1? 'primary' : 'default'" @click="choosePlanType(1)">标准</el-button>
          <el-button :disabled="!canEdit" :type="setPlanType == 2? 'primary' : 'default'" @click="choosePlanType(2)">周</el-button>
          <el-button :disabled="!canEdit" :type="setPlanType == 3? 'primary' : 'default'" @click="choosePlanType(3)">月</el-button>
          <el-button :disabled="!canEdit" :type="setPlanType == 4? 'primary' : 'default'" @click="choosePlanType(4)">季</el-button>
          <el-button :disabled="!canEdit" :type="setPlanType == 5? 'primary' : 'default'" @click="choosePlanType(5)">自定义</el-button>
        </el-row> -->
          <el-col :span="8" v-if="setPlanType == 1&&!IsEditDialog">
            <el-form-item :label="$t('UI.点检计划日期') + ':'" prop="OrderDate">
              <el-date-picker :disabled="!canEdit" v-model="formData.OrderDate" type="date" :placeholder="$t('UI.输入日期')" value-format="YYYY-MM-DD" format="YYYY-MM-DD">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8" v-if="setPlanType != 1&&!IsEditDialog">
            <el-form-item :label="$t('UI.开始日期') + ':'" prop="StartDateTime">
              <el-date-picker v-model="formData.StartDateTime" type="date" format="YYYY-MM-DD" value-format="YYYY-MM-DD" :placeholder="$t('UI.输入日期')" :disabled="!canEdit">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8" v-if="setPlanType != 1&&!IsEditDialog">
            <el-form-item label="跨度(天):" prop="Days">
              <el-input-number v-model="formData.Days" style="height:30px;line-height:30px;width:100%" :placeholder="$t('UI.输入数字')" :disabled="!canEdit" :min="0"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="8" v-if="setPlanType != 1&&!IsEditDialog">
            <el-form-item label="周期(次):" prop="Cycle">
              <el-input-number v-model="formData.Cycle" style="height:30px;line-height:30px;width:100%" :placeholder="$t('UI.输入数字')" :disabled="!canEdit" :min="0"></el-input-number>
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
import EquipmentInspectionOrderPlanList from "./EquipmentInspectionOrderPlanList"
export default {
  name: 'EquipmentInspectionOrderPlanListCalendar',
  data() {
    return {
      suffix: 'Equipment:EquipmentInspectionOrderPlan:',
      WorkCenterIDValue: '',
      showType: "chart",
      setPlanType: 5,
      dialogDetailItems: [],
      dateAll: [],
      showVisible: false,
      tableData: [],
      loading: false,

      InspectionSpcList: [],
      EquipmentGroupList: [],
      ParamDataTypeList: [this.$t('UI.布尔'), this.$t('UI.数值'), this.$t('UI.范围'), this.$t('UI.枚举'), this.$t('UI.字符串')],
      OrderProcessingRecord: [],
      DetailItems: [],
      canEdit: false, //是否可编辑

      edit_loading: false, //防止重复提交
      dialogName: this.$t('UI.点检计划'),
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        DataRangeList: [],
        PageIndex: 1,
        PageSize: 20
      },
      ruleForm: {
        EquipmentGroupId: [
          { required: true, message: this.$t('UI.请选择设备组'), trigger: "change" }
        ],
        EquipmentInspectionSpecificationId: [
          { required: true, message: this.$t('UI.请选择点检规格书'), trigger: "change" }
        ],
        OrderDate: [
          { required: true, message: this.$t('UI.请选择点检计划日期'), trigger: "change" }
        ],
        StartDateTime: [
          { required: true, message: this.$t('UI.请选择开始日期'), trigger: "change" }
        ]
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      IsEditDialog: false,
      showDay: ""
    }
  },
  created() { },
  computed: {},
  props: ["WorkCenterId"],
  components: { EquipmentInspectionOrderPlanList },
  mounted() {
    this.WorkCenterIDValue = this.WorkCenterId
    this.getData()
    this.InitEquipmentGroupList();
  },
  methods: {
    EditVisiable(row) {
      if (row.InspectionPlanOrderStatus == '100') return true;
      else return false;
    },
    DeleteVisiable(row) {
      if (row.InspectionPlanOrderStatus == '100') return true;
      else return false;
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
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = "/api/EquipmentInspectionPlanOrder/DeleteById";
        doc.$http.get(url, { id: row.EquipmentInspectionPlanOrderId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.getData().then(e => {
              doc.showList()
            })
            doc.$refs.EquipmentInspectionOrder.getData()
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    getById(row) {
      this.IsEditDialog = true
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
    toUpdateList() {
      this.getData()
    },
    //点击图标或列表
    setShowType(type) {
      this.showType = type;
    },
    choosePlanType(n) {
      this.setPlanType = n
      if (n == 2) {
        this.formData.Days = 7
      }
      if (n == 3) {
        this.formData.Days = 30
      }
      if (n == 4) {
        this.formData.Days = 90
      }
      if (n == 5) {
        this.formData.Days = 0
      }
    },
    showList(day) {
      if (!day) {
        day = this.showDay
      }
      this.showDay = day
      if (this.dateAll.indexOf(day) <= -1) {
        this.dialogDetailItems = []
        return
      }
      this.showVisible = true
      this.dialogDetailItems = []
      this.tableData.forEach(item => {
        if (item.date == day) {
          this.dialogDetailItems.push(item)
        }
      })
    },
    getData() {
      this.loading = true;
      this.dateAll = [];
      var filter = [];
      // filter.push({
      //   FieldName: "WorkCenterId",
      //   Value: this.WorkCenterIDValue,
      //   Operator: "Equals"
      // });
      return new Promise(resolve => {
        this.$http
          .post("/api/EquipmentInspectionPlanOrder/GetList", JSON.stringify({}))
          .then(res => {
            this.loading = false;
            if (res.status == 200) {
              let result = JSON.parse(res.data).Collection;
              this.tableData = result

              this.tableData.forEach(a => {
                a.date = this.$moment(a.OrderDate).format("YYYY-MM-DD")
                this.dateAll.push(a.date)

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
              resolve()
            } else {
              let str = this.resMessage(res);
              this.$message.error(str);
            }
          })
          .catch(e => {
            this.loading = false;
          });
      })

    },

    //添加
    handleAdd() {
      this.IsEditDialog = false
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false
      this.InspectionSpcList = []
      this.DetailItems = []
      this.activeName = "first";
      this.$forceUpdate();
      this.formData = {
        Memo: '',
        Days: 0,
        Cycle: 1
      };
      this.$nextTick(function () {
        this.$refs["form"].resetFields();
      });
    },

    // 保存编辑
    saveEdit() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = this.IsEditDialog ? "/api/EquipmentInspectionPlanOrder/Update" : "/api/EquipmentInspectionPlanOrder/CreateList";
          doc.formData.OperatorId = this.$store.state.UserId;
          doc.formData.OperationDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss");
          doc.formData.LastUpdateUserName = this.$store.state.UserName;
          doc.formData.LastUpdateDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss");
          let json = []
          if (doc.setPlanType == 1) {
            json.push(doc.formData)
          } else {
            for (var i = 0; i < doc.formData.Cycle; i++) {
              doc.formData.OrderDate = this.$moment(doc.formData.StartDateTime).add(i * doc.formData.Days, 'days').format("YYYY-MM-DD");
              json.push(JSON.parse(JSON.stringify(doc.formData)))
            }
          }
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          let data = this.IsEditDialog ? JSON.stringify(doc.formData) : JSON.stringify(json)
          this.$http.post(url1, data).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              doc.getData().then(e => {
                if (this.IsEditDialog) {
                  doc.showList()

                }
              })
              doc.$refs.EquipmentInspectionOrder.getData()
            } else {
              doc.edit_loading = false
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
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
    InitInspectionSpcList: function (Groupid) {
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
            doc.InspectionSpcList = JSON.parse(res.data).Collection;
            doc.InspectionSpcList.forEach(a => {
              if (a.IsDefault) {
                this.formData.EquipmentInspectionSpecificationId = a.EquipmentInspectionSpecificationId
              }
            })
          } else {
            doc.$message.error(doc.resMessage(res));
          }
          resolve()
        });
      })

    },
    InitEquipmentGroupList: function () {
      var doc = this;
      var url = '/api/EquipmentGroup/GetList';
      var filter = [];
      // filter.push({
      //   FieldName: "WorkCenterId",
      //   Value: this.WorkCenterIDValue,
      //   Operator: "Equals"
      // });
      this.$http.post(url, JSON.stringify({})).then(res => {
        if (res.status == 200) {
          doc.EquipmentGroupList = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    changeEquipmentGroup(EquipmentGroupId, type) {
      if (type != 'show' && this.formData.EquipmentInspectionSpecificationId) {
        this.formData.EquipmentInspectionSpecificationId = ""
      }
      this.InspectionSpcList = []
      if (EquipmentGroupId != "") {
        this.InitInspectionSpcList(EquipmentGroupId)
      }
    },
  },
}
</script>
<style scoped>
.device {
  color: #f24246;
  float: left;
  margin: 2px;
  height: 16px;
  line-height: 16px;
}

.detail {
  position: absolute;
  right: 10px;
  top: 12px;
  font-size: 12px;
  height: 12px;
  clear: both;
  width: 35px;
  max-width: 100%;
  text-overflow: ellipsis;
  overflow: hidden;
  color: #ffffff;
  box-sizing: border-box;
  border-radius: 3px;
  text-align: center;
  margin-left: 2px;
  background-image: url(../../../assets/img/calendar-more.png);
  background-position: center;
  background-repeat: no-repeat;
}
.container,
.table-main >>> .container {
  border: none;
  padding: 0;
}
.InspectionResult {
  display: flex;
}
.InspectionResultItem {
  width: 10px;
  height: 20px;
  border: 1px solid #fff;
}
>>> .el-calendar-table .el-calendar-day {
  cursor: not-allowed;
  position: relative;
}
.calendar-cell {
  cursor: pointer;
  height: 100%;
}
</style>

