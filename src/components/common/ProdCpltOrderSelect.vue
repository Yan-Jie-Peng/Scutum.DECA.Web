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
        <el-form-item>
          <div style="display: flex;justify-content:right;width: 100%;margin-bottom:10px">
            <el-select v-if="filterItems.indexOf('AreaId')>-1" v-model="searchData.AreaId" style="width:130px;margin-right:10px" filterable clearable :placeholder="$t('UI.区域')" @change="onAreaChange">
              <el-option v-for="item in AreaList" :key="item.AreaId" :value="item.AreaId" :label="item.AreaName"></el-option>
            </el-select>
            <el-input v-if="filterItems.indexOf('MfgOrderNo')>-1" v-model="searchData.MfgOrderNo" :placeholder="$t('UI.订单号')" style="width: 130px;margin-right: 10px;" clearable @click.prevent></el-input>
            <el-input v-if="filterItems.indexOf('ProductCode')>-1" v-model="searchData.ProductCode" :placeholder="$t('UI.产品编码')" style="width: 130px;margin-right: 10px;" clearable @click.prevent></el-input>
            <el-input v-if="filterItems.indexOf('ProductName')>-1" v-model="searchData.ProductName" :placeholder="$t('UI.产品名称')" style="width: 130px;margin-right: 10px;" clearable></el-input>
            <div class="search-btn-popover" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </div>
        </el-form-item>
        <el-input v-model="searchName" style="display: none;"></el-input>
        <el-table :data="tableData" max-height="400" :style="{width:width+'px'}" v-loading="loading" @row-click="rowClick" cell-class-name="pop-cell1">
          <el-table-column :label="$t('UI.订单号')" prop="MfgOrderNo" width="165"></el-table-column>
          <el-table-column :label="$t('UI.完工日期')" prop="OrderDate" :formatter="DateTimeFormat" width="110"></el-table-column>
          <el-table-column :label="$t('UI.产品编码')" prop="ProductCode" width="180"></el-table-column>
          <el-table-column :label="$t('UI.产品名称')" prop="ProductName" min-width="180"></el-table-column>
          <el-table-column :label="$t('UI.产品规格')" prop="ProductModelNo" min-width="160"></el-table-column>
          <el-table-column :label="$t('UI.数量')" prop="Qty" width="80"></el-table-column>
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
        PageSize: 20
      },
      tableData: [],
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
    name: {},
    width: {
      default: 500
    },
    modelValue: {
      default: "",
    },
    placeholder: {
      default: 'UI.订单号',
    },
    labelField: {
      default: "MfgOrderNo"
    },
    filters: {
      default: function () {
        return []
      },
      type: Array
    },
    filterItems: {
      default: function () {
        return ["AreaId", "MfgOrderNo", "ProductCode", "ProductName"]
      },
      type: Array
    }
  },
  watch: {
    'modelValue': {
      deep: true,
      handler: function () {
        if (!this.modelValue) {
          this.searchName = ""
        } else {
          this.searchName = this.searchName ? this.searchName : this.name ? this.name : ""
        }
      }
    },
    'name': {
      deep: true,
      handler: function (newv) {
        if (newv) {
          setTimeout(() => {
            this.searchName = newv
          }, 100)
        }
      }
    }
  },
  mounted() {
    const doc = this
    document.body.addEventListener('click', function () {
      doc.visiblePop = false
    })
    if (this.name) {
      this.searchName = this.name
    }
  },
  methods: {
    showPop() {
      if (this.disabled) {
        return
      }
      this.visiblePop = !this.visiblePop
      if (this.visiblePop) {
        this.getData()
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
    getData() {
      this.loading = true
      const filter = [];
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
      if (this.searchData.ProductCode) {
        filter.push({
          FieldName: "ProductCode",
          FieldValues: [this.searchData.ProductCode],
          Operator: "Contains"
        });
      }
      if (this.searchData.AreaId) {
        filter.push({ FieldName: "AreaId", FieldValues: [this.searchData.AreaId], Operator: "Equals" });
      }
      if (this.filters.length > 0) {
        this.filters.forEach(item => {
          filter.push(item)
        })
      }
      const sortFilter = {
        sortConditions: [{ FieldName: "OrderDate", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        },
        filterConditions: filter
      };
      this.$http.post("/api/OrderMgmt/GetProdCpltOrderList", JSON.stringify(sortFilter)).then(res => {
        this.loading = false
        if (res.status == 200) {
          this.TotalCount = res.data.TotalCount;
          this.tableData = res.data.Collection
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.getData();
    },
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
      this.searchName = row[this.labelField] || row.MfgOrderNo
      this.$emit("update:modelValue", row.ProdCpltOrderId);
      this.$emit("change", row)
    }
  },
}
</script>

<style scoped>
@import "./search.less";
</style>
