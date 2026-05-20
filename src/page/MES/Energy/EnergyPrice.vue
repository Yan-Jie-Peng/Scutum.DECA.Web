<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">添加</el-button>
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <newOptionInput v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">
              查询
            </div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.Ctl_NO_Title')" min-width="20%">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="EnergyName" label="能源介质">
          </el-table-column>
          <el-table-column prop="EnergyPricePropName" label="名称">
          </el-table-column>
          <!-- <el-table-column label="开始时间">
            <template #default="{row,$index}">
              {{getStartTime(row)}}
            </template>
          </el-table-column>
          <el-table-column label="结束时间">
            <template #default="{row,$index}">
              {{getEndTime(row)}}
            </template>
          </el-table-column> -->

          <el-table-column :label="$t('UI.Ctl_Operation_Title')" fixed="right" align="center" width="150">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.Ctl_Edit_Title") }}</el-button>
                <el-button text class="table-del table-btn" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.Ctl_Delete_Title") }}</el-button>
              </div>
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
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">

        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item label="能源介质:" prop="EnergyId">
              <el-select :disabled="!canEdit" v-model="formData.EnergyId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                <el-option v-for="item in EnergyList" :key="item.EnergyId" :value="item.EnergyId" :label="item.EnergyName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="属性名称:" prop="EnergyPricePropName">
              <el-input v-model="formData.EnergyPricePropName" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input type="textarea" :autosize="{ minRows: 1 }" v-model="formData.Description" clearable></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs v-model="activeName" style="position:relative;margin-top:16px">
        <el-tab-pane label="明细" name="first">
          <el-table :data="formData.EnergyPrice" max-height="300" :empty-text="$t('UI.Nav_System_NoRecord')" header-cell-class-name="table-header">
            <el-table-column label="供应商">
              <template #header>
                供应商<i class="el-icon-plus" style="margin-left:10px;cursor:pointer" @click="showSupplier"></i>
              </template>
              <template #default="scope">
                <el-select :disabled="!canEdit" v-model="scope.row.SupplierId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')">
                  <el-option v-for="item in SupplierList" :key="item.SupplierId" :value="item.SupplierId" :label="item.SupplierName"></el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="价格">
              <template #default="scope">
                <el-input-number v-model="scope.row.Price"></el-input-number>
              </template>
            </el-table-column>
            <el-table-column label="备注">
              <template #default="scope">
                <el-input v-model="scope.row.Memo"></el-input>
              </template>
            </el-table-column>
            <el-table-column align="center" width="80" v-if="canEdit" fixed="right">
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
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="计价阶段" name="second">
          <el-table :data="formData.EnergyPricePeriod" max-height="300" :empty-text="$t('UI.Nav_System_NoRecord')" header-cell-class-name="table-header">
            <el-table-column label="开始时间">
              <template #default="scope">
                <el-time-picker :placeholder="$t('UI.Ctl_WorkShift_StartTime_Title')" v-model="scope.row.StartTime" format="HH:mm:ss" value-format="HH:mm:ss">
                </el-time-picker>
              </template>
            </el-table-column>
            <el-table-column label="结束时间">
              <template #default="scope">
                <el-time-picker :placeholder="$t('UI.Ctl_WorkShift_EndTime_Title')" v-model="scope.row.EndTime" format="HH:mm:ss" value-format="HH:mm:ss">
                </el-time-picker>
              </template>
            </el-table-column>
            <el-table-column align="center" width="80" v-if="canEdit" fixed="right">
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
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 弹出框 -->
    <el-dialog class="dialog-small" :append-to-body="false" title="供应商" v-model="supplierVisible" :close-on-click-modal="false">
      <el-table :data="SupplierList" border highlight-current-row class="table" ref="multipleTable" header-cell-class-name="table-header" v-if="supplierVisible&&listVisible">
        <el-table-column prop="SupplierCode" :label="$t('UI.Ctl_Supplier_Code_Title')">
        </el-table-column>
        <el-table-column prop="SupplierName" :label="$t('UI.Ctl_Supplier_Name_Title')">
        </el-table-column>
        <el-table-column prop="SupplierShortName" :label="$t('UI.Ctl_Supplier_ShortName_Title')">
        </el-table-column>
        <el-table-column align="center" width="100">
          <template #header>
            <el-tooltip content="添加" placement="right">
              <el-button circle icon="el-icon-plus" @click="addSupplier()" :disabled="DisabledBtn(suffix+'Add')"></el-button>
            </el-tooltip>
          </template>
          <template #default="scope">
            <el-tooltip content="编辑" placement="right">
              <el-button circle icon="el-icon-edit-outline" class="itemBtn" @click="handleEditS(scope.$index, scope.row)" :disabled="DisabledBtn(suffix+'Edit')"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('UI.Func_Delete_Title')" placement="right">
              <el-button circle class="itemBtn" icon="el-icon-delete" @click="handleDeleteS(scope.$index, scope.row)" :disabled="DisabledBtn(suffix+'Delete')"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
      <el-form ref="formDataS" :model="formDataS" label-width="120px" :rules="ruleFormS" v-if="!listVisible">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Supplier_Code_Title') + ':'" prop="SupplierCode">
              <el-input :placeholder="$t('UI.Ctl_InputText_Title')" v-model="formDataS.SupplierCode">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Supplier_Name_Title') + ':'" prop="SupplierName">
              <el-input v-model="formDataS.SupplierName" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Supplier_ShortName_Title') + ':'" prop="SupplierShortName">
              <el-input v-model="formDataS.SupplierShortName" :placeholder="$t('UI.Ctl_InputText_Title')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.Ctl_Memo_Title') + ':'">
              <el-input type="textarea" autosize v-model="formDataS.Memo" :readonly="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer v-if="!listVisible">
        <span class="dialog-footer">
          <el-button type="info" @click="handleSave" :loading="edit_loading1" class="dialog-footer-sure">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button @click="listVisible = true" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<script>

