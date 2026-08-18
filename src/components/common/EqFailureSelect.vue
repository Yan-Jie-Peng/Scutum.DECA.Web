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
            <el-input v-if="filterItems.indexOf('EqFailureCode')>-1" v-model="searchData.EqFailureCode" :placeholder="$t('UI.故障编码')" style="width: 130px;margin-right: 10px;" clearable @click.prevent></el-input>
            <el-input v-if="filterItems.indexOf('EqFailureName')>-1" v-model="searchData.EqFailureName" :placeholder="$t('UI.故障名称')" style="width: 130px;margin-right: 10px;" clearable></el-input>
            <div class="search-btn-popover" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </div>
        </el-form-item>
        <el-input v-model="searchName" style="display: none;"></el-input>
        <el-table :data="tableData" max-height="400" :style="{width:width+'px'}" v-loading="loading" @row-click="rowClick" cell-class-name="pop-cell1">
          <el-table-column property="EqClassName" :label="$t('UI.设备分类')" />
          <el-table-column property="EqFailureCode" :label="$t('UI.故障编码')" />
          <el-table-column property="EqFailureName" :label="$t('UI.故障名称')" />
          <el-table-column property="Memo" :label="$t('UI.备注')" show-overflow-tooltip />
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
  name: 'EqFailureSelect',
  data() {
    return {
      visiblePop: false,
      searchData: {
        PageIndex: 1,
        PageSize: 20,
        EqFailureCode: '',
        EqFailureName: '',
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
      default: 'UI.故障缺陷',
    },
    filters: {
      default: function () {
        return []
      },
      type: Array,
    },
    filterItems: {
      default: function () {
        return ['EqFailureCode', 'EqFailureName']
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
    formatFailureLabel(row) {
      return (row.EqFailureCode || '') + ' ' + (row.EqFailureName || '')
    },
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
        { FieldName: 'EqClassId', FieldValues: [this.eqClassId], Operator: 'Equals' },
      ]
      if (this.searchData.EqFailureName) {
        filter.push({
          FieldName: 'EqFailureName',
          FieldValues: [this.searchData.EqFailureName],
          Operator: 'Contains',
        })
      }
      if (this.searchData.EqFailureCode) {
        filter.push({
          FieldName: 'EqFailureCode',
          FieldValues: [this.searchData.EqFailureCode],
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
      this.$http.post('/api/MaintMgmt/GetEqFailureList', JSON.stringify(sortFilter)).then(res => {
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
      this.searchName = this.formatFailureLabel(row)
      this.$emit('update:modelValue', row.EqFailureId)
      this.$emit('change', row)
    },
  },
}
</script>

<style scoped>
@import "./search.less";
</style>