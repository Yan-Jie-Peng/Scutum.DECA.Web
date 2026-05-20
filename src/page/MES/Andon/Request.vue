<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <!-- <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')" type="primary">{{$t('UI.Func_Create_Title')}}</el-button> -->
          <el-row class="t-search-container">
            <div class="t-search-out2" style="display:flex;align-items: center;">
              <el-checkbox-group v-model="CheckList" @change="changeSelect0" style="display:inline-block;margin-left:30px;margin-right:10px" class="chart-check"> <el-checkbox label="1" class="checkItem checkItem4" style="line-height:28px;padding:0 5px;border-radius:1px;color:#333333;margin-right:12px">{{$t('UI.Ctl_Request_Processed_Title')}}</el-checkbox>
                <el-checkbox label="0" class="checkItem checkItem5" style="   line-height: 28px;  padding: 0 5px; border-radius: 1px;color: #333333;margin-right:12px">{{$t('UI.Ctl_Request_Pending_Title')}}</el-checkbox>
              </el-checkbox-group>
            </div>
            <div class="t-search-out2">
              <newOption v-model="searchData.RequestTypeName" :placeholder="$t('UI.Ctl_Request_RequestType_Title')" :optionData="RequestTypeList" value="RequestTypeName" label="RequestTypeName" @changeSelect="changeSelect0"></newOption>

              <!-- <newOptionInput v-model="searchData.optionValue" ref="newOptionInput1" @search="toSearch" :optionData="optionData0"></newOptionInput> -->
            </div>
            <div style="margin-right:8px">
              <el-date-picker v-model="searchData.DataRange" type="daterange" value-format="YYYY-MM-DD" format="YYYY-MM-DD" range-separator="至" start-placeholder="开始时间" end-placeholder="结束时间" @change="changeDate">
              </el-date-picker>
            </div>
            <div class="t-refresh-out" @click="refreshSearch">
              查询
            </div>
          </el-row>
        </div>
      </div>
      <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px' }">
        <el-table :height="$store.state.maxTableHeight" :data="tableData" border ref="multipleTable" header-cell-class-name="table-header" v-loading="loading">
          <el-table-column :label="$t('UI.Ctl_NO_Title')">
            <template #default="{$index}">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column prop="RequestSourceName" :label="$t('UI.Ctl_Request_RequestSourceName_Title')">
          </el-table-column>
          <el-table-column prop="RequestTypeName" :label="$t('UI.Ctl_Request_RequestType_Title')">
          </el-table-column>
          <el-table-column prop="RequestDesc" :label="$t('UI.Ctl_Request_RequestDesc_Title')" show-overflow-tooltip>
          </el-table-column>
          <el-table-column prop="RequestUserName" :label="$t('UI.Ctl_Request_RequestUserName_Title')">
          </el-table-column>
          <el-table-column prop="RequestDateTime" :label="$t('UI.Ctl_Request_RequestDateTime_Title')" :formatter="DateTimeFormatHMS">
          </el-table-column>
          <el-table-column prop="RequestStatus" :label="$t('UI.Ctl_Request_RequestStatus_Title')">
            <template #default="{row}">
              <el-tag type="success" v-show="row.RequestStatus==1">{{$t('UI.Ctl_Request_Processed_Title')}}</el-tag>
              <el-tag type="danger" v-show="row.RequestStatus==0">{{$t('UI.Ctl_Request_Pending_Title')}}</el-tag>
            </template>
          </el-table-column>
          <el-table-column :label="$t('UI.Ctl_Operation_Title')" width="100" fixed="right" align="center">
            <template #default="{row,$index}">
              <div class="table-set-btn">
                <el-button text @click="handleShow($index, row)" class="table-btn" :disabled="DisabledBtn(suffix+'View')">{{$t('UI.Func_ViewDetails_Title')}}</el-button>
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
    <el-dialog custom-class="dialog-small" :append-to-body="true" :title="dialogName" v-model="editVisible" :close-on-click-modal="false" top="5vh">
      <div :style="{'max-height':$store.state.maxTableHeight-50+'px','overflow-y':'auto','overflow-x':'hidden'}">
        <el-form ref="formData" :model="formData" label-width="80px" :rules="ruleForm">
          <el-row :gutter="10">
            <el-col :span="12">
              <el-form-item :label="$t('UI.Ctl_Request_RequestSourceName_Title') + ':'" prop="RequestSourceName">
                <el-input v-model="formData.RequestSourceName" :disabled="!canEdit"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.Ctl_Request_RequestType_Title') + ':'" prop="RequestTypeName">
                <el-input v-model="formData.RequestTypeName" :disabled="!canEdit"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item :label="$t('UI.Ctl_Request_RequestDesc_Title') + ':'" prop="RequestDesc">
                <el-input type="textarea" v-model="formData.RequestDesc" :disabled="!canEdit" :autosize="{minRows:2}"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.Ctl_Request_RequestUserName_Title') + ':'" prop="RequestUserName">
                <el-input v-model="formData.RequestUserName" :disabled="!canEdit"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('UI.Ctl_Request_RequestDateTime_Title') + ':'" prop="RequestDateTime">
                <el-input v-model="formData.RequestDateTime" :disabled="!canEdit"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item :label="$t('UI.Ctl_Request_Photo_Title') + ':'" style="margin-bottom:0">
                <div v-if="formData.Attachment" style="max-height:400px;overflow: auto;">
                  <el-image style="width: 100px; height: 100px;margin-right:10px" :src="$getPathByFile(item)" :zoom-rate="1.2" :preview-src-list="srcList" :initial-index="index" fit="cover" v-for="(item,index) in formData.Attachment" :key="index" />
                </div>
                <span v-show="formData.Attachment&&formData.Attachment.length==0" style="font-size:13px;line-height:28px">{{$t('UI.Ctl_Request_NoPhoto_Title')}}</span>
              </el-form-item>
            </el-col>
            <el-divider v-if="formData.RequestStatus==1"></el-divider>
            <el-col :span="24" v-if="formData.RequestStatus==1">
              <el-form-item :label="$t('UI.Ctl_Request_ResponseDesc_Title') + ':'" prop="ResponseDesc">
                <el-input type="textarea" v-model="formData.ResponseDesc" :disabled="!canEdit" :autosize="{minRows:2}"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="formData.RequestStatus==1">
              <el-form-item :label="$t('UI.Ctl_Request_HandleUserName_Title') + ':'" prop="HandleUserName">
                <el-input v-model="formData.HandleUserName" :disabled="!canEdit"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="formData.RequestStatus==1">
              <el-form-item :label="$t('UI.Ctl_Request_HandleDateTime_Title') + ':'" prop="HandleDateTime">
                <el-input v-model="formData.HandleDateTime" :disabled="!canEdit"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="24" v-if="formData.RequestStatus==1">
              <el-form-item :label="$t('UI.Ctl_Request_Photo1_Title') + ':'">
                <div v-if="formData.AdnResponse&&formData.AdnResponse[0]&&formData.AdnResponse[0].Attachment" style="max-height:400px;overflow: auto;">
                  <el-image style="width: 100px; height: 100px;margin-right:10px" :src="$getPathByFile(formData.AdnResponse[0].Attachment[0])" :zoom-rate="1.2" :preview-src-list="srcList1" :initial-index="index" fit="cover" v-for="(item,index) in formData.AdnResponse[0].Attachment" :key="index" />
                </div>
                <span v-show="formData.AdnResponse&&formData.AdnResponse[0]&&formData.AdnResponse[0].Attachment&&formData.AdnResponse[0].Attachment.length==0" style="font-size:13px;line-height:28px">{{$t('UI.Ctl_Request_NoPhoto_Title')}}</span>
              </el-form-item>
            </el-col>
          </el-row>

        </el-form>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editVisible = false" class="dialog-footer-cancel">{{ $t("UI.Func_Cancel_Title") }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<script>
