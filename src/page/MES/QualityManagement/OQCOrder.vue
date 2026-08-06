<template>
  <Order
    :control-plan-stage="4000"
    :title="$t('UI.OQC出货检验')"
    suffix="QCM.OQCOrder."
    :ui-table-code="UI_TABLE_CODE"
    :default-columns="DEFAULT_COLUMNS"
  />
</template>

<script>
import Order from "./Order.vue";
import { UI_TABLE_CODE, DEFAULT_COLUMNS } from '@/config/uiTable/oqcOrder'

export default {
  name: "OQCOrder",
  components: { Order },
  data() {
    return {
      UI_TABLE_CODE,
      DEFAULT_COLUMNS,
    }
  },
};
</script>
