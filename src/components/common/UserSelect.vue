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
            <el-input v-if="filterItems.indexOf('UserCode')>-1" v-model="searchData.UserCode" :placeholder="$t('UI.账号')" style="width: 130px;margin-right: 10px;" clearable @click.prevent></el-input>
            <el-input v-if="filterItems.indexOf('UserName')>-1" v-model="searchData.UserName" :placeholder="$t('UI.名称')" style="width: 130px;margin-right: 10px;" clearable></el-input>
            <div class="search-btn-popover" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </div>
        </el-form-item>
        <el-input v-model="searchName" style="display: none;"></el-input>
        <el-table :data="tableData" max-height="400" :style="{width:width+'px'}" v-loading="loading" @row-click="rowClick" cell-class-name="pop-cell1">
          <el-table-column property="UserCode" :label="$t('UI.账号')" />
          <el-table-column property="UserName" :label="$t('UI.名称')" />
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
  name: 'UserSelect',
  data() {
    return {
      visiblePop: false,
      searchData: {
        PageIndex: 1,
        PageSize: 20,
        UserCode: '',
        UserName: '',
      },
      tableData: [],
      TotalCount: 0,
      loading: false,
      searchName: '',
    }
  },
  props: {
    disabled: { default: false },
    name: {},
    width: { default: 500 },
    modelValue: { default: '' },
    placeholder: { default: 'UI.维修人' },
    filters: {
      default: () => [],
      type: Array,
    },
    filterItems: {
      default: () => ['UserCode', 'UserName'],
      type: Array,
    },
    onlyEnabled: { default: true },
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
          setTimeout(() => { this.searchName = newv }, 100)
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
    formatUserLabel(row) {
      return (row.UserCode || '') + ' ' + (row.UserName || '')
    },
    showPop() {
      if (this.disabled) return
      this.visiblePop = !this.visiblePop
      if (this.visiblePop) {
        this.getData()
      }
    },
    getData() {
      this.loading = true
      const filter = [
        { FieldName: 'IsDelete', FieldValues: [false], Operator: 'Equals' },
      ]
      if (this.onlyEnabled) {
        filter.push({ FieldName: 'IsEnable', FieldValues: [true], Operator: 'Equals' })
      }
      if (this.searchData.UserCode) {
        filter.push({ FieldName: 'UserCode', FieldValues: [this.searchData.UserCode], Operator: 'Contains' })
      }
      if (this.searchData.UserName) {
        filter.push({ FieldName: 'UserName', FieldValues: [this.searchData.UserName], Operator: 'Contains' })
      }
      this.filters.forEach(item => filter.push(item))
      const sortFilter = {
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize,
        },
        filterConditions: filter,
      }
      this.$http.post('/api/SystemMgmt/GetUserList', JSON.stringify(sortFilter)).then(res => {
        this.loading = false
        if (res.status == 200) {
          const result = res.data
          this.TotalCount = result.TotalCount
          this.tableData = result.Collection || []
        } else {
          this.$message.error(this.resMessage(res))
        }
      }).catch(() => { this.loading = false })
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
      this.searchName = this.formatUserLabel(row)
      this.$emit('update:modelValue', row.UserId)
      this.$emit('change', row)
    },
  },
}
</script>

<style scoped>
@import "./search.less";
</style>