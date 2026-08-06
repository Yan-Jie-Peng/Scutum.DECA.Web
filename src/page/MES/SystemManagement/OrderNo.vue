<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.编码规则')" v-model:quickValue="searchData.QuickKeyword" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #filters>
          <div class="t-search-out1">
            <el-select v-model="searchData.OrderType" :placeholder="$t('UI.单据类型')" filterable clearable style="width: 100%">
              <el-option v-for="(item, index) in OrderTypeList" :key="index" :label="item.DisplayName" :value="item.EnumValue" />
            </el-select>
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t("UI.添加") }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{height:$store.state.maxTableHeight+'px'}">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column
            v-for="col in columns"
            :key="col.ColumnCode"
            :prop="col.ColumnCode"
            :label="col.ColumnDisplayName"
            :min-width="widthToMinPx(col.ColumnWidth)"
            :align="alignToEl(col.AlignMode)"
            header-align="center"
            :fixed="freezeToEl(col.FreezeMode) || undefined"
          >
            <template #default="{ row }">
              <span v-if="col.cellType === 'orderType'">{{ getOrderTypeText(row.OrderType) }}</span>
              <span v-else-if="col.cellType === 'prefixFormat'">{{ row.IsPreix ? row.PrefixFormat : '' }}</span>
              <span v-else-if="col.cellType === 'suffixFormat'">{{ row.IsSuffix ? row.SuffixFormat : '' }}</span>
              <span v-else-if="col.cellType === 'orderNoPeriod'">{{ getOrderNoPeriodText(row) }}</span>
              <el-tag
                v-else-if="col.cellType === 'boolTag'"
                :type="row[col.ColumnCode] ? 'success' : 'danger'"
                disable-transitions
              >{{ row[col.ColumnCode] ? $t('UI.是') : $t('UI.否') }}</el-tag>
              <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="150" align="center" header-align="center" fixed="right">
            <template #default="scope">
              <div class="table-set-btn">
                <el-button text class="table-btn" @click="handleEdit(scope.$index, scope.row)" :disabled="DisabledBtn(suffix+'Edit')">{{$t("UI.编辑")}}</el-button>
                <el-button text class="table-del table-btn" @click="handleDelete(scope.$index, scope.row)" :disabled="DisabledBtn(suffix+'Delete')">{{$t('UI.删除')}}</el-button>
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
            {{$t('UI.说明')}}:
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
              <el-col style="width:90px;color:#20A0FF"><span> {{$t('UI.前缀')}}</span></el-col>
              <el-col style="width:90px;color:#13CE66"><span> {{$t('UI.日期')}}</span></el-col>
              <el-col style="width:90px;color:#F7BA2A"><span> {{$t('UI.序列号')}}</span></el-col>
              <el-col style="width:90px;color:#FF4949"><span> {{$t('UI.后缀')}}</span></el-col>
              <el-col style="width:265px"><span>{{$t('UI.步长为1，序列号每次加1')}}</span></el-col>

            </el-row>
          </el-col>
          <el-row style="text-align:left;font-size:13px;font-weight:100;line-height:25px">
            <el-col style="width:680px;padding-left:5px;text-align:left">
              <span>{{$t('UI.前缀：表示单据编号初始字符串（例如：采购到货单——PAO，采购入库单——PSIO）')}}</span><br />
              {{$t('UI.日期：表示当前的年月日（YYYYMMDD）')}}<br />
              {{$t('UI.序列号：表示单据编号自编码的初始值（例如：10000，100001）')}}<br />
              {{$t('UI.后缀：表示单据编号最末尾的字符串')}}<br />
              {{$t('UI.步长：表示单据编号每次生产新编号的时候，在序列号上的增量（例如：设置为1——10001,10002，10003）')}}<br />
              {{$t('UI.周期：表示在每个新的年/月/日的第一天，重新计数')}}<br />
              <span style="color:red">{{$t('UI.单据编号由前缀、日期、序列号、后缀组成，此组成部分可以随意搭配生成单据编号。')}}</span><br />
            </el-col>
            <el-col style="width:350px;" class="sample">
              <el-form-item :label="$t('UI.示例') + ':'" style="margin-top:50px;font-weight:bold">
                <el-input v-model="Sample" readonly></el-input>
              </el-form-item>
              <span style="color:red;margin-left:102px" v-show="Sample.length>20">{{$t('UI.单据号长度不能超过20，请重新定义')}}</span>
              <span style="color:green;margin-left:102px" v-show="Sample.length<=20">{{$t('UI.正常')}}</span>
            </el-col>
          </el-row>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item :label="$t('UI.单据类型') + ':'" prop="OrderType">
              <el-select v-model="formData.OrderType" :placeholder="$t('UI.请选择')" filterable clearable>
                <el-option v-for="(item,index) in OrderTypeList" :value="item.EnumValue" :label="item.DisplayName" :key="index"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item prop="PrefixFormat">
              <template #label>{{$t('UI.前缀')}}:</template>
              <el-switch v-model="formData.IsPreix" style="padding-right:16px" @change="GenerateSample"></el-switch>
              <el-input v-model="formData.PrefixFormat" autocomplete="off" :placeholder="$t('UI.输入文本')" :disabled="!formData.IsPreix" @change="GenerateSample" style="width: calc(100% - 56px);"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item prop="SuffixFormat">
              <template #label>{{$t('UI.后缀')}}:</template>
              <el-switch v-model="formData.IsSuffix" style="padding-right:16px" @change="GenerateSample"></el-switch>
              <el-input v-model="formData.SuffixFormat" autocomplete="off" :placeholder="$t('UI.输入文本')" :disabled="!formData.IsSuffix" @change="GenerateSample" style="width: calc(100% - 56px);"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item prop="OrderNoPeriod">
              <template #label>{{$t('UI.周期')}}:</template>
              <el-switch v-model="formData.IsDate" style="padding-right:16px" @change="GenerateSample"></el-switch>
              <el-select v-model="formData.OrderNoPeriod" :placeholder="$t('UI.请选择')" filterable clearable :disabled="!formData.IsDate" style="width: calc(100% - 56px);" @change="GenerateSample">
                <el-option v-for="(item,index) in OrderNoPeriodList" :value="item.EnumValue" :label="item.DisplayName" :key="index"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item :label="$t('UI.序列号') + ':'" prop="SequenceNo">
              <el-input-number v-model="formData.SequenceNo" autocomplete="off" :min="0" :placeholder="$t('UI.输入数字')" @change="GenerateSample"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.步长') + ':'" prop="OrderNoStep">
              <el-input-number v-model="formData.OrderNoStep" autocomplete="off" :min="0" :placeholder="$t('UI.输入数字')" @change="GenerateSample"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.备注')+':'">
              <el-input v-model="formData.Memo" type="textarea" autosize autocomplete="off" :placeholder="$t('UI.输入备注')"></el-input><span style="color:red"></span>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="saveEdit" :loading="edit_loading" v-if="dialogName != $t('UI.查看')" class="dialog-footer-sure">{{$t("UI.确定")}}</el-button>
          <el-button plain @click="editVisible = false" class='dialog-footer-cancel'>{{$t("UI.取消")}}</el-button>

        </span>
      </template>
    </el-dialog>
    <UiColumnSettingDialog
      ref="colSetting"
      :ui-table-code="UI_TABLE_CODE"
      :default-columns="DEFAULT_COLUMNS"
      :has-db-config="hasDbConfig"
      @saved="onColumnSettingSaved"
    />
  </div>
