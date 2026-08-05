<template>
  <el-drawer
    v-model="visible"
    :title="$t('UI.字段配置')"
    direction="rtl"
    size="940px"
    :append-to-body="true"
    class="ui-column-setting-drawer"
    @closed="onClosed"
  >
    <div class="ui-column-setting-body">
      <div class="ui-column-setting-scroll">
        <div class="ui-column-setting-head">
          <span class="col-drag"></span>
          <span class="col-sn">{{ $t('UI.序号') }}</span>
          <span class="col-code">{{ $t('UI.字段编码') }}</span>
          <span class="col-name">{{ $t('UI.显示名称') }}</span>
          <span class="col-width">{{ $t('UI.列宽百分比') }}</span>
          <span class="col-align">{{ $t('UI.对齐方式') }}</span>
          <span class="col-freeze">{{ $t('UI.冻结列') }}</span>
          <span class="col-visible">{{ $t('UI.显示') }}</span>
          <span class="col-format">{{ $t('UI.格式化') }}</span>
        </div>
        <draggable
          v-model="editList"
          item-key="ColumnCode"
          handle=".drag-handle"
          animation="150"
          class="ui-column-setting-list"
        >
          <template #item="{ element: row, index }">
            <div class="ui-column-setting-row">
              <span class="col-drag">
                <i class="s-iconfont s-icon-gengduo3 drag-handle"></i>
              </span>
              <span class="col-sn">{{ index + 1 }}</span>
              <span class="col-code">{{ row.ColumnCode }}</span>
              <span class="col-name">
                <el-input v-model="row.ColumnDisplayName" maxlength="25" />
              </span>
              <span class="col-width">
                <el-input-number
                  v-model="row.ColumnWidth"
                  :min="1"
                  :max="100"
                  :controls="false"
                  :value-on-clear="null"
                  :disabled="!row.IsVisible"
                />
              </span>
              <span class="col-align">
                <el-select v-model="row.AlignMode">
                  <el-option :value="1" :label="$t('UI.左')" />
                  <el-option :value="2" :label="$t('UI.中')" />
                  <el-option :value="3" :label="$t('UI.右')" />
                </el-select>
              </span>
              <span class="col-freeze">
                <el-select v-model="row.FreezeMode">
                  <el-option :value="0" :label="$t('UI.无')" />
                  <el-option :value="1" :label="$t('UI.左')" />
                  <el-option :value="2" :label="$t('UI.右')" />
                </el-select>
              </span>
              <span class="col-visible">
                <el-switch v-model="row.IsVisible" @change="(val) => onVisibleChange(row, val)" />
              </span>
              <span class="col-format">
                <el-select
                  v-if="row.formatType"
                  v-model="row.FormatString"
                  clearable
                  :placeholder="$t('UI.请选择')"
                >
                  <el-option
                    v-for="opt in getFormatOptions(row.formatType)"
                    :key="opt.value"
                    :label="$t(opt.labelKey)"
                    :value="opt.value"
                  />
                </el-select>
                <span v-else class="format-disabled">{{ $t('UI.不支持') }}</span>
              </span>
            </div>
          </template>
        </draggable>
      </div>
      <div class="ui-column-setting-footer">
        <el-button v-if="hasDbConfig" class="dialog-footer-cancel ui-column-setting-reset" :loading="resetting" :disabled="busy" @click="handleReset">
          {{ $t('UI.恢复默认设置') }}
        </el-button>
        <el-button
          v-if="isAdmin"
          class="dialog-footer-cancel"
          :loading="savingPublic"
          :disabled="busy"
          @click="handleSave(true)"
        >{{ $t('UI.保存为公共配置') }}</el-button>
        <el-button type="info" class="dialog-footer-sure" :loading="savingPersonal" :disabled="busy" @click="handleSave(false)">
          {{ $t('UI.确 定') }}
        </el-button>
        <el-button class="dialog-footer-cancel" :disabled="busy" @click="visible = false">{{ $t('UI.取 消') }}</el-button>
      </div>
    </div>
  </el-drawer>
</template>

<script>
import draggable from 'vuedraggable'
import {
  mergeColumns,
  resolveDefaultColumns,
  toSaveColumns,
  isAdminUser,
} from '@/utils/uiColumn'
import { getFormatOptions } from '@/config/uiTable/formatOptions'
import { saveUiTableColumns, resetUiTableColumns } from '@/api/uiSetting'

