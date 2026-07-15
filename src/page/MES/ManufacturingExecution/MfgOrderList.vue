<template>
  <div style="height:100%">
    <div class="table-main" :style="{height:$store.state.maxTableHeight +'px'}">
      <el-table :height="$store.state.maxTableHeight" row-key="MfgOrderId" :data="dataList" border highlight-current-row ref="multipleTable" header-cell-class-name="table-header" :row-class-name="routingEmptyRowClass" v-loading="loading">
        <el-table-column :label="$t('UI.序号')" width="55">
          <template #default="{$index}">{{ $index + 1 }}</template>
        </el-table-column>
        <el-table-column prop="ProdOrderNo" width="160" :label="$t('UI.销售订单号')">
        </el-table-column>
        <el-table-column :label="$t('UI.订单号')" prop="MfgOrderNo" width="165"> </el-table-column>
        <el-table-column :label="$t('UI.订单状态')" prop="MfgOrderStatus" width="80">
          <template #default="{row}">
            <div v-show="row.MfgOrderStatus=='1'" class="tag-status tag-status-orange">{{ $t('UI.等待中') }}</div>
            <div v-show="row.MfgOrderStatus=='2'" class="tag-status tag-status-purple">{{ $t('UI.已下达') }}</div>
            <div v-show="row.MfgOrderStatus=='3'" class="tag-status tag-status-cyan">{{ $t('UI.备料') }}</div>
            <div v-show="row.MfgOrderStatus=='5'" class="tag-status tag-status-green">{{ $t('UI.进行中') }}</div>
            <div v-show="row.MfgOrderStatus=='6'" class="tag-status tag-status-blue">{{ $t('UI.已完工') }}</div>
            <div v-show="row.MfgOrderStatus=='7'" class="tag-status tag-status-teal">{{ $t('UI.入库') }}</div>
            <div v-show="row.MfgOrderStatus=='8'" class="tag-status tag-status-gray">{{ $t('UI.已关闭') }}</div>
          </template>
        </el-table-column>
        <el-table-column :label="$t('UI.订单类型')" prop="MfgOrderTypeId" width="135">
          <template #default="{row}">
            {{getMfgOrderType(row)}}
          </template>
        </el-table-column>
        <el-table-column :label="$t('UI.订单日期')" prop="MfgOrderDate" :formatter="DateTimeFormat" width="100"> </el-table-column>
        <!-- <el-table-column :label="$t('UI.区域')" prop="AreaName" width="120px"> </el-table-column> -->
        <el-table-column :label="$t('UI.部门')" prop="DeptName" width="120px"> </el-table-column>
        <el-table-column :label="$t('UI.产品编码')" prop="ProductCode" min-width="220"> </el-table-column>
        <el-table-column :label="$t('UI.产品名称')" prop="ProductName" min-width="220"> </el-table-column>
        <el-table-column :label="$t('UI.规格型号')" prop="ProductModelNo"> </el-table-column>
        <el-table-column :label="$t('UI.数量')" prop="Qty" width="80"> </el-table-column>
        <el-table-column :label="$t('UI.完工数量')" prop="CpltQty" width="90"> </el-table-column>
        <el-table-column :label="$t('UI.单位')" prop="ProductUnitName" width="80"> </el-table-column>
        <el-table-column :label="$t('UI.工艺路线')" prop="RoutingVersion" > </el-table-column>

        <el-table-column :label="$t('UI.计划开始时间')" prop="PlanStartAt" :formatter="DateTimeFormat" width="120"> </el-table-column>
        <el-table-column :label="$t('UI.计划结束时间')" prop="PlanEndAt" :formatter="DateTimeFormat" width="120"> </el-table-column>
        <el-table-column prop="CreatedByName" :label="$t('UI.制单人')" width="100" show-overflow-tooltip />
        <el-table-column prop="CreatedAt" :label="$t('UI.制单时间')" :formatter="DateTimeFormatHM" width="150" />
        <el-table-column prop="ReviewedByName" :label="$t('UI.审核人')" width="100" show-overflow-tooltip />
        <el-table-column prop="ReviewedAt" :label="$t('UI.审核时间')" :formatter="DateTimeFormatHM" width="150" />
        <el-table-column :label="$t('UI.备注')" prop="Memo" > </el-table-column>
        <el-table-column :label="$t('UI.操作')" fixed="right" width="80" align="center">
          <template #default="{row,$index}">
            <el-tooltip placement="left" effect="light">
              <template #content>
                <el-button text class="main-operation-button" @click="show($index, row)"  >{{$t('UI.查看')}}</el-button>
                <el-button text class="main-operation-button" v-show="EditVisiable(row)" @click="handleEdit($index, row)" :disabled="DisabledBtn(suffix+'Edit')">
                  {{$t('UI.编辑')}}</el-button>
                <el-button text class="main-operation-button" v-show="CheckVisiable(row)" @click="check($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                  {{$t('UI.审核')}}</el-button>
                <el-button text class="main-operation-button" v-show="UnCheckVisiable(row)" @click="uncheck($index, row)" :disabled="DisabledBtn(suffix+'Audit')">
                  {{$t('UI.撤审')}}</el-button>
                <el-button text class="main-operation-button" v-show="DeleteVisiable(row)" @click="deleteRow($index, row)" :disabled="DisabledBtn(suffix+'Delete')">
                  {{$t('UI.删除')}}</el-button>
                <el-button text class="main-operation-button" v-show="routingIdIsNull(row)" @click="autoCloneRouting(row)">
                  {{ $t('UI.智能拷贝') }}</el-button>
              </template>
              <div class="table-set-btn">
                <el-button icon="el-icon-setting" type="text" style="font-size:16px;"></el-button>
              </div>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

    </div>
    <div class="pagination">
      <el-pagination @size-change=" handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount">
      </el-pagination>
    </div>
  </div>
