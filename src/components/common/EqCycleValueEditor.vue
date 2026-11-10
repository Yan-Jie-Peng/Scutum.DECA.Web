<template>
  <div v-if="kind !== 'none'" class="eq-cycle-editor">
    <div v-for="(row, index) in rows" :key="index" class="eq-cycle-editor__row">
      <el-select
        v-if="kind === 'week'"
        v-model="row.weekday"
        :disabled="disabled"
        clearable
        placeholder="星期"
        style="width: 110px"
        @change="emitValue"
      >
        <el-option v-for="opt in weekdayOptions" :key="opt.value" :value="opt.value" :label="opt.label" />
      </el-select>
      <el-select
        v-if="kind === 'quarter'"
        v-model="row.part"
        :disabled="disabled"
        clearable
        placeholder="旬"
        style="width: 100px"
        @change="emitValue"
      >
        <el-option v-for="opt in quarterOptions" :key="opt.value" :value="opt.value" :label="opt.label" />
      </el-select>
      <el-select
        v-if="kind === 'year'"
        v-model="row.month"
        :disabled="disabled"
        clearable
        placeholder="月"
        style="width: 90px"
        @change="emitValue"
      >
        <el-option v-for="opt in monthOptions" :key="opt.value" :value="opt.value" :label="opt.label" />
      </el-select>
      <el-select
        v-if="kind === 'month' || kind === 'quarter' || kind === 'year'"
        v-model="row.day"
        :disabled="disabled"
        clearable
        placeholder="日期"
        style="width: 100px"
        @change="emitValue"
      >
        <el-option v-for="opt in dayOptions" :key="opt.value" :value="opt.value" :label="opt.label" />
      </el-select>
      <el-time-picker
        v-model="row._time"
        format="HH:mm"
        value-format="HH:mm"
        :disabled="disabled"
        :clearable="false"
        style="width: 120px"
        placeholder="HH:mm"
        @change="onTimeChange(row)"
      />
      <el-button
        v-if="!disabled"
        circle
        icon="el-icon-delete"
        :disabled="rows.length <= 1"
        @click="removeRow(index)"
      />
    </div>
    <el-button v-if="!disabled" text type="primary" icon="el-icon-plus" @click="addRow">
      {{ $t('UI.添加') }}
    </el-button>
  </div>
  <span v-else class="eq-cycle-editor__empty">—</span>
</template>

<script>
import {
  CYCLE_KIND,
  createEmptyCycleRows,
  parseCycleValue,
  serializeCycleValue,
  getWeekdayOptions,
  getQuarterPartOptions,
  getDayOptions,
  getMonthOptions,
} from '@/utils/eqCycleValue'

function withPickerTime(rows) {
  return (rows || []).map((r) => ({
    ...r,
    _time: r.time || '',
  }))
}

export default {
  name: 'EqCycleValueEditor',
  props: {
    modelValue: {
      type: [String, Number],
      default: '',
    },
    cycleKind: {
      type: String,
      default: CYCLE_KIND.NONE,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['update:modelValue', 'inputting'],
  data() {
    return {
      rows: [],
      weekdayOptions: getWeekdayOptions(),
      quarterOptions: getQuarterPartOptions(),
      dayOptions: getDayOptions(),
      monthOptions: getMonthOptions(),
      lastEmitted: null,
    }
  },
  computed: {
    kind() {
      return this.cycleKind || CYCLE_KIND.NONE
    },
  },
  watch: {
    cycleKind() {
      this.lastEmitted = null
      this.reloadRows()
    },
    modelValue(val) {
      // 自身 emit 后不要用序列化结果回刷，否则未填完的行会被丢掉
      if (val === this.lastEmitted) return
      this.reloadRows()
    },
  },
  mounted() {
    this.reloadRows()
  },
  methods: {
    reloadRows() {
      if (this.kind === CYCLE_KIND.NONE) {
        this.rows = []
        return
      }
      this.rows = withPickerTime(parseCycleValue(this.modelValue, this.kind))
    },
    onTimeChange(row) {
      row.time = row._time || ''
      this.emitValue()
    },
    addRow() {
      this.rows.push(withPickerTime(createEmptyCycleRows(this.kind, 1))[0])
      this.emitValue()
    },
    removeRow(index) {
      if (this.rows.length <= 1) return
      this.rows.splice(index, 1)
      this.emitValue()
    },
    emitValue() {
      const value = serializeCycleValue(
        this.rows.map((r) => ({ ...r, time: r._time || r.time || '' })),
        this.kind,
      )
      this.lastEmitted = value
      this.$emit('update:modelValue', value)
      this.$emit('inputting')
    },
    getRows() {
      return this.rows.map((r) => ({ ...r, time: r._time || r.time || '' }))
    },
  },
}
</script>

<style scoped>
.eq-cycle-editor__row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}
.eq-cycle-editor__empty {
  color: #909399;
}
</style>
