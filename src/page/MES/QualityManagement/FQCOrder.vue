<template>
  <Order :control-plan-stage="3000" :title="$t('UI.FQC最终检验')" suffix="QCM.FQCOrder." />
</template>

<script>
import Order from "./Order.vue";

export default {
  name: "FQCOrder",
  components: { Order }
};
</script>
