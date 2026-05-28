<template>
  <div v-loading="loading">
    <div class="table-main" :style="{ height: $store.state.maxTableHeight + 'px', overflow: 'auto' }">
      <div v-if="tableData.length > 0">
        <el-col v-for="(item, index) in tableData" :key="index" style="padding-bottom: 10px;width:100%" :span="24">
          <el-card :body-style="{
              padding: '0px',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              position: 'relative'
            }" @click="CardClick(index, item)" :class="CardPrintClass(item.MoldId)" :mid="item.MoldId">
            <i class="el-icon-printer" style="position:absolute;left:4px;top:4px;z-index:1;font-size:20px;color:#909090" v-if="CardPrintClass(item.MoldId) == 'cardSelect'"></i>
            <div style="width:100px;float:left;height:100px;padding:10px;cursor:pointer ">

              <el-popover trigger="click" placement="right">
                <template #reference>
                  <el-image style="width: 100px;height:100px; cursor:pointer" fit="scale-down" :src="getImg(item)">
                    <template #error>
                      <div class="image-slot" style="background:#f0f0f0;width:100%;height:100%">
                      </div>
                    </template>
                  </el-image>
                </template>
                <el-image style="width: 200px;height:200px " fit="scale-down" :src="getImg(item)">
                  <template #error>
                    <div class="image-slot" style="background:#f0f0f0;width:100%;height:100%">
                    </div>
                  </template>
                </el-image>
              </el-popover>
            </div>

            <div style="padding: 14px;float:left;width:calc(100% - 199px)">
              <el-descriptions title="" :column="5" v-if="showDescriptions">

                <el-descriptions-item :label="$t('UI.编码') + ':'">{{
                  item.MoldCode
                }}</el-descriptions-item>
                <el-descriptions-item :label="$t('UI.名称') + ':'"><span style="color:#409EFF;cursor:pointer " @click.stop="handleShow(index, item)">{{ item.MoldName }}</span></el-descriptions-item>
                <!-- <el-descriptions-item :label="$t('UI.默认位置') + ':'">{{
                  item.MoldPositionName
                }}</el-descriptions-item> -->
                <!-- <el-descriptions-item :label="$t('UI.状态') + ':'">
                  <el-tag :type="
                      item.MoldRunningStatus === '100'
                        ? ''
                        : item.MoldRunningStatus === '200'
                        ? 'success'
                        : item.MoldRunningStatus === '300'
                        ? 'danger'
                        : item.MoldRunningStatus === '310'
                        ? 'warning'
                        : 'info'
                    " disable-transitions style="height: 23px;line-height: 23px;">{{
                      item.MoldRunningStatus == "100"
                        ? $t('UI.等待')
                        : item.MoldRunningStatus == "200"
                        ? $t('UI.运行')
                        : item.MoldRunningStatus == "300"
                        ? $t('UI.故障')
                        : item.MoldRunningStatus == "310"
                        ? $t('UI.保养')
                        :item.MoldRunningStatus == "500"
                        ? $t('UI.报废'):"-"
                    }}</el-tag>
                </el-descriptions-item> -->
                <el-descriptions-item :label="$t('UI.模具类型') + ':'">{{
                 item.DigitalEntityTypeName
                }}</el-descriptions-item>
                <el-descriptions-item :label="$t('UI.制造商') + ':'">{{
                  item.Manufacturer
                }}</el-descriptions-item>
                <el-descriptions-item :label="$t('UI.生产日期') + ':'">{{
                  $moment(item.MfdDate).format("YYYY-MM-DD")
                }}</el-descriptions-item>
                <el-descriptions-item :label="$t('UI.标准工作次数') + ':'">{{
                  item.StandardWorkTimes
                }}</el-descriptions-item>
                <el-descriptions-item :label="$t('UI.规格') + ':'">{{ item.Depth }}*{{ item.Width }}*{{
                    item.Height
                  }}</el-descriptions-item>
                <el-descriptions-item :label="$t('UI.穴数') + ':'">{{
                  item.CavityCount
                }}</el-descriptions-item>
                <el-descriptions-item :label="$t('UI.有用穴数') + ':'">{{
                  item.UsefulCavityCount
                }}</el-descriptions-item>
                <el-descriptions-item :label="$t('UI.寿命') + ':'">
                  <div style="position:absolute;left:50px;right:0;top:5px">
                    <el-progress :percentage="getPercent(item)" />
                  </div>
                </el-descriptions-item>
              </el-descriptions>
            </div>
            <div style="width:109px;position:relative" class="btns">
              <el-tooltip :content="$t('UI.编辑')" placement="top">
                <el-button circle :disabled="DisabledBtn(suffix+'Edit')" class="itemBtn" icon="el-icon-edit-outline" @click.stop="handleEdit(index, item)"></el-button>
              </el-tooltip>
              <!-- <el-tooltip :content="$t('UI.锁定')" placement="top">
                <el-button circle v-has="'1080104000'" v-show="item.MoldRunningStatus == '100'" class="itemBtn" icon="el-icon-lock" @click.stop="Lock(index, item)" ></el-button>
              </el-tooltip>
              <el-tooltip :content="$t('UI.解锁')" placement="top">
                <el-button circle v-has="'1080104000'" v-show="item.MoldRunningStatus == '400'" class="itemBtn" icon="el-icon-key" @click.stop="UnLock(index, item)" ></el-button>
              </el-tooltip> -->
              <el-tooltip :content="$t('UI.删除')" placement="top">
                <el-button circle :disabled="DisabledBtn(suffix+'Edit')" class="itemBtn" icon="el-icon-delete" @click.stop="Scrap(index, item)"></el-button>
              </el-tooltip>
              <!-- <el-tooltip :content="$t('UI.恢复报废')" placement="top">
                <el-button circle v-has="suffix+'rescrap'" v-show="item.MoldRunningStatus == '500'" class="itemBtn" icon="el-icon-circle-check" @click.stop="ReScrap(index, item)"></el-button>
              </el-tooltip> -->
              <el-tooltip :content="$t('UI.模具履历')" placement="right">
                <el-button circle class="itemBtn" icon="el-icon-view" @click="handleMoldVita(index, item)"></el-button>
              </el-tooltip>
              <el-tooltip :content="$t('UI.复制')" placement="right">
                <el-button class="itemBtn" circle icon="el-icon-document-copy" @click.stop="copyRow(index, item)"></el-button>
              </el-tooltip>
            </div>
          </el-card>
        </el-col>
      </div>
      <div v-else style="color:#909399;line-height:60px;font-size:12px;text-align:center">{{ $t('UI.暂无数据') }}</div>
    </div>

    <div class="pagination">
      <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="searchData.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchData.PageSize" layout="total, sizes, prev, pager, next, jumper" :total="TotalCount"></el-pagination>
    </div>

    <!--打印-->
    <div :id="'printContainer'+type" style="display:none;opacity:0">
      <div class="printOut" v-for="(item0,index0) in printList" :key="index0" style="overflow:auto">
        <div class="qrCodeContainer" v-for="(item,index) in item0" :key="index">
          <div :id="'qrcode'+index0+'_'+index" class="qrCode"></div>
          <div class="qrCodeText">{{item.MoldCode}}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import QRCode from 'qrcodejs2'