</template>

<script>
import UiColumnSettingDialog from '@/components/common/UiColumnSettingDialog.vue'
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/orderNoCfg'
import {
  mergeColumns,
  sortForTable,
  resolveDefaultColumns,
  alignToEl,
  freezeToEl,
  widthToMinPx,
  formatCellValue,
} from '@/utils/uiColumn'
import { getUiTableColumns, parseUiSettingResponse } from '@/api/uiSetting'

export default {
  name: 'OrderNo',
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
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
        OrderType: [{ required: true, message: this.$t('UI.请选择单据类型'), trigger: 'change' }],
        // OrderNoPeriod: [{ required: true, message: this.$t('UI.请选择周期'), trigger: 'change' }]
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
  async mounted() {
    await this.loadColumns()
    this.getData()
    this.getOrderNoPeriod()
    this.getOrderType()
  },
  methods: {
    alignToEl,
    freezeToEl,
    widthToMinPx,
    formatCell(val, col) {
      return formatCellValue(val, col, this.$moment)
    },
    applyColumnConfig(dbCols) {
      const defaults = resolveDefaultColumns(DEFAULT_COLUMNS, this.$t.bind(this))
      this.allColumns = mergeColumns(defaults, dbCols || [])
      this.columns = sortForTable(this.allColumns.filter(c => c.IsVisible !== false))
    },
    async loadColumns() {
      this.applyColumnConfig([])
      this.hasDbConfig = false
      try {
        const res = await getUiTableColumns(UI_TABLE_CODE)
        if (res && res.status === 200) {
          const { columns, canReset } = parseUiSettingResponse(res, UI_TABLE_CODE)
          this.hasDbConfig = canReset
          this.applyColumnConfig(columns)
        }
      } catch (_e) { /* keep defaults */ }
    },
    openColumnSetting() {
      this.$refs.colSetting && this.$refs.colSetting.open(this.allColumns)
    },
    async onColumnSettingSaved(payload) {
      if (payload && payload.useDefault) {
        this.hasDbConfig = false
        this.applyColumnConfig([])
        return
      }
      await this.loadColumns()
    },
    getOrderTypeText(val) {
      const item = this.OrderTypeList.find(a => String(a.EnumValue) === String(val))
      return item ? item.DisplayName : ''
    },
    getOrderNoPeriodText(row) {
      if (!row.IsDate) return ''
      const item = this.OrderNoPeriodList.find(a => String(a.EnumValue) === String(row.OrderNoPeriod))
      return item ? item.DisplayName : ''
    },
    getOrderNoPeriod() {
      var url = "/api/SystemMgmt/GetOrderNoPeriodList";
      this.$http.post(url).then(res => {
        if (res.status == 200) {
          this.OrderNoPeriodList = res.data;
        } else {
          this.$message.error(this.resMessage(res))
        }
      });
    },
    getOrderType() {
      var url = "/api/SystemMgmt/GetOrderTypeList";
      this.$http.post(url).then(res => {
        if (res.status == 200) {
          this.OrderTypeList = res.data;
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
              let result = res.data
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
      this.$confirm(this.$t('UI.此操作将永久删除该记录，是否继续?'), this.$t("UI.提示"), {
        confirmButtonText: this.$t("UI.继续"),
        cancelButtonText: this.$t("UI.取消"),
        type: 'warning',
      })
        .then(() => {
          let self = this
          self.$http.get('/api/SystemMgmt/DeleteOrderNoCfgById', { id: row.OrderNoCfgId, }).then(res => {
            if (res.status == 200) {
              this.$message.success(this.$t("UI.删除成功"))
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
      this.dialogName = this.$t('UI.编辑')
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
            doc.$message.warning(doc.$t("UI.请选择周期"));
            return;
          }
          if (this.formData.IsPreix && !this.formData.PrefixFormat) {
            doc.$message.warning(this.$t('UI.请填写前缀'));
            return;
          }
          if (this.formData.IsSuffix && !this.formData.SuffixFormat) {
            doc.$message.warning(this.$t('UI.请填写后缀'));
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
            doc.$message.warning(doc.$t("UI.单据号长度不能超过20，请重新定义"));
            return;
          }
          this.edit_loading = true
          this.$http.post(URL, JSON.stringify(doc.formData)).then(res => {
            this.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"))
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
      this.dialogName = this.$t("UI.新增")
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
