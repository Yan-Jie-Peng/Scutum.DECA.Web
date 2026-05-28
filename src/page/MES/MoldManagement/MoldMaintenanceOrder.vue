<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{$t('UI.添加')}}</el-button>
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <newOption v-model="searchData.MoldId" :placeholder="$t('UI.模具')" filterable value="MoldId" label="MoldName" :optionData="MoldList"></newOption>
            </div>
            <div class="t-search-out2">
              <newOption v-model="searchData.MoldMaintenanceSpecId" :placeholder="$t('UI.保养规程')" filterable value="MoldMaintenanceSpecId" label="MoldMaintenanceName" :optionData="MoldMaintenanceSpecList"></newOption>
            </div>
            <div class="t-search-out2">
              <el-date-picker style="width:300px" v-model="searchData.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" :clearable="true">
              </el-date-picker>
            </div>

            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="100px">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="OrderNO" :label="$t('UI.保养单号')">
          </el-table-column>
          <el-table-column prop="OrderStatus" :label="$t('UI.单据状态')" width="80">
            <template #default="{row}">
              <el-tag v-if="row.OrderStatus=='100'" type="success">{{ $t('UI.新建') }}</el-tag>
              <el-tag v-if="row.OrderStatus=='200'" type="warning">{{ $t('UI.审核') }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="MoldName" :label="$t('UI.模具')">
          </el-table-column>
          <el-table-column prop="MoldMaintenanceSpecName" :label="$t('UI.保养规程')">
          </el-table-column>
          <el-table-column prop="OrderDate" :label="$t('UI.保养单日期')" :formatter="DateTimeFormat">
          </el-table-column>
          <el-table-column prop="HandleUserName" :label="$t('UI.操作人')">
          </el-table-column>
          <el-table-column prop="HandleDateTime" :label="$t('UI.操作日期')" :formatter="DateTimeFormatHMS">
          </el-table-column>
          <el-table-column prop="AuditUserName" :label="$t('UI.审核人')">
          </el-table-column>
          <el-table-column prop="AuditDateTime" :label="$t('UI.审核时间')" :formatter="DateTimeFormatHM" width="140px">
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="70" fixed="right" align="center">
            <template #default="{row,$index}">
              <el-tooltip placement="left" effect="light">
                <template #content>
                  <el-button text class="main-operation-button" @click="handleShow($index, row)" :disabled="DisabledBtn(suffix+'View')">{{$t('UI.查看')}}</el-button>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                    {{$t('UI.编辑')}}</el-button>
                  <el-button text class="main-operation-button" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">
                    {{$t('UI.删除')}}</el-button>
                  <el-button text class="main-operation-button" v-show="CheckVisiable(row)" @click="check(row.MoldMaintenanceOrderId)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.审核') }}</el-button>
                  <el-button text class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck(row.MoldMaintenanceOrderId)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.撤审') }}</el-button>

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
    <el-dialog class="dialog-small" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="120px" :rules="ruleForm" v-loading="dialogLoading">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.保养单号')" prop="OrderNO">
              <el-input v-model="formData.OrderNO" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.模具')" prop="MoldId">
              <el-input :placeholder="$t('UI.请选择')" v-model="formData.MoldName" readonly :disabled="!canEdit">
                <template #append>
                  <el-button @click="showProduct" icon="el-icon-search"></el-button>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.保养单日期')" prop="OrderDate">
              <el-date-picker v-model="formData.OrderDate" type="date" format="YYYY-MM-DD" value-format="YYYY-MM-DD" :placeholder="$t('UI.输入日期')" :disabled="!canEdit">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.保养规程')" prop="MoldMaintenanceSpecId">
              <el-select :placeholder="$t('UI.请选择')" v-model="formData.MoldMaintenanceSpecId" clearable @change="changeMoldMaintenanceSpec" :disabled="!canEdit">
                <el-option v-for="(item) in MoldMaintenanceSpecList" :key="item.MoldMaintenanceSpecId" :value="item.MoldMaintenanceSpecId" :label="item.MoldMaintenanceName">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs v-model="activeNameDtl">
        <!-- 工单详情 -->
        <el-tab-pane :label="$t('UI.明细')" name="detail">
          <el-table :data="formData.MoldMaintenanceOrderDetail" ref="demoTable" :empty-text="$t('UI.没有数据')">
            <el-table-column prop="MaintenanceItemName" :label="$t('UI.保养项目')" align="center" width="200px">
            </el-table-column>
            <el-table-column prop="IsRequired" :label="$t('UI.是否必填')" width="100px">
              <template #default="scope">
                <el-switch v-model="scope.row.IsRequired" disabled></el-switch>
              </template>
            </el-table-column>
            <el-table-column prop="MoldMaintenanceValue" :label="$t('UI.保养结果')">
              <template #header>{{ $t('UI.保养结果') }}</template>
              <template #default="scope">
                <div>
                  <el-input v-model="scope.row.MoldMaintenanceValue" :disabled="!canEdit">
                  </el-input>
                  <!-- <span v-show="scope.row.ValueTypeName=='Boolean'">{{scope.row.MoldMaintenanceValue=='0'?'否':'是'}}</span>
                  <span v-show="scope.row.ValueTypeName!='Boolean'">{{scope.row.MoldMaintenanceValue}}</span> -->
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="Memo" :label="$t('UI.备注')">
              <template #default="scope">
                <el-input v-model="scope.row.Memo" :disabled="!canEdit">
                </el-input>
              </template>
            </el-table-column>
            <!-- <el-table-column align="center" width="100" fixed="right">
              <template #header>
                <el-tooltip content="添加" placement="right">
                  <el-button circle icon="el-icon-plus" @click="addDetail()"></el-button>
                </el-tooltip>
              </template>
              <template #default="scope">
                <el-tooltip :content="$t('UI.删除')" placement="right">
                  <el-button circle class="itemBtn" icon="el-icon-delete" @click="handleDelete(scope.$index, scope.row)"></el-button>
                </el-tooltip>
              </template>
            </el-table-column> -->
          </el-table>
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>

    <dialogMold v-model:visible="visibleMold" @setMold="
    setMold"></dialogMold>
  </div>
</template>
<script>
export default {
  name: "MoldMaintenanceOrder",
  data() {
    return {
      suffix: 'MLD.MoldMaintenanceOrder.',
      visibleMold: false,
      MoldList: [],
      dialogLoading: false,
      ValueTypeList: [

      ],

      canEdit: false, //是否可编辑
      loading: false,
      MaintenanceItemList: [],
      optionData0: [
        {
          label: this.$t('UI.名称'),
          value: "MoldMaintenanceSpecName"
        }
      ],
      ProductList: [],
      MemberId: "",
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "MoldMaintenanceSpecName",
        DataRangeList: [],
        PageIndex: 1,
        PageSize: 20
      },
      rolePageIndex: 1,
      rolePageSize: 5,
      childTotalCount: 0,
      tableData: [],
      ruleForm: {
        MoldId: [
          { required: true, message: this.$t('UI.请选择模具'), trigger: "change" }
        ],
        OrderNO: [
          { required: true, message: this.$t('UI.请输入保养单号'), trigger: "change" }
        ],
        OrderDate: [
          { required: true, message: this.$t('UI.请选择日期'), trigger: "change" }
        ],
        MoldMaintenanceSpecId: [
          { required: true, message: this.$t('UI.请选择保养规程'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      activeNameDtl: "detail",
    };
  },
  created() { },
  components: {},
  mounted() {
    this.getData();
    this.InitMoldMaintenanceSpecList()
    this.InitMoldList()
    this.InitDictionary()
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
    CheckVisiable(row) {
      if (row.OrderStatus == "100") return true;
      else return false;
    },
    UnCheckVisiable(row) {
      if (row.OrderStatus == "200") return true;
      else return false;
    },

    EditVisiable(row) {
      if (row.OrderStatus == '100') return true;
      else return false;
    },
    //审核
    check: function (val) {
      var doc = this;
      doc.$confirmCheckMsg(function () {
        var url = "/api/MoldMaintenanceOrder/Check";
        doc.$http
          .get(url, { id: val, handlerId: doc.$store.state.UserId })
          .then((res) => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.审核成功"));
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
      });
    },
    //撤审
    uncheck: function (val) {
      var doc = this;
      doc.$confirmUnCheckMsg(function () {
        let url = "/api/MoldMaintenanceOrder/UnCheck";
        doc.$http
          .get(url, { id: val, unhandlerId: doc.$store.state.UserId })
          .then((res) => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.撤销审核成功"));
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
      });
    },
    InitDictionary: function () {
      var doc = this;
      var url = "/api/SystemMgmt/GetDictionaryByEnumType";
      var filter = { type: "ValueType" };
      this.$http.get(url, filter).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.ValueTypeList = result
        }
      });
    },
    getMaintenanceSpec(MoldMaintenanceSpecId) {
      return new Promise(resolve => {
        this.$http.get("/api/MoldMaintenanceSpec/getById?id=" + MoldMaintenanceSpecId).then(res => {
          this.dialogLoading = false
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            resolve(result)
          } else {
            this.$message.error(this.resMessage(res));
          }
        })
      })
    },
    changeMoldMaintenanceSpec() {
      if (this.formData.MoldMaintenanceSpecId) {
        this.getMaintenanceSpec(this.formData.MoldMaintenanceSpecId).then(result => {
          this.formData.MoldMaintenanceSpec = result
          this.formData.MoldMaintenanceSpecName = result.MoldMaintenanceName
          let arr = []
          result.MoldMaintenanceSpecDetail.forEach(item => {
            let obj = this.ValueTypeList.find(a => {
              return a.key == item.ValueType
            })
            arr.push({
              MoldMaintenanceItemId: item.MoldMaintenanceItemId,
              MaintenanceItemName: item.MaintenanceItemName,
              ValueType: item.ValueType,
              ValueTypeName: obj.value,
              IsRequired: item.IsRequired,
              MoldMaintenanceValue: item.MoldMaintenanceValue,
              Memo: ""
            })
          })
          this.formData.MoldMaintenanceOrderDetail = arr
        })

      } else {
        this.formData.MoldMaintenanceOrderDetail = []
      }
    },
    changeMold() {
      if (this.formData.MoldId) {
        let obj = this.MoldList.find(a => {
          return a.MoldId == this.formData.MoldId
        })
        this.formData.MoldName = obj.MoldName
        // this.formData.Mold = obj
      }
    },
    //删除
    handleDelete(index, r) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.MoldMaintenanceOrderDetail.splice(index, 1);
      });
    },
    addDetail() {
      let d = {
        Memo: ""
      }
      this.formData.MoldMaintenanceOrderDetail.push(d)
    },
    InitMoldMaintenanceSpecList() {
      var doc = this;
      var url = "/api/MoldMaintenanceSpec/GetList";
      var sortFilter = {};
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.MoldMaintenanceSpecList = JSON.parse(res.data).Collection;
        }
      });
    },
    InitMoldList() {
      var doc = this;
      var url = "/api/mold/GetList";
      var sortFilter = {};
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.MoldList = JSON.parse(res.data).Collection;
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
    changeMaintenanceItem(MoldMaintenanceItemId, row) {
      row.MoldMaintenanceItemId = MoldMaintenanceItemId
      let obj = this.MaintenanceItemList.find(a => {
        return a.MoldMaintenanceItemId == MoldMaintenanceItemId
      })
      if (obj) {
        row.MaintenanceItemCode = obj.MaintenanceItemCode
        row.MaintenanceItemName = obj.MaintenanceItemName
        row.ValueType = obj.ValueType
      } else {
        row.MaintenanceItemCode = ""
        row.MaintenanceItemName = ""
        row.ValueType = 0
      }
    },
    getData() {
      //查询条件
      // let v1 = this.searchData.optionValue;
      // let v2 = this.$refs.newOptionInput1.inputSearch;
      // this.optionData0.forEach(item => {
      //   this.searchData[item.value] = "";
      // });
      // this.searchData[v1] = v2;
      var sortFilter = {
        sortConditions: [{ FieldName: "MoldMaintenanceOrderId", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (
        this.searchData.MoldId &&
        this.searchData.MoldId != ""
      ) {
        filters.push({
          FieldName: "MoldId",
          FieldValues: [this.searchData.MoldId],
          Operator: "Equals"
        });
      }
      if (
        this.searchData.MoldMaintenanceSpecId &&
        this.searchData.MoldMaintenanceSpecId != ""
      ) {
        filters.push({
          FieldName: "MoldMaintenanceSpecId",
          FieldValues: [this.searchData.MoldMaintenanceSpecId],
          Operator: "Equals"
        });
      }
      if (this.searchData.DataRangeList && this.searchData.DataRangeList.length > 0) {
        filters.push({ FieldName: 'OrderDate', FieldValues: [this.$moment(this.searchData.DataRangeList[0]).format("YYYY-MM-DD")], Operator: 'IsGreaterThanOrEqaulTo' })
        filters.push({ FieldName: 'OrderDate', FieldValues: [this.$moment(this.searchData.DataRangeList[1]).add(1, 'day').format("YYYY-MM-DD")], Operator: 'IsLessThan' })
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/MoldMaintenanceOrder/GetList", JSON.stringify(sortFilter))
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
        var url = "/api/MoldMaintenanceOrder/DeleteById";
        doc.$http.get(url, { id: row.MoldMaintenanceOrderId }).then(res => {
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
    getById(MoldMaintenanceOrderId) {
      var doc = this;
      this.editVisible = true;
      this.edit_loading = false
      this.$nextTick(function () {
        this.$refs.formData.resetFields();
        this.dialogLoading = true
      });
      this.$http.get("/api/MoldMaintenanceOrder/getById?id=" + MoldMaintenanceOrderId).then(res => {
        this.dialogLoading = false
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          doc.formData = result
          this.formData.MoldMaintenanceOrderDetail = result.MoldMaintenanceOrderDetail
          this.getMaintenanceSpec(this.formData.MoldMaintenanceSpecId).then(result1 => {
            this.formData.MoldMaintenanceOrderDetail.forEach(a => {
              let obj = result1.MoldMaintenanceSpecDetail.find(b => {
                return a.MoldMaintenanceItemId == b.MoldMaintenanceItemId
              })
              if (obj) {
                a.IsRequired = obj.IsRequired
              }
            })
          })
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    },
    // 编辑操作
    handleEdit(index, row) {
      this.canEdit = true;
      this.activeName = "first";
      this.dialogName = this.$t('UI.编辑');
      this.getById(row.MoldMaintenanceOrderId)
    },
    handleShow(index, row) {
      var doc = this;
      this.canEdit = false;
      this.activeName = "first";
      this.dialogName = this.$t('UI.查看')
      this.getById(row.MoldMaintenanceOrderId)
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          if (this.formData.MoldMaintenanceOrderDetail.length == 0) {
            doc.$message.warning(this.$t('UI.请添加明细'));
            return
          }
          for (let i = 0; i < this.formData.MoldMaintenanceOrderDetail.length; i++) {
            if (!this.formData.MoldMaintenanceOrderDetail[i].MoldMaintenanceValue && this.formData.MoldMaintenanceOrderDetail[i].IsRequired) {
              doc.$message.warning(this.$t('UI.第') + (i + 1) + this.$t('UI.行保养结果不能为空'));
              return
            }
            this.formData.MoldMaintenanceOrderDetail[i].MoldMaintenanceValue = this.formData.MoldMaintenanceOrderDetail[i].MoldMaintenanceValue ? this.formData.MoldMaintenanceOrderDetail[i].MoldMaintenanceValue : ""
          }
          let url1 = doc.formData.MoldMaintenanceOrderId
            ? "/api/MoldMaintenanceOrder/Update"
            : "/api/MoldMaintenanceOrder/Create";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          doc.formData.HandleUserId = this.$store.state.UserId
          doc.formData.HandleDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss")
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              if (!doc.formData.MoldMaintenanceOrderId) {//新增
                doc.searchData.PageIndex = 1;
                doc.getData();
              } else {
                doc.getData();
              }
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
      this.dialogName = this.$t('UI.新增');
      this.$forceUpdate();

      this.$nextTick(function () {
        this.formData = {
          Memo: "",
          MoldMaintenanceOrderDetail: [],
          OrderStatus: 100,
          OrderDate: this.$moment().format("YYYY-MM-DD")
        };
        this.$refs.formData.resetFields();
        var url = "/api/SystemMgmt/GetOrderNo";
        this.$http.get(url, { businessType: "MoldMaintenanceOrder" }).then(res => {
          if (res.status == 200) {
            this.formData.OrderNO = JSON.parse(res.data);
          } else {
            this.$message.error(this.resMessage(res));
          }
        });
      });
    }
  }
};
</script>
<style scoped>
.labelno >>> .el-form-item__content {
  margin-left: 0px !important;
}
.demo-table-expand {
  font-size: 0;
}

.demo-table-expand label {
  width: 50px;
  color: #99a9bf;
  float: left !important;
  height: 32px !important;
  line-height: 32px !important;
}

.el-form-items {
  margin-right: 0;
  margin-bottom: 0;
  width: calc((100% - 120px) / 4);
  float: left;
  display: flex;
  padding: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.el-form-items,
.addressSize {
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 12px;
}
.expandItem {
  position: relative;
  overflow: auto;
}
.expandItem:after {
  position: absolute;
  content: "";
  bottom: 0;
  left: 0;
  right: 0;
  height: 1px;
  background-color: #dcdcdc;
}
.expandItem:last-child:after {
  display: none;
}
</style>
