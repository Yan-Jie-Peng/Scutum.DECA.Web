<template>
  <div :class="disabled?'search-out search-out-disabled':searchName?'search-out search-out-selected':'search-out '" @click.stop>
    <el-popover placement="bottom" :visible="visiblePop">
      <template #reference>
        <div style="height: 100%;">
          <input
            class="search-name"
            v-model="searchName"
            :placeholder="$t(placeholder)"
            :disabled="disabled"
            :readonly="selectOnly"
            @click.stop="onTriggerClick"
            @input="onManualInput"
            @paste="onPasteTrim"
          />
          <i class="el-icon-arrow-down search-arrow-btn" @click.stop="showPop"></i>
        </div>
      </template>
      <div @click.stop @paste="onPasteTrim">
        <!-- 加一层el-form-item可以避免触发form表单里面验证必填 -->
        <el-form-item>

          <div style="display: flex;justify-content:right;align-items:center;width: 100%;margin-bottom:10px">
            <el-select v-if="filterItems.indexOf('InventoryTypeId')>-1" v-model="searchData.InventoryTypeId" style="width:130px;margin-right:10px" clearable :placeholder="$t('UI.类型')">
              <el-option v-for="item in InventoryTypeList" :key="item.InventoryTypeId" :value="item.InventoryTypeId" :label="item.InventoryTypeName"></el-option>
            </el-select>
            <el-input v-if="filterItems.indexOf('InventoryCode')>-1" v-model="searchData.InventoryCode" :placeholder="$t('UI.产品编码')" style="width: 130px;margin-right: 10px;" clearable @click.prevent></el-input>
            <!-- <input type="text" v-model="searchData.InventoryCode" placeholder="产品编码"> -->
            <el-input v-if="filterItems.indexOf('InventoryName')>-1" v-model="searchData.InventoryName" :placeholder="$t('UI.产品名称')" style="width: 130px;margin-right: 10px;" clearable></el-input>
            <div class="search-btn-popover" @click="refreshSearch">{{ $t('UI.查询') }}</div>
            <el-checkbox v-model="exactSearch" style="margin-left:10px">{{ $t('UI.精确查询') }}</el-checkbox>
          </div>
        </el-form-item>
        <!-- 加这一层input，是为了在选择了数据以后，让form表单验证必填的红框消失 -->
        <el-input v-model="searchName" style="display: none;"></el-input>
        <el-table :data="tableData" max-height="400" :style="{width:width+'px'}" v-loading="loading" @row-click="rowClick" cell-class-name="pop-cell1">
          <el-table-column property="InventoryCode" :label="$t('UI.产品编码')" />
          <el-table-column property="InventoryName" :label="$t('UI.产品名称')" />
        </el-table>
        <div class="pagination">
          <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-size="searchData.PageSize" layout="total,  prev, pager, next" :total="TotalCount"></el-pagination>
        </div>
      </div>

    </el-popover>
    <i class="el-icon-circle-close" v-show="searchName" @click="clear"></i>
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
      InventoryTypeList: [],
      TotalCount: 0,
      loading: false,
      searchName: "",
      exactSearch: false,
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
    keyword: {
      default: "",
    },
    placeholder: {
      default: 'UI.产品编码',
    },
    filters: {//可以传入额外的查询条件
      default: function () {
        return []
      },
      type: Array
    },
    filterItems: {//默认显示的查询内容，后面可以拓展加入更多的查询条件
      default: function () {
        return ["InventoryTypeId", "InventoryCode", 'InventoryName']
      },
      type: Array
    },
    /** true：只能弹窗点选，禁止输入框手输/模糊关键字 */
    selectOnly: {
      type: Boolean,
      default: false,
    },
  },
  watch: {
    'modelValue': {
      deep: true,
      handler: function (newv, oldV) {
        if (this._fromSelf) {
          this._fromSelf = false
          return
        }
        if (!this.modelValue) {
          this.searchName = this.keyword || ""
        } else {
          this.searchName = this.searchName ? this.searchName : this.name ? this.name : ""
        }
      }
    },
    'keyword': {
      handler: function (newv) {
        if (!this.modelValue && newv !== this.searchName) {
          this.searchName = newv || ""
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
    if (this.keyword) {
      this.searchName = this.keyword
    } else if (this.name) {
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
        this.getInventoryTypes()
      }
    },
    onTriggerClick() {
      if (this.selectOnly) {
        this.showPop()
      }
    },
    //存货类型
    getInventoryTypes() {
      this.$http.post("/api/MasterData/GetInventoryTypeList", "{}").then(res => {
        if (res.status == 200) {
          let result = res.data.Collection;
          this.InventoryTypeList = result;

        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      })
    },
    getData() {
      this.loading = true
      var url = "/api/MasterData/GetInventoryList";
      var filter = [];
      const textOp = this.exactSearch ? "Equals" : "Contains";
      if (this.searchData.InventoryName) {
        filter.push({
          FieldName: "InventoryName",
          FieldValues: [this.searchData.InventoryName],
          Operator: textOp
        });
      }
      if (this.searchData.InventoryCode) {
        filter.push({
          FieldName: "InventoryCode",
          FieldValues: [this.searchData.InventoryCode],
          Operator: textOp
        });
      }
      if (this.searchData.InventoryTypeId) {
        filter.push({ FieldName: "InventoryTypeId", FieldValues: [this.searchData.InventoryTypeId], Operator: "Equals" });
      }
      if (this.filters.length > 0) {//传入更多的查询条件
        this.filters.forEach(item => {
          filter.push(item)
        })
      }
      var sortFilter = {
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
          this.tableData = res.data.Collection;
        } else {
          this.$message.error(doc.resMessage(res));
        }
      });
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
    onManualInput() {
      if (this.selectOnly) return
      this.visiblePop = false
      const keyword = (this.searchName || "").trim()
      this._fromSelf = !!this.modelValue
      if (this.modelValue) {
        this.$emit("update:modelValue", "")
      }
      this.$emit("update:keyword", keyword)
      this.$emit("change", {})
    },
    clear() {
      this.searchName = ""
      this.$emit("update:modelValue", "")
      this.$emit("update:keyword", "")
      this.$emit("change", {})
    },
    onPasteTrim(e) {
      const el = e.target
      // selectOnly 只禁止触发框手输/粘贴；弹层内筛选输入框仍允许粘贴
      if (this.selectOnly && el && el.classList && el.classList.contains('search-name')) {
        e.preventDefault()
        return
      }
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
      this.searchName = row.InventoryCode
      this.$emit("update:modelValue", row.InventoryId);
      this.$emit("update:keyword", row.InventoryCode)
      this.$emit("change", row)
    }
  },
}
</script>

<style scoped>
@import "./search.less";
.search-arrow-btn {
  width: 28px !important;
  right: 0 !important;
  background: #f5f7fa;
  border-left: 1px solid #e2e3e5;
  border-radius: 0 var(--el-inputs-border-radius) var(--el-inputs-border-radius) 0;
  color: #909399;
}
.search-arrow-btn:hover {
  background: #ebeef5;
  color: var(--color-theme2);
}
:deep(input.search-name) {
  width: calc(100% - 28px);
}
</style>
