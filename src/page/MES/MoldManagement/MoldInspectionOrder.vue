<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{$t('UI.添加')}}</el-button>
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <newOption v-model="searchData.MoldId" :placeholder="$t('UI.模具')" filterable value="MoldId" label="MoldName" :optionData="MoldList" @changeSelect="refreshSearch"></newOption>
            </div>
            <div class="t-search-out2">
              <newOption v-model="searchData.MoldInspectionSpecId" :placeholder="$t('UI.检查规程')" filterable value="MoldInspectionSpecId" label="MoldInspectionName" :optionData="MoldInspectionSpecList" @changeSelect="refreshSearch"></newOption>
            </div>
            <div class="t-search-out2">
              <el-date-picker style="width:300px" v-model="searchData.DataRangeList" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :range-separator="$t('UI.至')" :start-placeholder="$t('UI.开始日期')" :end-placeholder="$t('UI.结束日期')" @change="changeDate" :clearable="true">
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
          <el-table-column prop="OrderNO" :label="$t('UI.检查单号')">
          </el-table-column>
          <el-table-column prop="OrderStatus" :label="$t('UI.单据状态')" width="100">
            <template #default="{row}">
              <el-tag v-if="row.OrderStatus=='100'" type="success">{{ $t('UI.新建') }}</el-tag>
              <el-tag v-if="row.OrderStatus=='200'" type="warning">{{ $t('UI.审核') }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="MoldName" :label="$t('UI.模具')">
          </el-table-column>
          <el-table-column prop="MoldInspectionSpecName" :label="$t('UI.检查规程')">
          </el-table-column>
          <el-table-column prop="OrderDate" :label="$t('UI.检查单日期')" :formatter="DateTimeFormat">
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
                  <el-button text class="main-operation-button" @click="handleShow($index, row)">{{$t('UI.查看')}}</el-button>
                  <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                    {{$t('UI.编辑')}}</el-button>
                  <el-button text class="main-operation-button" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">
                    {{$t('UI.删除')}}</el-button>
                  <el-button text class="main-operation-button" v-show="CheckVisiable(row)" @click="check(row.MoldInspectionOrderId)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.审核') }}</el-button>
                  <el-button text class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck(row.MoldInspectionOrderId)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.撤审') }}</el-button>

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
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm" v-loading="dialogLoading">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.检查单号')" prop="OrderNO">
              <el-input v-model="formData.OrderNO" :placeholder="$t('UI.输入文本')" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.模具')" prop="MoldId">
              <el-select v-model="formData.MoldId" filterable clearable :placeholder="$t('UI.请选择')" :disabled="!canEdit" @change="changeMold">
                <el-option v-for="(item, index) in MoldList" :key="index" :value="item.MoldId" :label="item.MoldCode + '    ' + item.MoldName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.检查单日期')" prop="OrderDate">
              <el-date-picker v-model="formData.OrderDate" type="date" format="YYYY-MM-DD" value-format="YYYY-MM-DD" :placeholder="$t('UI.输入日期')" :disabled="!canEdit">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.检查规程')" prop="MoldInspectionSpecId">
              <el-select :placeholder="$t('UI.请选择')" v-model="formData.MoldInspectionSpecId" clearable @change="changeMoldInspectionSpec" :disabled="!canEdit">
                <el-option v-for="(item) in MoldInspectionSpecList" :key="item.MoldInspectionSpecId" :value="item.MoldInspectionSpecId" :label="item.MoldInspectionName">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" autosize v-model="formData.Memo" :disabled="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs v-model="activeNameDtl">
        <!-- 工单详情 -->
        <el-tab-pane :label="$t('UI.明细')" name="detail">
          <el-table :data="formData.MoldInspectionOrderDetail" ref="demoTable" :empty-text="$t('UI.没有数据')">
            <el-table-column prop="InspectionItemName" :label="$t('UI.检查项目')" align="center" width="200px">
            </el-table-column>
            <el-table-column prop="IsRequired" :label="$t('UI.是否必填')" width="100px">
              <template #default="scope">
                <el-switch v-model="scope.row.IsRequired" disabled></el-switch>
              </template>
            </el-table-column>
            <el-table-column prop="MoldInspectionValue" :label="$t('UI.检查结果')">
              <template #header>{{ $t('UI.检查结果') }}</template>
              <template #default="scope">
                <div>
                  <el-input v-model="scope.row.MoldInspectionValue" :disabled="!canEdit">
                  </el-input>
                  <!-- <span v-show="scope.row.ValueTypeName=='Boolean'">{{scope.row.MoldInspectionValue=='0'?'否':'是'}}</span>
                  <span v-show="scope.row.ValueTypeName!='Boolean'">{{scope.row.MoldInspectionValue}}</span> -->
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
  </div>
</template>
<script>
export default {
  name: "MoldInspectionOrder",
  data() {
    return {
      suffix: 'MLD.MoldInspectionOrder.',
      MoldList: [],
      dialogLoading: false,
      ValueTypeList: [
        // {
        //   DictionaryKey: 1210,
        //   DictionaryValue: "Boolean",
        // },
        // {
        //   DictionaryKey: 1220,
        //   DictionaryValue: "Int",
        // },
        // {
        //   DictionaryKey: 1221,
        //   DictionaryValue: "Int16",
        // },
        // {
        //   DictionaryKey: 1222,
        //   DictionaryValue: "UInt",
        // },
        // {
        //   DictionaryKey: 1230,
        //   DictionaryValue: "Float",
        // },
        // {
        //   DictionaryKey: 1290,
        //   DictionaryValue: "String",
        // },
      ],

      canEdit: false, //是否可编辑
      loading: false,
      InspectionItemList: [],
      optionData0: [
        {
          label: this.$t('UI.名称'),
          value: "MoldInspectionSpecName"
        }
      ],
      ProductList: [],
      MemberId: "",
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "MoldInspectionSpecName",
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
          { required: true, message: this.$t('UI.请输入检查单号'), trigger: "change" }
        ],
        OrderDate: [
          { required: true, message: this.$t('UI.请选择日期'), trigger: "change" }
        ],
        MoldInspectionSpecId: [
          { required: true, message: this.$t('UI.请选择检查规程'), trigger: "change" }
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
    this.InitMoldInspectionSpecList()
    this.InitMoldList()
    this.InitDictionary()
  },
  methods: {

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
        var url = "/api/MoldInspectionOrder/Check";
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
        let url = "/api/MoldInspectionOrder/UnCheck";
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
    changeMoldInspectionSpec() {
      if (this.formData.MoldInspectionSpecId) {
        this.$http.get("/api/MoldInspectionSpec/getById?id=" + this.formData.MoldInspectionSpecId).then(res => {
          this.dialogLoading = false
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            this.formData.MoldInspectionSpec = result
            this.formData.MoldInspectionSpecName = result.MoldInspectionName

            let arr = []
            result.MoldInspectionSpecDetail.forEach(item => {
              let obj = this.ValueTypeList.find(a => {
                return a.key == item.ValueType
              })
              arr.push({
                MoldInspectionItemId: item.MoldInspectionItemId,
                InspectionItemName: item.InspectionItemName,
                ValueType: item.ValueType,
                ValueTypeName: obj.value,
                IsRequired: item.IsRequired,
                MoldInspectionValue: item.MoldInspectionValue,
                Memo: ""
              })
            })
            this.formData.MoldInspectionOrderDetail = arr
          } else {
            this.$message.error(this.resMessage(res));
          }
        })
      } else {
        this.formData.MoldInspectionOrderDetail = []
      }
    },
    changeMold() {
      if (this.formData.MoldId) {
        let obj = this.MoldList.find(a => {
          return a.MoldId == this.formData.MoldId
        })
        this.formData.MoldName = obj.MoldName
        this.formData.Mold = obj
      }
    },
    //删除
    handleDelete(index, r) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.MoldInspectionOrderDetail.splice(index, 1);
      });
    },
    addDetail() {
      let d = {
        Memo: ""
      }
      this.formData.MoldInspectionOrderDetail.push(d)
    },
    InitMoldInspectionSpecList() {
      var doc = this;
      var url = "/api/MoldInspectionSpec/GetList";
      var sortFilter = {};
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.MoldInspectionSpecList = JSON.parse(res.data).Collection;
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
    changeInspectionItem(MoldInspectionItemId, row) {
      row.MoldInspectionItemId = MoldInspectionItemId
      let obj = this.InspectionItemList.find(a => {
        return a.MoldInspectionItemId == MoldInspectionItemId
      })
      if (obj) {
        row.InspectionItemCode = obj.InspectionItemCode
        row.InspectionItemName = obj.InspectionItemName
        row.ValueType = obj.ValueType
      } else {
        row.InspectionItemCode = ""
        row.InspectionItemName = ""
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
        sortConditions: [{ FieldName: "MoldInspectionOrderId", Operator: "ASC" }],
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
        this.searchData.MoldInspectionSpecId &&
        this.searchData.MoldInspectionSpecId != ""
      ) {
        filters.push({
          FieldName: "MoldInspectionSpecId",
          FieldValues: [this.searchData.MoldInspectionSpecId],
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
        .post("/api/MoldInspectionOrder/GetList", JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.TotalCount = result.TotalCount;
            this.tableData = result.Collection;
            console.log(this.tableData)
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
        var url = "/api/MoldInspectionOrder/DeleteById";
        doc.$http.get(url, { id: row.MoldInspectionOrderId }).then(res => {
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
      var doc = this;
      this.canEdit = true;
      this.activeName = "first";
      this.dialogName = this.$t('UI.编辑');
      this.editVisible = true;
      this.edit_loading = false
      this.$nextTick(function () {
        this.$refs.formData.resetFields();
        this.dialogLoading = true
      });
      this.$http.get("/api/MoldInspectionOrder/getById?id=" + row.MoldInspectionOrderId).then(res => {
        this.dialogLoading = false
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          doc.formData = result
          this.formData.MoldInspectionOrderDetail = result.MoldInspectionOrderDetail
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    },
    handleShow(index, row) {
      var doc = this;
      this.canEdit = false;
      this.activeName = "first";
      this.dialogName = this.$t('UI.查看')
      this.editVisible = true;
      this.edit_loading = false
      this.$nextTick(function () {
        this.$refs.formData.resetFields();
        this.dialogLoading = true
      });
      this.$http.get("/api/MoldInspectionOrder/getById?id=" + row.MoldInspectionOrderId).then(res => {
        this.dialogLoading = false
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          doc.formData = result
          this.formData.MoldInspectionOrderDetail = result.MoldInspectionOrderDetail
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          if (this.formData.MoldInspectionOrderDetail.length == 0) {
            doc.$message.warning(this.$t('UI.请添加明细'));
            return
          }
          for (let i = 0; i < this.formData.MoldInspectionOrderDetail.length; i++) {
            if (!this.formData.MoldInspectionOrderDetail[i].MoldInspectionValue && this.formData.MoldInspectionOrderDetail[i].IsRequired) {
              doc.$message.warning(this.$t('UI.第') + (i + 1) + this.$t('UI.行检查结果不能为空'));
              return
            }

            this.formData.MoldInspectionOrderDetail[i].MoldInspectionValue = this.formData.MoldInspectionOrderDetail[i].MoldInspectionValue ? this.formData.MoldInspectionOrderDetail[i].MoldInspectionValue : ""
          }
          let url1 = doc.formData.MoldInspectionOrderId
            ? "/api/MoldInspectionOrder/Update"
            : "/api/MoldInspectionOrder/Create";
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
              if (!doc.formData.MoldInspectionOrderId) {//新增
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
          MoldInspectionOrderDetail: [],
          OrderStatus: 100,
          OrderDate: this.$moment().format("YYYY-MM-DD")
        };
        this.$refs.formData.resetFields();
        var url = "/api/SystemMgmt/GetOrderNo";
        this.$http.get(url, { businessType: "MoldInspectionOrder" }).then(res => {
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
