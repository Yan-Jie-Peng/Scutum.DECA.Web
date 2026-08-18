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
            <el-select v-if="filterItems.indexOf('MfgOrderTypeId')>-1" v-model="searchData.MfgOrderTypeId" style="width:130px;margin-right:10px" clearable :placeholder="$t('UI.类型')">
              <el-option v-for="item in MfgOrderTypeList" :key="item.MfgOrderTypeId" :value="item.MfgOrderTypeId" :label="item.InventoryTypeName"></el-option>
            </el-select>
            <el-input v-if="filterItems.indexOf('MfgOrderNo')>-1" v-model="searchData.MfgOrderNo" :placeholder="$t('UI.订单号')" style="width: 130px;margin-right: 10px;" clearable @click.prevent></el-input>
            <el-input v-if="filterItems.indexOf('InventoryCode')>-1" v-model="searchData.InventoryCode" :placeholder="$t('UI.产品编码')" style="width: 130px;margin-right: 10px;" clearable @click.prevent></el-input>
            <el-input v-if="filterItems.indexOf('InventoryName')>-1" v-model="searchData.InventoryName" :placeholder="$t('UI.产品名称')" style="width: 130px;margin-right: 10px;" clearable></el-input>
            <div class="search-btn-popover" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </div>
        </el-form-item>
        <!-- 加这一层input，是为了在选择了数据以后，让form表单验证必填的红框消失 -->
        <el-input v-model="searchName" style="display: none;"></el-input>
        <el-table :data="tableData" max-height="400" :style="{width:width+'px'}" v-loading="loading" @row-click="rowClick" cell-class-name="pop-cell1">
          <el-table-column :label="$t('UI.订单号')" prop="MfgOrderNo" width="165"> </el-table-column>
          <!-- <el-table-column label="订单状态" prop="MfgOrderStatus" width="80">
            <template #default="{row}">
              <div>
                <div :class="'tag-'+row.MfgOrderStatus" style="display: inline-block;">{{row.MfgOrderStatus=='1'?'等待中':row.MfgOrderStatus=='2'?'已下达':row.MfgOrderStatus=='3'?'备料':row.MfgOrderStatus=='5'?'进行中':row.MfgOrderStatus=='6'?'已完工':row.MfgOrderStatus=='7'?'入库':row.MfgOrderStatus=='8'?'已关闭':''}}</div>
              </div>

            </template>
          </el-table-column> -->
          <el-table-column :label="$t('UI.订单类型')" prop="MfgOrderTypeName" width="135">
          </el-table-column>
          <el-table-column :label="$t('UI.订单日期')" prop="MfgOrderDate" :formatter="DateTimeFormat" width="100"> </el-table-column>
          <el-table-column :label="$t('UI.区域')" prop="AreaName" width="120px"> </el-table-column>
          <!-- <el-table-column label="工序" prop="OperationName"> </el-table-column> -->
          <el-table-column :label="$t('UI.产品编码')" prop="ProductCode"> </el-table-column>
          <el-table-column :label="$t('UI.产品名称')" prop="ProductName"> </el-table-column>
          <el-table-column :label="$t('UI.规格型号')" prop="ProductModelNo" show-overflow-tooltip=""> </el-table-column>
          <el-table-column :label="$t('UI.数量')" prop="Qty" width="80"> </el-table-column>
          <el-table-column :label="$t('UI.计划开始时间')" prop="PlanStartAt" :formatter="DateTimeFormat" width="120"> </el-table-column>
          <el-table-column :label="$t('UI.计划结束时间')" prop="PlanEndAt" :formatter="DateTimeFormat" width="120"> </el-table-column>
        </el-table>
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
        PageSize: 20
      },
      tableData: [],
      MfgOrderTypeList: [],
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
      default: 'UI.订单号',
    },
    filters: {//可以传入额外的查询条件
      default: function () {
        return []
      },
      type: Array
    },
    filterItems: {//默认显示的查询内容，后面可以拓展加入更多的查询条件
      default: function () {
        return ["MfgOrderTypeId", "MfgOrderNo", "InventoryCode", 'InventoryName']
      },
      type: Array
    }

  },
  watch: {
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
    getMfgOrderType(row) {
      let obj = this.MfgOrderTypeList.find(a => {
        return a.MfgOrderTypeId == row.MfgOrderTypeId
      })
      if (obj) {
        return obj.MfgOrderTypeName
      }
    },
    showPop() {
      if (this.disabled) {
        return
      }
      this.visiblePop = !this.visiblePop
      if (this.visiblePop) {
        this.getData()
        this.getMfgOrderType()
      }
    },
    //工单类型
    getMfgOrderType() {
      this.$http.post("/api/OrderMgmt/GetMfgOrderTypeList", "{}").then(res => {
        if (res.status == 200) {
          let result = res.data.Collection;
          this.MfgOrderTypeList = result;
        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      })
    },
    getData() {
      this.loading = true
      // let url = "/api/Aps/GetUnscheduledMfgOrder"
      var filter = [];
      if (this.searchData.InventoryName) {
        filter.push({
          FieldName: "InventoryName",
          FieldValues: [this.searchData.InventoryName],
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
      if (this.searchData.InventoryCode) {
        filter.push({
          FieldName: "InventoryCode",
          FieldValues: [this.searchData.InventoryCode],
          Operator: "Contains"
        });
      }
      if (this.searchData.MfgOrderTypeId) {
        filter.push({ FieldName: "MfgOrderTypeId", FieldValues: [this.searchData.MfgOrderTypeId], Operator: "Equals" });
      }
      if (this.filters.length > 0) {//传入更多的查询条件
        this.filters.forEach(item => {
          filter.push(item)
        })
      }
      filter.push({
        FieldName: "MfgOrderStatus",
        FieldValues: [200],
        Operator: "Or"
      });
      var sortFilter = {
        sortConditions: [{ FieldName: "MfgOrderDate", Operator: "DESC" }, { FieldName: "MfgOrderId", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      sortFilter.filterConditions = filter;
      // this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
      //   this.loading = false
      //   if (res.status == 200) {
      //     let data = res.data
      //     let arr = []
      //     data.forEach(item1 => {
      //       item1.WorkOrderUnscheduledList = item1.WorkOrderUnscheduledList.filter(a => {
      //         return a.UnscheduledQty > 0
      //       })
      //       item1.WorkOrderUnscheduledList.forEach(item2 => {
      //         let obj = {
      //           MfgOrderId: item1.MfgOrderId,
      //           MfgOrderDate: item1.MfgOrderDate,
      //           MfgOrderNo: item1.MfgOrderNo,
      //           MfgOrderTypeName: item1.MfgOrderTypeName,
      //           RoutingId: item1.RoutingId,
      //           PlanStartAt: item1.PlanStartAt,
      //           PlanEndAt: item1.PlanEndAt,
      //           MfgOrderDate: item1.MfgOrderDate,
      //           MfgOrderStatus: item1.MfgOrderStatus,
      //           ProductName: item2.ProductName,
      //           ProductCode: item2.ProductCode,
      //           ProductId: item2.ProductId,
      //           OperationId: item2.OperationId,
      //           OperationName: item2.OperationName,
      //           OperationSn: item2.OperationSn,
      //           ProductModelNo: item2.ProductModelNo,
      //           UnscheduledQty: item2.UnscheduledQty
      //         }
      //         arr.push(obj)
      //       })
      //       this.tableData = arr


      //     })
      //   } else {
      //     this.$message.error(doc.resMessage(res));
      //   }
      // });



      let URL;
      URL = "/api/OrderMgmt/GetMfgOrderList"
      this.$http
        .post(URL, JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false
          if (res.status == 200) {
            let result = res.data.Collection
            this.tableData = result
          } else {
            let str = this.resMessage(res)
            this.$message.error(str)
          }
        })
        .catch(e => {
          this.loading = false
        })
    },

    //搜索
    refreshSearch() {
      this.searchData.PageIndex = 1;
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
      this.searchName = row.MfgOrderNo
      this.$emit("update:modelValue", row.MfgOrderId);
      this.$emit("change", row)
    }
  },
}
</script>

<style scoped>
@import "./search.less";

.tag-1 {
  height: 24px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 1) !important;
  background: var(--color-status-orange);
}
.tag-2 {
  height: 24px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 1) !important;
  background: var(--color-status-purple);
}
.tag-3 {
  height: 24px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 1) !important;
  background: var(--color-status-cyan);
}
.tag-5 {
  height: 24px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 1) !important;
  background: var(--color-status-green);
}
.tag-6 {
  height: 24px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 1) !important;
  background: var(--color-status-blue);
}
.tag-7 {
  height: 24px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 1) !important;
  background: var(--color-status-teal);
}
.tag-8 {
  height: 24px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 1) !important;
  background: var(--color-status-gray);
}
</style>
