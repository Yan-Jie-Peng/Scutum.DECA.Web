<template>
  <div v-dialogDrag>
    <div class="container">
      <div class="t-search-box">
        <div class="t-search-input-box t-search-input-box-2-btn ">
          <el-button @click="handleAdd" :disabled="DisabledBtn(suffix+'Add')">{{
            $t("UI.添加")
          }}</el-button>
          <!-- <el-button v-has="'1080101000'" @click="addSetting">初始化设置</el-button> -->
          <el-button icon="el-icon-check" @click="SelCheck">{{ $t('UI.全选') }}</el-button>
          <el-button @click="print" v-has="suffix+'print'">{{ $t('UI.打印二维码') }}</el-button>
          <el-dropdown>
            <el-button v-has="suffix+'import'">{{ $t('UI.导入') }}</el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="importExcel('single')">{{ $t('UI.单模导入') }}</el-dropdown-item>
                <el-dropdown-item @click="importExcel('many')">{{ $t('UI.多模导入') }}</el-dropdown-item>
                <el-dropdown-item @click="exportTemplate('single')">{{ $t('UI.单模模板下载') }}</el-dropdown-item>
                <el-dropdown-item @click="exportTemplate('many')">{{ $t('UI.多模模板下载') }}</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <el-row class="t-search-container">
            <div class="t-search-out2">
              <newOptionInput v-model="searchData.optionValue" @search="toSearch" :optionData="optionData0" ref="newOptionInput1"></newOptionInput>
            </div>
            <!-- <div :class="showMoreSearch?'t-moreSearch t-moreSearch-show':'t-moreSearch'" @click="setShowMore">
              <div class='t-moreSearchText'>高级搜索</div>
              <i :class="showMoreSearch?'s-icon-gengduo1-show s-icon-gengduo1 s-iconfont':'s-icon-gengduo1 s-iconfont' "></i>
            </div> -->
            <div class="t-refresh-out" @click="refreshSearch">{{ $t('UI.查询') }}</div>
          </el-row>
          <!-- <el-row class="t-search-container-more" v-show="showMoreSearch">
            <div class="t-search-more-item">
              <newOption v-model="aaa" placeholder="" :disabled='false' filterable :optionData="optionData0"></newOption>
            </div>
            <div class="t-search-more-item">
              <el-input v-model="aaa" clearable></el-input>
            </div>
            <div class="m-more-action-row">
              <el-button>搜索</el-button>
              <el-button>重置</el-button>
            </div>
          </el-row> -->
        </div>
      </div>
      <el-tabs v-model="activeName">
        <el-tab-pane label="单产品模具(例：1*n)" name="0">
          <MoldList ref="moldlist1" @setMoldID0="setMoldId" type="1" @handleEdit0="handleEdit" @handleShow0="handleShow" @handleMoldVita0="handleMoldVita"></MoldList>
        </el-tab-pane>
        <el-tab-pane label="多产品模具(例:n+n)" name="1">
          <MoldList ref="moldlist2" @setMoldID0="setMoldId" type="2" @handleEdit0="handleEdit" @handleShow0="handleShow" @handleMoldVita0="handleMoldVita"></MoldList>
        </el-tab-pane>
      </el-tabs>
    </div>
    <!--初始化设置-->
    <el-dialog :title="$t('UI.初始化设置')" class="dialog-medium" v-model="dialogSettingVisible" :close-on-click-modal="false" top="5vh">
      <el-form :model="MoldClassCodeForm" label-width="100px" class="border">
        <el-row>
          <el-col :span="8">
            <el-form-item :label="$t('UI.模具分类编码') + ':'">
              <el-input v-model="MoldClassCodeForm.KeyValue" autocomplete="off" :placeholder="$t('UI.输入文本')" :disabled="disabledBool"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.描述')">
              <el-input type="textarea" autosize v-model="MoldClassCodeForm.Description" autocomplete="off" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.示例') + ':'">
              <span style="font-size:12px">M0001</span>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-form :model="MoldClassNameForm" label-width="100px" class="border">
        <el-row>
          <el-col :span="8">
            <el-form-item :label="$t('UI.模具分类名称') + ':'">
              <el-input v-model="MoldClassNameForm.KeyValue" autocomplete="off" :placeholder="$t('UI.输入文本')" disabled></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.描述')">
              <el-input type="textarea" autosize v-model="MoldClassNameForm.Description" autocomplete="off" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.示例') + ':'">
              <span style="font-size:12px">{{ $t('UI.模具') }}</span>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-form :model="MoldUnitGroupForm" label-width="100px" class="border">
        <el-row>
          <el-col :span="8">
            <el-form-item :label="$t('UI.单位组') + ':'">
              <el-select v-model="MoldUnitGroupForm.KeyValue" filterable clearable :placeholder="$t('UI.请选择')" @change="SelectSettingUnitGroup(MoldUnitGroupForm.KeyValue)" :disabled="disabledBool">
                <el-option v-for="(item, index) in UnitGroupList" :key="index" :value="item.UnitGroupId" :label="item.UnitGroupName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.描述')">
              <el-input type="textarea" autosize v-model="MoldUnitGroupForm.Description" autocomplete="off" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.示例') + ':'">
              <span style="font-size:12px">{{ $t('UI.数量单位') }}</span>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-form :model="MoldMainUnitForm" label-width="100px" class="border">
        <el-row>
          <el-col :span="8">
            <el-form-item :label="$t('UI.单位') + ':'">
              <el-select v-model="MoldMainUnitForm.KeyValue" filterable clearable :placeholder="$t('UI.请选择')" :disabled="disabledBool">
                <el-option v-for="(item, index) in SetUnitList" :key="index" :value="item.UnitId" :label="item.UnitName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.描述')">
              <el-input type="textarea" autosize v-model="MoldMainUnitForm.Description" autocomplete="off" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.示例') + ':'">
              <span style="font-size:12px">{{ $t('UI.件') }}</span>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-form :model="MoldStockUnitForm" label-width="100px" class="border">
        <el-row>
          <el-col :span="8">
            <el-form-item :label="$t('UI.库存单位') + ':'">
              <el-select v-model="MoldStockUnitForm.KeyValue" filterable clearable :placeholder="$t('UI.请选择')" :disabled="disabledBool">
                <el-option v-for="(item, index) in SetUnitList" :key="index" :value="item.UnitId" :label="item.UnitName"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.描述')">
              <el-input type="textarea" autosize v-model="MoldStockUnitForm.Description" autocomplete="off" :placeholder="$t('UI.输入备注')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('UI.示例') + ':'">
              <span style="font-size:12px">{{ $t('UI.件') }}</span>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="addSettingSubmit" class="dialog-footer-sure">{{ $t("UI.确定") }}</el-button>
          <el-button @click="dialogSettingVisible = false" class="btn-close">{{
            $t("UI.关闭")
          }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 新增和编辑 -->
    <el-dialog :title="$t('UI.模具')" v-model="dialogAddVisible" :close-on-click-modal="false" class="dialog-large" top="5vh">
      <div v-loading="loadingAdd">
        <el-tabs v-model="modeActive" id="type" type="card" class="dialog-tabs" style="margin-bottom:15px" @tab-click="chooseStandStep">
          <el-tab-pane name="first" :disabled="!canEdit">
            <template #label>
              <span>单产品模具(例：1*n)</span>
            </template>
          </el-tab-pane>
          <el-tab-pane name="second" :disabled="!canEdit">
            <template #label>
              <span> 多产品模具(例:n+n)</span>
            </template>
          </el-tab-pane>
        </el-tabs>
        <el-row>
          <div class="upload-img" style="width:210px">
            <div v-show="ImageUrl != ''" class="upload-delete" v-if="canEdit">
              <i class="el-icon-delete" @click="handleRemove()"> </i>
            </div>
            <el-upload :disabled="!canEdit" class="avatar-uploader el-form-item__content" action="" :show-file-list="false" :on-change="onChange" accept=".jpg,.jpeg,.png,.x-icon" :before-upload="beforeUpload">
              <img v-if="ImageUrl!=''&&ImageUrl!=null" :src="ImageUrl" width="100" class="avatar" />
              <i v-else class="el-icon-plus avatar-uploader-icon"></i>
            </el-upload>
          </div>
          <div style="width: calc(100% - 210px) ">
            <el-form ref="form" :model="formData" label-width="120px" :rules="ruleForm">
              <el-row>
                <el-col :span="8">
                  <el-form-item :label="$t('UI.编码')" prop="MoldCode">
                    <el-input v-model="formData.MoldCode" :disabled="!canEdit" maxlength="25" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item :label="$t('UI.名称')" prop="MoldName">
                    <el-input v-model="formData.MoldName" :disabled="!canEdit" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item :label="$t('UI.模具位置')">
                    <el-input v-model="formData.MoldExternalCode" :disabled="!canEdit" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="8">
                  <el-form-item :label="$t('UI.周期')">
                    <el-input v-model="formData.MoldMaterial" :disabled="!canEdit" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item :label="$t('UI.12H产能')">
                    <el-input v-model="formData.MoldKernelMaterial" :disabled="!canEdit" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item :label="$t('UI.产品材料')">
                    <el-input v-model="formData.WearingParts" :disabled="!canEdit" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="8">
                  <el-form-item :label="$t('UI.制造商')">
                    <el-input v-model="formData.Manufacturer" :disabled="!canEdit" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item :label="$t('UI.生产日期')" prop="MfdDate">
                    <el-date-picker v-model="formData.MfdDate" :disabled="!canEdit" value-format="YYYY-MM-DD" format="YYYY-MM-DD" :placeholder="$t('UI.输入日期')" autocomplete="off">
                    </el-date-picker>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item :label="$t('UI.适用机台')">
                    <el-input v-model="formData.SuitMachine" :disabled="!canEdit" autocomplete="off" :placeholder="$t('UI.输入文本')"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="8">
                  <el-form-item :label="$t('UI.长度')">
                    <el-input-number v-model="formData.Depth" :disabled="!canEdit" :min="0" autocomplete="off" :placeholder="$t('UI.输入数字')"></el-input-number>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item :label="$t('UI.宽度')">
                    <el-input-number v-model="formData.Width" :disabled="!canEdit" :min="0" autocomplete="off" :placeholder="$t('UI.输入数字')"></el-input-number>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item :label="$t('UI.高度')">
                    <el-input-number v-model="formData.Height" :disabled="!canEdit" :min="0" autocomplete="off" :placeholder="$t('UI.输入数字')"></el-input-number>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="8">
                  <el-form-item label="寿命(万次)">
                    <el-input-number v-model="formData.StandardWorkTimes" :disabled="!canEdit" :min="0" :precision="0" autocomplete="off" :placeholder="$t('UI.输入数字')"></el-input-number>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="生产累计模数(次)">
                    <el-input-number v-model="formData.CurrentWorkTimes" :disabled="!canEdit" :min="0" :precision="0" autocomplete="off" :placeholder="$t('UI.输入数字')"></el-input-number>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item :label="$t('UI.维修次数')">
                    <el-input-number v-model="formData.MaintenanceIntervalTimes" :disabled="!canEdit" :min="0" :precision="0" autocomplete="off" :placeholder="$t('UI.输入数字')"></el-input-number>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="8">
                  <el-form-item :label="$t('UI.维修天数')">
                    <el-input-number v-model="formData.MaintenanceIntervalDays" :disabled="!canEdit" :min="0" :precision="0" autocomplete="off" :placeholder="$t('UI.输入数字')"></el-input-number>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="保养频率(次)">
                    <el-input-number v-model="formData.MaintenanceFrequencyTimes" :disabled="!canEdit" :min="0" :precision="0" autocomplete="off" :placeholder="$t('UI.输入数字')"></el-input-number>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="保养频率(天)">
                    <el-input-number v-model="formData.MaintenanceFrequencyDays" :disabled="!canEdit" :min="0" :precision="0" autocomplete="off" :placeholder="$t('UI.输入数字')"></el-input-number>
                  </el-form-item>
                </el-col>

              </el-row>
              <el-row>
                <el-col :span="8">
                  <el-form-item :label="$t('UI.有二维码')" prop="IsBarCode">
                    <el-switch v-model="formData.IsBarCode" :disabled="!canEdit"></el-switch>
                  </el-form-item>
                </el-col>
                <el-col :span="16">
                  <el-form-item :label="$t('UI.备注')">
                    <el-input type="textarea" autosize v-model="formData.Memo" :disabled="!canEdit" autocomplete="off" :placeholder="$t('UI.输入备注')"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="24">
                  <el-form-item :label="$t('UI.穴数')">
                    <el-slider v-model="formData.CavityCount" :disabled="!canEdit" :max="modeActive == 'first'?500:20" show-input @change="changeCavityCount">
                    </el-slider>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="24">
                  <el-form-item :label="$t('UI.有用穴数')">
                    <el-slider v-model="formData.UsefulCavityCount" :disabled="!canEdit" :max="modeActive == 'first'?500:20" show-input @change="changeUsefulCavityCount">
                    </el-slider>
                  </el-form-item>
                </el-col>
              </el-row>
            </el-form>
          </div>
        </el-row>
        <!-- 单产品模具-产品列表 -->
        <el-tabs v-model="modeActive1" v-if="modeActive == 'first'">
          <el-tab-pane name="first" :label="$t('UI.产品列表')">
            <div class="border" style="margin-top: 10px;max-height:300px;overflow:auto">
              <el-table :data="MoldProduct" highlight-current-row :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header">
                <el-table-column prop="InventoryCode" :label="$t('UI.产品编码')">
                  <template #default="scope">
                    <el-select style="width:80%" :disabled="!canEdit" v-model="scope.row.ProductId" filterable clearable :placeholder="$t('UI.请选择')" @change="
                        SelectSInventory(scope.row.ProductId, scope.$index)
                      ">
                      <el-option v-for="(item, index) in InventoryList" :key="index" :value="item.InventoryId" :label="
                          item.InventoryCode +
                            '【 ' +
                            item.InventoryName +
                            ' 】'
                        ">
                      </el-option>
                    </el-select>
                  </template>
                </el-table-column>
                <el-table-column prop="InventoryName" :label="$t('UI.产品名称')">
                  <template #default="scope">
                    <el-input v-model="scope.row.InventoryName" disabled></el-input>
                  </template>
                </el-table-column>
                <el-table-column align="center" width="100">
                  <template #header>
                    <el-tooltip :content="$t('UI.添加')" placement="right">
                      <el-button v-show="canEdit" circle icon="el-icon-plus" @click="addSDetail()"></el-button>
                    </el-tooltip>
                  </template>
                  <template #default="scope">
                    <el-tooltip :content="$t('UI.删除')" placement="right">
                      <el-button v-show="canEdit" circle class="itemBtn" icon="el-icon-delete" @click="handleSDelete(scope.$index, scope.row)"></el-button>
                    </el-tooltip>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </el-tab-pane>
        </el-tabs>
        <!-- 多产品模具-产品列表 -->
        <el-tabs v-model="activeProduct" type="card" v-if="Cavity && (Cavity.length > 0) & (modeActive == 'second')">
          <el-tab-pane :label="(index + 1).toString()" :name="index.toString()" v-for="(item, index) in Cavity" :key="index">
            <el-table :data="item.MoldProduct" ref="demoTable" :empty-text="$t('UI.没有数据')" header-cell-class-name="table-header">
              <el-table-column prop="InventoryCode" :label="$t('UI.产品编码')">
                <template #default="scope">
                  <el-select style="width:80%" :disabled="!canEdit" v-model="scope.row.ProductId" filterable clearable :placeholder="$t('UI.请选择')" @change="SelectInventory(scope.row.ProductId, scope.$index)">
                    <el-option v-for="(item, index) in InventoryList" :key="index" :value="item.InventoryId" :label="
                        item.InventoryCode +
                          '【 ' +
                          item.InventoryName +
                          ' 】'
                      ">
                    </el-option>
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column prop="InventoryName" :label="$t('UI.产品名称')">
                <template #default="scope">
                  <el-input v-model="scope.row.InventoryName" disabled></el-input>
                </template>
              </el-table-column>
              <el-table-column align="center" width="100">
                <template #header>
                  <el-tooltip :content="$t('UI.添加')" placement="right">
                    <el-button v-show="canEdit" circle icon="el-icon-plus" @click="addDetail()"></el-button>
                  </el-tooltip>
                </template>
                <template #default="scope">
                  <el-tooltip :content="$t('UI.删除')" placement="right">
                    <el-button v-show="canEdit" circle class="itemBtn" icon="el-icon-delete" @click="handleDelete(scope.$index, scope.row)"></el-button>
                  </el-tooltip>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
        </el-tabs>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="saveSubmit" class="dialog-footer-sure" v-if="canEdit" :loading="edit_loading">{{ $t("UI.确定") }}</el-button>
          <el-button @click="dialogAddVisible = false" class="btn-close">{{
            $t("UI.关闭")
          }}</el-button>
        </span>
      </template>
    </el-dialog>
    <!-- 模具履历 -->
    <el-dialog :title="$t('UI.模具履历')" v-model="dialogMoldVitaVisible" :close-on-click-modal="false" class="dialog-medium" top="5vh">
      <el-form :model="Image" label-width="80px">
        <el-tabs type="border-card" v-model="activeName1" style="position:relative;margin:20px">
          <el-tab-pane :label="$t('UI.模具运行状态')" name="moldRunningStatus">
            <el-table :data="MoldRunningStatus" max-height="400" :empty-text="$t('UI.没有数据')" :row-style="rowStyle">
              <el-table-column prop="" label="">
                <template v-slot="scope">
                  {{scope.$index==0?'当前':''}}
                </template>
              </el-table-column>
              <el-table-column prop="MoldStatus" :label="$t('UI.模具状态')">
                <template v-slot="scope">
                  <el-tag :type="scope.row.MoldStatus === '100' ? 'primary' :scope.row.MoldStatus === '200' ? 'success' :scope.row.MoldStatus === '300' ? 'danger' :scope.row.MoldStatus === '400' ? 'warning':'info' " disable-transitions>{{$t(scope.row.MoldStatus === '100'? '等待' : scope.row.MoldStatus === '200' ? '运行' : scope.row.MoldStatus === '300' ? '故障' : scope.row.MoldStatus === '400' ? '锁定' : '报废')}}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="ChangedTime" :label="$t('UI.改变')" :formatter="DateTimeFormat">
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <!-- <el-tab-pane label="模具使用记录" name="moldUsedRecord">
            <el-table :data="MoldUsedRecordData" max-height="400" :empty-text="$t('UI.没有数据')" :row-style="rowStyle">
              <el-table-column prop="" label="">
                <template v-slot="scope">
                  {{scope.$index==0?'当前':''}}
                </template>
              </el-table-column>
              <el-table-column prop="StartDate" label="开始时间" :formatter="DateTimeFormat">
              </el-table-column>
              <el-table-column prop="EndDate" label="结束时间" :formatter="DateTimeFormat">
              </el-table-column>
              <el-table-column prop="CumulativeTimes" label="使用次数">
              </el-table-column>
            </el-table>
          </el-tab-pane> -->
          <!-- <el-tab-pane label="模具上/下模记录" name="moldCheckInOut">
            <el-table :data="MoldCheckInOutData" max-height="400" :empty-text="$t('UI.没有数据')" :row-style="rowStyle">
              <el-table-column prop="" label="">
                <template v-slot="scope">
                  {{scope.$index==0?'当前':''}}
                </template>
              </el-table-column>
              <el-table-column prop="CheckType" label="类型">
                <template v-slot="scope">
                  {{scope.row.CheckType=="MoldCheckInRecord"?'上模':'下模'}}
                </template>
              </el-table-column>
              <el-table-column prop="ManufacturingOrderNO" label="工单号">
              </el-table-column>
              <el-table-column prop="WorkGroupName" label="组名">
              </el-table-column>
              <el-table-column prop="WorkShiftName" label="班次">
              </el-table-column>
              <el-table-column prop="OperatorName" label="操作人">
              </el-table-column>
            </el-table>
          </el-tab-pane> -->
          <el-tab-pane :label="$t('UI.模具维修记录')" name="moldRepairOrder">
            <el-table :data="MoldRepairOrderData" max-height="400" :empty-text="$t('UI.没有数据')" :row-style="rowStyle">
              <el-table-column prop="" label="">
                <template v-slot="scope">
                  {{scope.$index==0?'当前':''}}
                </template>
              </el-table-column>
              <el-table-column prop="OrderNO" :label="$t('UI.单据号')" width="220px">
              </el-table-column>
              <el-table-column prop="OrderDate" :label="$t('UI.单据日期')" :formatter="DateTimeFormat">
              </el-table-column>
              <el-table-column prop="EstimatedFinishTime" :label="$t('UI.预计完成时间')" :formatter="DateTimeFormatHMS">
              </el-table-column>
              <el-table-column prop="ActualFinishTime" :label="$t('UI.实际完成时间')" :formatter="DateTimeFormatHMS">
              </el-table-column>
              <el-table-column prop="IsDone" :label="$t('UI.维修成功')">
                <template v-slot="scope">
                  {{scope.row.IsDone==true?'是':'否'}}
                </template>
              </el-table-column>
              <el-table-column prop="MoldRepairOrderContent" :label="$t('UI.维修说明')">
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <el-tab-pane :label="$t('UI.模具保养记录')" name="moldMaintenanceRecord">
            <el-table :data="MoldMaintenanceRecordData" max-height="400" :empty-text="$t('UI.没有数据')" :row-style="rowStyle">
              <el-table-column prop="" label="">
                <template v-slot="scope">
                  {{scope.$index==0?'当前':''}}
                </template>
              </el-table-column>
              <el-table-column prop="MaintenanceContent" :label="$t('UI.维保内容')">
              </el-table-column>
              <el-table-column prop="RecordDate" :label="$t('UI.记录时间')" :formatter="DateTimeFormat">
              </el-table-column>
              <el-table-column prop="OperatorName" :label="$t('UI.操作人')">
              </el-table-column>
            </el-table>
          </el-tab-pane>
        </el-tabs>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="info" @click="dialogMoldVitaVisible = false" class="dialog-footer-sure" v-if="canEdit">{{ $t("UI.确定") }}</el-button>
          <el-button @click="dialogMoldVitaVisible = false" class="btn-close">{{
            $t("UI.关闭")
          }}</el-button>
        </span>
      </template>
    </el-dialog>
    <dialogImport ref="uploadExcel" v-model:visible="importVisible" @submitImport="submitImport"></dialogImport>
  </div>
</template>
<script>
import dialogImport from "../../../components/common/dialogImport.vue";
import MoldList from "./MoldList.vue";
export default {
  name: "Mold",
  data() {
    return {
      suffix: 'Mold:Mold:',
      edit_loading: false,
      MoldRunningStatus: [],
      MoldCheckInOutData: [],
      MoldRepairOrderData: [],
      MoldMaintenanceRecordData: [],
      MoldUsedRecordData: [],
      dialogMoldVitaVisible: false,
      importType: "",
      importVisible: false,
      file: "",
      ruleForm: {
        MoldCode: [
          { required: true, message: this.$t('UI.请填写编码'), trigger: "change" }
        ],
        MoldName: [
          { required: true, message: this.$t('UI.请填写名称'), trigger: "change" }
        ],
        MfdDate: [
          { required: true, message: this.$t('UI.请填写生产日期'), trigger: "change" }
        ]
      },
      MoldProduct: [],
      modeActive1: "first",
      activeProduct: "0",
      Cavity: [],
      formData: {},
      ImageUrl: "",
      canEdit: true,
      modeActive: "first",
      dialogAddVisible: false,
      UnitGroupList: [],
      SetUnitList: [],
      MoldClassCodeForm: {},
      MoldClassNameForm: {},
      MoldUnitGroupForm: {},
      MoldMainUnitForm: {},
      MoldStockUnitForm: {},
      dialogSettingVisible: false,
      optionData0: [
        {
          label: this.$t('UI.编码'),
          value: "MoldCode"
        },
        {
          label: this.$t('UI.名称'),
          value: "MoldName"
        }
      ],
      activeName: "0",
      activeName1: "",
      searchData: {
        optionValue: "MoldCode", //默认显示的下拉
        PageIndex: 1,
        PageSize: 20
      },
      InventoryList: [],
      loadingAdd: false,
      oldCavityCount: 0,//编辑的时候，原来的CavityCount
      oldUsefulCavityCount: 0,//编辑的时候，原来的UsefulCavityCount
      oldMoldProduct: [],//编辑的时候，原来的MoldProduct
      oldCavity: [],//编辑的时候，原来的Cavity
      CopyMoldId: 0
    };
  },
  created() { },
  computed: {
    disabledBool() {
      if (
        this.$refs.moldlist1.tableData.length > 0 ||
        this.$refs.moldlist2.tableData.length > 0
      ) {
        return true;
      } else {
        return false;
      }
    },
  },

  mounted() {

    this.InitUnitGroup();
    this.InitInventoryList();
    this.$bus.$on('refreshAllInventory', e => {
      this.InitInventoryList();
    })
  },
  components: { MoldList, dialogImport },
  methods: {

    setMoldId(CopyMoldId) {
      this.CopyMoldId = CopyMoldId;
    },
    rowStyle: function ({ row, rowIndex }) {
      if (rowIndex == 0) {
        return 'background:#f0f9eb'
      }
    },
    //模具履历
    handleMoldVita(index, row) {
      this.activeName1 = 'moldRunningStatus';
      this.GetMoldRunningStatus(row.MoldId);
      // this.GetMoldCheckInOut(row.MoldId);
      this.GetMoldMaintenanceRecord(row.MoldId);
      this.GetMoldRepairOrder(row.MoldId);
      // this.GetMoldUsedRecord(row.MoldId);
      this.dialogMoldVitaVisible = true;
    },
    GetMoldRunningStatus: function (MoldId) {
      var doc = this;
      var url = '/api/MoldRunningStatus/GetSortedList';
      var sortFilter = {};
      var filter = [{ FieldName: 'MoldId', Value: MoldId, Operator: 'Equals' }];
      sortFilter.Sortings = { ["ChangedTime"]: "DESC" };
      sortFilter.filterConditions = filter;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.MoldRunningStatus = JSON.parse(res.data);
        }
      });
    },
    GetMoldCheckInOut: function (MoldId) {
      var doc = this;
      var url = '/api/Mold/GetMoldCheckInOutRecordById?id=' + MoldId;
      this.$http.get(url, "").then(res => {
        if (res.status == 200) {
          doc.MoldCheckInOutData = JSON.parse(res.data);
        }
      });
    },
    GetMoldRepairOrder: function (MoldId) {
      var doc = this;
      var sortFilter = {};
      sortFilter.Sortings = { ["OrderDate"]: "DESC" };
      var filters = [];
      filters.push({ FieldName: 'MoldId', Value: MoldId, Operator: 'Equals' });
      filters.push({ FieldName: 'OrderStatus', Value: '200', Operator: 'Equals' });
      sortFilter.filterConditions = filters;
      var url = '/api/MoldRepairOrder/GetSortedList';
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.MoldRepairOrderData = JSON.parse(res.data);
        }
      });
    },
    GetMoldMaintenanceRecord: function (MoldId) {
      var doc = this;
      var sortFilter = {};
      sortFilter.Sortings = { ["RecordDate"]: "DESC" };
      var filters = [];
      filters.push({ FieldName: 'MoldId', Value: MoldId, Operator: 'Equals' });
      sortFilter.filterConditions = filters;
      var url = '/api/MoldMaintenanceRecord/GetSortedList';
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.MoldMaintenanceRecordData = JSON.parse(res.data);
        }
      });
      // var url = '/api/Mold/GetMoldMaintenanceRecordById?id=' + MoldId;
      // this.$http.get(url, "").then(res => {
      //   if (res.status == 200) {
      //     doc.MoldMaintenanceRecordData = JSON.parse(res.data);
      //   }
      // });
    },
    GetMoldUsedRecord: function (MoldId) {
      var doc = this;
      var sortFilter = {};
      sortFilter.Sortings = { ["StartDate"]: "DESC" };
      var filters = [];
      filters.push({ FieldName: 'MoldId', Value: MoldId, Operator: 'Equals' });
      sortFilter.filterConditions = filters;
      var url = '/api/Mold/GetMoldUsedRecordSortedList';
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.MoldUsedRecordData = JSON.parse(res.data);
        }
      });
    },
    //全选
    SelCheck() {
      if (this.activeName == "0") {
        this.$refs.moldlist1.SelCheck()
      } else {
        this.$refs.moldlist2.SelCheck()
      }
    },
    //打印
    print() {
      if (this.activeName == "0") {
        this.$refs.moldlist1.print()
      } else {
        this.$refs.moldlist2.print()
      }
    },
    refreshSearch() {
      let v1 = this.searchData.optionValue;
      let v2 = this.$refs.newOptionInput1.inputSearch;
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.$refs.moldlist1.searchData = JSON.parse(JSON.stringify(this.searchData));
      this.$refs.moldlist2.searchData = JSON.parse(JSON.stringify(this.searchData));
      this.$refs.moldlist1.searchData.PageIndex = 1;
      this.$refs.moldlist2.searchData.PageIndex = 1;
      this.$refs.moldlist1.getData();
      this.$refs.moldlist2.getData();
    },
    //触发搜索
    toSearch(v1, v2) {
      this.optionData0.forEach(item => {
        this.searchData[item.value] = "";
      });
      this.searchData[v1] = v2;
      this.searchData.PageIndex = 1;
      this.$refs.moldlist1.searchData = JSON.parse(JSON.stringify(this.searchData));
      this.$refs.moldlist2.searchData = JSON.parse(JSON.stringify(this.searchData));
      this.$refs.moldlist1.getData();
      this.$refs.moldlist2.getData();
    },
    getData() { },
    //单位组
    InitUnitGroup: function () {
      var doc = this;
      var url = "/api/MasterData/GetUnitGroupList";
      var filter = {};
      this.$http.post(url, JSON.stringify(filter)).then(res => {
        if (res.status == 200) {
          doc.UnitGroupList = JSON.parse(res.data);
        }
      });
    },
    InitInventoryList: function () {
      var doc = this;
      var url = "/api/MasterData/GetInventoryList";
      var filter = [];
      filter.push({ FieldName: "IsSelf", Value: true, Operator: "Equals" });
      this.$http.post(url, JSON.stringify(filter)).then(res => {
        if (res.status == 200) {
          doc.InventoryList = JSON.parse(res.data);
        }
      });
    },
    SelectSettingUnitGroup: function (UnitGroupId) {
      var doc = this;
      doc.MoldMainUnitForm.KeyValue = "";
      doc.MoldStockUnitForm.KeyValue = "";
      if (UnitGroupId == "") {
        doc.SetUnitList = [];
      } else {
        doc.InitSetUnit(UnitGroupId);
      }
    },
    InitSetUnit: function (UnitGroupId) {
      var doc = this;
      var url = "/api/MasterData/GetUnitList";
      var filter = {};
      var json = [];
      json.push({
        FieldName: "UnitGroupId",
        Value: UnitGroupId,
        Operator: "Equals"
      });
      filter.filterConditions = json;
      this.$http.post(url, JSON.stringify(filter)).then(res => {
        if (res.status == 200) {
          doc.SetUnitList = JSON.parse(res.data);
        }
      });
    },
    //初始化设置

    addSetting() {
      var doc = this;
      doc.dialogSettingVisible = true;
      var url = "/api/SystemSetting/GetList";
      var filter = [];
      filter.push({ FieldName: "KeyType", Value: "Mold", Operator: "Equals" });
      this.$http.post(url, JSON.stringify(filter)).then(res => {
        if (res.status == 200) {
          var result = JSON.parse(res.data);
          if (result.length == 0) {
            doc.MoldClassCodeForm = {
              KeyType: "Mold",
              KeyName: "MoldClassCode",
              KeyValue: "",
              Description: ""
            };
            doc.MoldClassNameForm = {
              KeyType: "Mold",
              KeyName: "MoldClassName",
              KeyValue: "",
              Description: ""
            };
            doc.MoldUnitGroupForm = {
              KeyType: "Mold",
              KeyName: "MoldUnitGroup",
              KeyValue: "",
              Description: ""
            };
            doc.MoldMainUnitForm = {
              KeyType: "Mold",
              KeyName: "MoldMainUnit",
              KeyValue: "",
              Description: ""
            };
            doc.MoldStockUnitForm = {
              KeyType: "Mold",
              KeyName: "MoldStockUnit",
              KeyValue: "",
              Description: ""
            };
          } else {
            for (let i = 0; i < result.length; i++) {
              if (result[i].KeyName == "MoldClassCode") {
                doc.MoldClassCodeForm = result[i];
              }
              if (result[i].KeyName == "MoldClassName") {
                doc.MoldClassNameForm = result[i];
              }
              if (result[i].KeyName == "MoldUnitGroup") {
                doc.MoldUnitGroupForm = result[i];
                doc.MoldUnitGroupForm.KeyValue = parseInt(
                  doc.MoldUnitGroupForm.KeyValue
                );
                doc.SelectSettingUnitGroup(doc.MoldUnitGroupForm.KeyValue);
              }
              if (result[i].KeyName == "MoldMainUnit") {
                doc.MoldMainUnitForm = result[i];
                doc.MoldMainUnitForm.KeyValue = parseInt(
                  doc.MoldMainUnitForm.KeyValue
                );
              }
              if (result[i].KeyName == "MoldStockUnit") {
                doc.MoldStockUnitForm = result[i];
                doc.MoldStockUnitForm.KeyValue = parseInt(
                  doc.MoldStockUnitForm.KeyValue
                );
              }
            }
          }
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    // 保存初始化设置
    addSettingSubmit() {
      var doc = this;
      var json = [];
      json.push(doc.MoldClassCodeForm);
      json.push(doc.MoldClassNameForm);
      json.push(doc.MoldUnitGroupForm);
      json.push(doc.MoldMainUnitForm);
      json.push(doc.MoldStockUnitForm);
      var url = "/api/SystemSetting/CreateList";
      this.$http.post(url, JSON.stringify(json)).then(res => {
        if (res.status == 200) {
          doc.$message.success(doc.$t("UI.保存成功"));
          doc.dialogSettingVisible = false;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },

    changeCavityCount() {
      this.formData.UsefulCavityCount = this.formData.CavityCount;
      this.changeUsefulCavityCount();
    },
    changeUsefulCavityCount() {
      if (this.formData.UsefulCavityCount > this.formData.CavityCount) {
        this.$nextTick(function () {
          this.formData.UsefulCavityCount = this.formData.CavityCount
          this.activeProduct = "0";
          if (this.Cavity.length > this.formData.UsefulCavityCount) {
            this.Cavity.splice(this.formData.UsefulCavityCount, this.Cavity.length);
          }
          for (let i = 0; i < this.formData.UsefulCavityCount; i++) {
            if (i >= this.Cavity.length) {
              var d = {
                MoldProduct: []
              };
              this.Cavity.push(d);
            }
          }
        })
      } else {
        this.activeProduct = "0";
        if (this.Cavity.length > this.formData.UsefulCavityCount) {
          this.Cavity.splice(this.formData.UsefulCavityCount, this.Cavity.length);
        }
        for (let i = 0; i < this.formData.UsefulCavityCount; i++) {
          if (i >= this.Cavity.length) {
            var d = {
              MoldProduct: []
            };
            this.Cavity.push(d);
          }
        }
      }

    },
    chooseStandStep() {
      if (this.formData.MoldId) {
        if ((this.formData.MoldType == 1 && this.modeActive == 'first') || (this.formData.MoldType == 2 && this.modeActive == 'second')) {
          this.formData.CavityCount = this.oldCavityCount
          this.formData.UsefulCavityCount = this.oldUsefulCavityCount
          this.MoldProduct = this.oldMoldProduct
          this.Cavity = this.oldCavity
        } else {
          this.formData.CavityCount = 0;
          this.formData.UsefulCavityCount = 0;
          this.MoldProduct = [];
          this.Cavity = [];
        }
      } else {
        this.formData.CavityCount = 0;
        this.formData.UsefulCavityCount = 0;
        this.MoldProduct = [];
        this.Cavity = [];
      }

    },
    handleAdd() {
      this.deleteImgs = [];
      this.file = "";
      this.ImageUrl = "";
      this.canEdit = true;
      this.dialogAddVisible = true;
      this.MoldProduct = [];
      this.Cavity = [];
      this.modeActive = "first";
      this.$nextTick(function () {
        this.$refs.form.resetFields();
      });
      this.formData = {}
      this.formData.CavityCount = 0
      this.formData.UsefulCavityCount = 0;
      this.formData.Manufacturer = "";
      this.formData.MoldExternalCode = "";
      this.formData.MoldMaterial = "";
      this.formData.MoldKernelMaterial = ""
      this.formData.SuitMachine = "";
      this.formData.WearingParts = "";
      this.formData.Memo = "";
      console.log(this.formData)
      this.oldCavityCount = 0
      this.oldUsefulCavityCount = 0
      this.oldMoldProduct = []
      this.oldCavity = []
      let doc = this
      if (this.CopyMoldId) {//复制模具
        doc.loadingAdd = true;
        var url = "/api/Mold/GetById";
        this.$http.get(url, { id: this.CopyMoldId }).then(res => {
          this.CopyMoldId = 0
          doc.loadingAdd = false;
          if (res.status == 200) {
            doc.formData = JSON.parse(res.data);
            console.log(JSON.parse(res.data))
            delete doc.formData.MoldId
            doc.formData.MoldCode = JSON.parse(res.data).MoldCode + "-COPY";
            doc.formData.MoldName = JSON.parse(res.data).MoldName + "-COPY";
            this.oldCavityCount = JSON.parse(res.data).CavityCount
            this.oldUsefulCavityCount = JSON.parse(res.data).UsefulCavityCount
            if (doc.formData.MoldType == "1") {
              doc.modeActive = "first";
              var products = [];
              doc.formData.MoldProduct.forEach(item => {
                if (products.indexOf(item.ProductId) == -1) {
                  products.push(item.ProductId);
                  doc.MoldProduct.push(item);
                }
              });
              doc.MoldProduct.forEach((item, index) => {
                var Inventory = doc.InventoryList.filter(function (a) {
                  return a.InventoryId == item.ProductId;
                });
                item.InventoryName =
                  Inventory.length > 0 ? Inventory[0].InventoryName : "";
              });
              doc.oldMoldProduct = doc.MoldProduct
              doc.changeUsefulCavityCount();
            }
            if (doc.formData.MoldType == "2") {
              doc.modeActive = "second";
              for (let i = 0; i < doc.formData.UsefulCavityCount; i++) {
                var MoldProduct = doc.formData.MoldProduct.filter(function (
                  a
                ) {
                  return a.CavityCode == i + 1;
                });
                MoldProduct.forEach((item, index) => {
                  var Inventory = doc.InventoryList.filter(function (a) {
                    return a.InventoryId == item.ProductId;
                  });
                  item.InventoryCode =
                    Inventory.length > 0 ? Inventory[0].InventoryCode : "";
                  item.InventoryName =
                    Inventory.length > 0 ? Inventory[0].InventoryName : "";
                  item.list = doc.InventoryList.filter(item1 => {
                    return (
                      item1.InventoryCode.toLowerCase().indexOf(
                        item.InventoryCode.toLowerCase()
                      ) > -1
                    );
                  });
                  //doc.remoteMethod(Inventory[0].InventoryCode, index)
                });
                var detail = {
                  MoldProduct: MoldProduct
                };
                doc.Cavity.push(detail);
              }
              doc.oldCavity = doc.Cavity
            }
            if (doc.formData.MoldImage.length > 0) {
              doc.formData.OperationImageContent =
                doc.formData.MoldImage[0].OriginalImage;
              doc.ImageUrl =
                doc.$store.state.baseFileURL + doc.formData.MoldImage[0].OriginalImage.replace("/Upload/Attachment", "Files");
            } else {
              doc.ImageUrl = ""
              doc.formData.OperationImageContent = "";
            }
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });

      }
    },
    addSDetail: function () {
      var d = {
        ProductId: "",
        CavityCode: "",
        CavityCount: "",
        list: []
      };
      this.MoldProduct.push(d);
    },
    handleSDelete(index, r) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.MoldProduct.splice(index, 1);
      });
    },
    //单产品模具选产品
    SelectSInventory: function (data, index) {
      var Inventory = this.InventoryList.filter(function (a) {
        return a.InventoryId == data;
      });
      if (Inventory.length > 0) {
        this.MoldProduct[index].InventoryName = Inventory[0].InventoryName;
        this.MoldProduct[index].ProductId = Inventory[0].InventoryId;
        this.MoldProduct[index].InventoryCode = Inventory[0].InventoryCode;
      } else {
        this.MoldProduct[index].InventoryName = "";
      }
    },
    //多产品模具选产品
    SelectInventory: function (data, index) {
      for (
        let j = 0;
        j < this.Cavity[this.activeProduct].MoldProduct.length;
        j++
      ) {
        if (
          this.Cavity[this.activeProduct].MoldProduct[j].ProductId == data &&
          index != j
        ) {
          this.$message.warning(this.$t('UI.同一穴不能选择已选择的产品，请重新选择'));
          this.Cavity[this.activeProduct].MoldProduct[index].ProductId = "";
          return false;
        }
      }
      var Inventory = this.InventoryList.filter(function (a) {
        return a.InventoryId == data;
      });
      if (Inventory.length > 0) {
        this.Cavity[this.activeProduct].MoldProduct[index].InventoryName =
          Inventory[0].InventoryName;
        this.Cavity[this.activeProduct].MoldProduct[index].ProductId =
          Inventory[0].InventoryId;
        this.Cavity[this.activeProduct].MoldProduct[index].InventoryCode =
          Inventory[0].InventoryCode;
      } else {
        this.Cavity[this.activeProduct].MoldProduct[index].InventoryName = "";
      }
    },

    guid() {
      return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (
        c
      ) {
        var r = (Math.random() * 16) | 0,
          v = c == "x" ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      });
    },

    beforeUpload(file) {
      const ispng = file.type == "image/png";
      const isjpg = file.type == "image/jpg";
      const isjpeg = file.type == "image/jpeg";
      const isicon = file.type == "image/x-icon";
      const isLt2M = file.size / 1024 / 1024 < 2;
      if (!ispng && !isjpg && !isjpeg && !isicon) {
        this.ImageUrl = "";
        this.file = "";
        this.$message.warning(this.$t("UI.上传图片格式必须为png,jpg,icon,bmp!"));
        return false;
      }
      if (!isLt2M) {
        this.ImageUrl = "";
        this.file = "";
        this.$message.warning(this.$t("UI.上传图片大小不能超过 2MB!"));
        return false;
      }
      return true;
    },
    //上传图片
    onChange(file, fileList) {
      this.ImageUrl = URL.createObjectURL(file.raw);
      this.file = file;
    },

    // 提交的时候上传图片
    submitUpload(file) {
      return new Promise((resolve, reject) => {
        this.$uploadAttachment(file, "mold").then(res => {
          resolve(res)
        }).catch(() => {
          this.$message.error(this.$t('UI.上传失败，请重新上传'));
          reject()
        })
      });
    },
    //删除图片
    handleRemove() {
      // if (
      //   this.formData.MoldId &&
      //   this.ImageUrl ==
      //   this.$store.state.baseFileURL + this.formData.OperationImageContent.replace("/Upload/Attachment", "Files")
      // ) {
      //   this.deleteImgs = [this.formData.OperationImageContent.replace("/Upload/Attachment", "Files")];
      // }
      this.file = "";
      this.ImageUrl = "";
      this.formData.OperationImageContent = "";
      this.formData.MoldImage = [];
    },

    addDetail: function () {
      var d = {
        ProductId: "",
        CavityCode: "1",
        CavityCount: "",
        list: []
      };
      this.Cavity[this.activeProduct].MoldProduct.push(d);
    },
    handleDelete(index, r) {
      var doc = this;
      doc.$confirmMsg(function () {
        doc.Cavity[doc.activeProduct].MoldProduct.splice(index, 1);
      });
    },
    handleEdit(index, row) {
      this.deleteImgs = [];
      this.canEdit = true;
      this.getById(row);
    },
    handleShow(index, row) {
      this.deleteImgs = [];
      this.canEdit = false;
      this.getById(row);
    },
    getById(row) {
      var doc = this;
      doc.dialogAddVisible = true;
      doc.loadingAdd = true;
      doc.file = "";
      doc.ImageUrl = "";
      doc.MoldProduct = [];
      doc.Cavity = [];
      this.oldMoldProduct = []
      this.oldCavity = []
      this.activeProduct = "0"
      if (row.MoldType == "1" || row.MoldType == "2") {
        var url = "/api/Mold/GetById";
        this.$http.get(url, { id: row.MoldId }).then(res => {
          doc.loadingAdd = false;
          if (res.status == 200) {
            doc.formData = JSON.parse(res.data);
            this.oldCavityCount = JSON.parse(res.data).CavityCount
            this.oldUsefulCavityCount = JSON.parse(res.data).UsefulCavityCount
            doc.formData.MoldProduct = doc.formData.MoldProduct
            if (doc.formData.MoldType == "1") {
              doc.modeActive = "first";
              var products = [];
              doc.formData.MoldProduct.forEach(item => {
                if (products.indexOf(item.ProductId) == -1) {
                  products.push(item.ProductId);
                  doc.MoldProduct.push(item);
                }
              });
              doc.MoldProduct.forEach((item, index) => {
                var Inventory = doc.InventoryList.filter(function (a) {
                  return a.InventoryId == item.ProductId;
                });
                item.InventoryName =
                  Inventory.length > 0 ? Inventory[0].InventoryName : "";
                // doc.remoteSMethod(Inventory[0].InventoryCode, index)
              });
              doc.oldMoldProduct = doc.MoldProduct
              doc.changeUsefulCavityCount();
            }
            if (doc.formData.MoldType == "2") {
              doc.modeActive = "second";
              for (let i = 0; i < doc.formData.UsefulCavityCount; i++) {
                var MoldProduct = doc.formData.MoldProduct.filter(function (
                  a
                ) {
                  return a.CavityCode == i + 1;
                });
                MoldProduct.forEach((item, index) => {
                  var Inventory = doc.InventoryList.filter(function (a) {
                    return a.InventoryId == item.ProductId;
                  });
                  item.InventoryCode =
                    Inventory.length > 0 ? Inventory[0].InventoryCode : "";
                  item.InventoryName =
                    Inventory.length > 0 ? Inventory[0].InventoryName : "";
                  item.list = doc.InventoryList.filter(item1 => {
                    return (
                      item1.InventoryCode.toLowerCase().indexOf(
                        item.InventoryCode.toLowerCase()
                      ) > -1
                    );
                  });
                  //doc.remoteMethod(Inventory[0].InventoryCode, index)
                });
                var detail = {
                  MoldProduct: MoldProduct
                };
                doc.Cavity.push(detail);
              }
              doc.oldCavity = doc.Cavity
            }
            if (doc.formData.MoldImage.length > 0) {
              doc.formData.OperationImageContent =
                doc.formData.MoldImage[0].OriginalImage;
              doc.ImageUrl =
                doc.$store.state.baseFileURL + doc.formData.MoldImage[0].OriginalImage.replace("/Upload/Attachment", "Files");
            } else {
              doc.ImageUrl = ""
              doc.formData.OperationImageContent = "";
            }
            //doc.GetMoldRunningStatus();
            //doc.GetMoldCheckInOut();
          } else {
            doc.$message.error(doc.resMessage(res));
          }
        });
      }
    },
    //提交
    saveSubmit() {
      var doc = this;
      let MoldProduct = [];
      this.$refs["form"].validate(valid => {
        if (!valid) {
          return;
        }
        if (
          this.formData.CavityCount == undefined ||
          this.formData.CavityCount == 0
        ) {
          doc.$message.warning(this.$t('UI.穴数必须大于0'));
          return;
        }
        if (
          this.formData.UsefulCavityCount == undefined ||
          this.formData.UsefulCavityCount == 0
        ) {
          doc.$message.warning(this.$t('UI.有用穴数必须大于0'));
          return;
        }
        if (doc.modeActive == "first") {
          doc.formData.MoldType = "1";

          if (this.MoldProduct.length < 1) {
            doc.$message.warning(this.$t('UI.请至少增加一个产品'));
            return;
          }
          for (let i = 0; i < this.MoldProduct.length; i++) {
            if (this.MoldProduct[i].ProductId == "") {
              doc.$message.warning(this.$t('UI.请选择产品列表第') + (i + 1) + this.$t('UI.行产品'));
              return;
            }
          }
          MoldProduct = [];
          this.MoldProduct.forEach(item => {
            for (var i = 0; i < this.formData.UsefulCavityCount; i++) {
              var detail = {
                ProductId: item.ProductId,
                CavityCode: i + 1,
                CavityCount: 1
              };
              MoldProduct.push(detail);
            }
          });
        }

        if (doc.modeActive == "second") {
          doc.formData.MoldType = "2";
          for (let i = 0; i < this.Cavity.length; i++) {
            if (this.Cavity[i].MoldProduct.length == 0) {
              doc.$message.warning(this.$t('UI.请为第') + (i + 1) + this.$t('UI.穴添加产品'));
              return;
            }
            for (let j = 0; j < this.Cavity[i].MoldProduct.length; j++) {
              if (
                this.Cavity[i].MoldProduct[j].ProductId == "" ||
                this.Cavity[i].MoldProduct[j].ProductId == undefined
              ) {
                doc.$message.warning(
                  this.$t('UI.第') + (i + 1) + this.$t('UI.穴产品列表第') + (j + 1) + this.$t('UI.行请选择产品')
                );
                return;
              }
            }
          }
          MoldProduct = [];
          this.Cavity.forEach((item, index) => {
            item.MoldProduct.forEach((item1, index1) => {
              var detail = {
                ProductId: item1.ProductId,
                CavityCode: index + 1,
                CavityCount: 1
              };
              MoldProduct.push(detail);
            });
          });
        }

        doc.formData.MoldProduct = MoldProduct;
        if (this.formData.MoldId) {
          //编辑
          if (doc.file != "") {
            doc.submitUpload(doc.file).then(r => {
              if (r) {
                var images = [];
                var imgJson = {};
                imgJson.OriginalImage = r;
                imgJson.IsDefault = true;
                images.push(imgJson);
                doc.formData.MoldImage = images;
              } else {
                doc.formData.MoldImage = [];
              }
              let url = "/api/Mold/Update";
              let formData = JSON.parse(JSON.stringify(doc.formData))
              formData.Depth = formData.Depth ? formData.Depth : 0
              formData.Width = formData.Width ? formData.Width : 0
              formData.Height = formData.Height ? formData.Height : 0
              formData.StandardWorkTimes = formData.StandardWorkTimes ? formData.StandardWorkTimes : 0
              formData.CurrentWorkTimes = formData.CurrentWorkTimes ? formData.CurrentWorkTimes : 0
              formData.MaintenanceIntervalTimes = formData.MaintenanceIntervalTimes ? formData.MaintenanceIntervalTimes : 0
              formData.MaintenanceIntervalDays = formData.MaintenanceIntervalDays ? formData.MaintenanceIntervalDays : 0
              formData.MaintenanceFrequencyTimes = formData.MaintenanceFrequencyTimes ? formData.MaintenanceFrequencyTimes : 0
              formData.MaintenanceFrequencyDays = formData.MaintenanceFrequencyDays ? formData.MaintenanceFrequencyDays : 0
              doc.$http.post(url, JSON.stringify(formData)).then(res => {
                if (res.status == 200) {
                  doc.$refs.moldlist1.getData();
                  doc.$refs.moldlist2.getData();
                  doc.$message.success(doc.$t("UI.保存成功"));
                  doc.dialogAddVisible = false;
                  doc.CopyMoldId = 0
                  // let urlImg = "/api/Attachment/DeleteIMSPhotos";
                  // if (this.deleteImgs.length > 0) {
                  //   doc.$httpCloud
                  //     .post(urlImg, JSON.stringify(this.deleteImgs))
                  //     .then(res => { });
                  // }
                } else {
                  doc.$message.error(doc.resMessage(res));
                  var deletelist = [];
                  if (r) {
                    deletelist.push(r);
                  }
                  // let urlImg = "/api/Attachment/DeleteIMSPhotos";
                  // doc.$httpCloud
                  //   .post(urlImg, JSON.stringify(deletelist))
                  //   .then(res => { });
                }
              });
            });
          } else {
            let url = "/api/Mold/Update";
            let formData = JSON.parse(JSON.stringify(doc.formData))
            formData.Depth = formData.Depth ? formData.Depth : 0
            formData.Width = formData.Width ? formData.Width : 0
            formData.Height = formData.Height ? formData.Height : 0
            formData.StandardWorkTimes = formData.StandardWorkTimes ? formData.StandardWorkTimes : 0
            formData.CurrentWorkTimes = formData.CurrentWorkTimes ? formData.CurrentWorkTimes : 0
            formData.MaintenanceIntervalTimes = formData.MaintenanceIntervalTimes ? formData.MaintenanceIntervalTimes : 0
            formData.MaintenanceIntervalDays = formData.MaintenanceIntervalDays ? formData.MaintenanceIntervalDays : 0
            formData.MaintenanceFrequencyTimes = formData.MaintenanceFrequencyTimes ? formData.MaintenanceFrequencyTimes : 0
            formData.MaintenanceFrequencyDays = formData.MaintenanceFrequencyDays ? formData.MaintenanceFrequencyDays : 0
            doc.$http.post(url, JSON.stringify(formData)).then(res => {
              if (res.status == 200) {
                doc.$message.success(doc.$t("UI.保存成功"));
                doc.dialogAddVisible = false;
                doc.CopyMoldId = 0

                doc.$refs.moldlist1.getData();
                doc.$refs.moldlist2.getData();
                // if (this.deleteImgs.length > 0) {
                //   let urlImg = "/api/Attachment/DeleteIMSPhotos";
                //   doc.$httpCloud
                //     .post(urlImg, JSON.stringify(this.deleteImgs))
                //     .then(res => { });
                // }
              } else {
                doc.$message.error(doc.resMessage(res));
              }
            });
          }
        } else {
          if (doc.file != "") {
            if (doc.edit_loading) {
              return
            }
            doc.edit_loading = true
            doc.submitUpload(doc.file).then(r => {
              if (r) {
                var images = [];
                var imgJson = {};
                imgJson.OriginalImage = r;
                imgJson.IsDefault = true;
                images.push(imgJson);
                doc.formData.MoldImage = images;
              } else {
                doc.formData.MoldImage = [];
              }

              let url = "/api/Mold/Create";
              let formData = JSON.parse(JSON.stringify(doc.formData))
              formData.Depth = formData.Depth ? formData.Depth : 0
              formData.Width = formData.Width ? formData.Width : 0
              formData.Height = formData.Height ? formData.Height : 0
              formData.StandardWorkTimes = formData.StandardWorkTimes ? formData.StandardWorkTimes : 0
              formData.CurrentWorkTimes = formData.CurrentWorkTimes ? formData.CurrentWorkTimes : 0
              formData.MaintenanceIntervalTimes = formData.MaintenanceIntervalTimes ? formData.MaintenanceIntervalTimes : 0
              formData.MaintenanceIntervalDays = formData.MaintenanceIntervalDays ? formData.MaintenanceIntervalDays : 0
              formData.MaintenanceFrequencyTimes = formData.MaintenanceFrequencyTimes ? formData.MaintenanceFrequencyTimes : 0
              formData.MaintenanceFrequencyDays = formData.MaintenanceFrequencyDays ? formData.MaintenanceFrequencyDays : 0
              doc.$http.post(url, JSON.stringify(formData)).then(res => {
                doc.edit_loading = false
                if (res.status == 200) {
                  doc.CopyMoldId = 0
                  doc.$message.success(doc.$t("UI.保存成功"));
                  doc.dialogAddVisible = false;
                  doc.$refs.moldlist1.searchData.PageIndex = 1;
                  doc.$refs.moldlist2.searchData.PageIndex = 1;
                  doc.$refs.moldlist1.getData();
                  doc.$refs.moldlist2.getData();
                } else {
                  doc.$message.error(doc.resMessage(res));
                  var deletelist = [];
                  if (r) {
                    deletelist.push(r);
                  }
                  // let urlImg = "/api/Attachment/DeleteIMSPhotos";
                  // doc.$httpCloud
                  //   .post(urlImg, JSON.stringify(deletelist))
                  //   .then(res => { });
                }
              }).catch(() => {

                doc.edit_loading = false
              });
            }).catch(() => {

              doc.edit_loading = false
            });
          } else {
            // doc.formData.MoldImage = [];
            let url = "/api/Mold/Create";
            if (doc.edit_loading) {
              return
            }
            doc.edit_loading = true
            let formData = JSON.parse(JSON.stringify(doc.formData))
            formData.Depth = formData.Depth ? formData.Depth : 0
            formData.Width = formData.Width ? formData.Width : 0
            formData.Height = formData.Height ? formData.Height : 0
            formData.StandardWorkTimes = formData.StandardWorkTimes ? formData.StandardWorkTimes : 0
            formData.CurrentWorkTimes = formData.CurrentWorkTimes ? formData.CurrentWorkTimes : 0
            formData.MaintenanceIntervalTimes = formData.MaintenanceIntervalTimes ? formData.MaintenanceIntervalTimes : 0
            formData.MaintenanceIntervalDays = formData.MaintenanceIntervalDays ? formData.MaintenanceIntervalDays : 0
            formData.MaintenanceFrequencyTimes = formData.MaintenanceFrequencyTimes ? formData.MaintenanceFrequencyTimes : 0
            formData.MaintenanceFrequencyDays = formData.MaintenanceFrequencyDays ? formData.MaintenanceFrequencyDays : 0
            doc.$http.post(url, JSON.stringify(formData)).then(res => {
              doc.edit_loading = false;
              if (res.status == 200) {
                doc.CopyMoldId = 0
                doc.$message.success(doc.$t("UI.保存成功"));
                doc.dialogAddVisible = false;
                doc.$refs.moldlist1.getData();
                doc.$refs.moldlist2.getData();
              } else {
                doc.$message.error(doc.resMessage(res));
              }
            }).catch(() => {

              doc.edit_loading = false;
            });
          }
        }
      });
    },
    //导入
    importExcel(type) {
      this.importType = type;
      this.importVisible = true;
    },
    exportTemplate(prameter) {
      var link = document.createElement("a");
      if (prameter == 'single') {
        link.href = this.$store.state.downloadUrl + '/SingleMold.xlsx';
        link.style = "visibility:hidden";
        link.download = this.$t('UI.单模模具') + this.$moment(Date.now()).format('YYYYMMDDHHmmss') + ".xls";
      }
      if (prameter == 'many') {
        link.href = this.$store.state.downloadUrl + '/ManyMold.xlsx';
        link.style = "visibility:hidden";
        link.download = this.$t('UI.多模模具') + this.$moment(Date.now()).format('YYYYMMDDHHmmss') + ".xls";
      }
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    formatDateExcel(numb) {
      let format = "-"
      let time = new Date((numb - 2) * 24 * 3600000 + 1)
      time.setYear(time.getFullYear() - 70)
      let year = time.getFullYear() + ''
      let month = time.getMonth() + 1 + ''
      let date = time.getDate() + ''
      if (format && format.length === 1) {
        return year + format + month + format + date
      }
      return year + (month < 10 ? '0' + month : month) + (date < 10 ? '0' + date : date)
    },
    submitImport(excelData) {
      var doc = this;
      var newExcelData = [];
      for (var i = 1; i < excelData.length; i++) {
        if (excelData[i].IsDefault == this.$t('UI.是')) {
          excelData[i].IsDefault = true;
        } else {
          excelData[i].IsDefault = false;
        }
        excelData[i].MfdDate = doc.formatDateExcel(excelData[i].MfdDate);
        newExcelData.push(excelData[i]);
      }
      var url = "";
      if (this.importType == "single") {
        url = "/api/Mold/CreateList";
      } else {
        url = "/api/Mold/CreateMultiList";
      }
      this.$http.post(url, JSON.stringify(newExcelData)).then(res => {
        if (res.status == 200) {
          doc.$message.success(this.$t('UI.导入成功'));
          doc.importVisible = false;
          if (this.importType == "single") {
            doc.$refs.moldlist1.searchData.PageIndex = 1;
            doc.$refs.moldlist1.getData();

          } else {
            doc.$refs.moldlist2.searchData.PageIndex = 1;
            doc.$refs.moldlist2.getData();
          }
        } else {
          doc.$message.error(doc.resMessage(res));
          doc.$refs.uploadExcel.clearFiles();
        }
      });
    }
  }
};
</script>
<style scoped>
>>> .el-tabs__header {
  margin: 0;
}

>>> .dialog-tabs .el-tabs__nav {
  width: 100%;
  /* background-color: var(--color-theme2); */
  /* color: #fff; */
  text-align: center;
  cursor: pointer;
}
>>> .dialog-tabs .el-tabs__item {
  position: relative;
  width: 50%;
  cursor: pointer;
}
>>> .dialog-tabs .el-tabs__item {
  /* color: #fff; */
}
>>> .dialog-tabs .is-active {
  background-color: var(--color-theme2);
  color: #fff;
}

>>> .upload-img {
  width: 210px;
}
>>> .upload-img:hover .upload-delete {
  display: inline-flex;
}
>>> .upload-img .upload-delete {
  display: none;
  background: rgba(0, 0, 0, 0.5);
  z-index: 10;
  width: 210px;
  height: 210px;
  top: 1px;
  left: 1px;
  position: absolute;
  border-radius: 6px;
  text-align: center;
  align-content: center;
}
>>> .upload-img .upload-delete i {
  font-size: 25px;
  cursor: pointer;
  color: #fff;
  margin: auto;
  height: 25px;
}

>>> .avatar-uploader .el-upload {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  width: 210px;
  height: 210px;
  display: flex;
  align-items: center;
  justify-content: center;
}

>>> .avatar-uploader .el-upload:hover {
  border-color: var(--color-theme2);
}

>>> .avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 210px;
  height: 210px;
  line-height: 210px;
  text-align: center;
}

>>> .avatar {
  /*width: 178px;
        height: 178px;*/
  width: 100%;
  display: block;
}
</style>
