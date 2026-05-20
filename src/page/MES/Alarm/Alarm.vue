<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.Alarm_Setting')" :show-quick="false" :show-query="false" :show-refresh="false"></SearchToolbar>
      <el-tabs v-model="activeName" @tab-click="clickTab">
        <el-tab-pane :label="item.Description" :name="item.Description" v-for="(item,index) in computedAlarmSourceList" :key="item.Key">
          <!-- v-if="item.Key==1010" -->
          <AlarmList v-if="tabClicks.indexOf(item.Description+'')>-1" type="true" :AlarmSourceName="item.Description" :ref="'alarm'+item.Key" :AlarmSourceType="item.Key" :AlarmSourceList="computedAlarmSourceList"></AlarmList>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script>
import AlarmList from "./AlarmList"
export default {
  name: 'Alarm',
  data() {
    return {
      suffix: 'ALM.Alarm.',
      activeName: "",
      tabClicks: [],
    }
  },
  computed: {
    computedAlarmSourceList() {
      return [
        { Key: 1010, Description: this.$t('UI.Alarm_Parameter') },
        { Key: 1020, Description: this.$t('UI.Alarm_Andon') }
      ];
    }
  },
  created() { },
  components: { AlarmList },
  mounted() {
    if (this.computedAlarmSourceList.length > 0) {
      this.activeName = this.computedAlarmSourceList[0].Description;
      this.tabClicks = [this.computedAlarmSourceList[0].Description];
    }
  },
  methods: {
    clickTab() {
      this.$nextTick(function () {
        if (this.tabClicks.indexOf(this.activeName) == -1) {
          this.tabClicks.push(this.activeName)
        }
      })
    },
  },
}
</script>
<style scoped>
>>> .el-tabs--top {
  height: 100%;
}
>>> .el-tabs__content {
  height: calc(100% - 55px);
}
>>> .el-tab-pane {
  height: 100%;
}
>>> .el-tabs__nav-wrap {
  width: 100%;
}
</style>

