<template>
  <div>
    <GantScheduling page="ProductionDispatch" ref="ProductionDispatchGantt"/>
  </div>
</template>

<script>
import GantScheduling from './GantScheduling.vue';
export default {
  name: 'ProductionDispatch',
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
        if(page=='PlanScheduling'){
          this.$refs.ProductionDispatchGantt.refreshComponentData()
        }
      }
    }
}
</script>