export default {
  name: 'UiColumnSettingDialog',
  components: { draggable },
  props: {
    uiTableCode: {
      type: String,
      required: true,
    },
    defaultColumns: {
      type: Array,
      required: true,
    },
    hasDbConfig: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      visible: false,
      savingPersonal: false,
      savingPublic: false,
      resetting: false,
      editList: [],
    }
  },
  computed: {
    isAdmin() {
      return isAdminUser(this.$store)
    },
    busy() {
      return this.savingPersonal || this.savingPublic || this.resetting
    },
  },
  methods: {
    getFormatOptions,
    open(currentColumns) {
      const defaults = resolveDefaultColumns(this.defaultColumns, this.$t.bind(this))
      this.editList = mergeColumns(defaults, currentColumns || []).map(c => ({
        ...c,
        // 未显示或宽度为 0 → 输入框显示为空
        ColumnWidth: c.IsVisible === false || !c.ColumnWidth
          ? null
          : Number(c.ColumnWidth),
      }))
      this.visible = true
    },
    onVisibleChange(row, visible) {
      if (!visible) {
        row.ColumnWidth = null
      }
    },
    onClosed() {
      this.editList = []
      this.savingPersonal = false
      this.savingPublic = false
      this.resetting = false
    },
    async handleSave(asPublic) {
      if (asPublic && !this.isAdmin) {
        this.$message.warning(this.$t('UI.仅管理员可保存公共配置'))
        return
      }
      if (this.busy) return
      if (!this.validateVisibleColumnWidths()) return
      const columns = toSaveColumns(this.editList)
      if (asPublic) this.savingPublic = true
      else this.savingPersonal = true
      try {
        const res = await saveUiTableColumns({
          UiTableCode: this.uiTableCode,
          IsPublic: !!asPublic,
          Columns: columns,
        })
        if (res && res.status === 200) {
          this.$message.success(this.$t('UI.保存成功'))
          this.visible = false
          this.$emit('saved')
        } else {
          this.$message.error(this.resMessage ? this.resMessage(res) : (res && res.message) || this.$t('UI.保存失败'))
        }
      } catch (e) {
        this.$message.error(this.$t('UI.保存失败'))
      } finally {
        this.savingPersonal = false
        this.savingPublic = false
      }
    },
    validateVisibleColumnWidths() {
      const invalid = (this.editList || []).find(c => {
        if (!c || c.IsVisible === false) return false
        const w = Number(c.ColumnWidth)
        return c.ColumnWidth == null || c.ColumnWidth === '' || Number.isNaN(w) || w <= 0
      })
      if (!invalid) return true
      const name = invalid.ColumnDisplayName || invalid.ColumnCode || ''
      this.$message.warning(this.$t('UI.请填写') + name + this.$t('UI.的列宽'))
      return false
    },
    handleReset() {
      if (this.busy) return
      this.$confirm(this.$t('UI.确认恢复默认列配置'), this.$t('UI.提示'), {
        type: 'warning',
      }).then(async () => {
        this.resetting = true
        try {
          const res = await resetUiTableColumns(this.uiTableCode)
          if (res && res.status === 200) {
            this.$message.success(this.$t('UI.已恢复默认'))
            this.visible = false
            this.$emit('saved')
          } else {
            this.$message.success(this.$t('UI.已恢复默认'))
            this.visible = false
            this.$emit('saved', { useDefault: true })
          }
        } catch (e) {
          this.$message.success(this.$t('UI.已恢复默认'))
          this.visible = false
          this.$emit('saved', { useDefault: true })
        } finally {
          this.resetting = false
        }
      }).catch(() => {})
    },
  },
}
</script>

<style scoped>
.ui-column-setting-body {
  display: flex;
  flex-direction: column;
  height: 100%;
  box-sizing: border-box;
}
.ui-column-setting-scroll {
  flex: 1;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
}
.ui-column-setting-head,
.ui-column-setting-row {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 4px;
  box-sizing: border-box;
  width: 100%;
}
.ui-column-setting-head {
  position: sticky;
  top: 0;
  z-index: 1;
  background: #f5f7fa;
  border: 1px solid #ebeef5;
  border-bottom: none;
  font-size: 13px;
  color: #606266;
  font-weight: 600;
}
.ui-column-setting-list {
  border: 1px solid #ebeef5;
}
.ui-column-setting-row {
  border-bottom: 1px solid #ebeef5;
  background: #fff;
}
.ui-column-setting-row:last-child {
  border-bottom: none;
}
.ui-column-setting-row:hover {
  background: #fafafa;
}
.col-drag { width: 24px; flex-shrink: 0; text-align: center; }
.col-sn { width: 48px; flex-shrink: 0; text-align: center; }
.col-code {
  width: 140px;
  flex-shrink: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.col-name { flex: 1; min-width: 120px; }
.col-width { width: 72px; flex-shrink: 0; }
.col-align { width: 88px; flex-shrink: 0; }
.col-freeze { width: 88px; flex-shrink: 0; }
.col-visible { width: 56px; flex-shrink: 0; text-align: center; }
.col-format { width: 120px; flex-shrink: 0; }
.col-name :deep(.el-input),
.col-width :deep(.el-input-number),
.col-align :deep(.el-select),
.col-freeze :deep(.el-select),
.col-format :deep(.el-select),
.col-format :deep(.el-input) {
  width: 100%;
}
.drag-handle {
  cursor: move;
  color: #666;
}
.format-disabled {
  color: #999;
  font-size: 12px;
}
.ui-column-setting-footer {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
  width: 100%;
  padding-top: 16px;
  margin-top: 12px;
  border-top: 1px solid #ebeef5;
  flex-shrink: 0;
}
.ui-column-setting-reset {
  margin-right: auto;
}
</style>

<style>
.ui-column-setting-drawer.el-drawer {
  display: flex;
  flex-direction: column;
}
.ui-column-setting-drawer .el-drawer__body {
  flex: 1;
  min-height: 0;
  padding: 12px 16px 16px;
  overflow-x: hidden;
  overflow-y: hidden;
  display: flex;
  flex-direction: column;
}
</style>
