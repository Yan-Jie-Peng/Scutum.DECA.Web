<template>
  <Order
    :control-plan-stage="2000"
    :insp-type="1100"
    :title="$t('UI.巡检')"
    suffix="QCM.IPQCPatrolOrder."
    :ui-table-code="UI_TABLE_CODE"
    :default-columns="DEFAULT_COLUMNS"
  />
</template>

<script>
import Order from "./Order.vue";
import { PATROL_UI_TABLE_CODE, PATROL_COLUMNS } from '@/config/uiTable/ipqcOrder'

export default {
  name: "IPQCPatrolOrder",
  components: { Order },
  data() {
    return {
      UI_TABLE_CODE: PATROL_UI_TABLE_CODE,
      DEFAULT_COLUMNS: PATROL_COLUMNS,
    }
  },
};
</script>