</template>

<script>
export default {
  name: '',
  data() {
    return {
      suffix: 'APS.MfgOrder.',
      MORequirements: "",
      dialogMORequirementVisible: false,
      MfgOrderId: "",
      InventoryId: "",
      SearchInvList: [],
      SearchParamsList: [],
      loading: true,
      searchData: {
        PageIndex: 1,
        PageSize: 20,
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      dataList: [],
      classItems: [],
    }
  },
  props: ["searchData0", "MfgOrderTypeList", "type", "AreaList", "DepartmentList"],
  created() { },
  computed: {},
  mounted() {
  },
  watch: {
  },
  components: {},
  methods: {
    getMfgOrderType(row) {
      let obj = this.MfgOrderTypeList.find(a => {
        return a.MfgOrderTypeId == row.MfgOrderTypeId
      })
      if (obj) {
        return obj.MfgOrderTypeName
      }
    },
    //审核
    check: function (index, row) {
      var doc = this;
      doc.$confirmCheckMsg(function () {
        var url = '/api/OrderMgmt/CheckMfgOrder';
        doc.$http.get(url, { 'id': row.MfgOrderId, 'userId': doc.$store.state.UserId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.审核成功"));
            doc.$bus.$emit("refreshMfgOrder")
            doc.getData()
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      })
    },
    //撤审
    uncheck: function (index, row) {
      var doc = this;
      doc.$confirmUnCheckMsg(function () {
        var url = '/api/OrderMgmt/UnCheckMfgOrder';
        doc.$http.get(url, { 'id': row.MfgOrderId, 'userId': doc.$store.state.UserId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.撤销审核成功"));
            doc.$bus.$emit("refreshMfgOrder")
            doc.getData()
          }
          else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      })
    },
    //删除
    deleteRow(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        var url = '/api/OrderMgmt/DeleteMfgOrderById';
        doc.$http.get(url, { 'id': row.MfgOrderId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"));
            doc.$bus.$emit("refreshMfgOrder")
            doc.getData()
          }
          else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      })
    },
    autoCloneRouting(row) {
      var doc = this;
      doc.$confirm(doc.$t('UI.确认拷贝工艺路线吗？'), doc.$t('UI.提示'), {
        confirmButtonText: doc.$t('UI.确定'),
        cancelButtonText: doc.$t('UI.取消'),
        type: 'warning',
      }).then(() => {
        doc.$http.post('/api/OrderMgmt/AutoCloneRoutingForMfgOrder?id=' + row.MfgOrderId + '&userId=' + doc.$store.state.UserId).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.拷贝成功'));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }).catch(() => {});
    },
    EditVisiable(row) {
      if (row.MfgOrderStatus == '1') return true;
      else return false;
    },
    CheckVisiable(row) {
      if (row.MfgOrderStatus == '1') return true;
      else return false;
    },
    UnCheckVisiable(row) {
      if (row.MfgOrderStatus == '2') return true;
      else return false;
    },
    DeleteVisiable(row) {
      if (row.MfgOrderStatus == '1') return true;
      else return false;
    },
    routingIdIsNull(row) {
      return row.RoutingId === null;
    },
    hasRoutingVersion(row) {
      return row.RoutingVersion != null && String(row.RoutingVersion).trim() !== '';
    },
    routingEmptyRowClass({ row }) {
      if (!this.hasRoutingVersion(row)) {
        return 'routing-version-empty-row';
      }
      return '';
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val
      this.searchData.PageIndex = 1
      this.InitData()
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val
      this.InitData()
    },

    //编辑
    handleEdit(index, row) {
      this.$emit("handleEdit0", index, row)
    },
    //查看
    show(index, row) {
      this.$emit("show0", index, row)
    },

    getData() {
      this.searchData = JSON.parse(JSON.stringify(this.searchData0))
      this.InitData()
    },
    InitData: function () {
      //查询条件
      var sortFilter = {
        sortConditions: [{ FieldName: "MfgOrderDate", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = []
      filters.push({ FieldName: 'SiteId', FieldValues: [this.$store.state.defaultSiteId], Operator: 'Equals' })
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (this.searchData.ProductId && this.searchData.ProductId != '') {
          filters.push({ FieldName: 'ProductId', FieldValues: [this.searchData.ProductId], Operator: 'Equals' })
        }
        if (this.searchData.MfgOrderTypeId && this.searchData.MfgOrderTypeId != '') {
          filters.push({ FieldName: 'MfgOrderTypeId', FieldValues: [this.searchData.MfgOrderTypeId], Operator: 'Equals' })
        }
        if (this.searchData.MfgOrderNo && this.searchData.MfgOrderNo != '') {
          filters.push({ FieldName: 'MfgOrderNo', FieldValues: [this.searchData.MfgOrderNo], Operator: 'Contains' })
        }
        if (this.searchData.DeptId && this.searchData.DeptId != '') {
          filters.push({ FieldName: 'DeptId', FieldValues: [this.searchData.DeptId], Operator: 'Equals' })
        }
        if (this.searchData.DataRangeList && this.searchData.DataRangeList.length > 0) {
          filters.push({ FieldName: 'MfgOrderDate', FieldValues: [this.$moment(this.searchData.DataRangeList[0]).format("YYYY-MM-DD")], Operator: 'IsGreaterThanOrEqaulTo' })
          filters.push({ FieldName: 'MfgOrderDate', FieldValues: [this.$moment(this.searchData.DataRangeList[1]).add(1, 'day').format("YYYY-MM-DD")], Operator: 'IsLessThan' })
        }
        if (this.type && this.type.length > 0) {
          filters.push({ FieldName: 'MfgOrderStatus', FieldValues: this.type, Operator: 'Or' })
        }
        sortFilter.filterConditions = filters
        this.loading = true
        let URL;
        URL = "/api/OrderMgmt/GetMfgOrderList"
        this.$http
          .post(URL, JSON.stringify(sortFilter))
          .then(res => {
            this.loading = false
            if (res.status == 200) {
              let result = res.data
              this.TotalCount = result.TotalCount
              this.dataList = result.Collection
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

  },
}
</script>
<style scoped>
:deep(.routing-version-empty-row) {
  --el-table-tr-bg-color: #fd9b9b;
}
:deep(.routing-version-empty-row td.el-table__cell) {
  background-color: #fd9b9b !important;
}
:deep(.el-table__body tr.routing-version-empty-row.current-row > td.el-table__cell) {
  background-color: #fd9b9b !important;
}
</style>

