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
            <el-input v-if="filterItems.indexOf('TagName')>-1" v-model="searchData.TagName" :placeholder="$t('UI.点位名称')" style="width: 130px;margin-right: 10px;" clearable></el-input>
            <el-input v-if="filterItems.indexOf('TagAddress')>-1" v-model="searchData.TagAddress" :placeholder="$t('UI.点位地址')" style="width: 130px;margin-right: 10px;" clearable @click.prevent></el-input>
            <div class="search-btn-popover" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </div>
        </el-form-item>
        <!-- 加这一层input，是为了在选择了数据以后，让form表单验证必填的红框消失 -->
        <el-input v-model="searchName" style="display: none;"></el-input>
        <el-table :data="tableData" max-height="400" :style="{width:width+'px'}" v-loading="loading" @row-click="rowClick" cell-class-name="pop-cell1">
          <el-table-column property="TagName" :label="$t('UI.点位名称')" />
          <el-table-column property="TagAddress" :label="$t('UI.点位编码')" />
          <el-table-column property="Memo" :label="$t('UI.点位别名')" />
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
      default: 'UI.点位名称',
    },
    filters: {//可以传入额外的查询条件
      default: function () {
        return []
      },
      type: Array
    },
    filterItems: {//默认显示的查询内容，后面可以拓展加入更多的查询条件
      default: function () {
        return ["TagAddress", 'TagName']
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
    },
    filters: {
      deep: true,
      handler: function (newv, oldV) {
        this.getData()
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
    showPop() {
      if (this.disabled) {
        return
      }
      this.visiblePop = !this.visiblePop
      if (this.visiblePop == true) {
        this.getData()
      }
    },
    getData() {
      this.loading = true
      var url = "/api/Iot/GetTagList";
      var filter = [];
      if (this.searchData.TagName) {
        filter.push({
          FieldName: "TagName",
          FieldValues: [this.searchData.TagName],
          Operator: "Contains"
        });
      }
      if (this.searchData.TagAddress) {
        filter.push({
          FieldName: "TagAddress",
          FieldValues: [this.searchData.TagAddress],
          Operator: "Contains"
        });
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
      this.searchName = row.TagFullName
      this.$emit("update:modelValue", row.TagId);
      this.$emit("change", row)
    }
  },
}
</script>

<style scoped>
@import "./search.less";
</style>
