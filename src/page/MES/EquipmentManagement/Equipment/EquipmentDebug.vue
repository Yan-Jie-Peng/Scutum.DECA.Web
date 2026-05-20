<template>
  <div v-dialogDrag style="overflow:auto">
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">添加</el-button>
          <el-row class="t-search-container">
            <div style='margin-right:10px'>
              <el-checkbox-group v-model="CheckListList" style="display:inline-block;margin-left:30px;margin-right:10px" class="chart-check">
                <el-checkbox label="1" class="checkItem checkItem6" style="line-height:28px;padding:0 3px;border-radius:1px;color:#333333;margin-right:0"><span style="color:#67c23a"> {{$t('UI.Func_Qualified_Title')}}</span></el-checkbox>
                <el-checkbox label="0" class="checkItem checkItem8" style="line-height:28px;padding:0 3px;border-radius:1px;color:#333333;margin-right:0"><span style="color:#f56c6c"> {{$t('UI.Func_UnQualified_Title')}}</span></el-checkbox>

              </el-checkbox-group>
            </div>
            <div class="t-search-out2">
              <el-input v-model="searchData.EqName" placeholder="设备名称" clearable style="width:140px"></el-input>
            </div>
            <div class="t-search-out2">
              <el-input v-model="searchData.EqSpec" :placeholder="$t('UI.Ctl_Equipment_Spec')" clearable style="width:140px"></el-input>
            </div>
            <!-- <div class="t-search-out2">
              <el-input v-model="searchData.ProductName" :placeholder="$t('UI.Ctl_ProductName')" clearable style="width:140px"></el-input>
            </div>
            <div class="t-search-out2">
              <el-input v-model="searchData.ProductSpec" :placeholder="$t('UI.Ctl_SPECName')" clearable style="width:140px"></el-input>
            </div> -->
            <!-- <div class="t-search-out2">
              <el-input v-model="searchData.MoldName" placeholder="模具名称" clearable style="width:140px"></el-input>
            </div> -->
            <div class="t-refresh-out" @click="refreshSearch">
              {{$t("UI.Func_Search_Title")}}
            </div>
          </el-row>

        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.Ctl_NO_Title')" width="90">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="OrderNo" label="单据号">
          </el-table-column>
          <el-table-column prop="EqName" label="设备名称">
          </el-table-column>
          <el-table-column prop="EqSpec" :label="$t('UI.Ctl_Equipment_Spec')">
          </el-table-column>
          <!-- <el-table-column prop="ProductName" :label="$t('UI.Ctl_ProductName')" width="300px">
          </el-table-column>
          <el-table-column prop="ProductSpec" :label="$t('UI.Ctl_SPECName')">
          </el-table-column> -->
          <el-table-column prop="MoldName" :label="$t('UI.Ctl_Mold_Name')" width="300px">
          </el-table-column>
          <el-table-column prop="IsApproved" label="调机结果" width="110px">
            <template #default="{row,$index}">
              <el-tag type="success" v-if="row.IsApproved">{{$t('UI.Func_Qualified_Title')}}</el-tag>
              <el-tag type="error" v-if="!row.IsApproved">{{$t('UI.Func_UnQualified_Title')}}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="OperateUserName" :label="$t('UI.Msg_Machine_adjuster')" width="150px">
          </el-table-column>
          <el-table-column prop="OperateDateTime" :label="$t('UI.Msg_Machine_adjustment_time')" width="170px" :formatter="DateTimeFormatHMS">
          </el-table-column>

          <el-table-column :label="$t('UI.Ctl_Operation_Title')" width="130" fixed="right" align="center">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleEdit($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'Edit')">{{ $t("UI.Ctl_Edit_Title") }}</el-button>
                <el-button text @click="handleDelete($index, row)" class="table-del table-btn" :disabled="DisabledBtn(suffix+'Delete')">{{ $t("UI.Ctl_Delete_Title") }}</el-button>
                <!-- <el-button text @click="show($index, row)" class="table-btn">{{ $t("UI.Func_ViewDetails_Title") }}</el-button> -->
                <!-- <el-button text @click="exportExcel( row)">{{ $t("UI.Ctl_Excel_Export") }}</el-button> -->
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
    <el-dialog custom-class="dialog-medium" :append-to-body="false" :title="dialogName" v-model="editVisible" :close-on-click-modal="false" top="20px">
      <div class="scroll-" v-loading="loadingDialog" :style="{'max-height':$store.state.maxTableHeight-40+'px','overflow-y':'auto','overflow-x':'hidden','width':'100%'}">

        <el-form ref="form" :model="formData" label-width="80px" :rules="ruleForm">
          <el-row :gutter="10">
            <el-col :span="8">
              <el-form-item label="单据号:" prop="OrderNo">
                <el-input v-model="formData.OrderNo" :disabled="!canEdit">
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="设备:" prop="EqId">
                <el-select v-model="formData.EqId" filterable clearable @change="changeEq" :placeholder="$t('UI.Ctl_Select_Title')" :disabled="!canEdit">
                  <el-option v-for="item in EquipmentList" :value="item.EqId" :key="item.EqId" :label="item.EqName">
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="模具:" prop="MoldId">
                <el-select v-model="formData.MoldId" filterable clearable :placeholder="$t('UI.Ctl_Select_Title')" :disabled="!canEdit">
                  <el-option v-for="item in MoldList" :value="item.MoldId" :key="item.MoldId" :label="item.MoldName">
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="是否合格:" prop="IsApproved">
                <el-radio :disabled="!canEdit" v-model="formData.IsApproved" :label="1">
                  <span>合格
                  </span>
                </el-radio>
                <el-radio :disabled="!canEdit" v-model="formData.IsApproved" :label="0">
                  <span>不合格
                  </span>
                </el-radio>
              </el-form-item>
            </el-col>
            <el-col :span="16">
              <el-form-item :label="$t('UI.Ctl_Memo_Title') + ':'">
                <el-input type="textarea" autosize v-model="formData.Memo" :readonly="!canEdit"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="图片:">
                <UploadCardList :disabled="!canEdit" v-model:fileList="formData.Attachment"></UploadCardList>
              </el-form-item>
            </el-col>
          </el-row>
          <el-tabs v-model="activeName" v-if="DataList.length>0&&filterList(DataList).length>0">
            <el-tab-pane :label="$t('UI.Msg_Machine_adjustment_Detail')" name="first">
              <div :style="{'max-height':$store.state.maxTableHeight - 310+'px','overflow':'auto'}">
                <el-collapse v-model="activeNames">
                  <el-collapse-item :title="item1.DigitalEntityParamClassName" :name="index1+''" v-for="(item1,index1) in DataList" :key="item1.EquipmentParamClassId">
                    <el-table max-height="400" :data="item1.tableTr" border ref="multipleTable" header-cell-class-name="table-header">
                      <el-table-column width="120">
                        <template #default=" {row}">{{ row}}</template>
                      </el-table-column>
                      <el-table-column v-for="item2,index2 in item1.tableTh" :key="index2" :label="item2" min-width="180px">
                        <template #header>
                          <div v-html="item2"></div>
                        </template>
                        <template #default=" {row}">
                          <el-input v-model="inputObject[getTagValueNew(item1,row,item2)]" @input="changeInput(item1,row,item2)"></el-input>
                        </template>
                      </el-table-column>
                    </el-table>
                  </el-collapse-item>
                </el-collapse>
              </div>

            </el-tab-pane>
          </el-tabs>
        </el-form>
      </div>
      <template #footer>
        <span class="dialog-footer">

          <el-button type="info" @click="saveEdit" :loading="edit_loading" v-if="canEdit" class="dialog-footer-sure">{{ $t("UI.Func_Save_Title") }}</el-button>
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>
    <div id="testTable1" style="width:100%;padding:30px;box-sizing:border-box;display:none">
      <div style="position:relative;display:flex;justify-content:space-around;font-size:16px;line-height:32px">
        <div style="width:50%;text-align:left">{{$t('UI.Ctl_Equipment_Type')}}:{{formData.EqName}}</div>
        <div style="width:50%;text-align:left">{{$t('UI.Ctl_Equipment_Spec')}}:{{formData.EqSpec}}</div>
      </div>
      <div style="position:relative;display:flex;justify-content:space-around;font-size:16px;line-height:32px">
        <div style="width:50%;text-align:left">{{$t('UI.Ctl_ProductName')}}:{{formData.ProductName}}</div>
        <div style="width:50%;text-align:left">{{$t('UI.Ctl_SPECName')}}:{{formData.ProductName}}</div>
      </div>
      <div style="position:relative;display:flex;justify-content:space-around;font-size:16px;line-height:32px">
        <div style="width:50%;text-align:left">{{$t('UI.Ctl_Mold_Name')}}:{{formData.MoldName}}</div>
        <div style="width:50%;text-align:left">{{$t('UI.Ctl_WorkOrder_OrderStatus_Title')}}:{{formData.IsApproved?$t('UI.Func_Qualified_Title'):$t('UI.Func_UnQualified_Title')}}</div>
      </div>
      <div style="position:relative;display:flex;justify-content:space-around;font-size:16px;line-height:32px">
        <div style="width:50%;text-align:left">{{$t('UI.Msg_Machine_adjuster')}}:{{formData.OperateUserName}}</div>
        <div style="width:50%;text-align:left">{{$t('UI.Msg_Machine_adjustment_time')}}:{{formData.OperateDateTime}}</div>
      </div>
      <div style="position:relative;display:flex;justify-content:space-around;font-size:16px;line-height:32px">
        <div style="width:100%;text-align:left">{{$t('UI.Ctl_Memo_Title')}}:{{formData.Memo}}</div>
      </div>

      <div v-for="(item1,index1) in DataList" :key="index1" style="margin-top:11px;clear:both">
        <div style="margin-bottom:8px">{{item1.DigitalEntityParamClassName}}</div>
        <table style="width:100%" cellPadding='0' border="1" cellSpacing='0'>
          <tr>
            <td></td>
            <td style="padding:5px 0 5px 8px" v-for="(item2,index2) in item1.tableTh" :key="index2+'-'" v-html="item2"></td>
          </tr>
          <tr v-for="(item2,index2) in item1.tableTr" :key="index2+'--'">
            <td style="padding:5px 0 5px 8px">{{item2}}</td>
            <td style="padding:5px 0 5px 8px" v-for="(item3,index3) in item1.tableTh" :key="index3+'--'"> {{getValue(item1,item2,item3)}}</td>
          </tr>
        </table>
      </div>
      <div style="margin-top:10px">{{$t("UI.Msg_PhotoInfo")}}:{{formData.Attachment&&formData.Attachment.length==0?$t("UI.Ctl_NoData_Title"):""}}</div>
      <div v-if="formData.Attachment">
        <div v-for="(item, index) in formData.Attachment" :key="index" style="width: 100%;display:flex;justify-content:center">
          <img :src="getImg(index)" alt="" style="width:80%;height:auto;">
        </div>
      </div>
    </div>

  </div>
