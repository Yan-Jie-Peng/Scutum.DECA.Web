<template>
  <div v-dialogDrag>
    <div class="container">
      <SearchToolbar :title="$t('UI.工具区位')" :show-quick="false" :show-query="false" @refresh="refreshAll">
        <template #actions>
          <el-button
            class="add-action-btn"
            @click="handleAdd"
            :disabled="!activeName || DisabledBtn(suffix + 'Add')"
          >{{ $t('UI.添加') }}</el-button>
        </template>
      </SearchToolbar>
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
            <el-table-column prop="StorageZoneCode" :label="$t('UI.编码')"></el-table-column>
            <el-table-column prop="StorageZoneName" :label="$t('UI.名称')"></el-table-column>
          </el-table>
        </div>
      </template>
    </div>

    <el-dialog class="dialog-mini" :append-to-body="false" :title="$t('UI.添加')" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-form-item :label="$t('UI.存储区') + ':'" prop="StorageZoneId">
          <el-select v-model="formData.StorageZoneId" filterable clearable :placeholder="$t('UI.请选择')" style="width:100%">
            <el-option
              v-for="item in availableStorageZoneList"
              :key="item.StorageZoneId"
              :value="item.StorageZoneId"
              :label="item.StorageZoneName"
            ></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" class="dialog-footer-sure">{{ $t('UI.确定') }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>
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
      edit_loading: false,
      editVisible: false,
      ToolingTypeList: [],
      StorageZoneList: [],
      activeTypeDetail: null,
      formData: {},
      ruleForm: {
        StorageZoneId: [
          { required: true, message: this.$t('UI.请选择存储区'), trigger: 'change' },
        ],
      },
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
        ToolingStorageZoneId: z.ToolingStorageZoneId,
        StorageZoneId: z.StorageZoneId,
        StorageZoneCode: z.StorageZoneCode,
        StorageZoneName: z.StorageZoneName,
      }));
    },
    availableStorageZoneList() {
      const boundIds = new Set(
        (this.activeTypeDetail && Array.isArray(this.activeTypeDetail.StorageZones)
          ? this.activeTypeDetail.StorageZones
          : []
        ).map(z => z.StorageZoneId)
      );
      return this.StorageZoneList.filter(z => z.HasStorageUnit && !boundIds.has(z.StorageZoneId));
    },
  },
  mounted() {
    this.getStorageZoneList();
    this.getToolingTypeList();
  },
  methods: {
    refreshAll() {
      this.getToolingTypeList(true);
    },
    getStorageZoneList() {
      return this.$http.post('/api/FactoryModel/GetStorageZoneList', JSON.stringify({})).then(res => {
        if (res.status == 200) {
          this.StorageZoneList = (res.data.Collection || []).filter(z => z.HasStorageUnit);
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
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
    handleAdd() {
      if (!this.activeName || !this.activeTypeDetail) {
        return;
      }
      if (this.availableStorageZoneList.length === 0) {
        this.$message.warning(this.$t('UI.暂无数据'));
        return;
      }
      this.editVisible = true;
      this.edit_loading = false;
      this.$nextTick(() => {
        this.formData = {
          StorageZoneId: '',
        };
        if (this.$refs.formData) {
          this.$refs.formData.resetFields();
        }
      });
    },
    buildUpdatePayload(storageZones) {
      const detail = this.activeTypeDetail || {};
      return {
        ToolingTypeId: detail.ToolingTypeId,
        ToolingTypeCode: detail.ToolingTypeCode,
        ToolingTypeName: detail.ToolingTypeName,
        HasStorage: detail.HasStorage,
        NeedSetup: detail.NeedSetup,
        Memo: detail.Memo || '',
        StorageZones: storageZones,
      };
    },
    saveEdit() {
      this.$refs.formData.validate(valid => {
        if (!valid) {
          return;
        }
        if (this.edit_loading || !this.activeTypeDetail) {
          return;
        }
        const zone = this.StorageZoneList.find(z => z.StorageZoneId === this.formData.StorageZoneId);
        if (!zone) {
          this.$message.warning(this.$t('UI.请选择存储区'));
          return;
        }
        const existingZones = Array.isArray(this.activeTypeDetail.StorageZones)
          ? this.activeTypeDetail.StorageZones
          : [];
        const storageZones = existingZones.map(z => ({
          ToolingStorageZoneId: z.ToolingStorageZoneId || 0,
          ToolingTypeId: this.activeTypeDetail.ToolingTypeId,
          StorageZoneId: z.StorageZoneId,
          StorageZoneCode: z.StorageZoneCode || '',
          StorageZoneName: z.StorageZoneName || '',
        }));
        storageZones.push({
          ToolingStorageZoneId: 0,
          ToolingTypeId: this.activeTypeDetail.ToolingTypeId,
          StorageZoneId: zone.StorageZoneId,
          StorageZoneCode: zone.StorageZoneCode || '',
          StorageZoneName: zone.StorageZoneName || '',
        });
        this.edit_loading = true;
        this.$http.post('/api/ToolingMgmt/UpdateToolingType', JSON.stringify(this.buildUpdatePayload(storageZones))).then(res => {
          this.edit_loading = false;
          if (res.status == 200) {
            this.$message.success(this.$t('UI.保存成功'));
            this.editVisible = false;
            this.loadActiveTypeDetail();
          } else {
            this.$message.error(this.resMessage(res));
          }
        }).catch(() => {
          this.edit_loading = false;
        });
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
