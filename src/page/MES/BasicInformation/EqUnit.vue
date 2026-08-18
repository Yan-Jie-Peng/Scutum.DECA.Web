<template>
  <div v-dialogDrag>
    <div :class="workUnitId ? '' : 'container'">
      <SearchToolbar :title="$t('UI.设备')" :show-quick="false" :show-query="false" @refresh="getData">
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix + 'Add')">{{ $t('UI.绑定设备') }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: (workUnitId ? MaxHeight : $store.state.maxTableHeight) + 'px' }">
        <el-table :height="workUnitId ? MaxHeight : $store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">

          <el-table-column prop="EqCode" :label="$t('UI.设备编码')" />
          <el-table-column prop="EqName" :label="$t('UI.设备名称')" />
          <el-table-column :label="$t('UI.主机')">
            <template #default="{ row }">
              <el-tag v-if="row.IsHost" type="success">{{ $t('UI.是') }}</el-tag>
              <el-tag v-else type="danger">{{ $t('UI.否') }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- 添加：选择设备（分页勾选） -->
    <el-dialog class="dialog-mini" :title="$t('UI.选择设备')" v-model="selectEqVisible" :close-on-click-modal="false">
      <div class="eq-select-filter">
        <el-select v-model="eqSearch.EqClassId" filterable clearable :placeholder="$t('UI.设备分类')" style="width: 140px;">
          <el-option v-for="item in eqClassList" :key="item.EqClassId" :value="item.EqClassId" :label="item.EqClassName" />
        </el-select>
        <el-input v-model="eqSearch.EqCode" :placeholder="$t('UI.设备编码')" clearable style="width: 140px;" @keyup.enter="eqFilterSearch" />
        <el-input v-model="eqSearch.EqName" :placeholder="$t('UI.设备名称')" clearable style="width: 140px;" @keyup.enter="eqFilterSearch" />
        <el-button type="primary" @click="eqFilterSearch">{{ $t('UI.查询') }}</el-button>
      </div>
      <el-table ref="eqSelectTable" :data="eqPageList" border max-height="400" v-loading="eqLoading" header-cell-class-name="table-header" :row-key="getEqRowKey" @selection-change="onEqSelectionChange">
        <el-table-column type="selection" width="55" :reserve-selection="true" />
        <el-table-column prop="EqCode" :label="$t('UI.设备编码')" width="120" />
        <el-table-column prop="EqName" :label="$t('UI.设备名称')" min-width="140" />
        <el-table-column prop="EqClassName" :label="$t('UI.分类')" width="120" />
      </el-table>
      <div class="pagination">
        <el-pagination :current-page="eqSearch.PageIndex" :page-sizes="[10, 20, 30, 50]" :page-size="eqSearch.PageSize" layout="total, sizes, prev, pager, next" :total="eqTotalCount" @size-change="onEqPageSizeChange" @current-change="onEqPageChange" />
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" @click="confirmSelectEq" :loading="saveLoading0">{{ $t('UI.确定') }}</el-button>
          <el-button @click="selectEqVisible = false">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 设置主机并保存 -->
    <el-dialog class="dialog-mini" :title="$t('UI.设置主机并保存')" v-model="setHostVisible" :close-on-click-modal="false">
      <p class="set-host-tip">{{ $t('UI.请从已选设备中指定一个为主机') }}</p>
      <el-radio-group v-model="hostEqId" class="host-radio-group">
        <el-radio v-for="item in pendingSaveList" :key="item.EqId || item.EquipmentId" :value="String(item.EqId ?? item.EquipmentId)" border>
          {{ item.EqCode }} - {{ item.EqName }}
        </el-radio>
      </el-radio-group>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" @click="saveAsgmt" :loading="saveLoading">{{ $t('UI.保存') }}</el-button>
          <el-button @click="setHostVisible = false">{{ $t('UI.取消') }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { getEqClassList } from '@/api/equipment/eqClass'

export default {
  name: 'EqUnit',
  props: {
    FilterId: { type: [String, Number], default: '' },
    MaxHeight: { type: Number, default: 400 }
  },
  data() {
    return {
      suffix: 'BAS.LogicalResource.',
      loading: false,
      tableData: [],
      selectEqVisible: false,
      setHostVisible: false,
      saveLoading: false,
      saveLoading0: false,
      eqLoading: false,
      eqPageList: [],
      eqTotalCount: 0,
      eqClassList: [],
      eqSearch: {
        PageIndex: 1,
        PageSize: 20,
        EqClassId: '',
        EqCode: '',
        EqName: ''
      },
      selectedEqIds: [],
      selectedEqRows: [],
      pendingSaveList: [],
      hostEqId: '',
      _applyingSelection: false
    };
  },
  computed: {
    workUnitId() {
      return this.FilterId || '';
    }
  },
  watch: {
    workUnitId() {
      if (this.workUnitId) this.getData();
      else this.tableData = [];
    }
  },
  mounted() {
    if (this.workUnitId) this.getData();
  },
  methods: {
    getEqRowKey(row) {
      return row.EqId ?? row.EquipmentId ?? '';
    },
    getData() {
      if (!this.workUnitId) return;
      this.loading = true;
      this.$http
        .post('/api/FactoryModel/GetWorkUnitEqList?workUnitId=' + this.workUnitId)
        .then(res => {
          this.loading = false;
          if (res.status === 200) {
            let data = res.data;
            if (typeof data === 'string') data = JSON.parse(data);
            this.tableData = Array.isArray(data) ? data : (data && data.Collection) ? data.Collection : [];
          } else {
            this.$message.error(this.resMessage(res));
          }
        })
        .catch(() => {
          this.loading = false;
        });
    },
    handleAdd() {
      this.selectedEqIds = [];
      this.selectedEqRows = [];
      this.tableData.forEach(row => {
        const id = row.EqId ?? row.EquipmentId;
        if (id != null && id !== '') {
          this.selectedEqIds.push(String(id));
          this.selectedEqRows.push({ ...row, IsHost: row.IsHost });
        }
      });
      this.saveLoading0 = false;
      this.selectEqVisible = true;
      this.loadEqClassList();
      this.$nextTick(() => {
        this.eqSearch.PageIndex = 1;
        this.loadEqPage();
      });
    },
    loadEqClassList() {
      getEqClassList({}).then(res => {
        if (res.status === 200) {
          this.eqClassList = res.data.Collection || [];
        }
      });
    },
    loadEqPage() {
      this.eqLoading = true;
      const sortFilter = {
        sortConditions: [{ FieldName: 'EqCode', Operator: 'ASC' }],
        pageCondition: {
          PageIndex: this.eqSearch.PageIndex,
          PageSize: this.eqSearch.PageSize
        },
        filterConditions: []
      };
      if (this.eqSearch.EqClassId) {
        sortFilter.filterConditions.push({
          FieldName: 'EqClassId',
          FieldValues: [this.eqSearch.EqClassId],
          Operator: 'Equals'
        });
      }
      if (this.eqSearch.EqCode) {
        sortFilter.filterConditions.push({
          FieldName: 'EqCode',
          FieldValues: [this.eqSearch.EqCode],
          Operator: 'Contains'
        });
      }
      if (this.eqSearch.EqName) {
        sortFilter.filterConditions.push({
          FieldName: 'EqName',
          FieldValues: [this.eqSearch.EqName],
          Operator: 'Contains'
        });
      }
      this.$http.post('/api/FactoryModel/GetEqList', JSON.stringify(sortFilter)).then(res => {
        this.eqLoading = false;
        if (res.status === 200) {
          const result = typeof res.data === 'string' ? res.data : res.data;
          this.eqPageList = result.Collection || [];
          this.eqTotalCount = result.TotalCount || 0;
          this.$nextTick(() => {
            this.applySelectionOnPage();
          });
        } else {
          this.$message.error(this.resMessage(res));
        }
      });
    },
    applySelectionOnPage() {
      const table = this.$refs.eqSelectTable;
      if (!table) return;
      this._applyingSelection = true;
      table.clearSelection();
      this.eqPageList.forEach(row => {
        const id = row.EqId ?? row.EquipmentId;
        if (id == null) return;
        const idStr = String(id);
        if (this.selectedEqIds.indexOf(idStr) !== -1) {
          table.toggleRowSelection(row, true);
        }
      });
      this.$nextTick(() => {
        this._applyingSelection = false;
      });
    },
    onEqSelectionChange(rows) {
      if (this._applyingSelection) return;
      const doc = this;
      doc.eqPageList.forEach(row => {
        const id = row.EqId ?? row.EquipmentId;
        if (id == null) return;
        const idStr = String(id);
        const inRows = rows.some(r => String(r.EqId ?? r.EquipmentId) === idStr);
        const idx = doc.selectedEqIds.indexOf(idStr);
        if (inRows && idx === -1) {
          doc.selectedEqIds.push(idStr);
          doc.selectedEqRows.push({ ...row });
        } else if (!inRows && idx !== -1) {
          doc.selectedEqIds.splice(idx, 1);
          const rowIdx = doc.selectedEqRows.findIndex(r => String(r.EqId ?? r.EquipmentId) === idStr);
          if (rowIdx !== -1) doc.selectedEqRows.splice(rowIdx, 1);
        }
      });
    },
    eqFilterSearch() {
      this.eqSearch.PageIndex = 1;
      this.loadEqPage();
    },
    onEqPageChange(page) {
      this.eqSearch.PageIndex = page;
      this.loadEqPage();
    },
    onEqPageSizeChange(size) {
      this.eqSearch.PageSize = size;
      this.eqSearch.PageIndex = 1;
      this.loadEqPage();
    },
    confirmSelectEq() {
      if (this.selectedEqRows.length === 0) {
        const workUnitId = this.workUnitId;
        const list = []
        this.saveLoading0 = true
        this.$http
          .post('/api/FactoryModel/SaveUnitEqAsgmt?workUnitId=' + workUnitId, JSON.stringify(list))
          .then(res => {
            this.saveLoading0 = false;
            if (res.status === 200) {
              this.$message.success(this.$t('UI.保存成功'));
              this.selectEqVisible = false;
              this.getData();
            } else {
              this.$message.error(this.resMessage(res));
            }
          })
          .catch(() => {
            this.saveLoading0 = false;
          });
      } else {
        this.pendingSaveList = this.selectedEqRows.map(r => ({ ...r }));
        this.hostEqId = String(this.pendingSaveList[0].EqId ?? this.pendingSaveList[0].EquipmentId ?? '');
        this.selectEqVisible = false;
        this.setHostVisible = true;
      }
    },
    saveAsgmt() {
      const workUnitId = this.workUnitId;
      const list = this.pendingSaveList.map(row => {
        const eqId = row.EqId ?? row.EquipmentId;
        return {
          EqId: eqId,
          IsHost: String(eqId) === String(this.hostEqId)
        };
      });
      this.saveLoading = true;
      this.$http
        .post('/api/FactoryModel/SaveUnitEqAsgmt?workUnitId=' + workUnitId, JSON.stringify(list))
        .then(res => {
          this.saveLoading = false;
          if (res.status === 200) {
            this.$message.success(this.$t('UI.保存成功'));
            this.setHostVisible = false;
            this.getData();
          } else {
            this.$message.error(this.resMessage(res));
          }
        })
        .catch(() => {
          this.saveLoading = false;
        });
    }
  }
};
</script>

<style scoped>
.tip-no-select {
  padding: 20px;
  color: #909399;
  text-align: center;
}
.set-host-tip {
  margin-bottom: 12px;
  color: #606266;
}
.host-radio-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.host-radio-group :deep(.el-radio) {
  margin-right: 0;
}
.eq-select-filter {
  display: flex;
  gap: 10px;
  margin-bottom: 12px;
  align-items: center;
  justify-content: flex-end;
}
.pagination {
  margin-top: 12px;
}
</style>