</template>
<script>
import moment from 'moment'
let dataStart = moment().add(-2, "days").format("YYYY-MM-DD 00:00");
let dataEnd = moment().format("YYYY-MM-DD 23:59");
// import $ from "jquery"
// import '@/assets/plugins/hiprint/css/hiprint.css'
// import '@/assets/plugins/hiprint/polyfill.min.js'
// import '@/assets/plugins/hiprint/plugins/jquery.minicolors.min.js'
// import { hiprint } from '@/assets/plugins/hiprint/hiprint.bundle.js'
// import '@/assets/plugins/hiprint/plugins/jquery.hiwprint.js'
// import '@/assets/plugins/hiprint/plugins/qrcode.js'
// import '@/assets/plugins/hiprint/plugins/JsBarcode.all.min.js'
// import { defaultElementTypeProvider } from '@/assets/plugins/hiprint/etypes/default-etype-provider.js'
// import { printData } from './print-equipment-debug'//数据源
// import { customPrintJson } from './equipment-debug.js'
// var hiprintTemplate;
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
export default {
  name: "EquipmentDebug",
  data() {
    return {

      suffix: 'EQP.Debug.',
      EquipmentList: [],
      MoldList: [],
      lang: localStorage.lang == 'en' ? 'en' : 'zh-CN',
      CheckListList: ['1'],
      exportExcelLoading: false,
      canEdit: false, //是否可编辑
      dialogMOVisible: false,
      loading: false,
      ParamItemObj: {},
      objectTagFullName: {},
      allTagValueGoodObj: {},
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "first",
      activeNames: [],
      searchData: {
        optionValue: "WorkOrderNO",
        PageIndex: 1,
        PageSize: 20,
        DataRangeList: [dataStart, dataEnd],
      },
      tableData: [],
      ruleForm: {
        OrderNo: [
          { required: true, message: "请填写单据号", trigger: "change" }
        ],
        EqId: [
          { required: true, message: "请选择设备", trigger: "change" }
        ],
        MoldId: [
          { required: true, message: "请选择模具", trigger: "change" }
        ],
      },
      editVisible: false,
      loadingDialog: false,
      TotalCount: 0,
      formData: {},
      EquipmentList: [],
      WorkCenterList: [],
      CheckList: ["100", "200"],
      ProductList: [],
      OrderNO: "",
      ProductName: "",
      EqName: "",
      ProductId: "",
      StartOperateDateTime: "",
      EndOperateDateTime: "",
      WorkOrderList: [],
      WorkGroupList: [],
      WorkShiftList: [],
      base64ImageList: [],
      WorkShiftId: "",
      WorkGroupId: "",
      InventoryLabel: [
        "ProductCode",
        " [ ",
        "ProductName",
        " ] "
      ],
      InventoryLabelList: ["ProductCode", " [ ", "ProductName", " ] "],
      InventoryInputList: ["ProductName"],
      EquipmentParamIDTagFullName: {},
      DataList: [],
      EquipmentDebugParam: {},
      inputObject: {},
      changeInputParamObj: {}, //改过的输入框
      EquipmentDebugParamObj: {}, //编辑和查看的时候，回显的参数
      EqTuningParamItemObj: {}
    };
  },
  created() { },
  components: {},
  mounted() {
    this.getData();
    this.InitEquipmentList()
    this.InitMoldList()
    let self = this
    // $(document).ready(function () {
    //初始化打印插件
    // hiprint.init(
    //   { providers: [new defaultElementTypeProvider()] }
    // );

    //打印设计
    // hiprintTemplate.design('#hiprint-printTemplate');

    // });
  },
  methods: {

    filterList(list) { //只显示有的
      return list.filter(a => {
        return a.tableTr && a.tableTr.length > 0
      })
    },
    InitEquipmentList() {
      var filters = [];
      filters.push({
        FieldName: 'IsEnable',
        FieldValues: [true],
        Operator: 'Equals'
      });
      let sorted = {
        FilterConditions: filters
      }
      this.$http.post("/api/FactoryModel/GetEqList", JSON.stringify(sorted)).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection
          this.EquipmentList = result

        }
      })
    },
    InitMoldList() {
      var filters = [];
      let sorted = {
        FilterConditions: filters
      }
      this.$http.post("/api/Mold/getList", JSON.stringify(sorted)).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection
          this.MoldList = result

        }
      })
    },
    getTagNew(item, item1, item2) {
      let valuename;
      let name = item.DigitalEntityParamClassName + "&&" + item1 + "&&" + item2

      if (this.objectTagFullName[name]) {
        valuename = this.objectTagFullName[name]
      } else { }
      return valuename
    },
    getTagValueNew(item, item1, item2) {
      let val = this.getTagNew(item, item1, item2)
      return val

    },
    //查看和编辑的时候，回显数据;新增的时候，显示点位当前的值
    changeParam(EquipmentDebugParam) {
      this.notAdd = true
      EquipmentDebugParam.forEach(item => {
        this.EqTuningParamItemObj[item.ParamId] = item.EqTuningParamItemId
        this.changeInputParamObj[item.ParamId] = item.ParamValue
        this.inputObject[item.ParamId] = item.ParamValue
        this.EquipmentDebugParamObj[item.ParamId] = item.ParamValue
      })
    },
    setData() {
      this.DataList.forEach((item, index) => {
        item.tableTr.forEach((item1, index1) => {
          item.tableTh.forEach((item2, index2) => {
            let name = item.DigitalEntityParamClassName + "&&" + item1 + "&&" + item2
            if (this.objectTagFullName[name]) {
              let valuename = this.objectTagFullName[name]
              let value = this.allTagValueGoodObj[valuename] == 0 && this.allTagValueGoodObj[valuename] != "" ? 0 : this.allTagValueGoodObj[valuename] ? this.allTagValueGoodObj[valuename] : ''
              if (this.EquipmentDebugParamObj[valuename] == undefined && !this.changeInputParamObj[valuename]) {
                this.inputObject[valuename] = value
              }
            }
          })
        })
      })
    },
    changeInput(item, item1, item2) {
      let valuename = this.getTagNew(item, item1, item2)
      if (valuename) {
        this.changeInputParamObj[valuename] = this.inputObject[valuename]
      }
    },
    changeEq() {
      let obj = this.EquipmentList.find(a => {
        return a.EqId == this.formData.EqId
      })
      if (obj) {
        this.formData.DigitalEntityId = obj.DigitalEntityId
        this.formData.DigitalEntityTypeId = obj.DigitalEntityTypeId
      } else {
        this.formData.DigitalEntityId = ""
        this.formData.DigitalEntityTypeId = ""
      }
      this.inputObject = {}
      this.EquipmentDebugParamObj = {}
      this.EquipmentDebugParam = {}
      this.changeInputParamObj = {}
      this.objectTagFullName = {}
      this.DataList = []
      this.getParamsByEqId(this.formData.EqId)
    },
    getImg(index) {
      let src = this.base64ImageList[index] ? "data:image/png;base64," + this.base64ImageList[index] : ""
      return src
    },
    getSrcList(list) {
      let doc = this
      return list.map(function (item) {
        return doc.$getPathByFile(item)
      })
    },

    //添加
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false
      this.activeName = "first";
      this.$forceUpdate();
      this.dialogName = this.$t("UI.Func_Add_Title");
      this.EquipmentDebugParamObj = {}
      this.EquipmentDebugParam = {}
      this.changeInputParamObj = {}
      this.inputObject = {}
      this.DataList = []
      this.objectTagFullName = {}
      this.$nextTick(function () {
        this.formData = {
          Memo: '',
          IsApproved: 1,
          Attachment: []
        };
        this.$refs["form"].resetFields();
      });

      var url = '/api/SystemMgmt/GetOrderNo';
      this.$http.get(url, { 'businessType': 'EquipmentInEqTuningOrderspectionOrder' }).then(res => {
        if (res.status == 200) {
          this.formData.OrderNO = JSON.parse(res.data);
        } else {
          // this.$message.error(this.resMessage(res));
        }
      });

    },

    handleDelete(index, row) {
      let doc = this
      doc.$confirmMsg(function () {
        var url = '/api/eqTuningOrder/DeleteById?id=' + row.EqTuningOrderId
        doc.$http.get(url).then(res => {
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.Msg_System_DeleteSucess"))
            doc.getData();
          }
          else {
            doc.$message.error(doc.resMessage(res))
          }
        })
      });
    },
    // 编辑操作
    handleEdit(index, row) {
      var doc = this;
      this.canEdit = true;
      this.activeName = "first";
      this.dialogName = this.$t('UI.Func_Update_Title');
      this.editVisible = true;
      this.edit_loading = false
      this.getById(row)


    },
    // 保存编辑
    saveEdit() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          let doc = this;
          let url1 = doc.formData.EqTuningOrderId
            ? "/api/eqTuningOrder/Update"
            : "/api/eqTuningOrder/Create";
          if (this.edit_loading) {
            return
          }
          this.edit_loading = true
          doc.formData.OperateUserId = this.$store.state.UserId;
          doc.formData.OperateDateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss");
          if (this.formData.MoldId) {
            let EqTuningOrderMold = [{
              MoldId: this.formData.MoldId
            }]
            doc.formData.EqTuningOrderMold = EqTuningOrderMold
          } else {
            doc.formData.EqTuningOrderMold = []
          }
          if (this.formData.ProductId) {
            let EqTuningOrderInventory = [{
              InventoryId: this.formData.ProductId
            }]
            doc.formData.EqTuningOrderInventory = EqTuningOrderInventory
          } else {
            doc.formData.EqTuningOrderInventory = []
          }
          let EqTuningParamItem = []


          let obj = this.changeInputParamObj
          let EqTuningParamItemObj = this.EqTuningParamItemObj
          for (let n in obj) {
            EqTuningParamItem.push({
              ParamId: parseInt(n),
              ParamValue: obj[n],
              EqTuningParamItemId: EqTuningParamItemObj[n] ? EqTuningParamItemObj[n] : 0
            })
          }
          this.formData.EqTuningParamItem = EqTuningParamItem
          let MimgList = []
          if (doc.formData.Attachment) {
            doc.formData.Attachment.forEach(item => {
              MimgList.push({
                serverPath: item.ServerPath,
                memo: ""
              })
            })
          }

          doc.formData.EqTuningOrderImage = MimgList
          this.formData.Memo = this.formData.Memo ? this.formData.Memo : ""
          this.formData.ProductName = this.formData.ProductName ? this.formData.ProductName : ""
          this.formData.MoldName = this.formData.MoldName ? this.formData.MoldName : ""
          this.$http.post(url1, JSON.stringify(doc.formData)).then(res => {
            if (res.status == 200) {
              doc.$message.success(doc.$t("UI.Msg_System_Success"));
              doc.editVisible = false;
              if (!doc.formData.EqTuningOrderId) {
                doc.searchData.PageIndex = 1;
              }
              doc.getData();
            } else {
              doc.edit_loading = false
              doc.$message.error(doc.resMessage(res));
            }
          });
        }
      });
    },
    show(index, row) {
      var doc = this;
      doc.dialogName = doc.$t('UI.Func_ViewDetails_Title');
      doc.canEdit = false
      doc.activeName = "first"
      doc.editVisible = true
      this.getById(row)
    },
    getById(row) {
      this.loadingDialog = true
      this.formData = {
        Attachment: []
      }
      this.DataList = []
      return new Promise(resolve => {
        var url = "/api/eqTuningOrder/GetById?id=" + row.EqTuningOrderId;
        this.$http.get(url).then(res => {
          this.loadingDialog = false
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            this.EquipmentDebugParam = result.EqTuningParamItem
            if (result.EqTuningOrderInventory && result.EqTuningOrderInventory.length > 0) {
              result.ProductId = result.EqTuningOrderInventory[0].InventoryId
              result.ProductName = result.EqTuningOrderInventory[0].InventoryName
            }
            if (result.EqTuningOrderMold && result.EqTuningOrderMold.length > 0) {
              result.MoldName = result.EqTuningOrderMold[0].MoldName
              result.MoldId = result.EqTuningOrderMold[0].MoldId
            }
            this.formData = result
            this.formData.IsApproved = result.IsApproved ? 1 : 0
            this.formData.Attachment = this.formData.EqTuningOrderImage ? this.formData.EqTuningOrderImage : []
            this.formData.OperateDateTime = this.$moment(this.formData.OperateDateTime).format("YYYY-MM-DD HH:mm:ss")
            resolve()

            this.changeParam(result.EqTuningParamItem)
            this.getParamsByEqId()
          }
        })
      })

    },
    getValue(item, item1, item2) {
      let val = item.DigitalEntityParamClassName + "&&" + item1 + "&&" + item2
      let value = this.EquipmentDebugParam[this.EquipmentParamIDTagFullName[this.objectTagFullName[val]]]
      return value
    },
    async getParamsByEqId() {
      await this.getTagInterval()
      if (!this.formData.EqId) {
        this.DataList = []
        return

      }
      Promise.all([this.getParamTemplateStructureByTypeId(), this.GetEqParamTmplByTypeId()]).then(([result1, result2]) => {
        let EquipmentParamNameObj = {}
        let EquipmentParamCodeObj = {}
        let EquipmentParamIdObj = {}
        let EqParamIDTagFullName = {}
        let EquipmentParams = result2
        EquipmentParams.forEach(item => {
          if (this.ParamItemObj[item.ParamId]) { //这个设备配置了点位的才显示
            EquipmentParamIdObj[item.DigitalEntityParamClassId + "-" + item.DigitalEntityParamGroupId + "-" + item.DigitalEntityParamAttrId] = item.ParamId
            EquipmentParamCodeObj[item.DigitalEntityParamClassId + "-" + item.DigitalEntityParamGroupId + "-" + item.DigitalEntityParamAttrId] = item.ParamCode
            EquipmentParamNameObj[item.DigitalEntityParamClassId + "-" + item.DigitalEntityParamGroupId + "-" + item.DigitalEntityParamAttrId] = item.ParamName
            EqParamIDTagFullName[item.ParamId] = ""

          }
        })
        this.EqParamIDTagFullName = EqParamIDTagFullName
        // 设定
        let objSD = result1.find(a => {
          return a.DigitalEntityParamTypeCode == "Setting"
        })
        if (objSD) {
          let objectTagFullName = {}
          let DigitalEntityParamClass = objSD.DigitalEntityParamClass
          // this.showSheding = true
          DigitalEntityParamClass.forEach(item0 => {
            let tableTh = []
            let tableTr = []
            item0.DigitalEntityParamGroup.forEach(item1 => {
              let bool = false //配置了点位的才显示
              item0.DigitalEntityParamAttr.forEach(item2 => {
                if (EquipmentParamIdObj[item0.DigitalEntityParamClassId + "-" + item1.DigitalEntityParamGroupId + "-" + item2.DigitalEntityParamAttrId]) { //配置了点位的才显示
                  bool = true
                  if (tableTh.indexOf(item2.DigitalEntityParamAttrName) == -1) {
                    tableTh.push(item2.DigitalEntityParamAttrName)
                  }
                  objectTagFullName[item0.DigitalEntityParamClassName + "&&" + item1.DigitalEntityParamGroupName + "&&" + item2.DigitalEntityParamAttrName] = EquipmentParamIdObj[item0.DigitalEntityParamClassId + "-" + item1.DigitalEntityParamGroupId + "-" + item2.DigitalEntityParamAttrId]

                }
              })
              if (bool) {
                tableTr.push(item1.DigitalEntityParamGroupName)
              }
            })
            item0.tableTh = tableTh
            item0.tableTr = tableTr
          })
          this.objectTagFullName = objectTagFullName
          this.DataList = DigitalEntityParamClass
          this.activeNames = []
          this.DataList.forEach((item, index) => {
            this.activeNames.push(index + '')
          })
          this.setData()
        } else {
          this.objectTagFullName = {}
          this.DataList = []
        }

      }).catch((e => {
      }))
    },

    //获取参数结构
    getParamTemplateStructureByTypeId() {
      return new Promise((resolve, reject) => {
        this.$http.post("/api/digitalEntity/getDigitalEntityParamTmplStructureByType?digitalEntityTypeId=" + this.formData.DigitalEntityTypeId).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            resolve(result)
          } else {
            reject()
          }
        }).catch(e => {
          reject()
        })
      })
    },
    //获取参数
    GetEqParamTmplByTypeId() {
      return new Promise((resolve, reject) => {
        this.$http.post("/api/DigitalEntity/GeDigitalEntityParamTmplByType?digitalEntityTypeId=" + this.formData.DigitalEntityTypeId).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data)
            resolve(result)
          } else {
            reject()
          }
        }).catch(e => {
          reject()
        })
      })
    },
    getTagInterval() {
      // if (timerS) {
      // 	clearTimeout(timerS)
      // }
      // timerS = setTimeout(() => {
      // 	this.getTagInterval()
      // }, 5000)
      // if (this.DeviceIDs.length == 0) {
      // 	return
      // } else {
      return new Promise(resolve => {
        this.$http.post("/api/DigitalEntity/getDigitalEntityParamItemByDigitalEntity?DigitalEntityId=" + this.formData.DigitalEntityId).then(res => {
          if (res.status == 200) {
            this.ParamItemObj = {}
            this.allTagValueGoodObj = {}
            let result = res.data ? JSON.parse(res.data) : []
            // result[0].TagValue = 11 ////
            // result[2].TagValue = 22 ////
            result.forEach(item => {
              this.ParamItemObj[item.ParamId] = true
              this.allTagValueGoodObj[item.ParamId] = item.TagValue
            })
            this.allTagValueGoodObj['2'] = 11//////
            this.allTagValueGoodObj['8'] = 22//////
            this.allTagValueGoodObj['9'] = 33//////
            this.setData()
            resolve()
          } else {
            this.type = "error";
            var _selft = this;
            this.message = this.$errorMsg(res.data)
            _selft.$refs.popup.open()
          }
        })
      })

      // }
    },
    changeDate() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    changeSelect0() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    //搜索
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    //重置
    resetSearch() {
      this.searchData = {
        PageIndex: 1,
        PageSize: 20,
        WorkCenterId: "",
        EqId: "",
        DataRangeList: [],
      };
      // this.$refs.newOptionInput1.deleteInput();
    },
    toSearch(v1, v2) {

      this.searchData.PageIndex = 1;
      this.getData();
    },
    getData() {
      var sortFilter = {
        sortConditions: [{ FieldName: "OperateDateTime", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (this.searchData.EqSpec && this.searchData.EqSpec != "") {
        filters.push({ FieldName: "EqSpec", FieldValues: [this.searchData.EqSpec], Operator: "Contains" });
      }
      if (this.searchData.ProductSpec && this.searchData.ProductSpec != "") {
        filters.push({ FieldName: "ProductSpec", FieldValues: [this.searchData.ProductSpec], Operator: "Contains" });
      }

      // if (this.searchData.MoldName && this.searchData.MoldName != "") {
      //   filters.push({ FieldName: "MoldName", FieldValues: [this.searchData.MoldName], Operator: "Contains" });
      // }
      if (this.searchData.EqName && this.searchData.EqName != "") {
        filters.push({ FieldName: "EqName", FieldValues: [this.searchData.EqName], Operator: "Contains" });
      }
      if (this.searchData.ProductName && this.searchData.ProductName != "") {
        filters.push({ FieldName: "ProductName", FieldValues: [this.searchData.ProductName], Operator: "Contains" });
      }
      if (this.searchData.ProductCode && this.searchData.ProductCode != "") {
        filters.push({ FieldName: "ProductCode", FieldValues: [this.searchData.ProductCode], Operator: "Contains" });
      }
      if (this.CheckListList.length == 1 && this.CheckListList[0] == '1') {
        filters.push({ FieldName: "IsApproved", FieldValues: [true], Operator: "Equals" });
      } else if (this.CheckListList.length == 1 && this.CheckListList[0] == '0') {
        filters.push({ FieldName: "IsApproved", FieldValues: [false], Operator: "Equals" });
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/eqTuningOrder/GetList", JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.TotalCount = result.TotalCount;
            this.tableData = result.Collection;
            this.tableData.forEach(item => {
              if (item.EqTuningOrderMold.length > 0) {
                item.MoldName = item.EqTuningOrderMold[0].MoldName
              }
            })
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
          this.loading = false;
        });
    },
    getBase64(url) {
      var image = new Image();
      image.src = url
      image.crossOrigin = ""
      image.onload = function () {
        var canvas = document.createElement("canvas");
        canvas.width = image.width;
        canvas.height = image.height;
        var ctx = canvas.getContext("2d");
        ctx.drawImage(image, 0, 0, image.width, image.height);
        var ext = image.src.substring(image.src.lastIndexOf(".") + 1).toLowerCase();
        var dataURL = canvas.toDataURL("image/" + ext);
        // var dataURL = canvas.toDataURL("image/png");
        return dataURL;
      }
    },
    async exportPdfCanvas(ele, option, callBack) {
      // store.dispatch('setLoading', true)
      //通过接口图片转换为base64
      // await this.imgToBase64(ele)
      html2canvas(ele, {
        allowTaint: true,
        useCORS: true,
        ...option
      }).then(function (canvas) {
        let contentWidth = canvas.width
        let contentHeight = canvas.height
        let pageHeight = contentWidth / 592.28 * 841.89
        let leftHeight = contentHeight
        let position = 0
        let imgWidth = 595.28
        let imgHeight = 592.28 / contentWidth * contentHeight
        let pageData = canvas.toDataURL('image/jpeg', 1.0)
        let PDF = new jsPDF('', 'pt', 'a4')

        if (leftHeight < pageHeight) {
          PDF.addImage(pageData, 'png', 0, 0, imgWidth, imgHeight)
        } else {
          while (leftHeight > 0) {
            PDF.addImage(pageData, 'png', 0, position, imgWidth, imgHeight)
            leftHeight -= pageHeight
            position -= (841.89)
            if (leftHeight > 0) {
              PDF.addPage()
            }
          }
        }
        PDF.save(option.name || '导出pdf' + '.pdf')

        ele.style.display = "none"
        // store.dispatch('setLoading', false)
        callBack && callBack()
      })
    },
    imgToBase64(ele) {
      //由于网络图片设置到图片跨域问题，通过接口转换成base64
      return new Promise((resolve) => {
        let imgs = ele.getElementsByTagName('img')
        if (imgs.length <= 0) {
          resolve(true)
        } else {
          let index = 0
          imgs.forEach(item => {
            encodeImageToBase64({ file: item.src }).then(res => {
              if (res.code == 200 && res.data) {
                item.src = res.data
                index++
                if (index >= imgs.length) {
                  resolve(true)
                }
              }
            })
          });
        }
      })
    },
    async exportPdf() {
      document.getElementById('testTable1').style.display = "block"
      this.$nextTick(function () {
        const element = document.getElementById('testTable1'); // 获取要转换的元素
        let excelNmae =
          this.$t("UI.Equipment_Machine_adjustment") +
          this.$moment(Date.now()).format("YYYYMMDDHHmmss")
        this.exportPdfCanvas(element, { name: excelNmae, })
      })

      // const canvas = await html2canvas(element);
      // const imgData = canvas.toDataURL('image/png');

      // const pdf = new jsPDF('p', 'mm', 'a4'); // A4 大小，纵向
      // const imgWidth = 190; // A4 width for landscape orientation, or 210 for portrait
      // const imgHeight = (canvas.height * imgWidth) / canvas.width; // 保持图片的宽高比
      // pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, imgHeight); // 添加图片到 PDF
      // pdf.save('report.pdf'); // 保存 PDF 文件


      // hiprint.init(
      //   // { providers: [new defaultElementTypeProvider()] }
      // );
      // // hiprint.init();
      // // // <!-- 创建打印模板对象-->
      // // var hiprintTemplate = new hiprint.PrintTemplate();
      // // // <!-- 模板对象添加打印面板 paperHeader：页眉线 paperFooter：页尾线-->
      // // var panel = hiprintTemplate.addPrintPanel({ width: 210, height: 296.6, paperFooter: 340, paperHeader: 10 });// paperFooter: 340, paperHeader: 10 

      // //打印设计
      // // hiprintTemplate.design('#hiprint-printTemplate');
      // // <!-- 表格 打印面板添加表格元素 content为字符串 -->
      // // panel.addPrintTable({ options: { width: 252, height: 35, top: 130, left: 20, content: $('#testTable').html() } });
      // // <!-- html 打印面板添加自定义html content为字符串或$('..') -->
      // // console.log(document.getElementById("testTable").offsetHeight)
      // // panel.addPrintHtml({ options: { width: 210 * 2.54, top: 40, left: 20, content: $('#testTable').html() } });
      // // panel.addPrintTable({ options: { width: 210 * 2.54, content: $('#testTable1').html() } });
      // let printData1 = JSON.parse(JSON.stringify(printData))
      // let printJson1 = JSON.parse(JSON.stringify(customPrintJson))

      // let printElements = printJson1.panels[0].printElements
      // // DataList
      // // this.DataList.forEach((item0, index0) => {
      // //   let option1 = {
      // //     "options": { "left": 10 * 2.54, top: 115 + 25 * (index0 + 1), "height": 25, "width": 70 * 2.54, "fontSize": 12, "field": "" },
      // //     "printElementType": { "title": item0.DigitalEntityParamClassName, "type": "longText" }
      // //   }
      // //   printElements.push(option1)
      // // })
      // let optionHtml = {
      //   // "tid": "defaultModule.html",
      //   "options": { "left": 10, "top": 10, "height": 296.6 * 40 * 2.54, "width": 210 * 2.54 },
      //   "printElementType": {
      //     "type": "text",
      //     title: "aa"
      //     // "formatter": function () {
      //     //   return $('#testTable1').html()
      //     // }
      //   }
      // }
      // printElements.push(optionHtml)
      // printJson1.panels[0].printElements = printElements


      // hiprintTemplate = new hiprint.PrintTemplate({
      //   template: printJson1,
      // });
      // let arr = []
      // for (let n in printData1) {
      //   arr.push({ text: n, field: n })
      // }
      // this.fieldDataList = arr
      // // hiprintTemplate.setFields(this.fieldDataList)//设置字段
      // hiprintTemplate.print(printData1, "设备调机", { scale: 3 });
    },
    exportExcel(row) {
      this.base64ImageList = []
      Promise.all([this.getById(row), this.getParamsByEqId(row.EqId)])
        .then(([]) => {
          let Attachments = this.formData.Attachment.map(a => {
            return a.ServerPath
          })
          if (Attachments.length > 0) {
            this.$http.post("/api/Attachment/GetImage", JSON.stringify(Attachments)).then(res => {
              if (res.status == 200) {
                this.base64ImageList = JSON.parse(res.data)
                this.$nextTick(function () {
                  this.exportPdf()
                })
              } else {
                let str = this.resMessage(res);
                this.$message.error(str);
                this.$nextTick(function () {
                  this.exportPdf()
                })
              }

            })
          } else {
            this.$nextTick(function () {
              this.exportPdf()
            })
          }

          return
          var aoa = [
            [
              "设备名称",
              "设备型号",
              "产品名称",
              "产品规格",
              "模具名称",
              "状态",
              "调机员",
              "调机时间",
            ],
          ];
          let arr = [
            this.formData.EqName,
            this.formData.EqSpec,
            this.formData.ProductName,
            this.formData.ProductSpec,
            this.formData.MoldName,
            this.formData.IsApproved ? "合格" : "不合格",
            this.formData.OperateUserName,
            this.$moment(this.formData.OperateDateTime).format("YYYY-MM-DD HH:mm"),
          ];
          aoa.push(arr);
          aoa.push([])
          this.DataList.forEach((item, index) => {
            let arr1 = [item.DigitalEntityParamClassName]
            aoa.push(arr1)
            let arr2 = [""]
            item.tableTh.forEach(item2 => {
              arr2.push(this.getName(item2))
            })
            aoa.push(arr2)
            item.tableTr.forEach(item3 => {
              let arr3 = [item3]
              item.tableTh.forEach(item4 => {
                let value = this.getValue(item, item3, item4)
                arr3.push(value)
              })
              aoa.push(arr3)
            })
            aoa.push([])
          })
          var sheet = this.XLSX.utils.aoa_to_sheet(aoa);
          let len = 15
          sheet["!cols"] = [{ wch: len }, { wch: len }, { wch: len }, { wch: len }, { wch: len }, { wch: len }, { wch: len }, { wch: len }];
          let excelNmae =
            "设备调机" +
            this.$moment(Date.now()).format("YYYYMMDDHHmmss") +
            ".xlsx";
          this.openDownloadDialog(this.sheet2blob(sheet), excelNmae);
        })

    },
    getName(name) {
      let val = name.replace("<br>", "")
      return val
    },
    // 触发搜索按钮
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    handleSizeChange(val) {
      this.searchData.PageSize = val;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchData.PageIndex = val;
      this.searchData.PageIndex = val;
      this.getData();
    },
  }
};
</script>
<style scoped>
.tag-512 {
  color: #3cb371;
  border: 1px solid #3cb371;
  background: unset;
}
.tag-1024 {
  color: #e0b26c;
  border: 1px solid #e0b26c;
  background: unset;
}
.tag-2048 {
  color: #cccad6;
  border: 1px solid #cccad6;
  background: unset;
}
.tag-4096 {
  color: #4274b3;
  border: 1px solid #4274b3;
  background: unset;
}

.checkItem /deep/ .el-checkbox__label {
  padding-left: 7px;
}
.checkItem512:after {
  background-color: #3cb371;
}
.checkItem1024:after {
  background-color: #e0b26c;
}
.checkItem2048:after {
  background-color: #cccad6;
}
.checkItem4096:after {
  background-color: #4274b3;
}
.checkItem4:after {
  background-color: #67c23a;
}
.checkItem5:after {
  background-color: #e0b26c;
}
.checkItem5_:after {
  background-color: blueviolet;
}
.scroll- {
  padding-right: 10px;
}
.scroll-::-webkit-scrollbar {
  /*滚动条整体样式*/
  width: 8px; /*高宽分别对应横竖滚动条的尺寸*/
  height: 8px;
}
.scroll-::-webkit-scrollbar-thumb {
  /*滚动条里面小方块*/
  background: rgba(209, 209, 209, 0.8);
}
.scroll-::-webkit-scrollbar-thumb:hover {
  /*滚动条里面小方块*/
  background: rgba(14, 13, 13, 0.2);
}
/* >>> .el-tabs__content {
  max-height: 400px;
  overflow: auto !important;
} */
</style>
