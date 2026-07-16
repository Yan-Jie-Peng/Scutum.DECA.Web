<template>
  <div v-dialogDrag>
    <WorkOrderScutum :mgmt-mode="true" />
  </div>
</template>

<script>
import WorkOrderScutum from './WorkOrder/WorkOrderScutum.vue';

export default {
  name: 'WorkOrderMgmt',
  components: { WorkOrderScutum },
};
</script>
