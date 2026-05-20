<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar title="编码规则" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div class="t-search-out1">
            <el-select v-model="searchData.OrderType" :placeholder="$t('UI.Ctl_OrderNo_BusinessType_Title')" filterable clearable style="width: 100%">
              <el-option v-for="(item, index) in OrderTypeList" :key="index" :label="item.DisplayName" :value="item.EnumValue" />
            </el-select>
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t("UI.Func_Create_Title") }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{height:$store.state.maxTableHeight+'px'}">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.Ctl_NO_Title')" width="55">
            <template #default={$index}>{{  $index+1 }}</template>
          </el-table-column>
          <el-table-column prop="OrderTypeName" :label="$t('UI.Ctl_OrderNo_BusinessType_Title')">
            <template #default={row}>
              <span v-if="OrderTypeList.filter(a=>{return a.EnumValue==row.OrderType}).length==1">{{OrderTypeList.filter(a=>{return a.EnumValue==row.OrderType})[0].DisplayName}}</span>
            </template>
          </el-table-column>
          <el-table-column prop="PrefixFormat" :label="$t('UI.Ctl_OrderNo_PrefixFormat_Title')">
            <template #default={row}>
              <span v-if="row.IsPreix">{{row.PrefixFormat}}</span>
            </template>
          </el-table-column>
          <el-table-column prop="SequenceNo" :label="$t('UI.Ctl_OrderNo_SequenceNo_Title')">
          </el-table-column>
          <el-table-column prop="SuffixFormat" :label="$t('UI.Ctl_OrderNo_SuffixFormat_Title')">
            <template #default={row}>
              <span v-if="row.IsSuffix">{{row.SuffixFormat}}</span>
            </template>
          </el-table-column>
          <el-table-column prop="OrderNoStep" :label="$t('UI.Ctl_OrderNo_Step_Title')">
          </el-table-column>
          <el-table-column prop="OrderNoPeriod" :label="$t('UI.Ctl_OrderNo_Period_Title')">
            <template #default={row}>
              <span v-if="row.IsDate&&OrderNoPeriodList.filter(a=>{return a.EnumValue==row.OrderNoPeriod}).length==1">{{OrderNoPeriodList.filter(a=>{return a.EnumValue==row.OrderNoPeriod})[0].DisplayName}}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.Ctl_Operation_Title')" width="150" align="center" fixed="right">
            <template #default="scope">
              <div class="table-set-btn">
                <el-button text class="table-btn" @click="handleEdit(scope.$index, scope.row)" :disabled="DisabledBtn(suffix+'Edit')">{{$t("UI.Ctl_Edit_Title")}}</el-button>
                <el-button text class="table-del table-btn" @click="handleDelete(scope.$index, scope.row)" :disabled="DisabledBtn(suffix+'Delete')">{{$t('UI.Ctl_Delete_Title')}}</el-button>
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
    <el-dialog class="dialog-medium" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="form" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row class="shuom" :gutter="10">
          <el-col :span="2" style="height: 90px;line-height: 90px;font-size: 24px;text-align:left;">
            {{$t('UI.Ctl_OrderNo_Description_Title')}}:
          </el-col>
          <el-col :span="22">
            <el-row style="font-size:16px;overflow:auto">
              <el-col style="width:90px;color:#20A0FF"><span>SOD</span></el-col>
              <el-col style="width:90px;color:#13CE66"><span>20200805</span></el-col>
              <el-col style="width:90px;color:#F7BA2A"><span>10000</span></el-col>
              <el-col style="width:90px;color:#FF4949"><span>EX</span></el-col>
              <el-col style="width:265px"><span>10001，10002，10003</span></el-col>
            </el-row>
            <el-row style="height:30px">
              <el-col style="width:90px">
                <el-icon style="display:block;line-height:36px">
                  <ArrowDown />
                </el-icon>
              </el-col>
              <el-col style="width:90px">
                <el-icon style="display:block;line-height:36px">
                  <ArrowDown />
                </el-icon>
              </el-col>
              <el-col style="width:90px">
                <el-icon style="display:block;line-height:36px">
                  <ArrowDown />
                </el-icon>
              </el-col>
              <el-col style="width:90px">
                <el-icon style="display:block;line-height:36px">
                  <ArrowDown />
                </el-icon>
              </el-col>
              <el-col style="width:45px;font-size:60px;font-weight:100">(</el-col>
              <el-col style="width:175px">
                <el-icon>
                  <ArrowDown />
                </el-icon>
              </el-col>
              <el-col style="width:45px;font-size:60px;font-weight:100">)</el-col>
              <el-col style="width:90px"><span>=</span></el-col>
              <el-col style="width:220px">
                <span style="color:#20A0FF">SOD</span>
                <span style="color:#13CE66">20200805</span>
                <span style="color:#F7BA2A">10000</span>
                <span style="color:#FF4949">EX</span>
              </el-col>
            </el-row>
            <el-row style="font-size:13px;overflow:auto">
              <el-col style="width:90px;color:#20A0FF"><span> {{$t('UI.Ctl_OrderNo_PrefixFormat_Title')}}</span></el-col>
              <el-col style="width:90px;color:#13CE66"><span> {{$t('UI.Ctl_OrderNo_Date_Title')}}</span></el-col>
              <el-col style="width:90px;color:#F7BA2A"><span> {{$t('UI.Ctl_OrderNo_SequenceNo_Title')}}</span></el-col>
              <el-col style="width:90px;color:#FF4949"><span> {{$t('UI.Ctl_OrderNo_SuffixFormat_Title')}}</span></el-col>
              <el-col style="width:265px"><span>{{$t('UI.Ctl_OrderNo_Text_Title')}}</span></el-col>

            </el-row>
          </el-col>
          <el-row style="text-align:left;font-size:13px;font-weight:100;line-height:25px">
            <el-col style="width:680px;padding-left:5px;text-align:left">
              <span>{{$t('UI.Ctl_OrderNo_PrefixFormatText_Title')}}</span><br />
              {{$t('UI.Ctl_OrderNo_DateText_Title')}}<br />
              {{$t('UI.Ctl_OrderNo_SequenceNoText_Title')}}<br />
              {{$t('UI.Ctl_OrderNo_SuffixFormatText_Title')}}<br />
              {{$t('UI.Ctl_OrderNo_StepText_Title')}}<br />
              {{$t('UI.Ctl_OrderNo_PeriodText_Title')}}<br />
              <span style="color:red">{{$t('UI.Ctl_OrderNo_LastText_Title')}}</span><br />
            </el-col>
            <el-col style="width:350px;" class="sample">
              <el-form-item :label="$t('UI.Ctl_OrderNo_Example_Title') + ':'" style="margin-top:50px;font-weight:bold">
                <el-input v-model="Sample" readonly></el-input>
              </el-form-item>
              <span style="color:red;margin-left:102px" v-show="Sample.length>20">{{$t('UI.Msg_OrderNo_Length')}}</span>
              <span style="color:green;margin-left:102px" v-show="Sample.length<=20">{{$t('UI.Ctl_OrderNo_Normal_Title')}}</span>
            </el-col>
          </el-row>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_OrderNo_BusinessType_Title') + ':'" prop="OrderType">
              <el-select v-model="formData.OrderType" :placeholder="$t('UI.Ctl_Select_Title')" filterable clearable>
                <el-option v-for="(item,index) in OrderTypeList" :value="item.EnumValue" :label="item.DisplayName" :key="index"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item prop="PrefixFormat">
              <template #label>{{$t('UI.Ctl_OrderNo_PrefixFormat_Title')}}:</template>
              <el-switch v-model="formData.IsPreix" style="padding-right:16px" @change="GenerateSample"></el-switch>
              <el-input v-model="formData.PrefixFormat" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')" :disabled="!formData.IsPreix" @change="GenerateSample" style="width: calc(100% - 56px);"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item prop="SuffixFormat">
              <template #label>{{$t('UI.Ctl_OrderNo_SuffixFormat_Title')}}:</template>
              <el-switch v-model="formData.IsSuffix" style="padding-right:16px" @change="GenerateSample"></el-switch>
              <el-input v-model="formData.SuffixFormat" autocomplete="off" :placeholder="$t('UI.Ctl_InputText_Title')" :disabled="!formData.IsSuffix" @change="GenerateSample" style="width: calc(100% - 56px);"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item prop="OrderNoPeriod">
              <template #label>{{$t('UI.Ctl_OrderNo_Period_Title')}}:</template>
              <el-switch v-model="formData.IsDate" style="padding-right:16px" @change="GenerateSample"></el-switch>
              <el-select v-model="formData.OrderNoPeriod" :placeholder="$t('UI.Ctl_Select_Title')" filterable clearable :disabled="!formData.IsDate" style="width: calc(100% - 56px);" @change="GenerateSample">
                <el-option v-for="(item,index) in OrderNoPeriodList" :value="item.EnumValue" :label="item.DisplayName" :key="index"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_OrderNo_SequenceNo_Title') + ':'" prop="SequenceNo">
              <el-input-number v-model="formData.SequenceNo" autocomplete="off" :min="0" :placeholder="$t('UI.Ctl_InputNumber_Title')" @change="GenerateSample"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_OrderNo_Step_Title') + ':'" prop="OrderNoStep">
              <el-input-number v-model="formData.OrderNoStep" autocomplete="off" :min="0" :placeholder="$t('UI.Ctl_InputNumber_Title')" @change="GenerateSample"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.Ctl_Memo_Title')+':'">
              <el-input v-model="formData.Memo" type="textarea" autosize autocomplete="off" :placeholder="$t('UI.Ctl_InputMemo_Title')"></el-input><span style="color:red"></span>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="saveEdit" :loading="edit_loading" v-if="dialogName != $t('UI.Func_ViewDetails_Title')" class="dialog-footer-sure">{{$t("UI.Func_Save_Title")}}</el-button>
          <el-button plain @click="editVisible = false" class='dialog-footer-cancel'>{{$t("UI.Func_Cancel_Title")}}</el-button>

        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'OrderNo',
  data() {
    return {
      suffix: 'SYS.OrderNO.',
      OrderTypeList: [],
      OrderNoPeriodList: [],
      Sample: '',
      showNO: false,
      edit_loading: false, //防止重复提交
      loading: false,
      dialogName: '',
      searchData: {
        QuickKeyword: '',
        OrderType: '',
        PageIndex: 1,
        PageSize: 20,
      },
      tableData: [],
      ruleForm: {
        OrderType: [{ required: true, message: '请选择单据类型', trigger: 'change' }],
        // OrderNoPeriod: [{ required: true, message: '请选择周期', trigger: 'change' }]
      },
      editVisible: false,
      TotalCount: 0,
      formData: {
        OrderType: '',
        PrefixFormat: '',
        SuffixFormat: '',
        SequenceNo: 0,
        OrderNoStep: 0,
        OrderNoPeriod: '',
        IsPreix: true,
        IsSuffix: true,
        IsDate: true,
        Memo: ''
      },
      hasSearch: false,
    }
  },
  created() { },
  mounted() {
    this.getData()
    this.getOrderNoPeriod()
    this.getOrderType()
  },
  methods: {
    getOrderNoPeriod() {
      var url = "/api/SystemMgmt/GetOrderNoPeriodList";
      this.$http.post(url).then(res => {
        if (res.status == 200) {
          this.OrderNoPeriodList = JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    getOrderType() {
      var url = "/api/OrderMgmt/GetOrderTypeList";
      this.$http.post(url).then(res => {
        if (res.status == 200) {
          this.OrderTypeList = JSON.parse(res.data);
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    refreshSearch() {
      this.searchData.PageIndex = 1
      this.getData()
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = ''
      this.refreshSearch()
    },
    handleQuickBlurSearch() {
      this.searchData.OrderType = ''
      this.refreshSearch()
    },
    resetSearch() {
      this.searchData.OrderType = ''
      this.refreshSearch()
    },
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "OrderNoCfgId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = []
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== '') {
      } else {
        if (this.searchData.OrderType && this.searchData.OrderType != '') {
          filters.push({ FieldName: 'OrderType', FieldValues: [this.searchData.OrderType], Operator: 'Equals' })
        }
        sortFilter.filterConditions = filters
        this.loading = true
        this.$http
          .post('/api/SystemMgmt/GetOrderNoCfgList', JSON.stringify(sortFilter))
          .then(res => {
            this.loading = false
            if (res.status == 200) {
              let result = JSON.parse(res.data)
              this.TotalCount = result.TotalCount
              this.tableData = result.Collection
            } else {
              let str = this.resMessage(res)
              this.$message.error(str)
            }
          })
          .catch(e => {
            this.loading = false
          })
      }
    },
    // 删除操作
    handleDelete(index, row) {
      // 二次确认删除
      this.$confirm(this.$t('UI.Msg_System_Continue'), this.$t("UI.Msg_System_Notes"), {
        confirmButtonText: this.$t("UI.Func_Continue_Title"),
        cancelButtonText: this.$t("UI.Func_Cancel_Title"),
        type: 'warning',
      })
        .then(() => {
          let self = this
          self.$http.get('/api/SystemMgmt/DeleteOrderNoCfgById', { id: row.OrderNoCfgId, }).then(res => {
            if (res.status == 200) {
              this.$message.success(this.$t("UI.Msg_System_DeleteSucess"))
              this.getData()
            } else {
              let str = this.resMessage(res)
              this.$message.error(str)
            }
          })
            .catch((error) => {
              this.$message.error(error)
            })

        })
        .catch(() => { })
    },
    // 编辑操作
    handleEdit(index, row) {
      this.dialogName = this.$t('UI.Func_Update_Title')
      this.editVisible = true
      this.$nextTick(function () {
        this.edit_loading = false
        this.Sample = ''
        this.formData = JSON.parse(JSON.stringify(row))
        this.formData.OrderNoPeriod = parseInt(this.formData.OrderNoPeriod)
        this.$refs.form.resetFields()
        this.GenerateSample()
      })
    },
    GenerateSample() {
      this.showNO = true;
      var currentDateTime = this.$moment().format('YYYYMMDD');
      var newOrderNo = '';//新订单号
      var newcurrentValue = 0;
      newcurrentValue = this.formData.SequenceNo + this.formData.OrderNoStep;
      if (this.formData.IsPreix) {
        newOrderNo = this.formData.PrefixFormat;
      }
      if (this.formData.IsDate) {
        let currentDateTime = ""
        if (this.formData.OrderNoPeriod == "0") {//年
          currentDateTime = this.$moment().format("YYYY");
        } else if (this.formData.OrderNoPeriod == "1") {//月
          currentDateTime = this.$moment().format("YYYYMM");
        } else if (this.formData.OrderNoPeriod == "2") {//日
          currentDateTime = this.$moment().format("YYYYMMDD");
        } else {
          currentDateTime = this.$moment().format("YYYYMMDD");
        }
        newOrderNo += currentDateTime;
      }
      newOrderNo += newcurrentValue.toString();
      if (this.formData.IsSuffix) {
        newOrderNo += this.formData.SuffixFormat;
      }
      this.Sample = newOrderNo;
    },
    changePreix() {
      if (this.formData.IsPreix == false) {
        this.formData.PrefixFormat = "";
      }
    },
    changeSuffix() {
      if (this.formData.IsSuffix == false) {
        this.formData.SuffixFormat = "";
      }
    },
    // 保存编辑
    saveEdit() {
      let doc = this
      this.$refs['form'].validate(valid => {
        if (valid) {
          let URL = this.formData.OrderNoCfgId ? '/api/SystemMgmt/UpdateOrderNoCfg' : '/api/SystemMgmt/CreateOrderNoCfg'
          if (this.formData.OrderNoPeriod.toString() == undefined || this.formData.OrderNoPeriod.toString() == "" && this.formData.IsDate == true) {
            doc.$message.warning(doc.$t("UI.Msg_OrderNo_Period"));
            return;
          }
          if (this.formData.IsPreix && !this.formData.PrefixFormat) {
            doc.$message.warning("请填写前缀");
            return;
          }
          if (this.formData.IsSuffix && !this.formData.SuffixFormat) {
            doc.$message.warning("请填写后缀");
            return;
          }
          var newOrderNo = '';//新订单号
          var newcurrentValue = 0;
          newcurrentValue = this.formData.SequenceNo + this.formData.OrderNoStep;
          if (this.formData.IsPreix) {
            newOrderNo = this.formData.PrefixFormat;
          }
          if (this.formData.IsDate) {
            let currentDateTime = ""
            if (this.formData.OrderNoPeriod == "0") {//年
              currentDateTime = this.$moment().format("YYYY");
            } else if (this.formData.OrderNoPeriod == "1") {//月
              currentDateTime = this.$moment().format("YYYYMM");
            } else if (this.formData.OrderNoPeriod == "2") {//日
              currentDateTime = this.$moment().format("YYYYMMDD");
            } else {
              currentDateTime = this.$moment().format("YYYYMMDD");
            }
            newOrderNo += currentDateTime;
          }
          newOrderNo += newcurrentValue.toString();
          if (this.formData.IsSuffix) {
            newOrderNo += this.formData.SuffixFormat;
          }
          if (newOrderNo.length > 20) {
            doc.$message.warning(doc.$t("UI.Msg_OrderNo_Length"));
            return;
          }
          this.edit_loading = true
          this.$http.post(URL, JSON.stringify(doc.formData)).then(res => {
            this.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"))
              doc.editVisible = false;
              doc.getData()
            } else {
              let str = this.resMessage(res)
              this.$message.error(str)
            }
          })
        }
      })
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val
      this.searchData.PageIndex = 1
      this.getData()
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val
      this.searchData.PageIndex = val
      this.getData()
    },

    //添加
    handleAdd() {
      this.hasSearch = false
      this.isEdit = true
      this.editVisible = true
      this.activeName = 'first'
      this.dialogName = this.$t("UI.Func_Add_Title")
      this.edit_loading = false
      this.Sample = ''
      this.$forceUpdate()
      this.$nextTick(function () {
        this.formData = {
          OrderType: '',
          PrefixFormat: '',
          SuffixFormat: '',
          SequenceNo: 0,
          OrderNoStep: 0,
          OrderNoPeriod: '',
          IsPreix: true,
          IsSuffix: true,
          IsDate: true,
          Memo: ''
        }
        this.$refs.form.resetFields()
      })
    },

  },
}
</script>
<style scoped>
.sample .el-input__inner {
  height: 45px;
  font-size: 20px;
  font-weight: bold;
}

.shuom {
  /* display: block;
  text-align: center;
  margin: 0 0 20px 0 !important;
  padding-bottom: 15px;
  border-bottom: 1px solid #808080; */
  font-size: 15px;
  font-weight: bold;
  line-height: 30px;
  /* overflow: auto; */
}
.shuom .el-row {
  display: block;
}
.shuom .el-col-24 {
  float: left;
}
.shuom .el-col-24 {
  display: inline-block;
  width: 100%;
  text-align: center;
}
.shuom .el-col-24 i {
  margin: auto;
}
.sample .el-form-item__label {
  color: #009de8;
  font-size: 20px;
  line-height: 45px;
}
</style>
