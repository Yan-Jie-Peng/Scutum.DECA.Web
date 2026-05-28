<template>
  <div v-dialogDrag>
    <div>
      <SearchToolbar title="" v-model:quickValue="searchData.QuickKeyword" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch">
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchData.PropCode" :placeholder="$t('UI.属性编码')" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.PropName" :placeholder="$t('UI.属性名称')" clearable />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight - 56 - 28 + 'px' }">
        <el-table :height="$store.state.maxTableHeight - 56 - 28" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.序号')" width="55">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="PropCode" :label="$t('UI.属性编码')">
          </el-table-column>
          <el-table-column prop="PropName" :label="$t('UI.属性名称')">
          </el-table-column>
          <el-table-column prop="DataSrcType" :label="$t('UI.数据源类型')">
            <template #default="scope">
              <span v-if="scope.row.DataSrcType==1010">{{ $t('UI.文本') }}</span>
              <span v-if="scope.row.DataSrcType==1020">{{ $t('UI.枚举') }}</span>
              <span v-if="scope.row.DataSrcType==1030">{{ $t('UI.范围') }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="ValueType" :label="$t('UI.值类型')">
            <template #default="scope">
              {{getValueType(scope.row)}}
            </template>
          </el-table-column>
          <el-table-column prop="ValuePrecision" :label="$t('UI.值精度')">
          </el-table-column>
          <el-table-column prop="ValueDefault" :label="$t('UI.默认值')">
            <template #default="scope">
              {{getValueDefault(scope.row)}}
            </template>
          </el-table-column>

          <el-table-column :label="$t('UI.操作')" width="100" align="center">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.编辑") }}</el-button>
                <el-button text @click="handleDelete($index, row)" class="table-del table-btn" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.删除") }}</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
      </div>
    </div>

    <!-- 编辑弹出框 -->
    <el-dialog class="dialog-small" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false" top="100px">
      <el-form ref="formData" :model="formData" label-width="100px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.属性分类') + ':'">
              <el-select :placeholder="$t('UI.请选择')" v-model="formData.PropBizType" disabled>
                <el-option v-for="(item) in classItems" :key="item.value" :value="item.value" :label="item.label">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.属性编码') + ':'" prop="PropCode">
              <el-input :placeholder="$t('UI.输入文本')" v-model="formData.PropCode">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.属性名称') + ':'" prop="PropName">
              <el-input v-model="formData.PropName" :placeholder="$t('UI.输入文本')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.数据源类型')" prop="DataSrcType">
              <el-select :placeholder="$t('UI.请选择')" v-model="formData.DataSrcType" clearable @change="changeDataSrcType">
                <el-option :value="1010" :label="$t('UI.文本')"> </el-option>
                <el-option :value="1020" :label="$t('UI.枚举值')"> </el-option>
                <el-option :value="1030" :label="$t('UI.范围')"> </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="formData.DataSrcType==1010">
            <el-form-item :label="$t('UI.值类型')" prop="ValueType">
              <el-select :placeholder="$t('UI.请选择')" v-model="formData.ValueType" clearable @change="changeValueType">
                <el-option v-for="(item) in ValueTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <!-- 1210,Boolean
          1220,Int
          1221,Int16
          1222,UInt
          1230,Float
          1231,Double
          1290,String -->
          <el-col :span="12" v-if="formData.ValueType==1230||formData.ValueType==1231&&formData.DataSrcType==1010">
            <el-form-item :label="$t('UI.值精度')" prop="ValuePrecision">
              <el-input-number :min="0" v-model="formData.ValuePrecision" :precision="0" :max="10"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="formData.DataSrcType!=1020">
            <el-form-item :label="$t('UI.默认值') + ':'" prop="ValueDefault">
              <el-input v-model="formData.ValueDefault" :placeholder="$t('UI.输入文本')" v-if="formData.ValueType!=1210"></el-input>
              <el-radio-group v-model="formData.ValueDefault" v-else>
                <el-radio value="1" label="1">{{ $t('UI.是') }}</el-radio>
                <el-radio value="0" label="0">{{ $t('UI.否') }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" :autosize="{ minRows: 2 }" v-model="formData.Memo" :readonly="!canEdit"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-tabs v-model="activeNameType" style="position:relative;margin-top:16px" v-if="formData.DataSrcType==1020||formData.DataSrcType==1030">
          <el-tab-pane :label="$t('UI.枚举项')" name="first" v-if="formData.DataSrcType==1020">
            <el-table :data="formData.PropDict" :max-height=" $store.state.maxTableHeight- 400" :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header">
              <el-table-column prop="PropKey" label="Key">
                <template #default="scope">
                  <el-input v-model="scope.row.PropKey"></el-input>
                </template>
              </el-table-column>
              <el-table-column prop="PropValue" label="Value">
                <template #default="scope">
                  <el-input v-model="scope.row.PropValue"></el-input>
                </template>
              </el-table-column>
              <el-table-column prop="IsDefault" :label="$t('UI.是否默认值')">
                <template #default="scope">
                  <el-switch v-model="scope.row.IsDefault" @change="changeDefaultSwitch(scope.$index,scope.row)"></el-switch>
                </template>
              </el-table-column>
              <el-table-column align="center" width="80" fixed="right">
                <template #header>
                  <el-tooltip :content="$t('UI.添加')" placement="right">
                    <el-button circle icon="el-icon-plus" @click="addDetail()"></el-button>
                  </el-tooltip>
                </template>
                <template #default="scope">
                  <el-tooltip :content="$t('UI.删除')" placement="right">
                    <el-button circle class="ItemBtn" icon="el-icon-delete" @click="DeleteDetail(scope.$index, scope.row)"></el-button>
                  </el-tooltip>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <el-tab-pane :label="$t('UI.范围')" name="first" v-if="formData.DataSrcType==1030">
            <el-table :data="formData.PropRange" :max-height=" $store.state.maxTableHeight- 400" :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header">
              <el-table-column prop="PropKey" label="Key">
                <template #default="scope">
                  <el-input v-model="scope.row.PropKey"></el-input>
                </template>
              </el-table-column>
              <el-table-column prop="PropMinValue" :label="$t('UI.最小值')">
                <template #default="scope">
                  <el-input v-model="scope.row.PropMinValue"></el-input>
                </template>
              </el-table-column>
              <el-table-column prop="PropMaxValue" :label="$t('UI.最大值')">
                <template #default="scope">
                  <el-input v-model="scope.row.PropMaxValue"></el-input>
                </template>
              </el-table-column>
              <el-table-column prop="PropStdValue" :label="$t('UI.标准值')">
                <template #default="scope">
                  <el-input v-model="scope.row.PropStdValue"></el-input>
                </template>
              </el-table-column>

            </el-table>
          </el-tab-pane>
        </el-tabs>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<script>
export default {
  name: "Prop",
  data() {
    return {
      suffix: 'SYS.Prop.',
      loadingERPSync: false,
      importVisible: false,
      canEdit: false, //是否可编辑
      loading: false,
      edit_loading: false, //防止重复提交
      dialogName: "",
      activeName: "first",
      activeNameType: "first",
      searchData: {
        optionValue: "PropCode",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      ruleForm: {
        PropCode: [
          { required: true, message: this.$t('UI.请输入属性编码'), trigger: "change" }
        ],
        PropName: [
          { required: true, message: this.$t('UI.请输入属性名称'), trigger: "change" }
        ],
        DataSrcType: [
          { required: true, message: this.$t('UI.请选择数据源类型'), trigger: "change" }
        ],
        ValueType: [
          { required: true, message: this.$t('UI.请选择值类型'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
    };
  },
  props: ["PropBizType", "ValueTypeList", "classItems"],
  created() { },
  mounted() {
    this.InitData();
  },
  methods: {
    getValueType(row) {
      let obj = this.ValueTypeList.find(a => {
        return a.EnumValue == row.ValueType
      })
      if (obj) {
        return obj.DisplayName
      }
    },
    getValueDefault(row) {
      if (row.DataSrcType == 1020 && row.ValueDefault) {
        let obj = row.PropDict.find(a => {
          return a.PropKey == row.ValueDefault
        })
        if (obj) {
          return obj.PropValue
        }
      } else if (row.ValueType == 1210 && row.ValueDefault) {
        if (row.ValueDefault == "0") {
          return this.$t('UI.否')
        } else if (row.ValueDefault == "1") {
          return this.$t('UI.是')
        } else {
          return row.ValueDefault
        }
      } else {
        return row.ValueDefault
      }
    },
    changeValueType() {
      this.$nextTick(function () {
        if (this.formData.ValueType != 1230 && this.formData.ValueType != 1231) {
          this.formData.ValuePrecision = 0
        }
        if (this.formData.ValueType == 1210) {
          this.formData.ValueDefault = "0"
        } else {
          this.formData.ValueDefault = ""
        }
      })
    },
    changeDataSrcType() {
      this.formData.ValueDefault = ""
      this.formData.ValuePrecision = 0
      this.$nextTick(function () {
        if (this.formData.DataSrcType == 1010) {
          this.formData.PropRange = []
          this.formData.PropDict = []
        }
        if (this.formData.DataSrcType == 1030) {
          this.formData.ValueType = 1290
          this.formData.PropDict = []
          this.formData.PropRange = [{ PropKey: "", PropStdValue: "", PropMinValue: "", PropMaxValue: "" }]
        }
        if (this.formData.DataSrcType == 1020) {
          this.formData.ValueType = 1290
          this.formData.PropDict = []
          this.formData.PropRange = []
        }
      })
    },
    addDetail() {
      this.formData.PropDict.push({
        PropKey: "",
        PropValue: ""
      })
    },
    //删除
    DeleteDetail(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.PropDict.splice(index, 1);
      });
    },
    changeDefaultSwitch(index, row) {
      this.$nextTick(function () {
        if (row.IsDefault) {
          this.formData.ValueDefault = row.PropKey
          this.formData.PropDict.forEach((item1, index1) => {
            if (index != index1) {
              item1.IsDefault = false
            }
          })
        } else {
          this.formData.ValueDefault = ""
        }
      })
    },
    //搜索
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.InitData();
    },
    handleFilterApply() {
      this.searchData.QuickKeyword = "";
      this.refreshSearch();
    },
    handleQuickBlurSearch() {
      this.searchData.PropCode = "";
      this.searchData.PropName = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.PropCode = "";
      this.searchData.PropName = "";
      this.refreshSearch();
    },
    InitData: function () {
      var sortFilter = {
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.QuickKeyword && this.searchData.QuickKeyword !== "") {
      } else {
        if (
          this.searchData.PropCode &&
          this.searchData.PropCode != ""
        ) {
          filters.push({
            FieldName: "PropCode",
            FieldValues: [this.searchData.PropCode],
            Operator: "Contains"
          });
        }
        if (
          this.searchData.PropName &&
          this.searchData.PropName != ""
        ) {
          filters.push({
            FieldName: "PropName",
            FieldValues: [this.searchData.PropName],
            Operator: "Contains"
          });
        }
        filters.push({
          FieldName: "PropBizType",
          FieldValues: [this.PropBizType],
          Operator: "Equals"
        });

        sortFilter.filterConditions = filters;
        this.loading = true;
        this.$http
          .post("/api/DigitalEntity/GetPropList", JSON.stringify(sortFilter))
          .then(res => {
            this.loading = false;
            if (res.status == 200) {
              let result = JSON.parse(res.data);
              this.TotalCount = result.TotalCount;
              this.tableData = result.Collection;
            } else {
              let str = this.resMessage(res);
              this.$message.error(str);
            }
          })
          .catch(e => {
            this.loading = false;
          });
      }
    },
    handleDelete(index, row) {
      let doc = this
      doc.$confirmMsg(function () {
        var url = '/api/DigitalEntity/DeletePropById';
        doc.$http.get(url, { 'id': row.PropId }).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.删除成功"))
            doc.InitData();
          }
          else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      });
    },
    // 触发搜索按钮
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.InitData();
    },
    // 编辑操作
    handleEdit(index, row) {
      var doc = this;
      this.canEdit = true;
      this.activeName = "first";
      this.dialogName = this.$t('UI.编辑');
      this.editVisible = true;
      this.edit_loading = false
      this.$nextTick(function () {
        doc.formData = JSON.parse(JSON.stringify(row));
        doc.formData.ValueType = parseInt(doc.formData.ValueType) ? parseInt(doc.formData.ValueType) : doc.formData.ValueType;
        doc.formData.DataSrcType = parseInt(doc.formData.DataSrcType) ? parseInt(doc.formData.DataSrcType) : doc.formData.DataSrcType;
        if (this.formData.DataSrcType == 1020) {
          if (this.formData.ValueDefault) {
            this.formData.PropDict.forEach(a => {
              if (a.PropKey == this.formData.ValueDefault) {
                a.IsDefault = true
              }
            })


          }
        }
      });
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = doc.formData.PropId ? '/api/DigitalEntity/UpdateProp' : '/api/DigitalEntity/CreateProp';
          if (this.formData.DataSrcType == 1030) {
            if (this.formData.PropRange.length == 0 || (!this.formData.PropRange[0].PropMinValue && !this.formData.PropRange[0].PropMaxValue)) {
              this.$message.warning(this.$t('UI.请填写范围'))
              return
            }
          }
          if (this.formData.DataSrcType == 1020) {
            if (this.formData.PropDict.length == 0) {
              this.$message.warning(this.$t('UI.请添加枚举项'))
              return
            }
            let PropKeys = []
            let PropValues = []
            for (let i = 0; i < this.formData.PropDict.length; i++) {
              if (!this.formData.PropDict[i].PropKey) {
                this.$message.warning(this.$t('UI.请填写枚举项第') + (i + 1) + this.$t('UI.行的key值'))
                return
              } if (!this.formData.PropDict[i].PropValue) {
                this.$message.warning(this.$t('UI.请填写枚举项第') + (i + 1) + this.$t('UI.行的Value值'))
                return
              }
              if (PropKeys.indexOf(this.formData.PropDict[i].PropKey) < 0) {
                PropKeys.push(this.formData.PropDict[i].PropKey)
              } else {
                this.$message.warning(this.$t('UI.枚举项Key不可以重复'))
                return
              }
              if (PropValues.indexOf(this.formData.PropDict[i].PropValue) < 0) {
                PropValues.push(this.formData.PropDict[i].PropValue)
              } else {
                this.$message.warning(this.$t('UI.枚举项Value不可以重复'))
                return
              }
            }
          }
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            this.edit_loading = false
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.保存成功"));
              doc.editVisible = false;
              doc.InitData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.InitData();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.searchData.PageIndex = val;
      this.InitData();
    },
    //添加
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false
      this.activeName = "first";
      this.dialogName = this.$t('UI.新增');
      this.$forceUpdate();

      this.$nextTick(function () {
        this.formData = {
          Memo: '',
          ValuePrecision: 0,
          PropBizType: this.PropBizType,
          PropType: 0,//默认为空、预留；它决定了业务行为；例如Attribute、Property；
          DataType: 0,//默认为空，预留作为连续与离散数据用途；它决定了分析方法；
          DataMeasure: 0,//默认为空、预留作为定类、定序、定距、定比用途；它决定计算方法；
          ValueDefault: "",
          DataSrcType: 1010,
          PropDict: [],
          PropRange: []
        };
        this.$refs.formData.resetFields();
      });
    },

  }
};
</script>
<style scoped>
</style>
