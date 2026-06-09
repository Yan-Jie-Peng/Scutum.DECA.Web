<template>
  <Order :control-plan-stage="4000" :title="$t('UI.OQC出货检验')" suffix="QCM.OQCOrder." />
</template>

<script>
import Order from "./Order.vue";

export default {
  name: "OQCOrder",
  components: { Order }
};
</script>
