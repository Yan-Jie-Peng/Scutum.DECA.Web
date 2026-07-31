<template>
  <div>
    <div class="table-main" :style="{ height: listTableHeight + 'px' }">
      <el-table
        class="el-table"
        :height="listTableHeight"
        :data="dataList"
        border
        ref="multipleTable"
        header-cell-class-name="table-header"
        v-loading="loading"
        row-key="WorkCpltOrderId"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="45" :selectable="row => !row.ReviewedBy" />
        <el-table-column :label="$t('UI.序号')" width="55" header-align="center">
          <template #default="{$index}">{{ $index + 1 }}</template>
        </el-table-column>
        <el-table-column prop="MfgOrderNo" :label="$t('UI.订单号')" width="165" header-align="center" align="left" show-overflow-tooltip />
        <el-table-column prop="WorkOrderNo" :label="$t('UI.工单号')" width="165" header-align="center" align="left" show-overflow-tooltip />
        <el-table-column prop="ProductCode" :label="$t('UI.产品编码')" min-width="140" header-align="center" align="left" show-overflow-tooltip />
        <el-table-column prop="ProductName" :label="$t('UI.产品名称')" min-width="200" header-align="center" align="left" />
        <el-table-column prop="WorkCenterName" :label="$t('UI.生产中心')" width="120" header-align="center" align="left" show-overflow-tooltip />
        <el-table-column prop="WorkCpltOrderDate" :label="$t('UI.报工日期')" :formatter="DateTimeFormat" width="110" header-align="center" align="left" />
        <el-table-column prop="Qty" :label="$t('UI.合格数量')" width="90" header-align="center" align="right">
          <template #default="{ row }">{{ displayQty(row.Qty) }}</template>
        </el-table-column>
        <el-table-column prop="BadQty" :label="$t('UI.不合格数量')" width="100" header-align="center" align="right">
          <template #default="{ row }">{{ displayQty(row.BadQty) }}</template>
        </el-table-column>
        <el-table-column :label="$t('UI.状态')" width="90" header-align="center" align="left">
          <template #default="{ row }">
            <div v-if="row.ReviewedBy" class="tag-status tag-status-purple">{{ $t('UI.已审核') }}</div>
            <div v-else class="tag-status tag-status-orange">{{ $t('UI.未审核') }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="CreatedByName" :label="$t('UI.报工人')" width="100" header-align="center" align="left" />
        <el-table-column prop="CreatedAt" :label="$t('UI.报工时间')" :formatter="DateTimeFormatHM" width="150" header-align="center" align="left" />
        <el-table-column prop="ReviewedByName" :label="$t('UI.审核人')" width="100" header-align="center" align="left" />
        <el-table-column prop="ReviewedAt" :label="$t('UI.审核时间')" :formatter="DateTimeFormatHM" width="150" header-align="center" align="left" />
        <el-table-column :label="$t('UI.操作')" fixed="right" width="60" header-align="center" align="center">
          <template #default="{ row, $index }">
            <el-tooltip placement="left" effect="light">
              <template #content>
                <el-button text class="main-operation-button" v-show="editCpltVisiable(row)" @click="editCpltOrder($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.编辑') }}</el-button>
                <el-button text class="main-operation-button" v-show="deleteCpltVisiable(row)" @click="deleteCpltOrder($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.删除') }}</el-button>
                <el-button text class="main-operation-button" v-show="checkCpltVisiable(row)" @click="checkCpltOrder($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.审核') }}</el-button>
                <el-button text class="main-operation-button" v-show="uncheckCpltVisiable(row)" @click="uncheckCpltOrder($index, row)" :disabled="DisabledBtn(suffix+'Audit')">{{ $t('UI.撤审') }}</el-button>
              </template>
              <div class="table-set-btn">
                <el-button icon="el-icon-setting" text style="fontSize:16px;"></el-button>
              </div>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div class="pagination">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="localSearch.PageIndex"
        :page-sizes="[20, 30, 40, 50]"
        :page-size="localSearch.PageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="TotalCount"
      />
    </div>

    <el-dialog class="dialog-small" :append-to-body="true" :title="$t('UI.编辑')" v-model="visibleCpltOrder" :close-on-click-modal="false">
      <el-form ref="formDataCpltOrder" :model="formDataCpltOrder" label-width="100px" :rules="ruleFormCpltOrder">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.工单号') + ':'" prop="WorkOrderNo">
              <el-input disabled v-model="formDataCpltOrder.WorkOrderNo"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.报工时间') + ':'" prop="WorkCpltOrderDate">
              <el-date-picker v-model="formDataCpltOrder.WorkCpltOrderDate" value-format="YYYY-MM-DD" format="YYYY-MM-DD" type="date" :placeholder="$t('UI.输入日期')">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.生产中心') + ':'" prop="WorkCenterName">
              <el-input v-model="formDataCpltOrder.WorkCenterName" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.产品编码') + ':'" prop="ProductCode">
              <el-input v-model="formDataCpltOrder.ProductCode" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.产品名称') + ':'" prop="ProductName">
              <el-input v-model="formDataCpltOrder.ProductName" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.产品规格') + ':'" prop="ProductModelNo">
              <el-input v-model="formDataCpltOrder.ProductModelNo" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.合格数') + ':'" prop="Qty">
              <el-input-number v-model="formDataCpltOrder.Qty" :min="0" :controls="false"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.不合格数') + ':'" prop="BadQty">
              <el-input-number v-model="formDataCpltOrder.BadQty" :min="0" :controls="false"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" :autosize="{ minRows: 2 }" v-model="formDataCpltOrder.Memo"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveCpltOrder" :loading="cpltEditLoading" class="dialog-footer-sure">{{ $t('UI.确定') }}</el-button>
          <el-button @click="visibleCpltOrder = false" class="dialog-footer-cancel">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'WorkCpltOrderListView',
  props: {
    searchData: {
      type: Object,
      default: () => ({}),
    },
    statusList: {
      type: Array,
      default: () => ['unreviewed'],
    },
    tableMaxHeight: {
      type: Number,
      default: 0,
    },
  },
  data() {
    return {
      suffix: 'WOM.WorkOrderMgmt.',
      loading: false,
      dataList: [],
      TotalCount: 0,
      multipleSelection: [],
      localSearch: {
        PageIndex: 1,
        PageSize: 50,
      },
      visibleCpltOrder: false,
      cpltEditLoading: false,
      formDataCpltOrder: {},
      ruleFormCpltOrder: {
        WorkOrderNo: [
          { required: true, message: this.$t('UI.请选择工单'), trigger: 'change' }
        ],
        WorkCpltOrderDate: [
          { required: true, message: this.$t('UI.请填写报工时间'), trigger: 'change' }
        ],
        Qty: [
          { required: true, message: this.$t('UI.请填写合格数'), trigger: 'change' }
        ],
        BadQty: [
          { required: true, message: this.$t('UI.请填写不合格数'), trigger: 'change' }
        ],
      },
    }
  },
  computed: {
    listTableHeight() {
      if (this.tableMaxHeight) {
        return this.tableMaxHeight
      }
      return this.$store.state.maxTableHeight
    },
  },
  methods: {
    displayQty(qty) {
      if (qty === null || qty === undefined || qty === '') return 0
      const num = Number(qty)
      if (Number.isNaN(num)) return qty
      return num.toLocaleString('zh-CN')
    },
    getData() {
      const sd = this.searchData || {}
      if (sd.PageIndex) this.localSearch.PageIndex = sd.PageIndex
      if (sd.PageSize) this.localSearch.PageSize = sd.PageSize
      this.InitData()
    },
    InitData() {
      const sd = this.searchData || {}
      const filters = []
      if (sd.QuickKeyword && sd.QuickKeyword !== '') {
        filters.push({ FieldName: 'MfgOrderNo', FieldValues: [sd.QuickKeyword], Operator: 'Contains' })
      } else {
        if (sd.AreaId) {
          filters.push({ FieldName: 'AreaId', FieldValues: [sd.AreaId], Operator: 'Equals' })
        }
        if (sd.ProductId) {
          filters.push({ FieldName: 'ProductId', FieldValues: [sd.ProductId], Operator: 'Equals' })
        }
        if (sd.MfgOrderNo) {
          filters.push({ FieldName: 'MfgOrderNo', FieldValues: [sd.MfgOrderNo], Operator: 'Contains' })
        }
        if (sd.DataRangeList && sd.DataRangeList.length > 0) {
          filters.push({
            FieldName: 'WorkCpltOrderDate',
            FieldValues: [this.$moment(sd.DataRangeList[0]).format('YYYY-MM-DD')],
            Operator: 'IsGreaterThanOrEqaulTo',
          })
          filters.push({
            FieldName: 'WorkCpltOrderDate',
            FieldValues: [this.$moment(sd.DataRangeList[1]).add(1, 'day').format('YYYY-MM-DD')],
            Operator: 'IsLessThan',
          })
        }
      }
      if (this.statusList && this.statusList.length === 1) {
        if (this.statusList.includes('unreviewed')) {
          filters.push({ FieldName: 'ReviewedBy', FieldValues: [null], Operator: 'Equals' })
        } else if (this.statusList.includes('reviewed')) {
          filters.push({ FieldName: 'ReviewedBy', FieldValues: [null], Operator: 'DoesNotEqual' })
        }
      }

      const sortFilter = {
        sortConditions: [{ FieldName: 'WorkCpltOrderDate', Operator: 'DESC' }],
        pageCondition: {
          PageIndex: this.localSearch.PageIndex,
          PageSize: this.localSearch.PageSize,
        },
        filterConditions: filters,
      }
      this.loading = true
      this.$http.post('/api/OrderMgmt/GetWorkCpltOrderList', JSON.stringify(sortFilter)).then(res => {
        this.loading = false
        if (res.status == 200) {
          const result = res.data || {}
          this.TotalCount = result.TotalCount || 0
          this.dataList = result.Collection || []
        } else {
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => {
        this.loading = false
      })
    },
    handleSizeChange(val) {
      this.localSearch.PageSize = val
      this.localSearch.PageIndex = 1
      this.$emit('page-change', { PageIndex: 1, PageSize: val })
      this.InitData()
    },
    handleCurrentChange(val) {
      this.localSearch.PageIndex = val
      this.$emit('page-change', { PageIndex: val, PageSize: this.localSearch.PageSize })
      this.InitData()
    },
    checkCpltVisiable(row) {
      return !row.ReviewedBy
    },
    uncheckCpltVisiable(row) {
      return !!row.ReviewedBy
    },
    editCpltVisiable(row) {
      return !row.ReviewedBy
    },
    deleteCpltVisiable(row) {
      return !row.ReviewedBy
    },
    editCpltOrder(index, row) {
      this.visibleCpltOrder = true
      this.cpltEditLoading = false
      this.$nextTick(() => {
        if (this.$refs.formDataCpltOrder) {
          this.$refs.formDataCpltOrder.resetFields()
        }
        this.formDataCpltOrder = {
          WorkCpltOrderId: row.WorkCpltOrderId,
          WorkCpltOrderDate: row.WorkCpltOrderDate ? this.$moment(row.WorkCpltOrderDate).format('YYYY-MM-DD') : '',
          WorkOrderNo: row.WorkOrderNo,
          WorkOrderId: row.WorkOrderId,
          ProductId: row.ProductId,
          ProductName: row.ProductName,
          ProductCode: row.ProductCode,
          ProductModelNo: row.ProductModelNo,
          WorkCenterId: row.WorkCenterId,
          WorkCenterName: row.WorkCenterName,
          Qty: row.Qty,
          BadQty: row.BadQty,
          Memo: row.Memo || '',
        }
      })
    },
    deleteCpltOrder(index, row) {
      const doc = this
      doc.$confirmMsg(function () {
        doc.$http.get('/api/OrderMgmt/DeleteWorkCpltOrderById', { id: row.WorkCpltOrderId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.删除成功'))
            doc.InitData()
            doc.$emit('changed')
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      })
    },
    saveCpltOrder() {
      this.$refs.formDataCpltOrder.validate(valid => {
        if (!valid) return
        if (this.cpltEditLoading) return
        const doc = this
        doc.formDataCpltOrder.CreatedBy = doc.$store.state.UserId
        doc.formDataCpltOrder.CreatedAt = doc.$moment().format('YYYY-MM-DD HH:mm:ss')
        doc.cpltEditLoading = true
        doc.$http.post('/api/OrderMgmt/UpdateWorkCpltOrder', JSON.stringify(doc.formDataCpltOrder)).then(res => {
          doc.cpltEditLoading = false
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.保存成功'))
            doc.visibleCpltOrder = false
            doc.InitData()
            doc.$emit('changed')
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        }).catch(() => {
          doc.cpltEditLoading = false
        })
      })
    },
    checkCpltOrder(index, row) {
      const doc = this
      doc.$confirmCheckMsg(function () {
        doc.$http.get('/api/OrderMgmt/CheckWorkCpltOrder', {
          id: row.WorkCpltOrderId,
          userId: doc.$store.state.UserId,
        }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.审核成功'))
            doc.InitData()
            doc.$emit('changed')
            doc.promptCloseIfQtyReached(row)
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      })
    },
    promptCloseIfQtyReached(workOrderRow) {
      if (!workOrderRow || !workOrderRow.WorkOrderId) return
      const doc = this
      doc.$http.get('/api/OrderMgmt/GetWorkOrderById', { id: workOrderRow.WorkOrderId }).then(res => {
        if (res.status != 200 || !res.data) return
        const qty = Number(res.data.Qty) || 0
        const reviewed = Number(res.data.ReviewedCpltQty) || 0
        if (qty <= 0 || reviewed < qty) return
        if (String(res.data.WorkOrderStatus) === '400') return
        doc.$confirm(doc.$t('UI.工单数量已达标，是否关闭'), doc.$t('UI.提示'), {
          confirmButtonText: doc.$t('UI.确定'),
          cancelButtonText: doc.$t('UI.取消'),
          type: 'warning'
        }).then(() => {
          doc.closeWorkOrder(res.data)
        }).catch(() => { })
      })
    },
    closeWorkOrder(row) {
      const doc = this
      doc.$confirmCloseWithMemoMsg(function (memo) {
        doc.$http.get('/api/OrderMgmt/closeWorkOrder', {
          id: row.WorkOrderId,
          userId: doc.$store.state.UserId,
          memo: memo
        }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.关闭成功'))
            doc.InitData()
            doc.$emit('changed')
            doc.$bus.$emit('refreshWorkOrder')
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      })
    },
    handleSelectionChange(val) {
      this.multipleSelection = val
    },
    batchCheck() {
      const targets = (this.multipleSelection || []).filter(r => !r.ReviewedBy)
      if (!targets.length) {
        this.$message.warning(this.$t('UI.请选择需要审核的订单'))
        return Promise.resolve()
      }
      return this.$confirm(
        this.$t('UI.确定批量审核吗？'),
        this.$t('UI.提示'),
        {
          confirmButtonText: this.$t('UI.继续'),
          cancelButtonText: this.$t('UI.取消'),
          type: 'warning',
        }
      ).then(async () => {
        let ok = 0
        let fail = 0
        for (const row of targets) {
          try {
            const res = await this.$http.get('/api/OrderMgmt/CheckWorkCpltOrder', {
              id: row.WorkCpltOrderId,
              userId: this.$store.state.UserId,
            })
            if (res.status == 200) {
              ok++
            } else {
              fail++
              this.$message.error(this.resMessage(res))
            }
          } catch (e) {
            fail++
          }
        }
        if (ok) {
          this.$message.success(this.$t('UI.审核成功') + '：' + ok + (fail ? '，失败：' + fail : ''))
        } else if (fail) {
          this.$message.error(this.$t('UI.操作失败'))
        }
        this.multipleSelection = []
        if (this.$refs.multipleTable) {
          this.$refs.multipleTable.clearSelection()
        }
        this.InitData()
        this.$emit('changed')
      }).catch(() => {})
    },
    uncheckCpltOrder(index, row) {
      const doc = this
      doc.$confirmUnCheckMsg(function () {
        doc.$http.get('/api/OrderMgmt/UnCheckWorkCpltOrder', {
          id: row.WorkCpltOrderId,
          userId: doc.$store.state.UserId,
        }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.撤销审核成功'))
            doc.InitData()
            doc.$emit('changed')
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      })
    },
  },
}
</script>