export default {
  name: "",
  data() {
    return {
      suffix: 'MLD.Mold.',
      printList: [],
      CheckValue: false,
      TotalCount: 0,
      tableData: [],
      loading: false,
      searchData: {
        PageIndex: 1,
        PageSize: 20
      },
      selMoldIDS: [],
      showDescriptions: true
    };
  },

  props: ["type", "MoldOutputTypeList"],
  created() { },
  computed: {},
  mounted() {
    this.getData();
  },
  methods: {

    getPercent(item) {
      let num = item.StandardWorkTimes - item.CurrentWorkTimes <= 0 ? 0 : item.StandardWorkTimes - item.CurrentWorkTimes
      let percent = item.StandardWorkTimes == 0 ? 0 : parseFloat(((num / item.StandardWorkTimes) * 100).toFixed(0))
      return percent <= 100 ? percent : 100
    },
    getImg(item) {
      if (item.MoldImage[0]) {
        return this.$getPathByFile(item.MoldImage[0])
      } else {
        return this.$store.state.baseFileURL + "DefaultImage/Mold.png"
      }
    },
    // 复制
    copyRow(index, row) {
      this.$emit("setMoldID0", row.MoldId)
      this.$message.success(this.$t("UI.复制成功"))
    },
    handleMoldVita(index, item) {
      this.$emit("handleMoldVita0", index, item)
    },
    //全选
    SelCheck() {
      this.CheckValue = !this.CheckValue
      this.selMoldIDS = []
      if (this.CheckValue) {
        this.tableData.forEach(item => {
          this.selMoldIDS.push(item.MoldId)

        })
      }

    },
    //打印
    print() {
      var doc = this;
      let type = ""
      let json = []
      if (doc.selMoldIDS.length == 0) {
        type = this.type
        json = []
      } else {
        type = ""
        json = doc.selMoldIDS
      }
      var url = "/api/Mold/Print?moldType=" + type;
      this.loading = true
      this.$http.post(url, JSON.stringify(json)).then(res => {

        if (res.status == 200) {
          let result = JSON.parse(res.data)
          doc.printList = doc.group(result, 48);
          doc.$nextTick(function () {
            for (let i = 0; i < doc.printList.length; i++) {
              for (let j = 0; j < doc.printList[i].length; j++) {
                try {
                  let qrcode = new QRCode('qrcode' + i + "_" + j, {
                    text: doc.printList[i][j].BarCode.split(",")[1],
                    width: 100,
                    height: 100,
                    colorDark: '#000000',
                    colorLight: '#ffffff',
                  });

                  // 使用 API
                  // qrcode.clear();
                  // qrcode.makeCode(doc.printList[i][j].BarCode)
                  // qrcode.makeCode()

                }
                catch (err) {
                  console.log(err)
                }

              }

            }
            document.getElementById("printContainer" + doc.type).style.display = "block"

            setTimeout(function () {
              let head_str = "<html><head><title>打印</title></head><body>"; //先生成头部
              let foot_str = "</body></html>"; //生成尾部
              let new_str = document.getElementById("printContainer" + doc.type).innerHTML; //获取指定打印区域
              document.body.innerHTML = head_str + new_str + foot_str;
              window.print(); //打印刚才新建的网页

              window.location.reload();
              return false;
            }, 800)


          })
        }
      });
    },
    group(array, subGroupLength) {
      let index = 0;
      let newArray = [];
      while (index < array.length) {
        newArray.push(array.slice(index, index += subGroupLength));
      }
      return newArray;
    },
    CardPrintClass(MoldId) {
      var indexArry = this.selMoldIDS.indexOf(MoldId);
      if (indexArry > -1) {
        return "cardSelect";
      } else {
        return "cardUnSelect";
      }
    },
    CardClick(index, row) {
      return
      var indexArry = this.selMoldIDS.indexOf(row.MoldId);
      if (indexArry > -1) {
        this.selMoldIDS.splice(indexArry, 1);
      } else {
        this.selMoldIDS.push(row.MoldId);
      }
    },
    InitData() {
      this.searchData.PageIndex = 1;
      this.getData();
    },
    addProductSIP(index, row) {
      this.$emit("addProductSIP0", index, row);
    },
    getData() {
      var doc = this;
      doc.loading = true;
      var url = "/api/Mold/GetList";
      var sortFilter = {
        sortConditions: [{ FieldName: "MoldCode", Operator: "ASC" }],
        pageCondition: {
          PageIndex: this.searchData.PageIndex,
          PageSize: this.searchData.PageSize
        }
      };
      var filters = [];
      if (doc.searchData.MoldCode && doc.searchData.MoldCode != "") {
        filters.push({
          FieldName: "MoldCode",
          FieldValues: [doc.searchData.MoldCode],
          Operator: "Contains"
        });
      }
      if (doc.searchData.MoldName && doc.searchData.MoldName != "") {
        filters.push({
          FieldName: "MoldName",
          FieldValues: [doc.searchData.MoldName],
          Operator: "Contains"
        });
      }
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        doc.loading = false;
        if (res.status == 200) {
          let result = JSON.parse(res.data);
          this.TotalCount = result.TotalCount;
          this.tableData = result.Collection;
          this.tableData.forEach(a => {
            if (a.MoldDefaultPosition && a.MoldDefaultPosition.length > 0) {
              a.MoldPositionName = a.MoldDefaultPosition[0].MoldPositionCode
            }
          })
          this.showDescriptions = false;
          this.$nextTick(function () {
            this.showDescriptions = true;
          });
        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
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
    //锁定
    Lock(index, row) {
      var doc = this;
      doc
        .$confirm(this.$t('UI.此操作将永久锁定该记录，是否继续?'), this.$t('UI.提示'), {
          confirmButtonText: this.$t('UI.确定'),
          cancelButtonText: this.$t('UI.取消'),
          type: "warning"
        })
        .then(() => {
          var url = "/api/Mold/Lock";
          doc.$http.get(url, { id: row.MoldId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(this.$t('UI.锁定成功'));
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        });
    },
    // 解锁
    UnLock(index, row) {
      var doc = this;
      doc
        .$confirm(this.$t('UI.此操作将永久解锁该记录，是否继续?'), this.$t('UI.提示'), {
          confirmButtonText: this.$t('UI.确定'),
          cancelButtonText: this.$t('UI.取消'),
          type: "warning"
        })
        .then(() => {
          var url = "/api/Mold/UnLock";
          doc.$http.get(url, { id: row.MoldId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(this.$t('UI.解锁成功'));
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        });
    },
    // 报废
    Scrap(index, row) {
      var doc = this;
      doc
        .$confirm(this.$t('UI.此操作将永久删除该记录，是否继续?'), this.$t('UI.提示'), {
          confirmButtonText: this.$t('UI.确定'),
          cancelButtonText: this.$t('UI.取消'),
          type: "warning"
        })
        .then(() => {
          var url = "/api/Mold/DeleteById";
          doc.$http.get(url, { id: row.MoldId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(this.$t('UI.删除成功'));
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        });
    },
    // 恢复报废
    ReScrap(index, row) {
      var doc = this;
      doc
        .$confirm(this.$t('UI.此操作将永久恢复报废该记录，是否继续?'), this.$t('UI.提示'), {
          confirmButtonText: this.$t('UI.确定'),
          cancelButtonText: this.$t('UI.取消'),
          type: "warning"
        })
        .then(() => {
          var url = "/api/Mold/ReScrap";
          doc.$http.get(url, { id: row.MoldId }).then(res => {
            if (res.status == 200) {
              doc.$message.success(this.$t('UI.恢复报废成功'));
              doc.getData();
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          });
        });
    },
    handleEdit(index, item) {
      this.$emit("handleEdit0", index, item);
    },
    handleShow(index, item) {
      this.$emit("handleShow0", index, item);
    },
  }
};
</script>
<style scoped>
.cardSelect {
  cursor: pointer;
  background-color: #d0ecfb;
  /* background-image: url("../images/print.png"); */
  background-size: 20px 20px;
  background-position: 3px 3px;
  background-repeat: no-repeat;
}
.cardSelect >>> .el-descriptions__body {
  background-color: #d0ecfb;
}
.cardUnSelect {
  cursor: pointer;
  background-color: #fff !important;
}
.cardUnSelect >>> .el-descriptions__body {
  background-color: #ffffff;
}
>>> .el-descriptions__body tr td:nth-child(1) {
  width: 24%;
}
>>> .el-descriptions__body tr td:nth-child(2) {
  width: 19%;
}
>>> .el-descriptions__body tr td:nth-child(3) {
  width: 19%;
}
>>> .el-descriptions__body tr td:nth-child(4) {
  width: 19%;
}
>>> .el-descriptions__body tr td:nth-child(5) {
  width: 19%;
}
>>> .el-descriptions--small
  .el-descriptions__body
  .el-descriptions__table:not(.is-bordered)
  .el-descriptions__cell {
  position: relative;
}
.btns {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  padding-right: 40px;
  box-sizing: border-box;
}
.btns >>> .el-button + .el-button,
.el-checkbox.is-bordered + .el-checkbox.is-bordered {
  margin-left: 0px;
}
.btns >>> .el-button--small.is-circle {
  /* padding: 6px; */
  margin-bottom: 5px;
  margin-right: 5px;
}
>>> .el-tag:not(.el-tag--success):not(.el-tag--info):not(.el-tag--warning):not(
    .el-tag--danger
  ) {
  color: #409eff;
  background-color: #ecf5ff;
  border: 1px solid #d9ecff;
}
@import "../../../assets/css/printMold.css";
</style>