export default {
  name: "Request",
  data() {
    return {
      CheckList: ['0', '1'],
      suffix: 'ADN.AndonRecord.',
      canEdit: false, //是否可编辑
      loading: false,
      srcList: [],
      srcList1: [],
      RequestTypeList: [],
      optionData0: [
        {
          label: this.$t('UI.Ctl_Request_RequestType_Title'),
          value: "RequestTypeName"
        }
      ],
      edit_loading: false, //防止重复提交
      dialogName: "",
      importVisible: false, //数据导入
      activeName: "first",
      searchData: {
        optionValue: "RequestTypeName",
        PageIndex: 1,
        PageSize: 20,
        DataRange: []
      },
      tableData: [],
      ruleForm: {
        // RequestTypeName: [
        //   { required: true, message: "请输入呼叫类型", trigger: "change" }
        // ],

      },
      editVisible: false,
      TotalCount: 0,
      formData: {}
    };
  },
  created() { },
  components: {},
  mounted() {
    this.getData();
    this.getRequestType()
  },
  methods: {
    getRequestType() {
      let doc = this
      var filters = {};
      return new Promise(resolve => {
        doc.$http.post("/api/AndonRequestType/GetList", JSON.stringify(filters)).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection
            doc.RequestTypeList = result
            resolve(res)
          } else {
            let str = doc.resMessage(res);
            doc.$message.error(str);
          }
        })
          .catch(err => { });
      })
    },
    changeSelect0() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    changeDate() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    //搜索
    refreshSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    toSearch(v1, v2) {
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.getData();
    },
    getData() {
      //查询条件
      // let v1 = this.searchData.optionValue;
      // let v2 = this.$refs.newOptionInput1.inputSearch;
      // this.optionData0.forEach(item => {
      //   this.searchData[item.value] = "";
      // });
      // this.searchData[v1] = v2;
      var sortFilter = {
        sortConditions: [{ FieldName: "RequestDateTime", Operator: "DESC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (
        this.searchData.RequestTypeName &&
        this.searchData.RequestTypeName != ""
      ) {
        filters.push({
          FieldName: "RequestTypeName",
          FieldValues: [this.searchData.RequestTypeName],
          Operator: "Contains"
        });
      }
      if (this.searchData.DataRange && this.searchData.DataRange.length > 0) {
        filters.push({ FieldName: 'RequestDateTime', FieldValues: [this.$moment(this.searchData.DataRange[0]).format("YYYY-MM-DD")], Operator: 'IsGreaterThanOrEqaulTo' })
        filters.push({ FieldName: 'RequestDateTime', FieldValues: [this.$moment(this.searchData.DataRange[1]).add(1, 'day').format("YYYY-MM-DD")], Operator: 'IsLessThan' })
      }
      if (this.CheckList.length == 1 && this.CheckList.indexOf('0') > -1) {
        filters.push({
          FieldName: "RequestStatus",
          FieldValues: [0],
          Operator: "Equals"
        });
      }
      if (this.CheckList.length == 1 && this.CheckList.indexOf('1') > -1) {
        filters.push({
          FieldName: "RequestStatus",
          FieldValues: [1],
          Operator: "Equals"
        });
      }
      sortFilter.filterConditions = filters;
      this.loading = true;
      this.$http
        .post("/api/AndonRequestOrder/GetList", JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.TotalCount = result.TotalCount;
            this.tableData = result.Collection;
            console.log(this.tableData)
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
        .catch(e => {
          this.loading = false;
        });
    },
    // 触发搜索按钮
    handleSearch() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    // 编辑操作
    handleShow(index, row) {
      var doc = this;
      this.activeName = "first";
      this.canEdit = false
      this.dialogName = this.$t('UI.Func_ViewDetails_Title');
      this.editVisible = true;
      this.edit_loading = false
      this.$nextTick(function () {
        doc.formData = JSON.parse(JSON.stringify(row));
        doc.formData.RequestDateTime = this.$moment(doc.formData.RequestDateTime).format("YYYY-MM-DD HH:mm")
        doc.formData.HandleDateTime = this.$moment(doc.formData.HandleDateTime).format("YYYY-MM-DD HH:mm")
        let arrImg = []
        this.formData.Attachment.forEach(item => {
          arrImg.push(this.$getPathByFile(item))
        })
        this.srcList = arrImg
        let arrImg1 = []
        if (this.formData.AdnResponse && this.formData.AdnResponse.length > 0 && this.formData.AdnResponse[0].Attachment) {
          this.formData.ResponseDesc = this.formData.AdnResponse[0].ResponseDesc
          this.formData.AdnResponse[0].Attachment.forEach(item => {
            arrImg1.push(this.$getPathByFile(item))
          })
        }
        this.srcList1 = arrImg1
      });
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
    //添加
    handleAdd() {
      this.canEdit = true;
      this.editVisible = true;
      this.edit_loading = false
      this.activeName = "first";
      this.dialogName = this.$t('UI.Func_Add_Title');
      this.$forceUpdate();

      this.$nextTick(function () {
        this.formData = {
        };
        this.$refs.formData.resetFields();
      });
    }
  }
};
</script>
<style scoped>
</style>
