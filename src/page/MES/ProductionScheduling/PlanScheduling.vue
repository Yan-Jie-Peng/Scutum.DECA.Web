<template>
  <div>
    <GantScheduling page="PlanScheduling" ref="PlanSchedulingGantt"/>
  </div>
</template>

<script>
import GantScheduling from './GantScheduling.vue';
export default {
  name: 'PlanScheduling',
  components: {
    GantScheduling
  },
    created() {
      this.$bus.$on("refreshWorkOrderPlanScheduling", this.refreshWorkOrderPlanScheduling)
    },
    beforeUnmount() {
      this.$bus.$off("refreshWorkOrderPlanScheduling", this.refreshWorkOrderPlanScheduling)
    },
    methods: {
      refreshWorkOrderPlanScheduling(page) {
        if(page=='ProductionDispatch'){
          this.$refs.PlanSchedulingGantt.refreshComponentData()
        }
      }
    }
}
</script>
