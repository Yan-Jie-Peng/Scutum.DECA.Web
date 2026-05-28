<template>
  <!-- 单选参数 -->
  <div>
    <el-dialog :title="$t(title)" class="dialog-small" v-model="innerVisible" width="1000px" v-dialogDrag top="2vh" :append-to-body="true">
      <el-form label-width="100px" v-loading="innerLoading">
        <div style="display:flex;justify-content:right;margin-bottom:10px">
          <el-input :placeholder="$t('UI.参数编码')" style="width:200px;margin-right:10px" v-model="dialogSearch.ParamCode" clearable></el-input>
          <el-input :placeholder="$t('UI.参数名称')" style="width:200px;margin-right:10px" v-model="dialogSearch.ParamName" clearable></el-input>
          <el-button @click="InitData">{{ $t('UI.查询') }}</el-button>
        </div>
        <!--@*引用内容*@-->
        <div class="border reference">
          <!--@*明细列表*@-->
          <el-table class="dialogInventoryTableSingle" :data="DataDialogList" :height="$store.state.maxTableHeight -100" row-key="ParamId" @selection-change="DataSelectChange" ref="refTableDialog" :empty-text="$t('UI.没有数据')">
            <el-table-column type="selection" width="55" reserve-selection> </el-table-column>
            <el-table-column prop="ParamCode" :label="$t('UI.编码')">
            </el-table-column>
            <el-table-column prop="ParamName" :label="$t('UI.名称')">
            </el-table-column>
          </el-table>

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
        ParamName: "",
        PageIndex: 1,
        PageSize: 20
      },
      DataDialogList: [],
      DataSelection: [],
    }
  },

  components: {},
  props: {
    isSingle: {//是否单选，默认单选
      type: Boolean,
      default: true,
    },
    DigitalEntityId: {},
    DigitalEntityParamTypeId: {},
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      default: 'UI.选择参数'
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
          ParamName: "",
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

    InitData() {
      var doc = this;
      doc.innerLoading = true;
      let url;
      if (this.DigitalEntityId && this.DigitalEntityParamTypeId) {
        url = '/api/DigitalEntity/GetDigitalEntityParamItemByParamType?DigitalEntityId=' + this.DigitalEntityId + '&digitalParamEntityTypeId=' + this.DigitalEntityParamTypeId
      } else if (this.DigitalEntityId) {
        url = '/api/DigitalEntity/GetDigitalEntityParamItemByDigitalEntity?DigitalEntityId=' + this.DigitalEntityId
      } else {
        url = '/api/DigitalEntity/GetDigitalEntityParamItemByDigitalEntity'
      }
      var sortFilter = {
        sortConditions: [{ FieldName: "ParamId", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.dialogSearch.PageIndex,
          PageSize: this.dialogSearch.PageSize
        }
      };
      var filters = JSON.parse(JSON.stringify(this.filters));
      if (this.dialogSearch.ParamCode) {
        filters.push({ FieldName: "ParamCode", FieldValues: [this.dialogSearch.ParamCode], Operator: "Contains" });
      }
      if (this.dialogSearch.ParamName) {
        filters.push({ FieldName: "ParamName", FieldValues: [this.dialogSearch.ParamName], Operator: "Contains" });
      }
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        doc.innerLoading = false;
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          if (this.dialogSearch.ParamCode) {
            result = result.filter(a => {
              return a.ParamCode.indexOf(this.dialogSearch.ParamCode) > -1
            })
          }
          if (this.dialogSearch.ParamName) {
            result = result.filter(a => {
              return a.ParamName.indexOf(this.dialogSearch.ParamName) > -1
            })
          }
          doc.DataDialogList = result;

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
