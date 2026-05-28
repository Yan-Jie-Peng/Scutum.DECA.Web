<template>
  <!-- 选用户 -->
  <div>
    <el-dialog :title="$t(title)" class="dialog-medium" v-model="innerVisible" width="1000px" v-dialogDrag top="2vh" :append-to-body="true">
      <el-form label-width="100px" v-loading="innerLoading">
        <div style="display:flex;justify-content:right;margin-bottom:10px">
          <el-input :placeholder="$t('UI.用户名称')" style="width:200px;margin-right:10px" v-model="dialogSearch.UserName" clearable></el-input>
          <el-button @click="InitData">{{ $t('UI.查询') }}</el-button>
        </div>
        <!--@*引用内容*@-->
        <div class="border reference">
          <!--@*明细列表*@-->
          <el-checkbox-group v-model="checkUserList" size="default" :style="{height:$store.state.maxTableHeight -200+'px',overflow:'scroll'}">
            <el-checkbox v-for="item in DataDialogList" :label="item.UserId" :key="item.UserId" border>{{item.UserName}}</el-checkbox>
          </el-checkbox-group>
          <!-- <el-table class="dialogInventoryTableSingle" :data="DataDialogList" :height="$store.state.maxTableHeight -200" row-key="UserId" @selection-change="DataSelectChange" ref="refTableDialog" :empty-text="$t('UI.没有数据')">
            <el-table-column type="selection" width="55" reserve-selection> </el-table-column>
            <el-table-column prop="UserCode" label="账号">
            </el-table-column>
            <el-table-column prop="UserName" label="名称">
            </el-table-column>
          </el-table>
          <div class="pagination">
            <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="dialogSearch.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="dialogSearch.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
          </div> -->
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
        UserName: "",
        PageIndex: 1,
        PageSize: 3
      },
      TotalCount: 0,
      DataDialogList: [],
      checkUserList: []
    }
  },

  components: {},
  props: {
    defaultSelectList: {
      default: [],
    },
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      default: 'UI.选择用户'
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
          UserName: "",
        }
        this.$nextTick(function () {
          this.DataDialogList = []
          this.TotalCount = 0
          setTimeout(() => {
            this.checkUserList = this.defaultSelectList.map(a => {
              return a.UserId
            })
            this.InitData()
          }, 0)
        })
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
      this.dialogSearch.PageIndex = 1;
      this.InitData();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.dialogSearch.PageIndex = val;
      this.dialogSearch.PageIndex = val;
      this.InitData();
    },
    InitData() {
      var doc = this;
      doc.innerLoading = true;
      var url = "/api/SystemMgmt/GetUserList";
      var sortFilter = {
        sortConditions: [{ FieldName: "UserId", Operator: "ASC" }],

      };
      var filters = JSON.parse(JSON.stringify(this.filters));

      if (this.dialogSearch.UserName) {
        filters.push({ FieldName: "UserName", FieldValues: [this.dialogSearch.UserName], Operator: "Contains" });
      }

      // filters.push({ FieldName: "IsEnable", FieldValues: [true], Operator: "Equals" });
      // filters.push({ FieldName: "IsDelete", FieldValues: [false], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        doc.innerLoading = false;
        if (res.status == 200) {
          let result = JSON.parse(res.data)
          this.TotalCount = result.TotalCount;
          doc.DataDialogList = JSON.parse(JSON.stringify(result.Collection));

        }
      });
    },

    //保存
    saveForm2() {
      let arr = this.DataDialogList.filter(a => {
        return this.checkUserList.indexOf(a.UserId) > -1
      })
      this.$emit("setData", arr)
      this.innerVisible = false
    },

  },
}
</script>

<style scoped>
>>> .dialogInventoryTableSingle thead .el-checkbox {
  display: none;
}
>>> .el-checkbox.is-bordered {
  margin-top: 8px;
}
>>> .el-checkbox__label {
  width: 80px;
  display: inline-block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: center;
  padding-left: 2px;
}
</style>
