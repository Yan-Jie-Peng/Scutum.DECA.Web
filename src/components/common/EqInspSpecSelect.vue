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
            <el-input v-if="filterItems.indexOf('EqInspSpecCode')>-1" v-model="searchData.EqInspSpecCode" :placeholder="$t('UI.编码')" style="width: 130px;margin-right: 10px;" clearable @click.prevent></el-input>
            <el-input v-if="filterItems.indexOf('EqInspSpecName')>-1" v-model="searchData.EqInspSpecName" :placeholder="$t('UI.名称')" style="width: 130px;margin-right: 10px;" clearable></el-input>
            <div class="search-btn-popover" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </div>
        </el-form-item>
        <el-input v-model="searchName" style="display: none;"></el-input>
        <el-table :data="tableData" max-height="400" :style="{width:width+'px'}" v-loading="loading" @row-click="rowClick" cell-class-name="pop-cell1">
          <el-table-column property="EqClassName" :label="$t('UI.设备分类')" />
          <el-table-column property="EqInspSpecCode" :label="$t('UI.编码')" />
          <el-table-column property="EqInspSpecName" :label="$t('UI.名称')" />
          <el-table-column property="EqInspSpecVersion" :label="$t('UI.版本')" />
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
  name: 'EqInspSpecSelect',
  data() {
    return {
      visiblePop: false,
      searchData: {
        PageIndex: 1,
        PageSize: 20,
        EqInspSpecCode: '',
        EqInspSpecName: '',
      },
      tableData: [],
      TotalCount: 0,
      loading: false,
      searchName: '',
    }
  },
  props: {
    disabled: {
      default: false,
    },
    /** 未选择设备分类时禁止打开选择器 */
    eqClassId: {
      default: '',
    },
    name: {},
    width: {
      default: 500,
    },
    modelValue: {
      default: '',
    },
    placeholder: {
      default: 'UI.点检规格书',
    },
    /** 规格书状态，默认 300 已发布 */
    specStatus: {
      default: 300,
    },
    filters: {
      default: function () {
        return []
      },
      type: Array,
    },
    filterItems: {
      default: function () {
        return ['EqInspSpecCode', 'EqInspSpecName']
      },
      type: Array,
    },
  },
  watch: {
    modelValue: {
      deep: true,
      handler() {
        if (!this.modelValue) {
          this.searchName = ''
        } else {
          this.searchName = this.searchName ? this.searchName : this.name ? this.name : ''
        }
      },
    },
    name: {
      deep: true,
      handler(newv) {
        if (newv) {
          setTimeout(() => {
            this.searchName = newv
          }, 100)
        }
      },
    },
  },
  mounted() {
    const doc = this
    document.body.onclick = function () {
      doc.visiblePop = false
    }
    if (this.name) {
      this.searchName = this.name
    }
  },
  methods: {
    showPop() {
      if (this.disabled) {
        return
      }
      if (!this.eqClassId) {
        this.$message.warning(this.$t('UI.请选择') + this.$t('UI.设备分类'))
        return
      }
      this.visiblePop = !this.visiblePop
      if (this.visiblePop) {
        this.getData()
      }
    },
    getData() {
      if (!this.eqClassId) {
        this.tableData = []
        this.TotalCount = 0
        return
      }
      this.loading = true
      const filter = [
        { FieldName: 'EqInspSpecStatus', FieldValues: [this.specStatus], Operator: 'Equals' },
        { FieldName: 'EqClassId', FieldValues: [this.eqClassId], Operator: 'Equals' },
      ]
      if (this.searchData.EqInspSpecName) {
        filter.push({
          FieldName: 'EqInspSpecName',
          FieldValues: [this.searchData.EqInspSpecName],
          Operator: 'Contains',
        })
      }
      if (this.searchData.EqInspSpecCode) {
        filter.push({
          FieldName: 'EqInspSpecCode',
          FieldValues: [this.searchData.EqInspSpecCode],
          Operator: 'Contains',
        })
      }
      if (this.filters.length > 0) {
        this.filters.forEach(item => {
          filter.push(item)
        })
      }
      const sortFilter = {
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize,
        },
        filterConditions: filter,
      }
      this.$http.post('/api/MaintMgmt/GetEqInspSpecList', JSON.stringify(sortFilter)).then(res => {
        this.loading = false
        if (res.status == 200) {
          const result = res.data
          this.TotalCount = result.TotalCount
          this.tableData = result.Collection || []
        } else {
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => {
        this.loading = false
      })
    },
    refreshSearch() {
      this.searchData.PageIndex = 1
      this.getData()
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val
      this.searchData.PageIndex = 1
      this.getData()
    },
    handleCurrentChange(val) {
      this.searchData.PageIndex = val
      this.getData()
    },
    clear() {
      this.searchName = ''
      this.$emit('update:modelValue', '')
      this.$emit('change', {})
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
      this.searchName = row.EqInspSpecName
      this.$emit('update:modelValue', row.EqInspSpecId)
      this.$emit('change', row)
    },
  },
}
</script>

<style scoped>
@import "./search.less";
</style>