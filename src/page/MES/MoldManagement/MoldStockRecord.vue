<template>
  <MoldStockRecordList type="init" :suffix="suffix"></MoldStockRecordList>
</template>

<script>
import MoldStockRecordList from './MoldStockRecordList.vue'
export default {
  name: 'MoldStockRecord',
  components: { MoldStockRecordList },
  data() {
    return {
      suffix: 'MLD.MoldStockInit.',
    }
  },
  created() { },
  computed: {},
  mounted() { },
  methods: {},
}
</script>

<style scoped></style>
