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
        <SearchToolbar title="" :show-quick="false" :show-query="false" @refresh="refreshSearch">
          <template #actions>
            <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix + 'Add')">{{ $t('UI.添加') }}</el-button>
          </template>
        </SearchToolbar>
        <div class="table-main" :style="{ height: tableHeight + 'px' }">
          <el-table :height="tableHeight" :data="tableData" border ref="multipleTableMain" header-cell-class-name="table-header" v-loading="loading">
            <el-table-column :label="$t('UI.序号')" width="55">
              <template #default="{$index}">{{ $index + 1 }}</template>
            </el-table-column>
            <el-table-column prop="StorageZoneCode" :label="$t('UI.编码')"></el-table-column>
            <el-table-column prop="StorageZoneName" :label="$t('UI.名称')"></el-table-column>
            <el-table-column prop="AreaName" :label="$t('UI.区域')"></el-table-column>
            <el-table-column :label="$t('UI.操作')" width="100" align="center" fixed="right">
              <template #default="{row}">
                <div class="table-set-btn">
                  <el-button text class="table-del table-btn" @click="deleteRow(row)" :disabled="DisabledBtn(suffix + 'Delete')">{{ $t('UI.删除') }}</el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <div class="pagination">
          <el-pagination
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="searchData.PageIndex"
            :page-sizes="[20, 30, 40, 50]"
            :page-size="searchData.PageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="TotalCount"
          ></el-pagination>
        </div>
      </template>
    </div>

    <el-dialog class="dialog-mini" :append-to-body="false" :title="$t('UI.添加')" v-model="editVisible" :close-on-click-modal="false">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-form-item :label="$t('UI.存储区') + ':'" prop="StorageZoneId">
          <el-select v-model="formData.StorageZoneId" filterable clearable :placeholder="$t('UI.请选择')" style="width:100%">
            <el-option
              v-for="item in StorageZoneList"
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
      loading: false,
      edit_loading: false,
      editVisible: false,
      ToolingTypeList: [],
      StorageZoneList: [],
      tableData: [],
      TotalCount: 0,
      searchData: {
        PageIndex: 1,
        PageSize: 20,
      },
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
    activeToolingTypeId() {
      return this.activeName ? parseInt(this.activeName, 10) : 0;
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
    getToolingTypeList(keepActive) {
      this.loadingType = true;
      const sortFilter = {
        sortConditions: [{ FieldName: 'ToolingTypeId', Operator: 'ASC' }],
        filterConditions: [
          { FieldName: 'HasStorage', FieldValues: [true], Operator: 'Equals' },
        ],
      };
      this.$http.post('/api/ToolingMgmt/GetToolingTypeList', JSON.stringify(sortFilter)).then(res => {
        this.loadingType = false;
        if (res.status == 200) {
          this.ToolingTypeList = res.data.Collection || [];
          if (this.ToolingTypeList.length === 0) {
            this.activeName = '';
            this.tabClicks = [];
            this.tableData = [];
            this.TotalCount = 0;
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
    getStorageZoneList() {
      this.$http.post('/api/FactoryModel/GetStorageZoneList', JSON.stringify({})).then(res => {
        if (res.status == 200) {
          this.StorageZoneList = res.data.Collection || [];
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    clickTab() {
      this.$nextTick(() => {
        if (this.tabClicks.indexOf(this.activeName) === -1) {
          this.tabClicks.push(this.activeName);
        }
        this.searchData.PageIndex = 1;
        this.getData();
      });
    },
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    getData() {
      if (!this.activeToolingTypeId) {
        return;
      }
      const sortFilter = {
        sortConditions: [{ FieldName: 'ToolingStorageZoneId', Operator: 'DESC' }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize,
        },
        filterConditions: [
          { FieldName: 'ToolingTypeId', FieldValues: [this.activeToolingTypeId], Operator: 'Equals' },
        ],
      };
      this.loading = true;
      this.$http.post('/api/ToolingMgmt/GetToolingStorageZoneList', JSON.stringify(sortFilter)).then(res => {
        this.loading = false;
        if (res.status == 200) {
          this.TotalCount = res.data.TotalCount;
          this.tableData = res.data.Collection || [];
        } else {
          this.$message.error(this.resMessage(res));
        }
      }).catch(() => {
        this.loading = false;
      });
    },
    handleAdd() {
      this.editVisible = true;
      this.edit_loading = false;
      this.$nextTick(() => {
        this.formData = {
          ToolingTypeId: this.activeToolingTypeId,
          StorageZoneId: '',
        };
        if (this.$refs.formData) {
          this.$refs.formData.resetFields();
        }
      });
    },
    saveEdit() {
      this.$refs.formData.validate(valid => {
        if (!valid) {
          return;
        }
        if (this.edit_loading) {
          return;
        }
        const payload = {
          ToolingStorageZoneId: 0,
          ToolingTypeId: this.activeToolingTypeId,
          StorageZoneId: this.formData.StorageZoneId,
        };
        this.edit_loading = true;
        this.$http.post('/api/ToolingMgmt/CreateToolingStorageZone', JSON.stringify(payload)).then(res => {
          this.edit_loading = false;
          if (res.status == 200) {
            this.$message.success(this.$t('UI.保存成功'));
            this.editVisible = false;
            this.searchData.PageIndex = 1;
            this.getData();
          } else {
            this.$message.error(this.resMessage(res));
          }
        }).catch(() => {
          this.edit_loading = false;
        });
      });
    },
    deleteRow(row) {
      const doc = this;
      const id = row.ToolingStorageZoneId;
      doc.$confirmMsg(function () {
        doc.$http.get('/api/ToolingMgmt/DeleteToolingStorageZoneById', { id }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t('UI.删除成功'));
            doc.getData();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      });
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.getData();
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
