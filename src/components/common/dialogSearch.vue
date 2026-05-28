<template>
  <div>
    <!-- 打印弹出框 -->
    <el-dialog :title="$t('UI.查询条件')" v-model="innerVisible" class="dialog-medium" :close-on-click-modal="false" :append-to-body="false">
      <div class="group-body">
        <div class="group-left">
          <el-icon :size="20">
            <RemoveFilled />
          </el-icon>
          <!-- <el-button icon="el-icon-Close" circle style="width:15px; height: 15px;margin-right:10px" /> -->
          <div style="margin-left:4px">{{ $t('UI.且') }}</div>
        </div>
        <div class="group-container">
          <div class="rule-list" v-for="(item1,index1) in ruleList" :key="index1">
            <div class="rule-container">
              <div class="rule-field">
                <div class="rule-filter">
                  <el-select v-model="item1.value1" class="m-2" :placeholder="$t('UI.请选择')" size="large">
                    <el-option v-for="item in options1" :key="item.value" :label="item.label" :value="item.value" />
                  </el-select>
                </div>
                <div class="rule-operator">
                  <el-select v-model="item1.value2" class="m-2" :placeholder="$t('UI.请选择')" size="large">
                    <el-option v-for="item in options2" :key="item.value" :label="item.label" :value="item.value" />
                  </el-select>
                </div>
                <div class="rule-value">
                  <el-input v-model="item1.value3" :placeholder="$t('UI.请输入文本')" />
                  <!-- <el-select v-model="item1.value3" multiple placeholder="请选择" class="multi-select">
                    <el-option v-for="item in options2" :key="item.value" :label="item.label" :value="item.value" />
                  </el-select> -->
                </div>
                <div class="rule-value-delete">
                  <el-icon :size="20" @click="deleteRule(index1)">
                    <RemoveFilled />
                  </el-icon>
                  <el-checkbox v-model="item1.checked1" :label="$t('UI.外露')" size="large" />
                </div>
              </div>
            </div>
          </div>
          <div class="rule-list">
            <div class="rule-container" style="height:44px;padding-left:8px;display:flex;align-items:center">
              <el-icon :size="20" @click="addRule">
                <CirclePlusFilled />
              </el-icon>

            </div>
          </div>
        </div>

      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="submitPrint" class='dialog-footer-sure' :loading="loading_edit">{{ $t('UI.确 定') }}</el-button>
          <el-button @click="innerVisible = false" class='dialog-footer-cancel'>{{ $t('UI.取 消') }}</el-button>
        </span>
      </template>

    </el-dialog>
  </div>
</template>

<script>
export default {
  name: '',
  data() {
    return {
      ruleList: [
        { field: "", type: "string", operator: "", value: "" },
        { field: "", type: "string", operator: "", value: "" },
        { field: "", type: "string", operator: "", value: "" },

      ]
      ,
      checkboxGroup1: "AND",
      innerVisible: true,
      options1: [{
        value: 'Option1',
        label: 'Option1',
      },
      {
        value: 'Option2',
        label: 'Option2',
      }],
      value1: "",
      options2: [{
        value: 'Equals',
        label: 'Equals',
      },
      {
        value: 'Contains',
        label: 'Contains',
      }],

    }
  },

  props: {
    visible: {
      type: Boolean,
      default: false,
    },

  },
  watch: {
    visible(val, oldVal) {
      if (val === oldVal) {
        return
      }
      if (val) {
        // this.templateList = []
      }
      this.innerVisible = val
    },
    // 如果内部有新值变化，更新外部visible
    innerVisible(val, oldVal) {
      if (val === oldVal) {
        return
      }

      this.$emit('update:visible', val)
    },
  },
  components: {},
  created() { },
  computed: {},
  mounted() { },
  methods: {
    submitPrint() {
      console.log(this.groupData)
    },
    addRule() {
      this.ruleList.push({
        field: "", type: "string", operator: "", value: ""
      })
    },
    deleteRule(index) {
      this.ruleList.splice(index, 1)
    }

  },
}
</script>
<style lang="less" scoped>
.group-body {
  position: relative;
  display: flex;
  .el-icon {
    cursor: pointer;
  }
}
.group-left {
  width: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.group-container {
  position: relative;
  width: calc(100% - 80px);
  .group-body {
    padding-left: 20px;
    overflow: hidden;
  }

  .rule-list {
    position: relative;
    width: 100%;
    .rule-container {
      width: 100%;
      height: auto;
      margin-top: -1px;
      padding-right: 12px;
      background-color: #f8f9fa;
      border-color: #dee2e6;
      .rule-field {
        display: flex;
        align-items: center;
      }
      .rule-filter,
      .rule-operator,
      .rule-value {
        padding: 8px 8px 8px 8px;
        width: 30%;
        /deep/.el-select {
          width: 100%;
        }
      }
      .rule-value-delete {
        display: flex;
        align-items: center;
        margin-right: 15px;
        .el-icon {
          display: flex;
          align-items: center;
          margin-right: 4px;
        }
      }
    }
    &::before {
      position: absolute;
      content: "";
      left: -15px;
      width: 15px;
      top: 22px;
      border: 1px solid #d7d6d6;
    }
  }

  &:first-child:before {
    height: calc(50% + 8px);
  }
  &:after {
    position: absolute;
    content: "";
    left: -15px;
    top: 22px;
    bottom: 22px;
    border: 1px solid #d7d6d6;
  }
}
</style>