export default {
  name: "EnergyPrice",
  data() {
    return {
      suffix: 'ENM.EnergyPrice.',
      activeName: "first",
      canEdit: false, //是否可编辑
      loading: false,
      EnergyList: [],
      optionData0: [
        {
          label: "名称",
          value: "EnergyPricePropName"
        },
      ],
      edit_loading: false, //防止重复提交
      edit_loading1: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "EnergyPricePropName",
        PageIndex: 1,
        PageSize: 20,

      },
      rolePageIndex: 1,
      rolePageSize: 5,
      childTotalCount: 0,
      tableData: [],
      ruleForm: {
        EnergyId: [
          { required: true, message: "请选择能源介质", trigger: "change" }
        ],
        EnergyPricePropName: [
          { required: true, message: "请填写名称", trigger: "change" }
        ],
        StartTime: [
          { required: true, message: "请填写开始时间", trigger: "change" }
        ],
        EndTime: [
          { required: true, message: "请填写结束时间", trigger: "change" }
        ],
      },
      ruleFormS: {
        SupplierCode: [
          { required: true, message: "请输入编码", trigger: "change" }
        ],
        SupplierName: [
          { required: true, message: "请输入名称", trigger: "change" }
        ],
        SupplierShortName: [
          { required: true, message: "请输入简称", trigger: "change" }
        ],
        SupplierType: [
          { required: true, message: "请选择类型", trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      formDataS: {},
      listVisible: false,
      supplierVisible: false,
    };
  },
  created() { },
  components: {},
  mounted() {
    this.getData();
    this.getEnergyList()
    this.getSupplierList()
  },
  methods: {
    showSupplier() {
      this.supplierVisible = true
      this.listVisible = true
    },
    addSupplier() {
      this.listVisible = false;
      this.edit_loading1 = false
      this.$nextTick(function () {
        this.formDataS = {
          SupplierType: 2,
          Memo: ""
        }
        this.$refs.formDataS.resetFields();
      });
    },
    handleEditS(index, row) {
      this.listVisible = false;
      this.edit_loading1 = false
      this.$nextTick(function () {
        this.formDataS = JSON.parse(JSON.stringify(row));
      });
    },
    handleDeleteS(index, row) {
      let doc = this
      doc.$confirmMsg(function () {
        var url = '/api/MasterData/DeleteSupplierById';
        doc.$http.get(url, { "ID": row.SupplierId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"))
            doc.getSupplierList().then(() => {
              doc.formData.EnergyPrice.forEach(item => {
                if (item.SupplierId == row.SupplierId) {
                  item.SupplierId = ""
                }
              })
            })
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      });
    },
    handleSave() {
      this.$refs["formDataS"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = doc.formDataS.SupplierId ? '/api/MasterData/UpdateSupplier' : '/api/MasterData/CreateSupplier';
          if (this.edit_loading1) {
            return
          }
          this.edit_loading1 = true
          this.$http.post(url1, JSON.stringify(doc.formDataS)).then(res => {
            doc.edit_loading1 = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.listVisible = true;
              doc.getSupplierList();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
    // getStartTime(row) {
    //   if (row.EnergyPricePeriod && row.EnergyPricePeriod.length > 0) {
    //     return row.EnergyPricePeriod[0].StartTime
    //   }
    // },
    // getEndTime(row) {
    //   if (row.EnergyPricePeriod && row.EnergyPricePeriod.length > 0) {
    //     return row.EnergyPricePeriod[0].EndTime
    //   }
    // },
    getMeterName(row) {
      let obj = this.MeterList.find(a => {
        return a.MeterId == row.MeterId
      })
      if (obj) {
        return obj.MeterName
      }
    },
    getEnergyList() {
      var doc = this;
      var url = "/api/EnergyMgmt/GetEnergyList";
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          var result = JSON.parse(res.data).Collection;
          doc.EnergyList = result
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    getSupplierList() {
      var doc = this;
      var url = "/api/MasterData/GetSupplierList";
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise(resolve => {
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            var result = JSON.parse(res.data).Collection;
            doc.SupplierList = JSON.parse(JSON.stringify(result))
            this.$forceUpdate()
            resolve()
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      })
    },
    add1() {
      this.formData.EnergyPrice.push({
        Memo: ""
      })
    },
    delete1(index) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.EnergyPrice.splice(index, 1); //从替代料列表移除
      });
    },
    add2() {
      this.formData.EnergyPricePeriod.push({
        Memo: ""
      })
    },
    delete2(index) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.EnergyPricePeriod.splice(index, 1); //从替代料列表移除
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
    getData() {
      //查询条件
      let v1 = this.searchData.optionValue;
      let v2 = this.$refs.newOptionInput1.inputSearch;
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      var sortFilter = {
        sortConditions: [{ FieldName: "EnergyPricePropId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (
        this.searchData.EnergyPricePropName &&
        this.searchData.EnergyPricePropName != ""
      ) {
        filters.push({
          FieldName: "EnergyPricePropName",
          FieldValues: [this.searchData.EnergyPricePropName],
          Operator: "Contains"
        });
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/EnergyMgmt/GetEnergyPriceList", JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            console.log(result)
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
        var url = "/api/EnergyMgmt/DeleteEnergyPricePropById";
        doc.$http.get(url, { id: row.EnergyPricePropId }).then(res => {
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
    // 编辑操作
    handleEdit(index, row) {
      var doc = this;
      this.canEdit = true;
      this.activeName = "first";
      this.dialogName = this.$t('UI.Func_Update_Title');
      this.editVisible = true;
      this.edit_loading = false
      this.$nextTick(function () {
        doc.formData = JSON.parse(JSON.stringify(row));
        console.log(row)
        var url = "/api/EnergyMgmt/GetEnergyPriceById";
        this.$http.get(url, { id: this.formData.EnergyPricePropId }).then((res) => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);

            console.log(result)
          }
        });
      });
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          // if (this.formData.EnergyPrice.length == 0) {
          //   this.$message.warning("明细不能为空")
          //   return
          // }
          let arrIDs = []
          for (let i = 0; i < this.formData.EnergyPrice.length; i++) {
            if (!this.formData.EnergyPrice[i].SupplierId) {
              this.$message.warning("明细第" + (i + 1) + "行请选择供应商")
              return
            }
            if (!this.formData.EnergyPrice[i].Price) {
              this.$message.warning("明细第" + (i + 1) + "行请填写价格")
              return
            }
            arrIDs.push(this.formData.EnergyPrice[i].SupplierId)
          }
          if (new Set(arrIDs).size !== arrIDs.length) {
            this.$message.warning("不能添加重复的供应商")
            return
          }
          for (let i = 0; i < this.formData.EnergyPricePeriod.length; i++) {
            if (!this.formData.EnergyPricePeriod[i].StartTime) {
              this.$message.warning("计价阶段第" + (i + 1) + "行请选择开始时间")
              return
            }
            if (!this.formData.EnergyPricePeriod[i].EndTime) {
              this.$message.warning("计价阶段第" + (i + 1) + "行请选择结束时间")
              return
            }
          }
          let url1 = doc.formData.EnergyPricePropId
            ? "/api/EnergyMgmt/UpdateEnergyPriceProp"
            : "/api/EnergyMgmt/CreateEnergyPriceProp";
          if (doc.edit_loading) {
            return
          }
          doc.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.editVisible = false;
              if (!doc.formData.EnergyPricePropId) {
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
      this.dialogName = this.$t('UI.Func_Add_Title');
      this.$forceUpdate();

      this.$nextTick(function () {
        this.formData = {
          EnergyPrice: [],
          EnergyPricePeriod: [],
          Memo: ""
        };
        this.$refs.formData.resetFields();
      });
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
>>> .el-transfer-panel:first-child {
  margin-left: 50px !important;
}
</style>
