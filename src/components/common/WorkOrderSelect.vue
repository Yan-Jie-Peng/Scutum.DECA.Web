<template>
  <div :class="disabled?'search-out search-out-disabled':searchName?'search-out search-out-selected':'search-out '" @click.stop>
    <el-popover placement="bottom" :visible="visiblePop">
      <template #reference>
        <div style="height: 100%;" @click="showPop">
          <div :class="searchName?'search-name':'search-name search-name-placeholder'">{{ searchName ? searchName : $t(placeholder) }}</div>
          <i class="el-icon-arrow-down"></i>
        </div>
      </template>
      <div @click.stop @paste="onPasteTrim">
        <!-- 加一层el-form-item可以避免触发form表单里面验证必填 -->
        <el-form-item>
          <div style="display: flex;justify-content:right;width: 100%;margin-bottom:10px">
            <el-select v-if="filterItems.indexOf('AreaId')>-1" v-model="searchData.AreaId" style="width:130px;margin-right:10px" filterable :clearable="!areaDisabled" :disabled="areaDisabled" :placeholder="$t('UI.区域')" @change="onAreaChange">
              <el-option v-for="item in AreaList" :key="item.AreaId" :value="item.AreaId" :label="item.AreaName"></el-option>
            </el-select>
            <el-input v-if="filterItems.indexOf('MfgOrderNo')>-1" v-model="searchData.MfgOrderNo" :placeholder="$t('UI.ERP工单号')" style="width: 130px;margin-right: 10px;" clearable @click.prevent></el-input>
            <el-select v-if="filterItems.indexOf('WorkOrderType')>-1" v-model="searchData.WorkOrderType" style="width:130px;margin-right:10px" clearable :placeholder="$t('UI.类型')">
              <el-option v-for="item in WorkOrderTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
            </el-select>
            <el-input v-if="filterItems.indexOf('WorkOrderNo')>-1" v-model="searchData.WorkOrderNo" :placeholder="$t('UI.工单号')" style="width: 130px;margin-right: 10px;" clearable @click.prevent></el-input>
            <el-input v-if="filterItems.indexOf('ProductCode')>-1" v-model="searchData.ProductCode" :placeholder="$t('UI.产品编码')" style="width: 130px;margin-right: 10px;" clearable @click.prevent></el-input>
            <el-input v-if="filterItems.indexOf('ProductName')>-1" v-model="searchData.ProductName" :placeholder="$t('UI.产品名称')" style="width: 130px;margin-right: 10px;" clearable></el-input>
            <div class="search-btn-popover" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </div>
        </el-form-item>
        <!-- 加这一层input，是为了在选择了数据以后，让form表单验证必填的红框消失 -->
        <el-input v-model="searchName" style="display: none;"></el-input>
        <el-table :data="tableData" max-height="400" :style="{width:width+'px'}" v-loading="loading" @row-click="rowClick" cell-class-name="pop-cell1">
          <el-table-column :label="$t('UI.订单号')" prop="MfgOrderNo" width="165">
          </el-table-column>
          <el-table-column :label="$t('UI.工单号')" prop="WorkOrderNo" width="165"> </el-table-column>
          <el-table-column :label="$t('UI.工单日期')" prop="WorkOrderDate" :formatter="DateTimeFormat" width="100"> </el-table-column>
          <el-table-column :label="$t('UI.生产中心')" prop="WorkCenterName" width="120px"></el-table-column>
          <el-table-column :label="$t('UI.产品编码')" prop="ProductCode" width="180px">
          </el-table-column>
          <el-table-column :label="$t('UI.产品名称')" prop="ProductName" min-width="180px">
          </el-table-column>
          <el-table-column :label="$t('UI.产品规格')" prop="ProductModelNo" min-width="180px">
          </el-table-column>
          <el-table-column :label="$t('UI.工序')" prop="OperationName">
          </el-table-column>
          <el-table-column :label="$t('UI.数量')" prop="Qty">
          </el-table-column>
          <el-table-column :label="$t('UI.计划开始时间')" prop="PlanStartAt" :formatter="DateTimeFormatHMS" width="110px">
          </el-table-column>
          <el-table-column :label="$t('UI.计划结束时间')" prop="PlanEndAt" :formatter="DateTimeFormatHMS" width="110px">
          </el-table-column>
          <el-table-column :label="$t('UI.工单类型')" width="135">
            <template #default="{ row }">{{ getWorkOrderTypeName(row) }}</template>
          </el-table-column>
        </el-table>
        <div class="pagination">
          <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-size="searchData.PageSize" layout="total,  prev, pager, next" :total="TotalCount"></el-pagination>
        </div>
      </div>

    </el-popover>
    <i class="el-icon-circle-close" v-show="modelValue&&modelValue!=''" @click="clear"></i>
  </div>
