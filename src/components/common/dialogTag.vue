<template>
  <!-- 单选和多选点位 -->
  <div>
    <el-dialog :title="$t(title)" class="dialog-medium" v-model="innerVisible" width="1000px" v-dialogDrag top="2vh" :append-to-body="true">
      <el-form label-width="100px" v-loading="innerLoading">
        <div style="display:flex;justify-content:right;margin-bottom:10px">
          <el-input :placeholder="$t('UI.点位名称')" style="width:200px;margin-right:10px" v-model="dialogSearch.TagName" clearable></el-input>
          <el-button @click="InitData">{{ $t('UI.查询') }}</el-button>
        </div>
        <!--@*引用内容*@-->
        <div class="border reference">
          <!--@*明细列表*@-->
          <el-table class="dialogInventoryTableSingle" :data="DataDialogList" :height="$store.state.maxTableHeight -200" row-key="ParamId" @selection-change="DataSelectChange" ref="refTableDialog" :empty-text="$t('UI.没有数据')">
            <el-table-column type="selection" width="55" reserve-selection> </el-table-column>
            <el-table-column prop="TagName" :label="$t('UI.点位名称')"> </el-table-column>
            <el-table-column prop="TagAddress" :label="$t('UI.点位地址')"> </el-table-column>
            <el-table-column prop="Memo" :label="$t('UI.点位别名')"> </el-table-column>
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
        ParamCode: "",
        TagName: "",
        PageIndex: 1,
        PageSize: 20
      },
      DataDialogList: [],
      DataSelection: [],
      TotalCount: 0
    }
  },

  components: {},
  props: {
    isSingle: {//是否单选，默认单选
      type: Boolean,
      default: true,
    },
    DeviceId: {},
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      default: 'UI.选择点位'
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
          ParamCode: "",
          TagName: "",
          PageIndex: 1,
          PageSize: 20
        }
        this.DataDialogList = []
        this.DataSelection = []
        this.$nextTick(function () {
          this.$refs.refTableDialog.clearSelection()
        })
        this.InitData()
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
  },
  methods: {

    handleSizeChange(val) {
      this.dialogSearch.PageSize = val;
      this.dialogSearch.PageIndex = 1;
      this.InitData();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.dialogSearch.PageIndex = val;
      this.InitData();
    },
    InitData() {
      var doc = this;
      doc.innerLoading = true;
      let url = '/api/Iot/GetTagList'

      var sortFilter = {
        sortConditions: [{ FieldName: "TagId", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.dialogSearch.PageIndex,
          PageSize: this.dialogSearch.PageSize
        }
      };
      var filters = JSON.parse(JSON.stringify(this.filters));
      if (this.dialogSearch.ParamCode) {
        filters.push({ FieldName: "ParamCode", FieldValues: [this.dialogSearch.ParamCode], Operator: "Contains" });
      }
      if (this.dialogSearch.TagName) {
        filters.push({ FieldName: "TagName", FieldValues: [this.dialogSearch.TagName], Operator: "Contains" });
      }
      if (this.DeviceId) {
        filters.push({
          fieldName: 'DeviceId',
          operator: 'equals',
          FieldValues: [this.DeviceId]
        })
      }
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        doc.innerLoading = false;
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          doc.DataDialogList = result.Collection;
          this.TotalCount = result.TotalCount;
        }
      });
    },
    DataSelectChange(val) {
      if (val.length > 1) {
        //单选
        if (this.isSingle) {
          this.DataSelection = [val[val.length - 1]];
          this.$refs.refTableDialog.clearSelection();
          this.$refs.refTableDialog.toggleRowSelection(val.pop());
        } else {
          this.DataSelection = val
        }
      } else if (val.length == 1) {
        this.DataSelection = [val[0]];
      } else if (val.length == 0) {
        this.DataSelection = [];
      }
    },
    //保存
    saveForm2() {
      this.$emit("setData", this.DataSelection)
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
