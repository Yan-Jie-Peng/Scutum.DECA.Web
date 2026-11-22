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
            <el-select v-if="filterItems.indexOf('EqClassId')>-1" v-show="!EqClassId" v-model="searchData.EqClassId" style="width:130px;margin-right:10px" clearable :placeholder="$t('UI.设备分类')">
              <el-option v-for="item in eqClassList" :key="item.EqClassId" :value="item.EqClassId" :label="item.EqClassName"></el-option>
            </el-select>
            <el-input v-if="filterItems.indexOf('EqCode')>-1" v-model="searchData.EqCode" :placeholder="$t('UI.设备编码')" style="width: 130px;margin-right: 10px;" clearable @click.prevent></el-input>
            <el-input v-if="filterItems.indexOf('EqName')>-1" v-model="searchData.EqName" :placeholder="$t('UI.设备名称')" style="width: 130px;margin-right: 10px;" clearable></el-input>
            <div class="search-btn-popover" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </div>
        </el-form-item>
        <el-input v-model="searchName" style="display: none;"></el-input>
        <el-table :data="tableData" max-height="400" :style="{width:width+'px'}" v-loading="loading" @row-click="rowClick" cell-class-name="pop-cell1">
          <el-table-column property="EqClassName" :label="$t('UI.设备分类')" />
          <el-table-column property="EqCode" :label="$t('UI.设备编码')" />
          <el-table-column property="EqName" :label="$t('UI.设备名称')" />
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
import { getEqList } from '@/api/equipment/eq'
import { getEqClassList } from '@/api/equipment/eqClass'

export default {
  name: 'EqSelect',
  data() {
    return {
      visiblePop: false,
      searchData: {
        PageIndex: 1,
        PageSize: 20,
        EqClassId: '',
        EqCode: '',
        EqName: '',
      },
      tableData: [],
      eqClassList: [],
      TotalCount: 0,
      loading: false,
      searchName: '',
      EqClassId:""
    }
  },
  props: {
    disabled: {
      default: false,
    },
    name: {},
    width: {
      default: 500,
    },
    modelValue: {
      default: '',
    },
    placeholder: {
      default: 'UI.设备',
    },
    filters: {
      default: function () {
        return []
      },
      type: Array,
    },
    filterItems: {
      default: function () {
        return ['EqClassId', 'EqCode', 'EqName']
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
    document.body.addEventListener('click', function () {
      doc.visiblePop = false
    })
    if (this.name) {
      this.searchName = this.name
    }
  },
  methods: {
    formatEqLabel(row) {
      return row.EqName 
    },
    showPop() {
      if (this.disabled) {
        return
      }
      this.visiblePop = !this.visiblePop
      if (this.visiblePop) {
        this.getData()
        this.loadEqClassList()
      }
    },
    loadEqClassList() {
      getEqClassList({}).then(res => {
        if (res.status == 200) {
          this.eqClassList = res.data.Collection || []
        }
      })
    },
    getData() {
      this.loading = true
      const filter = []
      if (this.searchData.EqName) {
        filter.push({
          FieldName: 'EqName',
          FieldValues: [this.searchData.EqName],
          Operator: 'Contains',
        })
      }
      if (this.searchData.EqCode) {
        filter.push({
          FieldName: 'EqCode',
          FieldValues: [this.searchData.EqCode],
          Operator: 'Contains',
        })
      }
      const forceFilters = this.filters || []
      let hasForcedEqClass = false
      if (forceFilters.length > 0) {
        forceFilters.forEach(item => {
          if (item.FieldName == 'EqClassId') {
            this.EqClassId = item.FieldValues[0]
            this.searchData.EqClassId = this.EqClassId
            hasForcedEqClass = true
          }
          filter.push(item)
        })
      }
      if (this.searchData.EqClassId && !hasForcedEqClass) {
        filter.push({ FieldName: 'EqClassId', FieldValues: [this.searchData.EqClassId], Operator: 'Equals' })
      }
      const sortFilter = {
        sortConditions: [{ FieldName: 'EqCode', Operator: 'ASC' }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize,
        },
        filterConditions: filter,
      }
      getEqList(sortFilter).then(res => {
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
      this.searchName = this.formatEqLabel(row)
      this.$emit('update:modelValue', row.EqId)
      this.$emit('change', row)
    },
  },
}
</script>

<style scoped>
@import "./search.less";
</style>