</template>

<script>
export default {
  name: '',
  data() {
    return {
      visiblePop: false,
      searchData: {
        PageIndex: 1,
        PageSize: 20,
        AreaId: '',
        MfgOrderNo: '',
        WorkOrderType: '',
        WorkOrderNo: '',
        ProductCode: '',
        ProductName: '',
      },
      tableData: [],
      WorkOrderTypeList: [],
      AreaList: [],
      TotalCount: 0,
      loading: false,
      searchName: ""
    }
  },
  props: {
    disabled: {
      default: false
    },
    name: {},//用于form表单里面，查看的时候回显selectName值
    width: {//宽度
      default: 500
    },
    modelValue: {
      default: "",
    },
    placeholder: {
      default: 'UI.工单号',
    },
    labelField: {
      default: "WorkOrderNo"
    },
    filters: {//可以传入额外的查询条件
      default: function () {
        return []
      },
      type: Array
    },
    filterItems: {//默认显示的查询内容，后面可以拓展加入更多的查询条件
      default: function () {
        return ["WorkOrderType", "WorkOrderNo", "ProductCode", 'ProductName']
      },
      type: Array
    },
    defaultAreaId: {
      default: null,
    },
    areaDisabled: {
      default: false,
      type: Boolean,
    },

  },
  watch: {
    defaultAreaId: {
      immediate: true,
      handler(val) {
        if (val !== '' && val != null) {
          this.searchData.AreaId = val
        }
      },
    },
    'modelValue': {
      deep: true,
      handler: function (newv, oldV) {
        if (!this.modelValue) {
          this.searchName = ""
        } else {
          this.searchName = this.searchName ? this.searchName : this.name ? this.name : ""
        }
      }
    },
    'name': {
      deep: true,
      handler: function (newv, oldV) {
        if (newv) {
          setTimeout(() => {
            this.searchName = newv
          }, 100)
        }
      }
    }
  },
  created() { },
  computed: {},
  mounted() {
    let doc = this
    document.body.addEventListener('click', function () {
      doc.visiblePop = false
    })
    if (this.name) {
      this.searchName = this.name
    }
  },
  methods: {
    getWorkOrderTypeName(row) {
      let obj = this.WorkOrderTypeList.find(a => {
        return a.EnumValue == row.WorkOrderType
      })
      if (obj) {
        return obj.DisplayName
      }
    },
    showPop() {
      if (this.disabled) {
        return
      }
      this.visiblePop = !this.visiblePop
      if (this.visiblePop) {
        this.getData()
        this.loadWorkOrderTypeList()
        if (this.filterItems.indexOf('AreaId') > -1) {
          this.getAreas()
        }
      }
    },
    getAreas() {
      this.$http.post("/api/FactoryModel/GetAreaList", JSON.stringify({
        filterConditions: [{ FieldName: 'HasWorkCenter', FieldValues: [true], Operator: 'Equals' }],
        sortConditions: [{ FieldName: "SortNo", Operator: "ASC" }],
      })).then(res => {
        if (res.status == 200) {
          this.AreaList = res.data.Collection || [];
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    },
    onAreaChange() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    loadWorkOrderTypeList() {
      this.$http.post("/api/OrderMgmt/GetWorkOrderTypeList", "{}").then(res => {
        if (res.status == 200) {
          this.WorkOrderTypeList = res.data;
        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      })
    },
    getData() {
      this.loading = true
      let url = "/api/OrderMgmt/GetWorkOrderList"
      var filter = [];
      if (this.searchData.ProductName) {
        filter.push({
          FieldName: "ProductName",
          FieldValues: [this.searchData.ProductName],
          Operator: "Contains"
        });
      }
      if (this.searchData.MfgOrderNo) {
        filter.push({
          FieldName: "MfgOrderNo",
          FieldValues: [this.searchData.MfgOrderNo],
          Operator: "Contains"
        });
      }
      if (this.searchData.WorkOrderNo) {
        filter.push({
          FieldName: "WorkOrderNo",
          FieldValues: [this.searchData.WorkOrderNo],
          Operator: "Contains"
        });
      }
      if (this.searchData.ProductCode) {
        filter.push({
          FieldName: "ProductCode",
          FieldValues: [this.searchData.ProductCode],
          Operator: "Contains"
        });
      }
      if (this.searchData.WorkOrderType) {
        filter.push({ FieldName: "WorkOrderType", FieldValues: [this.searchData.WorkOrderType], Operator: "Equals" });
      }
      if (this.searchData.AreaId) {
        filter.push({ FieldName: "AreaId", FieldValues: [this.searchData.AreaId], Operator: "Equals" });
      }
      if (this.filters.length > 0) {//传入更多的查询条件
        this.filters.forEach(item => {
          filter.push(item)
        })
      }
      var sortFilter = {
        sortConditions: [{ FieldName: "WorkOrderDate", Operator: "DESC" }, { FieldName: "WorkOrderId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      sortFilter.filterConditions = filter;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        this.loading = false
        if (res.status == 200) {
          this.TotalCount = res.data.TotalCount;
          let data = res.data.Collection
          this.tableData = data
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },

    resetSearch() {
      const pageSize = this.searchData.PageSize || 20
      this.searchData = {
        PageIndex: 1,
        PageSize: pageSize,
        AreaId: this.defaultAreaId != null && this.defaultAreaId !== '' ? this.defaultAreaId : '',
        MfgOrderNo: '',
        WorkOrderType: '',
        WorkOrderNo: '',
        ProductCode: '',
        ProductName: '',
      }
      this.tableData = []
      this.TotalCount = 0
    },
    //搜索
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.getData();
    },
    clear() {
      this.searchName = ""
      this.$emit("update:modelValue", "");
      this.$emit("change", {})
    },
    onPasteTrim(e) {
      const el = e.target
      if (el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA') return
      const text = (e.clipboardData || window.clipboardData).getData('text') || ''
      const trimmed = text.trim()
      if (trimmed === text) return
      e.preventDefault()
      const start = el.selectionStart ?? 0
      const end = el.selectionEnd ?? 0
      el.value = el.value.slice(0, start) + trimmed + el.value.slice(end)
      el.dispatchEvent(new Event('input', { bubbles: true }))
    },
    rowClick(row) {
      const text = window.getSelection && window.getSelection().toString()
      if (text) return
      this.visiblePop = false
      this.searchName = row[this.labelField] || row.WorkOrderNo
      this.$emit("update:modelValue", row.WorkOrderId);
      this.$emit("change", row)
    }
  },
}
</script>

<style scoped>
@import "./search.less";

.tag-100 {
  height: 24px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 1) !important;
  background: #ef8a22;
}
.tag-200 {
  height: 24px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 1) !important;
  background: #aa76e3;
}

.tag-210 {
  height: 24px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 1) !important;
  background: #32ce7b;
}

.tag-220 {
  height: 24px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 1) !important;
  background: #fadb14;
}

.tag-300 {
  height: 24px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 1) !important;
  background: #445ff7;
}
.tag-400 {
  height: 24px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 1) !important;
  background: #8c8c8c;
}
</style>
