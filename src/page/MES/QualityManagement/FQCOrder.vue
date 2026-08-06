<template>
  <Order
    :control-plan-stage="3000"
    :title="$t('UI.FQC最终检验')"
    suffix="QCM.FQCOrder."
    :ui-table-code="UI_TABLE_CODE"
    :default-columns="DEFAULT_COLUMNS"
  />
</template>

<script>
import Order from "./Order.vue";
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/fqcOrder'

export default {
  name: "FQCOrder",
  components: { Order },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
    }
  },
};
</script>
