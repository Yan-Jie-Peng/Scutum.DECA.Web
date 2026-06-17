<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.工具区位')" :show-quick="false" :show-query="false" @refresh="refreshAll"></SearchToolbar>
      <el-tabs v-model="activeName" @tab-click="clickTab" type="card" v-loading="loadingType">
        <el-tab-pane
          v-for="item in ToolingTypeList"
          :key="item.ToolingTypeId"
          :label="item.ToolingTypeName"
          :name="String(item.ToolingTypeId)"
        />
        <div class="empty-tip" v-if="ToolingTypeList.length === 0 && !loadingType">{{ $t('UI.暂无数据') }}</div>
      </el-tabs>

      <template v-if="activeName && tabClicks.indexOf(activeName) > -1">
        <div class="table-main" :style="{ height: tableHeight + 'px' }">
          <el-table :height="tableHeight" :data="tableData" border ref="multipleTableMain" header-cell-class-name="table-header" v-loading="loadingDetail">
            <el-table-column :label="$t('UI.序号')" width="55">
              <template #default="{$index}">{{ $index + 1 }}</template>
            </el-table-column>
            <el-table-column prop="StorageZoneCode" :label="$t('UI.编码')"></el-table-column>
            <el-table-column prop="StorageZoneName" :label="$t('UI.名称')"></el-table-column>
          </el-table>
        </div>
      </template>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ToolingStorageZone',
  data() {
    return {
      suffix: 'TLM.ToolingStorageZone.',
      activeName: '',
      tabClicks: [],
      loadingType: false,
      loadingDetail: false,
      ToolingTypeList: [],
      activeTypeDetail: null,
    };
  },
  computed: {
    tableHeight() {
      return this.$store.state.maxTableHeight - 56 - 48;
    },
    tableData() {
      const zones = this.activeTypeDetail && Array.isArray(this.activeTypeDetail.StorageZones)
        ? this.activeTypeDetail.StorageZones
        : [];
      return zones.map(z => ({
        StorageZoneCode: z.StorageZoneCode,
        StorageZoneName: z.StorageZoneName,
      }));
    },
  },
  mounted() {
    this.getToolingTypeList();
  },
  methods: {
    refreshAll() {
      this.getToolingTypeList(true);
    },
    getToolingTypeById(id) {
      if (!id) {
        return Promise.resolve(null);
      }
      return this.$http.get('/api/ToolingMgmt/GetToolingTypeById', { id }).then(res => {
        if (res.status == 200) {
          return res.data;
        }
        this.$message.error(this.resMessage(res));
        return null;
      });
    },
    loadActiveTypeDetail() {
      const toolingTypeId = this.activeName ? parseInt(this.activeName, 10) : 0;
      if (!toolingTypeId) {
        this.activeTypeDetail = null;
        return Promise.resolve();
      }
      this.loadingDetail = true;
      return this.getToolingTypeById(toolingTypeId).then(data => {
        this.activeTypeDetail = data;
      }).finally(() => {
        this.loadingDetail = false;
      });
    },
    getToolingTypeList(keepActive) {
      this.loadingType = true;
      const sortFilter = {
        sortConditions: [{ FieldName: 'ToolingTypeId', Operator: 'ASC' }],
        filterConditions: [
          { FieldName: 'HasStorage', FieldValues: [true], Operator: 'Equals' },
        ],
      };
      return this.$http.post('/api/ToolingMgmt/GetToolingTypeList', JSON.stringify(sortFilter)).then(res => {
        this.loadingType = false;
        if (res.status == 200) {
          this.ToolingTypeList = res.data.Collection || [];
          if (this.ToolingTypeList.length === 0) {
            this.activeName = '';
            this.tabClicks = [];
            this.activeTypeDetail = null;
            return;
          }
          const currentExists = this.ToolingTypeList.some(t => String(t.ToolingTypeId) === this.activeName);
          if (!keepActive || !this.activeName || !currentExists) {
            this.activeName = String(this.ToolingTypeList[0].ToolingTypeId);
          }
          this.clickTab();
        } else {
          this.$message.error(this.resMessage(res));
        }
      }).catch(() => {
        this.loadingType = false;
      });
    },
    clickTab() {
      this.$nextTick(() => {
        if (this.tabClicks.indexOf(this.activeName) === -1) {
          this.tabClicks.push(this.activeName);
        }
        this.loadActiveTypeDetail();
      });
    },
  },
};
</script>

<style scoped>
.empty-tip {
  font-size: 14px;
  color: #909399;
  text-align: center;
  margin-top: 50px;
}
</style>
