<template>
  <div class="t-search-box search-toolbar">
    <div class="t-search-input-box t-search-input-box-3-btn">
      <el-row class="t-search-container search-row-full search-toolbar-row">
        <div v-if="title" class="panel-title">{{ title }}</div>
        <slot name="title"></slot>
        <div class="search-right">
          <div v-if="showQuick" class="search-toolbar-quick">
            <el-input :model-value="quickValue" :placeholder="$t(quickPlaceholder)" clearable @update:model-value="onQuickValueChange" @keyup.enter="handleQuickEnter" @blur="handleQuickBlur" />
          </div>
          <el-popover v-if="showQuery" :visible="popoverVisible" :placement="placement" :width="popoverWidth" trigger="click" :popper-class="popperClass" @update:visible="onPopoverVisibleUpdate">
            <template #reference>
              <el-button class="search-toolbar-query-btn" type="primary" plain>{{ $t(queryLabel) }}</el-button>
            </template>
            <div class="search-toolbar-popover">
              <div class="search-toolbar-popover-filters">
                <slot name="filters"></slot>
              </div>
              <div class="search-toolbar-popover-footer">
                <el-button class="search-toolbar-btn-apply" @click="handleApply">{{ $t(applyLabel) }}</el-button>
                <el-button class="search-toolbar-btn-reset" @click="handleReset">{{ $t(resetLabel) }}</el-button>
              </div>
            </div>
          </el-popover>
          <div class="search-toolbar-actions">
            <slot name="actions"></slot>
            <el-tooltip v-if="showRefresh" :content="$t('UI.刷新列表')" placement="top">
              <el-button class="search-toolbar-refresh-btn" plain icon="el-icon-refresh" @click="handleRefresh">
              </el-button>
            </el-tooltip>
            <el-tooltip v-if="showColumnSetting" :content="$t('UI.字段配置')" placement="top">
              <el-button class="search-toolbar-refresh-btn search-toolbar-column-btn" plain @click="handleColumnSetting">
                <i class="scutumfont scutum-scc-parameter"></i>
              </el-button>
            </el-tooltip>
          </div>
        </div>
      </el-row>
    </div>
  </div>
</template>

<script>
export default {
  name: 'SearchToolbar',
  props: {
    title: {
      type: String,
      default: ''
    },
    queryLabel: {
      type: String,
      default: 'UI.高级筛选'
    },
    showRefresh: {
      type: Boolean,
      default: true
    },
    showColumnSetting: {
      type: Boolean,
      default: false
    },
    showQuick: {
      type: Boolean,
      default: false
    },
    showQuery: {
      type: Boolean,
      default: true
    },
    quickValue: {
      type: String,
      default: ''
    },
    quickPlaceholder: {
      type: String,
      default: 'UI.快速查找'
    },
    applyLabel: {
      type: String,
      default: 'UI.确定'
    },
    resetLabel: {
      type: String,
      default: 'UI.重置'
    },
    popoverWidth: {
      type: [Number, String],
      default: 420
    },
    placement: {
      type: String,
      default: 'bottom-end'
    },
    popperClass: {
      type: String,
      default: ''
    },
  },
  data() {
    return {
      popoverVisible: false,
      // pointerdown 时就算好：清空图标等会立刻卸掉 DOM，事后 closest 会误判
      _advFilterPointerOnAuxiliary: false
    }
  },
  watch: {
    popoverVisible(val) {
      if (val) {
        this._advFilterPointerOnAuxiliary = false
      }
    }
  },
  mounted() {
    this._onGlobalPointerDown = (e) => {
      if (!this.popoverVisible) return
      this._advFilterPointerOnAuxiliary = this.isClickOnAuxiliaryFloatingLayer(e.target)
    }
    document.addEventListener('pointerdown', this._onGlobalPointerDown, true)
  },
  beforeUnmount() {
    document.removeEventListener('pointerdown', this._onGlobalPointerDown, true)
  },
  methods: {
    isClickOnAuxiliaryFloatingLayer(target) {
      if (!target || typeof target.closest !== 'function') return false
      return Boolean(
        target.closest('.el-select__popper') ||
        target.closest('.el-picker__popper') ||
        target.closest('.el-picker-panel') ||
        target.closest('.el-time-picker__panel') ||
        target.closest('.el-cascader__dropdown') ||
        target.closest('.el-autocomplete-suggestion') ||
        target.closest('.el-dropdown__popper') ||
        target.closest('.el-popover')
      )
    },
    onPopoverVisibleUpdate(val) {
      if (val === false && this._advFilterPointerOnAuxiliary) {
        return
      }
      this.popoverVisible = val
    },
    onQuickValueChange(value) {
      this.$emit('update:quickValue', value)
    },
    handleQuickEnter() {
      this.$emit('quick-apply')
    },
    handleQuickBlur() {
      this.$emit('quick-blur')
    },
    handleApply() {
      this.$emit('apply')
      this.popoverVisible = false
    },
    handleReset() {
      this.$emit('reset')
    },
    handleRefresh() {
      this.$emit('refresh')
    },
    handleColumnSetting() {
      this.$emit('column-setting')
    },
    close() {
      this.popoverVisible = false
    }
  }
}
</script>
