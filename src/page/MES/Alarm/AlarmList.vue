<template>
  <div v-dialogDrag>
    <div>
      <SearchToolbar title="" v-model:quickValue="searchData.QuickKeyword" :showColumnSetting="true" @apply="handleFilterApply" @reset="resetSearch" @quick-blur="handleQuickBlurSearch" @quick-apply="refreshSearch" @refresh="refreshSearch" @column-setting="openColumnSetting">
        <template #filters>
          <div class="t-search-out1">
            <el-input v-model="searchData.AlarmSourceName" :placeholder="$t('UI.报警来源名称')" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.ParamSourceName" :placeholder="$t('UI.参数源名称')" clearable />
          </div>
          <div class="t-search-out1">
            <el-input v-model="searchData.ParamName" :placeholder="$t('UI.参数名称')" clearable />
          </div>
        </template>
        <template #actions>
          <el-button class="add-action-btn" @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{ $t('UI.添加') }}</el-button>
        </template>
      </SearchToolbar>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight - 56 - 28 + 'px' }">
        <el-table :height="$store.state.maxTableHeight - 56 - 28" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column
            v-for="col in columns"
            :key="col.ColumnCode"
            :prop="col.ColumnCode"
            :label="col.ColumnDisplayName"
            :min-width="widthToMinPx(col.ColumnWidth)"
            :align="alignToEl(col.AlignMode)"
            header-align="center"
            :fixed="freezeToEl(col.FreezeMode) || undefined"
          >
            <template #default="{ row }">
              <span v-if="col.cellType === 'alarmType'">{{ getAlarmType(row) }}</span>
              <span v-else-if="col.cellType === 'alarmDuration'">{{ getTime(row) }}</span>
              <span v-else-if="col.cellType === 'paramSource'">{{ getParamSourceText(row.ParamSource) }}</span>
              <span v-else-if="col.cellType === 'compareMethod'">{{ getCompareMethodText(row.CompareMethod) }}</span>
              <span v-else>{{ formatCell(row[col.ColumnCode], col) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.操作')" width="150" align="center" header-align="center">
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
      <el-form ref="formData" :model="formData" label-width="120px" :rules="ruleForm">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item :label="$t('UI.参数源') + ':'" prop="ParamSource">
              <el-select :disabled="!canEdit" v-model="formData.ParamSource" filterable clearable :placeholder="$t('UI.请选择')" @change="selectParamSource">
                <el-option v-for="item in ParamSourceList" :key="item.Key" :value="item.Key" :label="item.Description"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.参数源名称') + ':'" prop="ParamSourceId">
              <el-select v-if="formData.ParamSource==1010" :disabled="!canEdit" v-model="formData.ParamSourceId" filterable clearable :placeholder="$t('UI.请选择')" @change="changeParamSource">
                <el-option v-for="item in EqList" :key="item.EqId" :value="item.EqId" :label="item.EqName"></el-option>
              </el-select>
              <el-select v-else-if="formData.ParamSource==1020" :disabled="!canEdit" v-model="formData.ParamSourceId" filterable clearable :placeholder="$t('UI.请选择')" @change="changeParamSource">
                <el-option v-for="item in MeterList" :key="item.MeterId" :value="item.MeterId" :label="item.MeterName"></el-option>
              </el-select>
              <el-select v-else :disabled="!canEdit" v-model="formData.ParamSourceId" filterable clearable :placeholder="$t('UI.请选择')">
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="formData.AlarmSourceType==1020">
            <el-form-item :label="$t('UI.安灯类型') + ':'" prop="AndonTypeId">
              <el-select :placeholder="$t('UI.请选择')" v-model="formData.AndonTypeId" :disabled="dialogName == $t('UI.编辑')" @change="changeAndonType">
                <el-option v-for="(item) in AndonTypeList" :key="item.AndonTypeId" :value="item.AndonTypeId" :label="item.AndonTypeName">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.参数') + ':'" prop="ParamId">
              <el-select :placeholder="$t('UI.请选择')" v-model="formData.ParamId" :disabled="!canEdit" @change="changeParam">
                <el-option v-for="(item) in ParamList" :key="item.ParamId" :value="item.ParamId" :label="item.ParamName">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('UI.报警方式') + ':'" prop="AlarmType">
              <el-select :placeholder="$t('UI.请选择')" v-model="formData.AlarmType" :disabled="!canEdit">
                <el-option v-for="(item) in AlarmTypeList" :key="item.Key" :value="item.Key" :label="item.Description">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="formData.AlarmSourceType!=1020">
            <el-form-item :label="$t('UI.报警条件') + ':'" prop="CompareMethod">
              <el-select :placeholder="$t('UI.请选择')" v-model="formData.CompareMethod" :disabled="!canEdit">
                <el-option v-for="(item) in CompareMethodList" :key="item.Key" :value="item.Key" :label="item.Description">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="formData.AlarmSourceType!=1020">
            <el-form-item :label="$t('UI.上限值') + ':'" prop="Threshold">
              <el-input :placeholder="$t('UI.输入文本')" v-model="formData.Threshold" :disabled="!canEdit">
              </el-input>
            </el-form-item>
          </el-col>
          <!-- <el-col :span="24">
            <el-form-item :label="$t('UI.备注') + ':'">
              <el-input type="textarea" :autosize="{ minRows: 2 }" v-model="formData.Memo" :readonly="!canEdit"></el-input>
            </el-form-item>
          </el-col> -->
        </el-row>
        <el-tabs v-model="activeName" style="position:relative;margin-top:16px">
          <el-tab-pane :label="$t('UI.报警策略')" name="first">
            <el-table :data="formData.AlarmPolicy" :max-height=" $store.state.maxTableHeight- 300" :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header">
              <el-table-column prop="TriggerType" :label="$t('UI.触发类型')" min-width="120px">
                <template #default="scope">
                  <el-select :placeholder="$t('UI.请选择')" v-model="scope.row.TriggerType" :disabled="!canEdit">
                    <el-option v-for="(item) in TriggerTypeList" :key="item.Key" :value="item.Key" :label="item.Description">
                    </el-option>
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column prop="TriggerThreshold" :label="$t('UI.上限值')" min-width="120px">
                <template #default="scope">
                  <el-input-number :control="false" :precision="0" v-model="scope.row.TriggerThreshold" :disabled="!canEdit"></el-input-number>
                </template>
              </el-table-column>
              <el-table-column prop="" :label="$t('UI.推送用户')" min-width="180px">
                <template #default="scope">
                  <div class="add-icon" v-if="canEdit"><i class="el-icon-circle-plus-outline" @click="selectUser(scope.row,scope.$index,1)"></i></div>
                  <div>
                    <div class="tag-item" v-for="item,index in scope.row.CrossRptPolicy" :key="index">
                      <span>{{item.UserName}}</span><i class="el-icon-close" @click="clearUser(scope.row,index,1)" v-if="canEdit"></i>
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="" :label="$t('UI.触发IO')" width="" min-width="160px">
                <template #default="scope">
                  <div class="add-icon" v-if="canEdit"><i class="el-icon-circle-plus-outline" @click="selectTag(scope.row,scope.$index,1)"></i></div>
                  <div class="io-out" v-for="item,index in scope.row.HaltExecPolicy" :key="index">
                    <div class="io-icon" v-if="canEdit"><i class="el-icon-remove" @click="clearTag(scope.row,index,1)"></i></div>
                    <div class="io-con">
                      <div class="io-tag">{{item.TagFullName}}</div>
                      <div class="io-value">
                        <el-input :placeholder="$t('UI.IO值写入设定')" v-model="item.TagValue" :disabled="!canEdit"> </el-input>
                      </div>
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column align="center" width="80" fixed="right" v-if="canEdit">
                <template #header>
                  <el-tooltip :content="$t('UI.添加')" placement="right">
                    <el-button circle icon="el-icon-plus" @click="addPolicy()"></el-button>
                  </el-tooltip>
                </template>
                <template #default="scope">
                  <el-tooltip :content="$t('UI.删除')" placement="right">
                    <el-button circle class="ItemBtn" icon="el-icon-delete" @click="deletePolicy(scope.$index, scope.row)"></el-button>
                  </el-tooltip>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <el-tab-pane :label="$t('UI.处理方式')" name="second">
            <el-table :data="formData.AlarmHandler" :max-height=" $store.state.maxTableHeight- 300" :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header">
              <el-table-column prop="AlarmHandlerType" :label="$t('UI.触发类型')" min-width="120px">
                <template #default="scope">
                  <el-select :placeholder="$t('UI.请选择')" v-model="scope.row.AlarmHandlerType" :disabled="!canEdit">
                    <el-option v-for="(item) in AlarmHandlerTypeList" :key="item.Key" :value="item.Key" :label="item.Description">
                    </el-option>
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column prop="" :label="$t('UI.处理详情')" min-width="240px">
                <template #default="scope">
                  <div v-if="scope.row.AlarmHandlerType==1010">
                    <div style="display:flex;margin-bottom:4px">
                      <el-input :placeholder="$t('UI.标题')" v-model="scope.row.MsgTitleFormat" style="width:calc(50% - 10px);margin-right:20px" :disabled="!canEdit"> </el-input>
                      <el-input :placeholder="$t('UI.内容')" v-model="scope.row.MsgContentFormat" style="width:calc(50% - 10px)" :disabled="!canEdit"> </el-input>
                    </div>
                    <div class="user-title">{{ $t('UI.推送用户') }}<i class="el-icon-circle-plus-outline" @click="selectUser(scope.row,scope.$index,2)" v-if="canEdit"></i></div>
                    <div>
                      <div class="tag-item" v-for="item,index in scope.row.AlarmMsgToUser" :key="index">
                        <span>{{item.UserName}}</span><i class="el-icon-close" @click="clearUser(scope.row,index,2)" v-if="canEdit"></i>
                      </div>
                    </div>
                  </div>
                  <div v-if="scope.row.AlarmHandlerType==1020">
                    <div style="display:flex">
                      <el-select :placeholder="$t('UI.点位')" v-model="scope.row.TagId" style="width:calc(50% - 10px);margin-right:20px" :disabled="!canEdit">
                        <el-option v-for="(item) in AllTagList1" :key="item.TagId" :value="item.TagId" :label="item.TagFullName">
                        </el-option>
                      </el-select>
                      <el-input :placeholder="$t('UI.IO值写入设定')" v-model="scope.row.TagValue" style="width:calc(50% - 10px)" :disabled="!canEdit"> </el-input>
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column align="center" width="80" fixed="right" v-if="canEdit">
                <template #header>
                  <el-tooltip :content="$t('UI.添加')" placement="right">
                    <el-button circle icon="el-icon-plus" @click="addHandler()"></el-button>
                  </el-tooltip>
                </template>
                <template #default="scope">
                  <el-tooltip :content="$t('UI.删除')" placement="right">
                    <el-button circle class="ItemBtn" icon="el-icon-delete" @click="deleteHandler(scope.$index, scope.row)"></el-button>
                  </el-tooltip>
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
    <el-dialog class="diglog-medium" :append-to-body="false" :title="$t('UI.用户')" v-model="UserVisible" :close-on-click-modal="false">
      <el-form>
        <el-row class="labelno" :gutter="10">
          <el-col :span="5">
            <el-form-item>
              <el-input v-model="UserName" clearable prefix-icon="el-icon-search" :placeholder="$t('UI.输入用户名称')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="19">
            <el-form-item>
              <el-button icon="el-icon-search" @click="InitDialogUser">{{
                $t("UI.查询")
              }}</el-button>
              <span style="float:right;line-height:30px">{{ $t('UI.已选') }} {{ checkUserList.length }} {{ $t('UI.条') }}</span>
            </el-form-item>
          </el-col>
        </el-row>
        <el-checkbox-group v-model="checkUserList" size="default" style="height:350px;overflow:scroll">
          <el-checkbox v-for="item in dialogUserList" :label="item.UserId" :key="item.UserId" border>{{item.UserName}}</el-checkbox>
        </el-checkbox-group>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="ReferenceUserSubmit" class="dialog-footer-sure">{{ $t("UI.引用") }}</el-button>
          <el-button @click="UserVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <el-dialog class="diglog-medium" :append-to-body="false" :title="$t('UI.点位')" v-model="TagVisible" :close-on-click-modal="false">
      <el-form>
        <el-row class="labelno" :gutter="10">
          <el-col :span="5">
            <el-form-item>
              <el-input v-model="TagFullName" clearable prefix-icon="el-icon-search" :placeholder="$t('UI.输入点位名称')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="19">
            <el-form-item>
              <el-button icon="el-icon-search" @click="InitDialogTag">{{
                $t("UI.查询")
              }}</el-button>
              <span style="float:right;line-height:30px">{{ $t('UI.已选') }} {{ checkTagList.length }} {{ $t('UI.条') }}</span>
            </el-form-item>
          </el-col>
        </el-row>
        <el-checkbox-group v-model="checkTagList" size="default" style="height:350px;overflow:scroll">
          <el-checkbox v-for="item in dialogTagList" :label="item.TagId" :key="item.TagId" border>{{item.TagFullName}}</el-checkbox>
        </el-checkbox-group>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="ReferenceTagSubmit" class="dialog-footer-sure">{{ $t("UI.引用") }}</el-button>
          <el-button @click="TagVisible = false" class="dialog-footer-cancel">{{ $t("UI.取消") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <UiColumnSettingDialog
      ref="colSetting"
      :ui-table-code="UI_TABLE_CODE"
      :default-columns="DEFAULT_COLUMNS"
      :has-db-config="hasDbConfig"
      @saved="onColumnSettingSaved"
    />
  </div>
</template>
<script>
import UiColumnSettingDialog from '@/components/common/UiColumnSettingDialog.vue'
import {
  UI_TABLE_CODE as PARAM_UI_TABLE_CODE,
  DEFAULT_COLUMNS as PARAM_DEFAULT_COLUMNS,
} from '@/config/uiTable/paramAlarmSetting'
import {
  UI_TABLE_CODE as ANDON_UI_TABLE_CODE,
  DEFAULT_COLUMNS as ANDON_DEFAULT_COLUMNS,
} from '@/config/uiTable/andonAlarmSetting'
import {
  mergeColumns,
  sortForTable,
  resolveDefaultColumns,
  alignToEl,
  freezeToEl,
  widthToMinPx,
  formatCellValue,
} from '@/utils/uiColumn'
import { getUiTableColumns, parseUiSettingResponse } from '@/api/uiSetting'

export default {
  name: "Alarm",
  components: { UiColumnSettingDialog },
  data() {
    return {
      UI_TABLE_CODE: PARAM_UI_TABLE_CODE,
      DEFAULT_COLUMNS: PARAM_DEFAULT_COLUMNS,
      allColumns: [],
      columns: [],
      hasDbConfig: false,
      suffix: 'ALM.Alarm.',
      loadingERPSync: false,
      importVisible: false,
      canEdit: false, //是否可编辑
      loading: false,
      edit_loading: false, //防止重复提交
      dialogName: "",
      activeName: "first",
      searchData: {
        QuickKeyword: "",
        AlarmSourceName: "",
        ParamSourceName: "",
        ParamName: "",
        PageIndex: 1,
        PageSize: 20
      },
      tableData: [],
      ruleForm: {
        ParamSource: [
          { required: true, message: this.$t('UI.请选择参数源'), trigger: "change" }
        ],
        ParamSourceId: [
          { required: true, message: this.$t('UI.请选择参数源名称'), trigger: "change" }
        ],
        ParamId: [
          { required: true, message: this.$t('UI.请选择参数'), trigger: "change" }
        ],
        AlarmType: [
          { required: true, message: this.$t('UI.请选择报警方式'), trigger: "change" }
        ],
        CompareMethod: [
          { required: true, message: this.$t('UI.请选择报警条件'), trigger: "change" }
        ],
        Threshold: [
          { required: true, message: this.$t('UI.请填写上限值'), trigger: "change" }
        ],
        AndonTypeId: [
          { required: true, message: this.$t('UI.请选择安灯类型'), trigger: "change" }
        ],
      },
      editVisible: false,
      TotalCount: 0,
      formData: {},
      AlarmTypeList: [{ Key: 1010, Description: this.$t('UI.仅一次') }, { Key: 1020, Description: this.$t('UI.连续') }],
      ParamSourceList: [{ Key: 1010, Description: this.$t('UI.设备') }, { Key: 1020, Description: this.$t('UI.仪表') }],
      AllCompareMethodList: [{ Key: 1010, Description: "＝" }, { Key: 1020, Description: "≠" }, { Key: 1030, Description: "＞" }, { Key: 1040, Description: "≥" }, { Key: 1050, Description: "＜" }, { Key: 1060, Description: "≤" }],
      CompareMethodList: [],
      TriggerTypeList: [{ Key: 1010, Description: this.$t('UI.时间限制') }, { Key: 1020, Description: this.$t('UI.次数限制') }],
      AlarmHandlerTypeList: [{ Key: 1010, Description: this.$t('UI.消息推送') }, { Key: 1020, Description: this.$t('UI.触发IO') }],
      EqList: [],
      MeterList: [],
      selectPolicyIndex: "",
      selectHandlerIndex: "",
      UserVisible: false,
      UserName: "",
      AllUserList: [],
      dialogUserList: [],
      DialogSelectUserList: [],
      checkUserList: [],
      userAdd: "",
      TagVisible: false,
      TagFullName: "",
      AllTagList: [],
      AllTagList1: [],
      dialogTagList: [],
      DialogSelectTagList: [],
      checkTagList: [],
      tagAdd: "",
      ParamList: [],
      AndonTypeList: []
    };
  },
  props: ["AlarmSourceName", "AlarmSourceType", "AlarmSourceList"],
  created() { },
  async mounted() {
    this.resolveTableConfig()
    await this.loadColumns()
    this.InitData();
    this.getEq();
    // this.getMeter();
    this.getAllTag1()
    this.getAndonTypeList()
  },
  methods: {
    alignToEl,
    freezeToEl,
    widthToMinPx,
    formatCell(val, col) {
      return formatCellValue(val, col, this.$moment)
    },
    resolveTableConfig() {
      if (String(this.AlarmSourceType) === '1020') {
        this.UI_TABLE_CODE = ANDON_UI_TABLE_CODE
        this.DEFAULT_COLUMNS = ANDON_DEFAULT_COLUMNS
      } else {
        this.UI_TABLE_CODE = PARAM_UI_TABLE_CODE
        this.DEFAULT_COLUMNS = PARAM_DEFAULT_COLUMNS
      }
    },
    applyColumnConfig(dbCols) {
      const defaults = resolveDefaultColumns(this.DEFAULT_COLUMNS, this.$t.bind(this))
      this.allColumns = mergeColumns(defaults, dbCols || [])
      this.columns = sortForTable(this.allColumns.filter(c => c.IsVisible !== false))
    },
    async loadColumns() {
      this.applyColumnConfig([])
      this.hasDbConfig = false
      try {
        const res = await getUiTableColumns(this.UI_TABLE_CODE)
        if (res && res.status === 200) {
          const { columns, canReset } = parseUiSettingResponse(res, this.UI_TABLE_CODE)
          this.hasDbConfig = canReset
          this.applyColumnConfig(columns)
        }
      } catch (_e) { /* keep defaults */ }
    },
    openColumnSetting() {
      this.$refs.colSetting && this.$refs.colSetting.open(this.allColumns)
    },
    async onColumnSettingSaved(payload) {
      if (payload && payload.useDefault) {
        this.hasDbConfig = false
        this.applyColumnConfig([])
        return
      }
      await this.loadColumns()
    },
    getParamSourceText(val) {
      const item = this.ParamSourceList.find(a => String(a.Key) === String(val))
      return item ? item.Description : (val ?? '')
    },
    getCompareMethodText(val) {
      const item = this.AllCompareMethodList.find(a => String(a.Key) === String(val))
      return item ? item.Description : (val ?? '')
    },
    changeParam() {
      if (this.formData.AlarmSourceType != 1020) { //非安灯报警设置
        this.getTagValueType(list[0].TagId)
        this.formData.CompareMethod = ""
        this.formData.Threshold = ""
      }
    },
    getTagValueType(tagId) {
      return new Promise(resolve => {
        this.$http.post("/api/Iot/getTagById?id=" + tagId).then(res => {
          if (res.data.status == 200) {
            let result = JSON.parse(res.data.data);
            //ValueType 
            //1210：布尔；
            //1220：整型；
            // 1221：16位整型；
            // 1222 ：无符号整型；
            // 1223：uint字；
            //1224：ushort双字；
            //1230：unit 单精度浮点数；
            //1231：双精度浮点数；
            //1290：字符型

            let ValueType = result.ValueType
            if (ValueType == 1210 || ValueType == 1290) {
              this.CompareMethodList = [{
                Key: 1010,
                Description: "＝"
              }, {
                Key: 1020,
                Description: "≠"
              }]
            } else {
              this.CompareMethodList = this.AllCompareMethodList
            }
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      })
    },
    changeAndonType() {
      if (this.formData.AndonTypeId && this.formData.ParamSourceId) {
        this.getAndonList(this.formData.AndonTypeId, this.formData.ParamSourceId).then(res => {
          if (res.length > 0) {
            this.$message.error(this.$t('UI.当前设备在当前安灯类型下已存在报警设置'))
            this.formData.AndonTypeId = ""
          }
        })
      }
    },
    getAndonList(AndonTypeId, ParamSourceId) {
      let sortFilter = {}
      var filters = [];
      filters.push({
        FieldName: 'AndonTypeId',
        FieldValues: [AndonTypeId],
        Operator: 'Equals'
      });
      filters.push({
        FieldName: 'ParamSourceId',
        FieldValues: [ParamSourceId],
        Operator: 'Equals'
      });
      sortFilter.FilterConditions = filters;

      return new Promise(resolve => {
        this.$http.post("/api/Alarming/GetAndonAlarmSettingList", JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            let result = res.data.Collection
            resolve(result)
          } else {
            this.$message.error(this.resMessage(res))
          }
        })
      })
    },
    getAndonTypeList() {
      let sortFilter = {}
      let url = "/api/Alarming/GetAndonTypeList";
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          this.AndonTypeList = res.data.Collection
        } else {
          this.$message.error(this.resMessage(res))
        }
      })
    },
    getTime(row) {
      let seconds = row.TotalDuration;
      // 计算天数
      const days = Math.floor(seconds / (24 * 3600));
      // 计算剩余的秒数
      seconds %= 24 * 3600;
      // 计算小时数
      const hours = Math.floor(seconds / 3600);
      // 计算剩余的秒数
      seconds %= 3600;
      // 计算分钟数
      const minutes = Math.floor(seconds / 60);
      // 计算剩余的秒数
      const remainingSeconds = seconds % 60;
      // 将数值转换为两位数的字符串
      const formatTime = (num) => (num < 10 ? '0' + num : num);
      let str = ""
      if (days > 0) {
        str = str + days + this.$t('UI.天')
      }
      if (hours > 0) {
        str = str + hours + this.$t('UI.时')
      }
      if (minutes > 0) {
        str = str + minutes + this.$t('UI.分')
      }
      if (remainingSeconds > 0) {
        str = str + remainingSeconds + this.$t('UI.秒')
      }
      if (str == "") {
        str = this.$t('UI.0秒')
      }
      // 组合为DD:HH:MM:SS格式
      return str
    },
    getAlarmSourceType(row) {
      let obj = this.AlarmSourceList.find(a => {
        return a.Key == row.AlarmSourceType
      })
      if (obj) {
        return obj.Description
      }
    },
    getAlarmType(row) {
      let obj = this.AlarmTypeList.find(a => {
        return a.Key == row.AlarmType
      })
      if (obj) {
        return obj.Description
      }
    },
    selectParamSource() {
      this.formData.ParamSourceId = ""
      this.formData.ParamId = ""
      this.ParamList = []
    },
    changeParamSource() {
      if (this.formData.AndonTypeId && this.formData.ParamSourceId) {
        this.getAndonList(this.formData.AndonTypeId, this.formData.ParamSourceId).then(res => {
          if (res.length > 0) {
            this.$message.error(this.$t('UI.当前设备在当前安灯类型下已存在报警设置'))
            this.formData.ParamSourceId = ""
          }
        })
      }
      this.ParamList = []
      this.formData.ParamId = ""
      this.getParam()
    },
    getParam() {
      let DigitalEntityId = ""
      if (this.formData.ParamSource == 1010) {
        let arr = this.EqList.filter(a => { return a.EqId == this.formData.ParamSourceId })
        if (arr.length > 0) {
          DigitalEntityId = arr[0].DigitalEntityId
        }
      } else if (this.formData.ParamSource == 1020) {
        let arr = this.MeterList.filter(a => { return a.MeterId == this.formData.ParamSourceId })
        if (arr.length > 0) {
          DigitalEntityId = arr[0].DigitalEntityId
        }
      }
      let DigitalEntityParamTypeId = ""
      if (this.formData.AlarmSourceType == 1020) {
        DigitalEntityParamTypeId = "80000000"
      }
      var sortFilter = {};
      let url
      if (DigitalEntityId && DigitalEntityParamTypeId) {
        url = '/api/DigitalEntity/GetDigitalEntityParamItemByParamType?DigitalEntityId=' + DigitalEntityId + '&digitalParamEntityTypeId=' + DigitalEntityParamTypeId;
      } else if (DigitalEntityId) {
        url = '/api/DigitalEntity/GetDigitalEntityParamItemByDigitalEntity?DigitalEntityId=' + DigitalEntityId
      }
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          this.ParamList = res.data
        }
        else {
          this.$message.error(doc.resMessage(res))
        }
      })
    },
    // getParamList() {
    //   if (this.formData.ParamSource == 1010) {
    //     let arr = this.EqList.filter(a => { return a.MeterId == this.formData.ParamSourceId })
    //     if (arr.length > 0) {
    //       return arr[0].DigitalEntityParamItem
    //     } else {
    //       return []
    //     }
    //   } else if (this.formData.ParamSource == 1020) {
    //     let arr = this.MeterList.filter(a => { return a.MeterId == this.formData.ParamSourceId })
    //     if (arr.length > 0) {
    //       return arr[0].DigitalEntityParamItem
    //     } else {
    //       return []
    //     }
    //   } else {
    //     return []
    //   }
    // },
    getEq() {
      let doc = this
      var url = "/api/FactoryModel/GetEqList";
      var sortFilter = {}
      doc.$http.post(url, JSON.stringify(sortFilter)).then((res) => {
        if (res.status == 200) {
          let result = res.data;
          this.EqList = result.Collection
        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      });
    },
    getMeter() {
      let doc = this
      var url = "/api/EnergyMgmt/GetMeterList";
      var sortFilter = {}
      doc.$http.post(url, JSON.stringify(sortFilter)).then((res) => {
        if (res.status == 200) {
          let result = res.data;
          this.MeterList = result.Collection
        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      });
    },
    clearUser(row, index, type) {
      if (type == 1) {
        row.CrossRptPolicy.splice(index, 1);
      } else if (type == 2) {
        row.AlarmMsgToUser.splice(index, 1);
      }
    },
    ReferenceUserSubmit() {
      this.UserVisible = false
      let arr = []
      this.checkUserList.forEach(item => {
        let json = this.AllUserList.filter(a => { return a.UserId == item })
        arr.push({ UserId: item, UserName: json.length > 0 ? json[0].UserName : "" })
      })
      if (this.userAdd == 1) {
        this.formData.AlarmPolicy[this.selectPolicyIndex].CrossRptPolicy = arr
      }
      else if (this.userAdd == 2) {
        this.formData.AlarmHandler[this.selectHandlerIndex].AlarmMsgToUser = arr
      }
    },
    selectUser(row, index, type) {
      this.userAdd = type
      if (type == 1) {
        this.selectPolicyIndex = index;
        this.UserVisible = true;
        this.UserName = ""
        this.InitDialogUser().then(() => {
          this.AllUserList = this.dialogUserList
          this.checkUserList = row.CrossRptPolicy.map(a => { return a.UserId })
        });
      } else if (type == 2) {
        this.selectHandlerIndex = index;
        this.UserVisible = true;
        this.UserName = ""
        this.InitDialogUser().then(() => {
          this.AllUserList = this.dialogUserList
          this.checkUserList = row.AlarmMsgToUser.map(a => { return a.UserId })
        });
      }
    },
    InitDialogUser() {
      let doc = this
      var url = "/api/SystemMgmt/GetUserList";
      var sortFilter = {}
      var filters = [];
      filters.push({
        FieldName: "UserName",
        FieldValues: [this.UserName],
        Operator: "Contains"
      });
      sortFilter.filterConditions = filters
      return new Promise((resolve, reject) => {
        doc.$http.post(url, JSON.stringify(sortFilter)).then((res) => {
          if (res.status == 200) {
            let result = res.data;
            this.dialogUserList = result.Collection
            resolve()
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
            reject()
          }
        });
      })
    },
    clearTag(row, index, type) {
      if (type == 1) {
        row.HaltExecPolicy.splice(index, 1);
        // } else if (type == 2) {
        //   row.AlarmIoHandler.splice(index, 1);
      }
    },
    ReferenceTagSubmit() {
      this.TagVisible = false
      let arr = []
      this.checkTagList.forEach(item => {
        let json = this.AllTagList.filter(a => { return a.TagId == item })
        arr.push({ TagId: item, TagFullName: json.length > 0 ? json[0].TagFullName : "" })
      })
      if (this.tagAdd == 1) {
        this.formData.AlarmPolicy[this.selectPolicyIndex].HaltExecPolicy = arr
        // } else if (this.tagAdd == 2) {
        //   this.formData.AlarmHandler[this.selectHandlerIndex].AlarmIoHandler = arr
      }
    },
    selectTag(row, index, type) {
      this.tagAdd = type
      if (type == 1) {
        this.selectPolicyIndex = index;
        this.TagVisible = true;
        this.TagFullName = ""
        this.InitDialogTag().then(() => {
          this.AllTagList = this.dialogTagList
          this.checkTagList = row.HaltExecPolicy.map(a => { return a.TagId })
        });
        // } else if (type == 2) {
        //   this.selectHandlerIndex = index;
        //   this.TagVisible = true;
        //   this.TagFullName = ""
        //   this.InitDialogTag().then(() => {
        //     this.AllTagList = this.dialogTagList
        //     this.checkTagList = row.AlarmIoHandler.map(a => { return a.TagId })
        //   });
      }
    },
    InitDialogTag() {
      let doc = this
      var url = "/api/Iot/GetTagList";
      var sortFilter = {}
      var filters = [];
      filters.push({
        FieldName: "TagFullName",
        FieldValues: [this.TagFullName],
        Operator: "Contains"
      });
      sortFilter.filterConditions = filters
      return new Promise((resolve, reject) => {
        doc.$http.post(url, JSON.stringify(sortFilter)).then((res) => {
          if (res.status == 200) {
            let result = res.data;
            this.dialogTagList = result.Collection
            resolve()
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
            reject()
          }
        });
      })
    },
    getAllTag1() {
      let doc = this
      var url = "/api/Iot/GetTagList";
      var sortFilter = {}
      return new Promise((resolve, reject) => {
        doc.$http.post(url, JSON.stringify(sortFilter)).then((res) => {
          if (res.status == 200) {
            let result = res.data;
            this.AllTagList1 = result.Collection
            resolve()
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
            reject()
          }
        });
      })
    },
    addPolicy() {
      this.formData.AlarmPolicy.push({
        CrossRptPolicy: [],
        HaltExecPolicy: []
      })
    },
    //删除
    deletePolicy(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.AlarmPolicy.splice(index, 1);
      });
    },
    addHandler() {
      this.formData.AlarmHandler.push({
        AlarmHandlerName: "",
        Memo: "",
        AlarmMsgToUser: []
      })
    },
    //删除
    deleteHandler(index, row) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.formData.AlarmHandler.splice(index, 1);
      });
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
      this.searchData.AlarmSourceName = "";
      this.searchData.ParamSourceName = "";
      this.searchData.ParamName = "";
      this.refreshSearch();
    },
    resetSearch() {
      this.searchData.AlarmSourceName = "";
      this.searchData.ParamSourceName = "";
      this.searchData.ParamName = "";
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
          this.searchData.AlarmSourceName &&
          this.searchData.AlarmSourceName != ""
        ) {
          filters.push({
            FieldName: "AlarmSourceName",
            FieldValues: [this.searchData.AlarmSourceName],
            Operator: "Contains"
          });
        }
        if (
          this.searchData.ParamSourceName &&
          this.searchData.ParamSourceName != ""
        ) {
          filters.push({
            FieldName: "ParamSourceName",
            FieldValues: [this.searchData.ParamSourceName],
            Operator: "Contains"
          });
        }
        if (
          this.searchData.ParamName &&
          this.searchData.ParamName != ""
        ) {
          filters.push({
            FieldName: "ParamName",
            FieldValues: [this.searchData.ParamName],
            Operator: "Contains"
          });
        }
        filters.push({
          FieldName: "AlarmSourceType",
          FieldValues: [this.AlarmSourceType],
          Operator: "Equals"
        });
        sortFilter.filterConditions = filters;
        let url = this.AlarmSourceType == 1010 ? "/api/Alarming/GetParamAlarmSettingList" : this.AlarmSourceType == 1020 ? "/api/Alarming/GetAndonAlarmSettingList" : "/api/Alarming/GetKpiAlarmSettingList";
        this.loading = true;
        this.$http
          .post(url, JSON.stringify(sortFilter))
          .then(res => {
            this.loading = false;
            if (res.status == 200) {
              let result = res.data;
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
        var url = '/api/Alarming/DeleteAlarmById';
        doc.$http.get(url, { 'id': row.AlarmId }).then(res => {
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
    handleShow(index, row) {
      var doc = this;
      this.canEdit = false;
      this.activeName = "first";
      this.dialogName = this.$t('UI.编辑');
      this.editVisible = true;
      this.edit_loading = false
      this.formData = {}
      this.$nextTick(function () {
        var url = "/api/Alarming/GetAlarmById";
        this.$http.get(url, { id: row.AlarmId }).then((res) => {
          if (res.status == 200) {
            this.formData = res.data;
            this.formData.ParamSource = this.formData.ParamAlarmSetting.ParamSource
            this.formData.ParamSourceId = this.formData.ParamAlarmSetting.ParamSourceId
            this.formData.CompareMethod = this.formData.ParamAlarmSetting.CompareMethod
            this.formData.Threshold = this.formData.ParamAlarmSetting.Threshold
            this.formData.ParamId = this.formData.ParamAlarmSetting.ParamId
            let alarmHandler = []
            this.formData.AlarmIoHandler.forEach(item => {
              let obj = {
                AlarmHandlerType: 1020,
                TagId: item.TagId,
                TagValue: item.TagValue
              }
              alarmHandler.push(obj)
            })
            this.formData.AlarmMsgHandler.forEach(item => {
              let obj = {
                AlarmHandlerType: 1010,
                MsgTitleFormat: item.MsgTitleFormat,
                MsgContentFormat: item.MsgContentFormat,
                AlarmMsgToUser: item.AlarmMsgToUser
              }
              alarmHandler.push(obj)
            })
            this.formData.AlarmHandler = alarmHandler
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        });
      });
    },
    // 编辑操作
    handleEdit(index, row) {
      var doc = this;
      this.canEdit = true;
      this.activeName = "first";
      this.dialogName = this.$t('UI.编辑');
      this.editVisible = true;
      this.edit_loading = false
      this.formData = {}
      this.$nextTick(function () {
        var url = "/api/Alarming/GetAlarmById";
        this.$http.get(url, { id: row.AlarmId }).then((res) => {
          if (res.status == 200) {
            this.formData = res.data;
            this.CompareMethodList = this.AllCompareMethodList
            if (this.formData.AlarmSourceType == 1010) {
              this.formData.ParamSource = this.formData.ParamAlarmSetting.ParamSource
              this.formData.ParamSourceId = this.formData.ParamAlarmSetting.ParamSourceId
              this.formData.CompareMethod = this.formData.ParamAlarmSetting.CompareMethod
              this.formData.Threshold = this.formData.ParamAlarmSetting.Threshold
              this.formData.ParamId = this.formData.ParamAlarmSetting.ParamId
              this.formData.ParamAlarmSettingId = this.formData.ParamAlarmSetting.ParamAlarmSettingId
              let alarmHandler = []
              this.formData.AlarmIoHandler.forEach(item => {
                let obj = {
                  AlarmHandlerType: 1020,
                  TagId: item.TagId,
                  TagValue: item.TagValue
                }
                alarmHandler.push(obj)
              })
              this.formData.AlarmMsgHandler.forEach(item => {
                let obj = {
                  AlarmHandlerType: 1010,
                  MsgTitleFormat: item.MsgTitleFormat,
                  MsgContentFormat: item.MsgContentFormat,
                  AlarmMsgToUser: item.AlarmMsgToUser
                }
                alarmHandler.push(obj)
              })
              this.formData.AlarmHandler = alarmHandler
            } else if (this.formData.AlarmSourceType == 1020) {
              this.formData.ParamSource = this.formData.AndonAlarmSetting.ParamSource
              this.formData.ParamSourceId = this.formData.AndonAlarmSetting.ParamSourceId
              this.formData.CompareMethod = this.formData.AndonAlarmSetting.CompareMethod
              this.formData.Threshold = this.formData.AndonAlarmSetting.Threshold
              this.formData.ParamId = this.formData.AndonAlarmSetting.ParamId
              this.formData.CompareMethod = this.formData.AndonAlarmSetting.CompareMethod
              this.formData.Threshold = this.formData.AndonAlarmSetting.Threshold ? this.formData.AndonAlarmSetting.Threshold : 0
              this.formData.AndonTypeId = this.formData.AndonAlarmSetting.AndonTypeId
              this.formData.AndonAlarmSettingId = this.formData.AndonAlarmSetting.AndonAlarmSettingId
              let alarmHandler = []
              this.formData.AlarmIoHandler.forEach(item => {
                let obj = {
                  AlarmHandlerType: 1020,
                  TagId: item.TagId,
                  TagValue: item.TagValue
                }
                alarmHandler.push(obj)
              })
              this.formData.AlarmMsgHandler.forEach(item => {
                let obj = {
                  AlarmHandlerType: 1010,
                  MsgTitleFormat: item.MsgTitleFormat,
                  MsgContentFormat: item.MsgContentFormat,
                  AlarmMsgToUser: item.AlarmMsgToUser
                }
                alarmHandler.push(obj)
              })
              this.formData.AlarmHandler = alarmHandler
            }
            this.getParam()
          } else {
            doc.$message.error(doc.resMessage(res))
          }
        });
      });
    },
    // 保存编辑
    saveEdit() {
      this.$refs["formData"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = doc.formData.AlarmSourceId ? '/api/Alarming/UpdateAlarm' : '/api/Alarming/CreateAlarm';
          let formData = JSON.parse(JSON.stringify(this.formData))
          if (formData.AlarmSourceType == 1010) {
            let ParamAlarmSetting = {
              ParamAlarmSettingId: formData.ParamAlarmSettingId,
              ParamSource: formData.ParamSource,
              ParamSourceId: formData.ParamSourceId,
              CompareMethod: formData.CompareMethod,
              Threshold: formData.Threshold,
              ParamId: formData.ParamId,
            }
            formData.ParamAlarmSetting = ParamAlarmSetting
          } else if (formData.AlarmSourceType == 1020) {
            let AndonAlarmSetting = {
              AndonAlarmSettingId: formData.AndonAlarmSettingId,
              AndonTypeId: formData.AndonTypeId,
              ParamSource: formData.ParamSource,
              ParamSourceId: formData.ParamSourceId,
              CompareMethod: formData.CompareMethod,
              Threshold: formData.Threshold ? formData.Threshold : 0,
              ParamId: formData.ParamId,
            }
            formData.AndonAlarmSetting = AndonAlarmSetting
          }
          delete formData.ParamType
          delete formData.EqId
          delete formData.EqName
          delete formData.EquipmentParamName
          delete formData.ParamSource
          delete formData.ParamSourceId
          delete formData.CompareMethod
          delete formData.Threshold
          delete formData.CompareMethodThreshold
          delete formData.ParamId
          delete formData.AndonTypeId
          for (let i = 0; i < formData.AlarmPolicy.length; i++) {
            if (!formData.AlarmPolicy[i].TriggerType) {
              this.$message.warning(this.$t('UI.请选择触发类型'))
              return
            }
            if (!formData.AlarmPolicy[i].TriggerThreshold) {
              this.$message.warning(this.$t('UI.请填写上限值'))
              return
            }
            for (let j = 0; j < formData.AlarmPolicy[i].HaltExecPolicy.length; j++) {
              if (!formData.AlarmPolicy[i].HaltExecPolicy[j].TagValue) {
                this.$message.warning(this.$t('UI.请填写报警策略IO值'))
                return
              }
            }
          }
          let arrAlarmIoHandler = []
          let arrAlarmMsgHandler = []
          for (let i = 0; i < formData.AlarmHandler.length; i++) {
            if (!formData.AlarmHandler[i].AlarmHandlerType) {
              this.$message.warning(this.$t('UI.请选择触发类型'))
              return
            }
            if (formData.AlarmHandler[i].AlarmHandlerType == 1010) {//消息推送
              if (!formData.AlarmHandler[i].MsgTitleFormat) {
                this.$message.warning(this.$t('UI.请填写处理方式为消息推送的标题'))
                return
              }
              if (!formData.AlarmHandler[i].MsgContentFormat) {
                this.$message.warning(this.$t('UI.请填写处理方式为消息推送的内容'))
                return
              }
              arrAlarmMsgHandler.push({
                MsgType: 1010, //先写死1010
                MsgGrade: 1010, //先写死1010
                MsgBizTypeId: 1010, //先写死1010
                MsgTitleFormat: formData.AlarmHandler[i].MsgTitleFormat,
                MsgContentFormat: formData.AlarmHandler[i].MsgContentFormat,
                AlarmMsgToUser: formData.AlarmHandler[i].AlarmMsgToUser
              })
            }
            if (formData.AlarmHandler[i].AlarmHandlerType == 1020) {//IO触发
              if (!formData.AlarmHandler[i].TagId) {
                this.$message.warning(this.$t('UI.请选择处理方式的点位'))
                return
              }
              if (!formData.AlarmHandler[i].TagValue) {
                this.$message.warning(this.$t('UI.请填写处理方式的IO值写入设定'))
                return
              }
              arrAlarmIoHandler.push({
                TagId: formData.AlarmHandler[i].TagId,
                TagValue: formData.AlarmHandler[i].TagValue
              })
            }
          }
          formData.AlarmIoHandler = arrAlarmIoHandler
          formData.AlarmMsgHandler = arrAlarmMsgHandler
          delete formData.AlarmHandler
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          this.$http.post(url1, JSON.stringify(formData)).then(res => {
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
      this.ParamList = [];
      this.CompareMethodList = this.AllCompareMethodList
      this.$nextTick(function () {
        this.formData = {
          Memo: '',
          Threshold: '',
          AlarmSourceType: this.AlarmSourceType,
          AlarmPolicy: [],
          AlarmHandler: []
        };
        if (this.AlarmSourceType == 1020) {
          this.formData.AlarmType = 1010//安灯报警，默认传“仅一次”
          this.formData.CompareMethod = 1010
          this.formData.Threshold = 1
        }
        this.$refs.formData.resetFields();
      });
    },

  }
};
</script>
<style scoped>
.tag-item {
  position: relative;
  display: inline-block;
  height: 26px;
  line-height: 24px;
  color: #333333;
  background: #ffffff;
  padding: 0 24px 0 12px;
  font-size: 14px;
  border: 1px solid var(--color-theme2);
  border-radius: 4px;
  margin-right: 8px;
  margin-bottom: 4px;
}
.tag-item span {
  color: #333333;
}
.tag-item i {
  position: absolute;
  line-height: 24px;
  font-size: 14px;
  right: 4px;
  cursor: pointer;
}
.add-icon {
  text-align: center;
}
.add-icon i {
  font-size: 16px;
  cursor: pointer;
}
.io-out {
  display: flex;
  position: relative;
}
.io-icon {
  position: relative;
  width: 30px;
  color: var(--color-theme1);
  font-size: 16px;
}
.io-icon i {
  position: absolute;
  top: 7px;
  right: 7px;
}
.io-con {
  width: calc(100% - 30px);
}
.io-tag {
  text-align: left;
  height: 30px;
  line-height: 30px;
}
.io-value {
}
.user-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.user-title i {
  font-size: 16px;
}
.el-checkbox {
  margin-bottom: 12px;
}
</style>
