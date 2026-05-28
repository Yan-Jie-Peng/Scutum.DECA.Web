<template>
  <!-- 单选产品 -->
  <div>
    <el-dialog :title="$t(title)" v-model="innerVisible" width="1000px" v-dialogDrag top="2vh" :append-to-body="true">
      <el-form label-width="100px" v-loading="innerLoading">
        <div style="display:flex;justify-content:right;margin-bottom:10px">
          <el-select v-model="dialogSearch.InventoryTypeId" style="width:200px;margin-right:10px" filterable clearable :placeholder="$t('UI.类型')">
            <el-option v-for="item in InventoryTypeList" :key="item.InventoryTypeId" :value="item.InventoryTypeId" :label="item.InventoryTypeName"></el-option>
          </el-select>
          <el-input :placeholder="$t('UI.编码')" style="width:200px;margin-right:10px" v-model="dialogSearch.InventoryCode" clearable></el-input>
          <el-input :placeholder="$t('UI.名称')" style="width:200px;margin-right:10px" v-model="dialogSearch.InventoryName" clearable></el-input>
          <el-button @click="InitInventory">{{ $t('UI.查询') }}</el-button>
        </div>
        <!--@*引用内容*@-->
        <div class="border reference">
          <!--@*明细列表*@-->
          <el-table class="dialogInventoryTableSingle" :data="InventoryDialogList" :height="$store.state.maxTableHeight -200" row-key="InventoryId" @selection-change="ManufacturingOrderChange" ref="refTableDialogInventory" :empty-text="$t('UI.没有数据')">
            <el-table-column type="selection" width="55" reserve-selection> </el-table-column>
            <el-table-column prop="InventoryCode" :label="$t('UI.编码')">
            </el-table-column>
            <el-table-column prop="InventoryName" :label="$t('UI.名称')">
            </el-table-column>
            <el-table-column prop="InventoryTypeName" :label="$t('UI.类型')">
            </el-table-column>
            <el-table-column prop="MainUnitName" :label="$t('UI.单位')">
            </el-table-column>
            <el-table-column prop="InventorySpc" :label="$t('UI.规格')">
            </el-table-column>
          </el-table>
          <div class="pagination">
            <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="dialogSearch.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="dialogSearch.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
          </div>
        </div>
      </el-form>
      <template #footer>
        <span class="dialog-footer" style="display:flex;justify-content:center;margin-top:10px">
          <el-button type="info" class="dialog-footer-sure" @click="saveForm2">{{ $t('UI.确 定') }}</el-button>
          <el-button @click="innerVisible = false" class="dialog-footer-cancel">{{ $t('UI.取 消') }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  data() {
    return {
      innerLoading: false,
      innerVisible: false,
      dialogSearch: {
        InventoryCode: "",
        InventoryName: "",
        PageIndex: 1,
        PageSize: 20
      },
      TotalCount: 0,
      InventoryDialogList: [],
      InventorySelection: [],
      InventoryTypeList: []
    }
  },

  components: {},
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      default: 'UI.选择产品'
    },
    filters: {
      default: [],
    }
  },

  watch: {
    visible(val, oldVal) {
      if (val === oldVal) {
        return
      }
      this.innerVisible = val
      if (val) {
        this.dialogSearch = {
          InventoryCode: "",
          InventoryName: "",
          PageIndex: 1,
          PageSize: 20
        }
        this.InventoryDialogList = []
        this.InventorySelection = []
        this.TotalCount = 0
        this.$nextTick(function () {
          this.$refs.refTableDialogInventory.clearSelection()
        })
        this.InitInventory()
      }
    },
    // 如果内部有新值变化，更新外部visible
    innerVisible(val, oldVal) {
      if (val === oldVal) {
        return
      }
      if (!val) {
      }
      this.$emit('update:visible', val)
    },
  },
  mounted() {
    this.getInventoryTypes()
  },
  methods: {
    //存货类型
    getInventoryTypes() {
      this.$http.post("/api/MasterData/GetInventoryTypeList", "{}").then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection;
          this.InventoryTypeList = result;

        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      })
    },
    handleSizeChange(val) {
      this.dialogSearch.PageSize = val;
      this.dialogSearch.PageIndex = 1;
      this.InitInventory();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.dialogSearch.PageIndex = val;
      this.dialogSearch.PageIndex = val;
      this.InitInventory();
    },
    InitInventory() {
      var doc = this;
      doc.innerLoading = true;
      var url = "/api/MasterData/GetInventoryList";
      var sortFilter = {
        sortConditions: [{ FieldName: "InventoryId", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.dialogSearch.PageIndex,
          PageSize: this.dialogSearch.PageSize
        }
      };
      var filters = JSON.parse(JSON.stringify(this.filters));
      if (this.dialogSearch.InventoryCode) {
        filters.push({ FieldName: "InventoryCode", FieldValues: [this.dialogSearch.InventoryCode], Operator: "Contains" });
      }
      if (this.dialogSearch.InventoryName) {
        filters.push({ FieldName: "InventoryName", FieldValues: [this.dialogSearch.InventoryName], Operator: "Contains" });
      }
      if (this.dialogSearch.InventoryTypeId) {
        filters.push({ FieldName: "InventoryTypeId", FieldValues: [this.dialogSearch.InventoryTypeId], Operator: "Equals" });
      }
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        doc.innerLoading = false;
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          this.TotalCount = result.TotalCount;
          doc.InventoryDialogList = result.Collection;
        }
      });
    },
    ManufacturingOrderChange(val) {
      if (val.length > 1) {
        //单选
        this.InventorySelection = [val[val.length - 1]];
        this.$refs.refTableDialogInventory.clearSelection();
        this.$refs.refTableDialogInventory.toggleRowSelection(val.pop());
      } else if (val.length == 1) {
        this.InventorySelection = [val[0]];
      } else if (val.length == 0) {
        this.InventorySelection = [];
      }
    },
    //保存
    saveForm2() {
      this.$emit("setInventory", this.InventorySelection)
      this.innerVisible = false
    },

  },
}
</script>

<style scoped>
>>> .dialogInventoryTableSingle thead .el-checkbox {
  display: none;
}
</style>
