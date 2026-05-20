<template>
  <MoldStockRecordList type="out" :suffix="suffix"></MoldStockRecordList>
</template>

<script>
import MoldStockRecordList from './MoldStockRecordList.vue'
export default {
  name: 'MoldStockRecordOut',
  components: { MoldStockRecordList },
  data() {
    return {
      suffix: 'MLD.MoldStockOut.',
    }
  },
  created() { },
  computed: {},
  mounted() { },
  methods: {},
}
</script>

<style scoped></style>
