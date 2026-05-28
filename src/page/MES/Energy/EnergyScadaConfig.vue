<template>
  <div style="position:relative;width:100%;height:100%" v-dialogDrag :style="{ '--form-red-msg': JSON.stringify($t('UI.不存在该点位')) }">
    <!-- class="container" -->
    <div style="position:relative;width:100%;height:100%">
      <div class="all">
        <div class="crumbs">
          <el-breadcrumb :separator-icon="ArrowRight">
            <el-breadcrumb-item>{{ $t('UI.监控绘制') }}</el-breadcrumb-item>
            <!-- <el-breadcrumb-item :to="{ path: '/EnergyScada' }">监控绘制</el-breadcrumb-item> -->
            <el-breadcrumb-item>
              {{ formData.FrameName }}
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div style="position:absolute;right:0;top:0;display:flex">
          <!-- <div v-show="leftChecked==$t('UI.组态')" style="right:20px;font-size:13px;color:#333;display:flex;align-items:center;height:30px;bottom:0;cursor:pointer" @click=" clickExcel">
            
          </div> -->

          <el-upload ref="uploadExcel" class="uploadExcel" action="" accept=".json" :file-list="fileListImport" :on-change="changeFile" :limit="1" :show-file-list="false" :before-upload="beforeUploadFile" :auto-upload="false" style="display:none">
          </el-upload>
          <el-button @click="handleCommand('fanHui')">{{ $t('UI.返回') }}</el-button>
          <el-button @click="handleCommand('daKai')">{{ $t('UI.打开') }}</el-button>
          <el-button @click="handleCommand('daochu')">{{ $t('UI.导出') }}</el-button>
          <el-button @click="handleCommand('baoCun')">{{ $t('UI.保存') }}</el-button>
          <el-button @click="handleCommand('yunXing')">{{ $t('UI.运行') }}</el-button>
          <el-button @click="handleCommand('cheXiao')">{{ $t('UI.撤销') }}</el-button>
          <el-button @click="handleCommand('huiFu')">{{ $t('UI.恢复') }}</el-button>
          <el-button v-show="leftChecked==$t('UI.组态')" @click="clickExcel">{{ $t('UI.快速绑定') }}</el-button>
          <div style="padding:0 10px">|</div>
          <div style="right:280px;font-size:12px;color:#333;display:flex;align-items:center;height:30px;bottom:0;">
            <i class="zt-icon-shizhong ztIconfont" style="font-weight:bold"></i>
            <span style="margin-left:2px;text-decoration: underline;">{{isSaving==1?$t('UI.保存中..'):isSaving==2?$t('UI.已保存'):isSaving==3?$t('UI.保存失败'):''}}</span>
          </div>

        </div>
        <div class="header-container" v-if="false">
          <div class="logo-left" style="cursor:pointer;" @click="toBack">
            <!-- <img src="../../../assets/img/logo_title.png" alt="" style="width:177px;height:auto"> -->
            <!-- <img src="../../../assets/img/logo3.png" alt="" width="50" height="50">
        <img src="../../../assets/img/logo-jiuku.png" alt="" height="36"> -->

            <!-- <img src="../../../assets/img/prettech-logo.png" alt="" width="80" style="margin-right:4px"> -->
            <el-image class="logo" fit="contain" :src="$getPathByServerPath(EnterpriseLogo)" style="width:66px;height:66px;margin-left:10px">
              <template #error>
                <div class="image-slot">
                  <el-image fit="contain" :src="require('../../../assets/img/logo3.png')"></el-image>
                </div>
              </template>
            </el-image>
            <!-- <span style="margin:0 8px;color:#999;font-size:22px">|</span> -->
            <span style="font-weight:bold;font-size:20px;margin-left:10px">{{ $t('UI.能源SCADA') }}</span>
            <!-- <img src="../../../assets/img/logo-jiuku.png" alt="" height="30"> -->
          </div>
          <div class="menu-down-container">
            <el-dropdown @command="handleCommand" class="menu-down" popper-class="popper-menu" trigger="click">
              <span class="el-dropdown-link">{{ $t('UI.文件') }}</span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="daKai">
                    <el-upload ref="uploadExcel" class="uploadExcel" action="" accept=".json" :file-list="fileListImport" :on-change="changeFile" :limit="1" :show-file-list="false" :before-upload="beforeUploadFile" :auto-upload="false" style="display:none">
                    </el-upload>{{ $t('UI.打开') }}</el-dropdown-item>
                  <el-dropdown-item command="daochu">{{ $t('UI.导出') }}</el-dropdown-item>
                  <el-dropdown-item command="baoCun">{{ $t('UI.保存') }}<span class="popper-item-more">Ctrl+S</span></el-dropdown-item>
                  <el-dropdown-item command="yunXing">{{ $t('UI.运行') }}</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
            <el-dropdown @command="handleCommand" class="menu-down" popper-class="popper-menu">
              <span class="el-dropdown-link">{{ $t('UI.编辑') }}</span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="cheXiao">{{ $t('UI.撤销') }}<span class="popper-item-more">Ctrl+Z</span></el-dropdown-item>
                  <el-dropdown-item command="huiFu">{{ $t('UI.恢复') }}<span class="popper-item-more">Ctrl+Y</span></el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
            <!-- <div class="menu-down" style="  padding: 6px 10px;">帮助</div> -->
            <!-- <el-dropdown @command="handleCommand" class="menu-down" popper-class="popper-menu">
          <span class="el-dropdown-link">
            帮助
          </span>
        </el-dropdown> -->
          </div>
          <div style="position:absolute;right:280px;font-size:12px;color:#333;display:flex;align-items:center;height:30px;bottom:0;">
            <i class="zt-icon-shizhong ztIconfont" style="font-weight:bold"></i>
            <span style="margin-left:2px;text-decoration: underline;">{{isSaving==1?$t('UI.保存中..'):isSaving==2?$t('UI.已保存'):isSaving==3?$t('UI.保存失败'):''}}</span>
          </div>

          <div v-show="leftChecked==$t('UI.组态')" style="position:absolute;right:20px;font-size:13px;color:#333;display:flex;align-items:center;height:30px;bottom:0;cursor:pointer" @click=" clickExcel">{{ $t('UI.快速绑定') }}</div>
          <!-- <div class="logo-right"><img src="../../../assets/img/prettech-logo.png" /> </div> -->
        </div>
        <div class="content-container">
          <div class="left-container">
            <div :class="leftChecked==$t('UI.形状')?'left-item left-item-checked':'left-item'" @click="changeLeftType($t('UI.形状'))">
              <i class="zt-icon-line-shapexingzhuanggongju-01 ztIconfont"></i>
              <div class="left-item-name">{{ $t('UI.形状') }}</div>
            </div>
            <div :class="leftChecked==$t('UI.组态')?'left-item left-item-checked':'left-item'" @click="changeLeftType($t('UI.组态'))">
              <i class="zt-icon-combination ztIconfont"></i>
              <div class="left-item-name">{{ $t('UI.组态') }}</div>
            </div>
            <div :class="leftChecked==$t('UI.产品')?'left-item left-item-checked':'left-item'" @click="changeLeftType($t('UI.产品'))">
              <i class="zt-icon-chanpinku ztIconfont"></i>
              <div class="left-item-name">{{ $t('UI.产品') }}</div>
            </div>
            <div :class="leftChecked==$t('UI.通用')?'left-item left-item-checked':'left-item'" @click="changeLeftType($t('UI.通用'))">
              <i class="zt-icon-jiance-baogaotongyong ztIconfont"></i>
              <div class="left-item-name">{{ $t('UI.通用') }}</div>
            </div>
          </div>
          <div class="left-more-container">
            <div class="left-search">
              <el-input v-model="searchLeftValue" class="w-50 m-2" :placeholder="$t('UI.搜索')" clearable @keyup.enter="toSearchLeft" @change="changeSearchInput">
              </el-input>
              <el-icon :size='16' class="left-search-icon" @click="toSearchLeft">
                <Search />
              </el-icon>
            </div>
            <div class="left-detail-container" v-show="notSearch">
              <div class="left-detail-item" v-for="(item0,index0) in leftList" :key="index0">
                <div>
                  <div class="left-detail-head" @click="item0.hiddenItem=!item0.hiddenItem">
                    {{item0.categoryB}}
                    <el-icon class="left-detail-icon" :size="16">
                      <CaretBottom v-show="!item0.hiddenItem" />
                      <CaretRight v-show="item0.hiddenItem" />
                    </el-icon>
                  </div>
                  <div class="left-detail-item-container" :style="{height:item0.hiddenItem?'0':getHeight(item0.list,89,3)}">
                    <el-popover :disabled="false" placement="right" title="" trigger="hover" content="" v-for="(item1,index1) in item0.list" :key="index1" :offset="offsetPopover(index1)">
                      <div class="left-img-popover">
                        <el-image style="width: 100px; height: 100px" :src="item1.data.attributes.imgIcon" fit="contain" />
                        <div>{{item1.data.attributes.name}}</div>
                      </div>
                      <template #reference>
                        <div class="left-detail-item-img" draggable="true" @drag="menuDrag(item1.data.attributes.type)">
                          <el-image style="width: 50px; height: 50px" :src="item1.data.attributes.imgIcon" fit="contain"></el-image>
                          <div class="left-detail-item-img-name">{{item1.data.attributes.name}}</div>
                        </div>
                      </template>
                    </el-popover>
                  </div>
                </div>

              </div>

            </div>
            <!-- 搜索结果 -->
            <div class="left-detail-container" v-show="!notSearch">
              <div class="left-detail-item">
                <div class="left-detail-item-container" v-if="leftSearchList.length>0">
                  <el-popover :disabled="false" placement="right" title="" trigger="hover" content="" v-for="(item0,index0) in leftSearchList" :key="index0" :offset="offsetPopover(index0)">
                    <div class="left-img-popover">
                      <el-image style="width: 100px; height: 100px" :src="item0.data.attributes.imgIcon" fit="contain" />
                      <div>{{item0.data.attributes.name}}</div>
                    </div>
                    <template #reference>
                      <div class="left-detail-item-img" draggable="true" @drag="menuDrag(item0.data.attributes.type)">
                        <el-image style="width: 50px; height: 50px" :src="item0.data.attributes.imgIcon" fit="contain"></el-image>
                        <div class="left-detail-item-img-name">{{item0.data.attributes.name}}</div>
                      </div>
                    </template>
                  </el-popover>
                </div>
                <div v-else style="text-align:center;font-size:12px;color:#666">{{ $t('UI.暂无数据') }}</div>
              </div>

            </div>
          </div>
          <div class="right-container">
            <!-- <div class="right-header-container">
          <el-tooltip class="box-item" effect="dark" :content="$t('UI.帮助')" placement="bottom">
            <i class="zt-icon-bangzhu ztIconfont header-icons"></i>
          </el-tooltip>
          <el-tooltip class="box-item" effect="dark" :content="$t('UI.运行')" placement="bottom">
            <i class="zt-icon-yunhang ztIconfont header-icons" @click="toRun"></i>
          </el-tooltip>
          <el-tooltip class="box-item" effect="dark" :content="$t('UI.恢复') + ' Ctrl+Shift+Z'" placement="bottom">
            <i class="zt-icon-weibiaoti546 ztIconfont header-icons" @click="handlerHistoryRedo"></i>
          </el-tooltip>
          <el-tooltip class="box-item" effect="dark" :content="$t('UI.撤销') + ' Ctrl+Z'" placement="bottom">
            <i class="zt-icon-weibiaoti545 ztIconfont header-icons" @click="handlerHistoryUndo"></i>
          </el-tooltip>
          <el-tooltip class="box-item" effect="dark" :content="$t('UI.保存')" placement="bottom">
            <i class="zt-icon-baocun ztIconfont header-icons" @click="handlerSend('click')"></i>
          </el-tooltip>
          <el-tooltip class="box-item" effect="dark" :content="$t('UI.打开')" placement="bottom">
            <i class="zt-icon-dakaiwenjian ztIconfont header-icons"></i>
          </el-tooltip>
        </div> -->
            <div class="right-content-container" :style="{width:editBool?'100%':'calc(100% + 272px)'}">
              <div class="antv-wrapper">
                <div class="antv-container" v-show="showAntvContainer" :style="{height: centerPageHeight*(formPage.pageScale/100)-3+'px',width: centerPageWidth*(formPage.pageScale/100)+'px',minHeight:initiateCenterHeight-3+'px',minWidth:initiateCenterWidth+'px'}">
                  <!-- :style="{transform:'scale('+formPage.pageScale/100+')'}" -->
                  <div class="antv-page">
                    <div class="wrapper-canvas" :style="{height: formPage.pageHeight*(formPage.pageScale/100)+'px',width: formPage.pageWidth*(formPage.pageScale/100)+'px'}" id="wrapper" @drop="drop($event)" @dragover.prevent></div>
                  </div>
                </div>

                <div id="contextMenu">
                  <el-menu>
                    <el-menu-item index="1" id="contextMenu-copy">
                      <span class="contextMenu-do">{{ $t('UI.复制') }}<span style="color:#ada9a9;float:right;font-size:12px">Ctrl+C</span></span>
                    </el-menu-item>
                    <el-menu-item index="2" id="contextMenu-paste">
                      <span class="contextMenu-do">{{ $t('UI.粘贴') }}<span style="color:#ada9a9;float:right;margin-left:16px;font-size:12px">Ctrl+V</span></span>
                    </el-menu-item>
                    <el-menu-item index="3" id="contextMenu-delete">
                      <span class="contextMenu-do">{{ $t('UI.删除') }}</span>
                    </el-menu-item>
                  </el-menu>
                </div>
              </div>
              <div class="edit-container">
                <el-form ref="nodeForm" :model="form">
                  <!--start- 页面设置 -->
                  <div v-if="clickBlank">
                    <div class="edit-header">
                      <div class="edit-header-item">{{ $t('UI.页面设置') }}</div>
                    </div>
                    <div class="edit-detail-item-container">
                      <div class="edit-detail-item">
                        <div class="edit-detail-head" @click="showRightItem1=!showRightItem1">
                          <el-icon class="edit-detail-head-icon" :size="16">
                            <CaretBottom v-show="showRightItem1" />
                            <CaretRight v-show="!showRightItem1" />
                          </el-icon>{{ $t('UI.大小') }}</div>
                        <div class="edit-form-item-container" :style="{height:showRightItem1?'156px':'0'}">
                          <div class="edit-form-item">
                            <div class="edit-form-label edit-form-label-page">{{ $t('UI.页面尺寸') }}</div>
                            <div class="edit-form-value">
                              <el-select v-model="formPage.pageSize" size="small" :placeholder="$t('UI.请选择')" @change="changePageSize(formPage.pageSize)">
                                <el-option :label="$t('UI.单联')+pageSizeList[0][0]+'*'+pageSizeList[0][1]" :value="1"></el-option>
                                <el-option :label="$t('UI.双联')+pageSizeList[1][0]+'*'+pageSizeList[1][1]" :value="2"></el-option>
                                <el-option :label="$t('UI.三联')+pageSizeList[2][0]+'*'+pageSizeList[2][1]" :value="3"></el-option>
                              </el-select>
                            </div>
                            <!-- <div class="edit-form-value">
                          <el-input-number :min="10" :step="1" :controls="false" v-model="formPage.pageHeight" size="small" @input="changePageSize">
                          </el-input-number>
                          <span class="edit-form-value-suffix">px</span>
                        </div> -->
                          </div>
                          <!-- <div class="edit-form-item">
                        <div class="edit-form-label edit-form-label-page">{{ $t('UI.宽度') }}</div>
                        <div class="edit-form-value">
                          <el-input-number :min="10" :step="1" :controls="false" v-model="formPage.pageWidth" size="small" @input="changePageSize">
                          </el-input-number>
                          <span class="edit-form-value-suffix">px</span>
                        </div>
                      </div> -->
                          <div class="edit-form-item">
                            <div class="edit-form-label edit-form-label-page">{{ $t('UI.显示网格线') }}</div>
                            <div class="edit-form-value" style="width:calc(100% - 230px)">
                              <el-switch v-model="formPage.pageLineShow" @click="changePageLineShow"></el-switch>
                            </div>
                          </div>
                          <div class="edit-form-item">
                            <div class="edit-form-label edit-form-label-page">{{ $t('UI.背景颜色') }}</div>
                            <div class="edit-form-value">
                              <el-select v-model="formPage.pageColor" size="small" :placeholder="$t('UI.请选择')" @change="changePageColor(formPage.pageColor)">
                                <el-option :label="$t('UI.浅色')" :value="0"></el-option>
                                <el-option :label="$t('UI.深色')" :value="1"></el-option>
                              </el-select>
                              <!-- <el-color-picker v-model="formPage.pageColor" @change="changePageColor(formPage.pageColor)"></el-color-picker> -->
                            </div>
                          </div>
                          <div class="edit-form-item">
                            <div class="edit-form-label edit-form-label-page">{{ $t('UI.背景图片') }}</div>
                            <div class="edit-form-value">
                              <el-popover placement="bottom-start" :width="225" :trigger="triggerType" :visible="pageBackPopoverVisible">
                                <template #reference>
                                  <span ref="pageBackPopover">
                                    <el-icon style="float:right;margin-right:10px">
                                      <img src="../../../assets/img/img.png">
                                    </el-icon>
                                  </span>
                                </template>
                                <div class='page-back-image-container'>
                                  <div class="page-back-image-left">
                                    <div class="page-back-image-left-img-container" :style="{backgroundImage:'url('+graphBackgroundOption.image+')'}">
                                      <el-icon :size="40" color="#999999" v-show="!graphBackgroundOption.image">
                                        <Picture />
                                      </el-icon>
                                    </div>
                                    <div class="page-back-image-left-btns">
                                      <div class="page-back-image-left-btn" @click="choosePageBackImg">{{ $t('UI.选择图片') }}</div>
                                      <div class="page-back-image-left-btn" v-show="graphBackgroundOption.image" @click="clearPageBackImg">{{ $t('UI.清除') }}</div>
                                    </div>
                                  </div>
                                  <div class="page-back-image-right">
                                    <div style="font-size:12px;color:#666;margin-bottom:8px">{{ $t('UI.填充方式') }}</div>
                                    <div>
                                      <newOption v-model="formPage.backImageType" :placeholder="$t('UI.请选择')" :optionData="pageBackImageTypes" value="value" label="label" @changeSelect="changePageBackImageTypes"></newOption>
                                    </div>
                                  </div>
                                </div>
                              </el-popover>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                  <!-- end-页面设置 -->

                  <!-- start-节点设置 -->
                  <div v-if="!clickBlank">
                    <div class="edit-header">
                      <div :class="editAction=='shuxing'?'edit-header-item edit-header-item-current':'edit-header-item'" @click="editAction='shuxing'">{{ $t('UI.属性') }}</div>
                      <div :class="editAction=='canshu'?'edit-header-item edit-header-item-current':'edit-header-item'" @click="editAction='canshu'">{{ $t('UI.参数') }}</div>
                      <div :class="editAction=='dongzuo'?'edit-header-item edit-header-item-current':'edit-header-item'" @click="editAction='dongzuo'">{{ $t('UI.动作') }}</div>
                    </div>
                    <!--start- 属性设置 -->
                    <div class="edit-detail-item-container" v-show="editAction=='shuxing'">
                      <!-- 属性-大小 -->
                      <div class="edit-detail-item" v-show="editTitle != $t('UI.编辑连线')">
                        <div class="edit-detail-head" @click="showRightItem2=!showRightItem2">
                          <el-icon class="edit-detail-head-icon" :size="16">
                            <CaretBottom v-show="showRightItem2" />
                            <CaretRight v-show="!showRightItem2" />
                          </el-icon>{{ $t('UI.大小') }}</div>
                        <div class="edit-form-item-container" :style="{height:showRightItem2?'58px':'0'}">
                          <div class="edit-form-item">
                            <div class="edit-form-label">{{ $t('UI.高度') }}</div>
                            <div class="edit-form-value">
                              <el-input-number v-if="componentName=='ProgressLevel'" :min="2" :step="1" :controls="false" v-model="form.nodeWidth" @change="changeNode('nodeWidth', form.nodeWidth)">
                              </el-input-number>
                              <el-input-number v-else :min="2" :step="1" :controls="false" v-model="form.nodeHeight" @change="changeNode('nodeHeight', form.nodeHeight)">
                              </el-input-number>
                              <span class="edit-form-value-suffix">px</span>
                            </div>
                          </div>
                          <div class="edit-form-item">
                            <div class="edit-form-label">{{ $t('UI.宽度') }}</div>
                            <div class="edit-form-value">

                              <el-input-number v-if="componentName=='ProgressLevel'" :min="2" :step="1" :controls="false" v-model="form.nodeHeight" @change="changeNode('nodeHeight', form.nodeHeight)">
                              </el-input-number>
                              <el-input-number v-else :min="2" :step="1" :controls="false" v-model="form.nodeWidth" @change="changeNode('nodeWidth', form.nodeWidth)">
                              </el-input-number>
                              <span class="edit-form-value-suffix">px</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <!-- 属性-外观 -->
                      <div class="edit-detail-item">
                        <div class="edit-detail-head" @click="showRightItem3=!showRightItem3">
                          <el-icon class="edit-detail-head-icon" :size="16">
                            <CaretBottom v-show="showRightItem3" />
                            <CaretRight v-show="!showRightItem3" />
                          </el-icon>{{ $t('UI.外观') }}</div>
                        <div class="edit-form-item-container" :style="{height:showRightItem3&&(editTitle != $t('UI.编辑连线')&&editTitle != $t('UI.编辑图片')&&!isVueComponent)?'auto':showRightItem3?'auto':'0'}">
                          <div class="edit-form-item">
                            <div class="edit-form-label">{{ $t('UI.层级') }}</div>
                            <div class="edit-form-value">
                              <el-input-number :step="1" :controls="false" v-model="form.zIndex" size="small" @change="changeNode('zIndex', form.zIndex)">
                              </el-input-number>
                            </div>
                          </div>
                          <div class="edit-form-item" v-if="editTitle != $t('UI.编辑连线')">
                            <div style="width:118px" class="edit-form-item-more">
                              <div class="edit-form-value" style="width:100%">
                                <el-input-number v-model="form.cellX" size="small" :precision="1" :step="1" @change="changeNode('cellX',form.cellX)"></el-input-number>
                                <!-- <span class="edit-form-value-suffix">px</span> -->
                              </div>
                              <div class="edit-form-item-more-text">{{ $t('UI.起点X') }}</div>
                            </div>
                            <div style="width:118px;margin-right:10px" class="edit-form-item-more">
                              <div class="edit-form-value" style="width:100%">
                                <el-input-number v-model="form.cellY" size="small" :precision="1" :step="1" @change="changeNode('cellY',form.cellY)"></el-input-number>
                                <!-- <span class="edit-form-value-suffix">px</span> -->
                              </div>
                              <div class="edit-form-item-more-text">{{ $t('UI.起点Y') }}</div>
                            </div>
                          </div>
                          <div class="edit-form-item" v-if="editTitle != $t('UI.编辑连线')&&editTitle != $t('UI.编辑图片')&&!isVueComponent">
                            <div class="edit-form-item-more">
                              <el-color-picker v-model="form.fill" @change="changeNode('fill', form.fill)"></el-color-picker>
                              <div class="edit-form-item-more-text">{{ $t('UI.填充颜色') }}</div>
                            </div>
                            <div class="edit-form-item-more">
                              <el-color-picker v-model="form.stroke" @change="changeNode('stroke', form.stroke)"></el-color-picker>
                              <div class="edit-form-item-more-text">{{ $t('UI.边框颜色') }}</div>
                            </div>
                            <div style="width:112px;margin-right:10px" class="edit-form-item-more">
                              <div class="edit-form-value" style="width:100%">
                                <el-input-number :step="1" :min="0" :controls="false" v-model="form.strokeWidth" @change="changeNode('strokeWidth', form.strokeWidth)">
                                </el-input-number>
                                <span class="edit-form-value-suffix">px</span>
                              </div>
                              <div class="edit-form-item-more-text">{{ $t('UI.边框宽度') }}</div>
                            </div>
                          </div>
                          <span v-if="componentName=='ValveBattle'">

                            <div class="edit-form-item">
                              <div style="width:118px" class="edit-form-item-more">
                                <div class="edit-form-value" style="width:100%">
                                  <el-input-number :step="1" :min="1" v-model="formCompenent.itemWidth" size="small" @change="changeFormCompenent('itemWidth', formCompenent.itemWidth)"></el-input-number>
                                </div>
                                <div class="edit-form-item-more-text">{{ $t('UI.X轴宽') }}</div>
                              </div>
                              <div style="width:118px;margin-right:10px" class="edit-form-item-more">
                                <div class="edit-form-value" style="width:100%">
                                  <el-input-number :step="1" :min="1" v-model="formCompenent.itemHeight" size="small" @change="changeFormCompenent('itemHeight', formCompenent.itemHeight)"></el-input-number>
                                </div>
                                <div class="edit-form-item-more-text">{{ $t('UI.Y轴宽') }}</div>
                              </div>
                            </div>
                            <div class="edit-form-item">
                              <div style="width:118px" class="edit-form-item-more">
                                <div class="edit-form-value" style="width:100%">
                                  <el-input-number v-model="formCompenent.lineWidth" size="small" :min="1" :precision="1" :step="1" @change="changeFormCompenent('lineWidth',formCompenent.lineWidth)"></el-input-number>
                                </div>
                                <div class="edit-form-item-more-text">{{ $t('UI.管线粗细') }}</div>
                              </div>
                              <div style="width:118px;margin-right:10px" class="edit-form-item-more">
                                <div class="edit-form-value" style="width:100%">
                                  <el-input-number v-model="formCompenent.dotcircleR" size="small" :min="1" :precision="1" :step="1" @change="changeFormCompenent('dotcircleR',formCompenent.dotcircleR)"></el-input-number>
                                </div>
                                <div class="edit-form-item-more-text">{{ $t('UI.阀点半径') }}</div>
                              </div>
                            </div>
                            <div class="edit-form-item">
                              <div class="edit-form-item-more">
                                <el-color-picker :predefine="defaultValveColors" v-model="formCompenent.colorLine" @change="changeFormCompenent('colorLine', formCompenent.colorLine)"></el-color-picker>
                                <div class="edit-form-item-more-text">{{ $t('UI.管线颜色') }}</div>
                              </div>
                              <div class="edit-form-item-more">
                                <el-color-picker :predefine="defaultValveColors" v-model="formCompenent.colorFlowLine" @change="changeFormCompenent('colorFlowLine', formCompenent.colorFlowLine)"></el-color-picker>
                                <div class="edit-form-item-more-text">{{ $t('UI.流水颜色') }}</div>
                              </div>
                              <div class="edit-form-item-more">
                                <el-color-picker :predefine="defaultValveColors" v-model="formCompenent.colorValve" @change="changeFormCompenent('colorValve', formCompenent.colorValve)"></el-color-picker>
                                <div class="edit-form-item-more-text">{{ $t('UI.阀门颜色') }}</div>
                              </div>
                            </div>
                          </span>
                        </div>
                      </div>
                      <!-- 属性-文本 -->
                      <div class="edit-detail-item" v-if="editTitle != $t('UI.编辑连线')&&!isVueComponent">
                        <div class="edit-detail-head" @click="showRightItem4=!showRightItem4">
                          <el-icon class="edit-detail-head-icon" :size="16">
                            <CaretBottom v-show="showRightItem4" />
                            <CaretRight v-show="!showRightItem4" />
                          </el-icon>{{ $t('UI.文本') }}</div>
                        <div class="edit-form-item-container" :style="{height:showRightItem4?'87px':'0'}">
                          <div class="edit-form-item" v-show="!selectCell.data||(selectCell.data&&!selectCell.data.hiddenText)">
                            <div class="edit-form-label">{{ $t('UI.文本内容') }}</div>
                            <div class="edit-form-value">
                              <el-input v-model="form.labelText" size="small" @change="changeNode('labelText', form.labelText)">
                              </el-input>
                            </div>
                          </div>
                          <div class="edit-form-item">
                            <div class="edit-form-item-more">
                              <el-color-picker v-model="form.fontFill" @change="changeNode('fontFill', form.fontFill)"></el-color-picker>
                              <div class="edit-form-item-more-text">{{ $t('UI.颜色') }}</div>
                            </div>
                            <div style="width:201px;margin-right:10px" class="edit-form-item-more">
                              <div class="edit-form-value" style="width:100%">
                                <el-input-number :step="1" :min="10" :controls="false" v-model="form.fontSize" @change="changeNode('fontSize', form.fontSize)">
                                </el-input-number>
                                <span class="edit-form-value-suffix">pt</span>
                              </div>
                              <div class="edit-form-item-more-text">{{ $t('UI.字号') }}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <!-- 属性-图片 -->
                      <div class="edit-detail-item" v-show="selectCell.shape=='image'">
                        <div class="edit-detail-head" @click="showRightItem5=!showRightItem5">
                          <el-icon class="edit-detail-head-icon" :size="16">
                            <CaretBottom v-show="showRightItem5" />
                            <CaretRight v-show="!showRightItem5" />
                          </el-icon>{{ $t('UI.图片') }}</div>
                        <div class="edit-form-item-container" :style="{height:showRightItem5?'150px':'0'}">
                          <div class="edit-form-item" style="justify-content: center;">
                            <el-image :src="form.xlinkHref" style="width: 120px; height: 120px; background: #f2f2f2;" fit="contain"></el-image>
                          </div>
                          <el-upload v-if="selectCell.data&&selectCell.data.attributes&&selectCell.data.attributes.type=='defaultImage'" style="display:flex;justify-content: center;" accept=".jpg,.jpeg,.png,.ico,.svg" :before-upload="beforeUpload" :http-request="(file)=>imgUploadUrlStatusDefine2(file) " :show-file-list="false">
                            <div style="color:#176bff;font-size:12px;text-align:center;line-height:20px;cursor:pointer;text-decoration: underline">{{ $t('UI.更改图片') }}</div>
                          </el-upload>
                        </div>
                      </div>

                      <!-- 属性-线条 -->
                      <div class="edit-detail-item" v-if="editTitle == $t('UI.编辑连线')">
                        <div class="edit-detail-head" @click="showRightItem13=!showRightItem13">
                          <el-icon class="edit-detail-head-icon" :size="16">
                            <CaretBottom v-show="showRightItem13" />
                            <CaretRight v-show="!showRightItem13" />
                          </el-icon>{{ $t('UI.线条外观') }}</div>
                        <div class="edit-form-item-container" :style="{height:showRightItem13&&(form.sourceX||form.sourceX==0)?'290px':showRightItem13?'174px':'0'}">
                          <div class="edit-form-item">
                            <div class="edit-form-item-more" style="width:50px">
                              <el-color-picker v-model="form.outstroke" :disabled="form.dynamicsStroke" size="small" @change="changeEdgeStrokeOut"></el-color-picker>
                              <div class="edit-form-item-more-text">{{ $t('UI.管线颜色') }}</div>
                            </div>
                            <div class="edit-form-item-more" style="width:50px">
                              <el-color-picker v-model="form.stroke" :disabled="form.dynamicsStroke" size="small" @change="changeEdgeStroke"></el-color-picker>
                              <div class="edit-form-item-more-text">{{ $t('UI.流水颜色') }}</div>
                            </div>
                            <div style="width:60px" class="edit-form-item-more">
                              <el-select v-model="form.connector" size="small" :placeholder="$t('UI.请选择')" @change="changeEdgeConnector">
                                <el-option :label="$t('UI.直角')" value="normal"></el-option>
                                <el-option :label="$t('UI.圆角')" value="rounded"></el-option>
                                <el-option :label="$t('UI.平滑')" value="smooth"></el-option>
                                <el-option :label="$t('UI.跳线(两线交叉)')" value="jumpover"></el-option>
                              </el-select>
                              <div class="edit-form-item-more-text">{{ $t('UI.样式') }}</div>
                            </div>
                            <div style="width:66px;margin-right:10px" class="edit-form-item-more">
                              <div class="edit-form-value" style="width:100%">
                                <el-input-number :controls="false" v-model="form.strokeWidth" size="small" @change="changeEdgeStrokeWidth" :min="3" :step="1" :max="50"></el-input-number>
                                <span class="edit-form-value-suffix">px</span>
                              </div>
                              <div class="edit-form-item-more-text">{{ $t('UI.管线宽度') }}</div>
                            </div>
                          </div>
                          <div class="edit-form-item" v-show="form.sourceX||form.sourceX==0||form.sourceY||form.sourceY==0">
                            <div style="width:118px" class="edit-form-item-more">
                              <div class="edit-form-value" style="width:100%">
                                <el-input-number v-model="form.sourceX" size="small" :precision="1" :step="1" @change="changeEdgePosition('sourceX',form.sourceX)"></el-input-number>
                                <!-- <span class="edit-form-value-suffix">px</span> -->
                              </div>
                              <div class="edit-form-item-more-text">{{ $t('UI.起点X') }}</div>
                            </div>
                            <div style="width:118px;margin-right:10px" class="edit-form-item-more">
                              <div class="edit-form-value" style="width:100%">
                                <el-input-number v-model="form.sourceY" size="small" :precision="1" :step="1" @change="changeEdgePosition('sourceY',form.sourceY)"></el-input-number>
                                <!-- <span class="edit-form-value-suffix">px</span> -->
                              </div>
                              <div class="edit-form-item-more-text">{{ $t('UI.起点Y') }}</div>
                            </div>
                          </div>
                          <div class="edit-form-item" v-show="form.targetX||form.targetX==0||form.targetY||form.targetY==0">
                            <div style="width:118px" class="edit-form-item-more">
                              <div class="edit-form-value" style="width:100%">
                                <el-input-number v-model="form.targetX" size="small" :precision="1" :step="1" @change="changeEdgePosition('targetX',form.targetX)"></el-input-number>
                                <!-- <span class="edit-form-value-suffix">px</span> -->
                              </div>
                              <div class="edit-form-item-more-text">{{ $t('UI.终点X') }}</div>
                            </div>
                            <div style="width:118px;margin-right:10px" class="edit-form-item-more">
                              <div class="edit-form-value" style="width:100%">
                                <el-input-number v-model="form.targetY" size="small" :precision="1" :step="1" @change="changeEdgePosition('targetY',form.targetY)"></el-input-number>
                                <!-- <span class="edit-form-value-suffix">px</span> -->
                              </div>
                              <div class="edit-form-item-more-text">{{ $t('UI.终点Y') }}</div>
                            </div>
                          </div>
                          <div class="edit-form-item">
                            <!-- <div style="width:78px" class="edit-form-item-more">
                          <div class="edit-form-value">
                            <el-switch v-model="form.isShowArrow" @change="changeEdgeIsShowArrow"></el-switch>
                          </div>
                          <div class="edit-form-item-more-text">隐藏箭头</div>
                        </div> -->
                            <div style="width:172px" class="edit-form-item-more" v-if="!form.isShowArrow">
                              <div class="edit-form-value">
                                <el-switch v-model="form.isArrows" @change="changeEdgeArrows"></el-switch>
                              </div>
                              <div class="edit-form-item-more-text">{{ $t('UI.双向箭头') }}</div>
                            </div>
                            <!-- <div style="width:78px" class="edit-form-item-more" v-if="!form.isShowArrow">
                          <div class="edit-form-value">
                            <el-input-number :controls="false" v-model="form.strokeSize" size="small" @change="changeEdgeStrokeSize" :min="1" :step="1" :max="100"></el-input-number>
                          </div>
                          <div class="edit-form-item-more-text">箭头大小</div>
                        </div> -->
                          </div>
                          <div class="edit-form-item">
                            <div style="width:50px" class="edit-form-item-more">
                              <div class="edit-form-value">
                                <el-switch v-model="form.isTools" @change="changeEdgeTools"></el-switch>
                              </div>
                              <div class="edit-form-item-more-text">{{ $t('UI.调整线条') }}</div>
                            </div>
                            <div style="width:50px" class="edit-form-item-more">
                              <div class="edit-form-value">
                                <el-switch v-model="form.isAnit" @change="changeEdgeAnit"></el-switch>
                              </div>
                              <div class="edit-form-item-more-text">{{ $t('UI.流动线条') }}</div>
                            </div>
                            <div style="width:50px" class="edit-form-item-more" v-show="form.isAnit">
                              <div class="edit-form-value">
                                <el-input-number class="inputnumber-no-px" v-model="form.strokeDasharray" :min="2" :max="50" :controls="false" @change="changeEdgeAnitStrokeDasharray(form.strokeDasharray)"></el-input-number>
                              </div>
                              <div class="edit-form-item-more-text">{{ $t('UI.流水宽度') }}</div>
                            </div>
                            <div style="width:70px" class="edit-form-item-more">
                              <div class="edit-form-value">
                                <el-button @click="changeEdgeflow">{{ $t('UI.点击切换') }}</el-button>
                              </div>
                              <div class="edit-form-item-more-text">{{ $t('UI.切换方向') }}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div class="edit-detail-item" v-if="editTitle == $t('UI.编辑连线')&&form.labels&&form.labels.length>0">
                        <div class="edit-detail-head" @click="showRightItem14=!showRightItem14">
                          <el-icon class="edit-detail-head-icon" :size="16">
                            <CaretBottom v-show="showRightItem14" />
                            <CaretRight v-show="!showRightItem14" />
                          </el-icon>{{ $t('UI.线条标签') }}</div>
                        <div class="edit-form-item-container" :style="{height:showRightItem14?'auto':'0'}">
                          <div class="edit-form-item" v-for="(item,index) in form.labels" :key="index">
                            <div class="edit-form-label">{{ $t('UI.标签内容') }}</div>
                            <div class="edit-form-value">
                              <el-input v-model="item.attrs.label.text" size="small" :placeholder="$t('UI.标签文字，空则没有')" @change="changeEdgeLabel"></el-input>
                            </div>
                            <div v-if="item.attrs.label.text" class="label-style">
                              <div style="width:78px" class="edit-form-item-more">
                                <el-color-picker v-model="item.attrs.label.fontColor" size="mini" @change="changeEdgeLabel"></el-color-picker>
                                <div class="edit-form-item-more-text">{{ $t('UI.字体颜色') }}</div>
                              </div>
                              <div style="width:78px" class="edit-form-item-more">
                                <el-color-picker v-model="item.attrs.body.fill" size="mini" @change="changeEdgeLabel"></el-color-picker>
                                <div class="edit-form-item-more-text">{{ $t('UI.背景颜色') }}</div>
                              </div>
                              <div style="width:78px" class="edit-form-item-more">
                                <el-color-picker v-model="item.attrs.body.stroke" size="mini" @change="changeEdgeLabel"></el-color-picker>
                                <div class="edit-form-item-more-text">{{ $t('UI.描边颜色') }}</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <!-- 属性-iframe -->
                      <div class="edit-detail-item" v-if="componentName=='Iframe'">
                        <div class="edit-detail-head" @click="showRightItem15=!showRightItem15">
                          <el-icon class="edit-detail-head-icon" :size="16">
                            <CaretBottom v-show="showRightItem15" />
                            <CaretRight v-show="!showRightItem15" />
                          </el-icon>
                          iframe
                        </div>
                        <div class="edit-form-item-container" :style="{height:showRightItem15&&formCompenent.href?'260px':showRightItem15?'30px':'0'}">
                          <div class="edit-form-item">
                            <div class="edit-form-label">{{ $t('UI.链接地址') }}</div>
                            <div class="edit-form-value">
                              <el-input v-model="formCompenent.href" size="small" @change="changeFormCompenent('href', formCompenent.href)"></el-input>
                            </div>
                          </div>
                          <div class="edit-form-item" v-show="formCompenent.href">
                            <div class="see-box">
                              <h5 style="font-size: 12px;color: #999999;">{{ $t('UI.预览') }}</h5>
                              <div class="see-item">
                                <iframe width="100%" height="200px" :src="formCompenent.href" style="border: none;"></iframe>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <!-- 属性-时间 -->
                      <div class="edit-detail-item" v-if="componentName=='DateTime'">
                        <div class="edit-detail-head" @click="showRightItem15=!showRightItem15">
                          <el-icon class="edit-detail-head-icon" :size="16">
                            <CaretBottom v-show="showRightItem15" />
                            <CaretRight v-show="!showRightItem15" />
                          </el-icon>{{ $t('UI.时间') }}</div>
                        <div class="edit-form-item-container" :style="{height:showRightItem15?'58px':'0'}">
                          <div class="edit-form-item">
                            <div style="width:50px" class="edit-form-item-more">
                              <el-color-picker v-model="formCompenent.fontColor" @change="changeFormCompenent('fontColor', formCompenent.fontColor)"></el-color-picker>
                              <div class="edit-form-item-more-text">{{ $t('UI.字体颜色') }}</div>
                            </div>
                            <div style="width:70px" class="edit-form-item-more">
                              <div class="edit-form-value">
                                <el-input-number :controls="false" :min="10" :step="1" v-model="formCompenent.fontSize" size="small" @change="changeFormCompenent('fontSize', formCompenent.fontSize)"></el-input-number>
                                <span class="edit-form-value-suffix">px</span>
                              </div>
                              <div class="edit-form-item-more-text">{{ $t('UI.字体大小') }}</div>
                            </div>
                            <div style="width:120px;margin-right:10px" class="edit-form-item-more">
                              <el-select v-model="formCompenent.formatData" size="small" :placeholder="$t('UI.请选择')" @change="changeFormCompenent('formatData',formCompenent.formatData)" clearable>
                                <el-option :label="item.label" :value="item.value" v-for="(item,index) in DateTimeFormatOptions" :key="index"></el-option>
                              </el-select>
                              <div class="edit-form-item-more-text">{{ $t('UI.时间格式') }}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <!-- 属性-液位 -->
                      <div class="edit-detail-item" v-if="componentName=='ProgressLevel'">
                        <div class="edit-detail-head" @click="showRightItem16=!showRightItem16">
                          <el-icon class="edit-detail-head-icon" :size="16">
                            <CaretBottom v-show="showRightItem16" />
                            <CaretRight v-show="!showRightItem16" />
                          </el-icon>{{ $t('UI.液位') }}</div>
                        <div class="edit-form-item-container" :style="{height:showRightItem16?'auto':'0'}">
                          <div class="edit-form-item">
                            <div style="width:50px" class="edit-form-item-more">
                              <el-color-picker v-model="formCompenent.lineColor" @change="changeFormCompenent('lineColor', formCompenent.lineColor)"></el-color-picker>
                              <div class="edit-form-item-more-text">{{ $t('UI.背景颜色') }}</div>
                            </div>
                            <div style="width:62px" class="edit-form-item-more">
                              <el-color-picker v-model="formCompenent.inColor" @change="changeFormCompenent('inColor', formCompenent.inColor)"></el-color-picker>
                              <div class="edit-form-item-more-text">{{ $t('UI.内填充颜色') }}</div>
                            </div>
                            <div style="width:60px" class="edit-form-item-more">
                              <div class="edit-form-value">
                                <el-input-number :controls="false" :min="1" :step="1" v-model="formCompenent.strokeWidth" size="small" @change="changeFormCompenent('strokeWidth', formCompenent.strokeWidth)"></el-input-number>
                                <span class="edit-form-value-suffix">px</span>
                              </div>
                              <div class="edit-form-item-more-text">{{ $t('UI.宽度') }}</div>
                            </div>
                            <div style="width:60px" class="edit-form-item-more">
                              <div class="edit-form-value">
                                <el-input-number :controls="false" :min="0" :max="100" :step="1" v-model="formCompenent.percentage" size="small" @change="changeFormCompenent('percentage', formCompenent.percentage)"></el-input-number>
                                <span class="edit-form-value-suffix">%</span>
                              </div>
                              <div class="edit-form-item-more-text">{{ $t('UI.百分比') }}</div>
                            </div>
                          </div>
                          <div class="edit-form-item">
                            <div style="width:112px" class="edit-form-item-more">
                              <el-color-picker v-model="formCompenent.borderColor" @change="changeFormCompenent('borderColor', formCompenent.borderColor)"></el-color-picker>
                              <div class="edit-form-item-more-text">{{ $t('UI.外边框颜色') }}</div>
                            </div>
                            <div style="width:60px" class="edit-form-item-more">
                              <div class="edit-form-value">
                                <el-input-number :controls="false" :min="0" :step="1" v-model="formCompenent.borderWidth" size="small" @change="changeFormCompenent('borderWidth', formCompenent.borderWidth)"></el-input-number>
                                <span class="edit-form-value-suffix">px</span>
                              </div>
                              <div class="edit-form-item-more-text">{{ $t('UI.外边框宽度') }}</div>
                            </div>
                            <div style="width:60px" class="edit-form-item-more">
                              <div class="edit-form-value">
                                <el-input-number :controls="false" :min="0" :step="1" v-model="formCompenent.radiusWidth" size="small" @change="changeFormCompenent('radiusWidth', formCompenent.radiusWidth)"></el-input-number>
                                <span class="edit-form-value-suffix">px</span>
                              </div>
                              <div class="edit-form-item-more-text">{{ $t('UI.圆角') }}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <!-- 属性-进度条 -->
                      <div class="edit-detail-item" v-if="componentName=='ProgressBar'">
                        <div class="edit-detail-head" @click="showRightItem17=!showRightItem17">
                          <el-icon class="edit-detail-head-icon" :size="16">
                            <CaretBottom v-show="showRightItem17" />
                            <CaretRight v-show="!showRightItem17" />
                          </el-icon>{{ $t('UI.进度条') }}</div>
                        <div class="edit-form-item-container" :style="{height:showRightItem17?'auto':'0'}">
                          <div class="edit-form-item">
                            <div style="width:50px" class="edit-form-item-more">
                              <el-color-picker v-model="formCompenent.lineColor" @change="changeFormCompenent('lineColor', formCompenent.lineColor)"></el-color-picker>
                              <div class="edit-form-item-more-text">{{ $t('UI.外框颜色') }}</div>
                            </div>
                            <div style="width:50px" class="edit-form-item-more">
                              <el-color-picker v-model="formCompenent.inColor" @change="changeFormCompenent('inColor', formCompenent.inColor)"></el-color-picker>
                              <div class="edit-form-item-more-text">{{ $t('UI.内框颜色') }}</div>
                            </div>
                            <div style="width:60px" class="edit-form-item-more">
                              <div class="edit-form-value">
                                <el-input-number :controls="false" :min="1" :step="1" v-model="formCompenent.strokeWidth" size="small" @change="changeFormCompenent('strokeWidth', formCompenent.strokeWidth)"></el-input-number>
                                <span class="edit-form-value-suffix">px</span>
                              </div>
                              <div class="edit-form-item-more-text">{{ $t('UI.宽度') }}</div>
                            </div>
                            <div style="width:60px" class="edit-form-item-more">
                              <div class="edit-form-value">
                                <el-input-number :controls="false" :min="0" :max="100" :step="1" v-model="formCompenent.percentage" size="small" @change="changeFormCompenent('percentage', formCompenent.percentage)"></el-input-number>
                                <span class="edit-form-value-suffix">%</span>
                              </div>
                              <div class="edit-form-item-more-text">{{ $t('UI.百分比') }}</div>
                            </div>
                          </div>
                          <div class="edit-form-item">
                            <div style="width:80px" class="edit-form-item-more">
                              <el-switch v-model="formCompenent.showText" @change="changeFormCompenent('showText', formCompenent.showText)"></el-switch>
                              <div class="edit-form-item-more-text">{{ $t('UI.显示数值') }}</div>
                            </div>
                            <div style="width:134px" class="edit-form-item-more" v-show="formCompenent.showText">
                              <el-radio-group v-model="formCompenent.textInside" @change="changeFormCompenent('textInside', formCompenent.textInside)">
                                <el-radio :label="true">{{ $t('UI.内部') }}</el-radio>
                                <el-radio :label="false">{{ $t('UI.外部') }}</el-radio>
                              </el-radio-group>
                              <div class="edit-form-item-more-text">{{ $t('UI.数值位置') }}</div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <!-- 属性-链接桩 -->
                      <!-- <div class="edit-detail-item" v-if="editTitle != $t('UI.编辑连线')">
                    <div class="edit-detail-head" @click="showRightItem19=!showRightItem19">
                      <el-icon class="edit-detail-head-icon" :size="16">
                        <CaretBottom v-show="showRightItem19" />
                        <CaretRight v-show="!showRightItem19" />
                      </el-icon>
                      链接桩
                    </div>
                    <div class="edit-form-item-container" :style="{height:showRightItem19?'120px':'0'}">
                      <div class="edit-form-item">
                        <div class="edit-form-label">左链接桩</div>
                        <div class="edit-form-value">
                          <el-input-number class="number-input" :min="0" :step="1" v-model="form.leftPortsNum" size="small" @input="changePorts('leftPortsNum', form.leftPortsNum)"></el-input-number>
                        </div>
                      </div>
                      <div class="edit-form-item">
                        <div class="edit-form-label">右链接桩</div>
                        <div class="edit-form-value">
                          <el-input-number class="number-input" :min="0" :step="1" v-model="form.rightPortsNum" size="small" @input="changePorts('rightPortsNum', form.rightPortsNum)"></el-input-number>
                        </div>
                      </div>
                      <div class="edit-form-item">
                        <div class="edit-form-label">上链接桩</div>
                        <div class="edit-form-value">
                          <el-input-number class="number-input" :min="0" :step="1" v-model="form.topPortsNum" size="small" @input="changePorts('topPortsNum', form.topPortsNum)"></el-input-number>
                        </div>
                      </div>
                      <div class="edit-form-item">
                        <div class="edit-form-label">下链接桩</div>
                        <div class="edit-form-value">
                          <el-input-number class="number-input" :min="0" :step="1" v-model="form.bottomPortsNum" size="small" @input="changePorts('bottomPortsNum', form.bottomPortsNum)"></el-input-number>
                        </div>
                      </div>
                    </div>
                  </div> -->
                    </div>
                    <!--end- 属性设置 -->

                    <!--start- 参数设置 -->
                    <div class="edit-detail-item-container" v-show="editAction=='canshu'">
                      <!-- 几何图形的参数 -->
                      <!-- 参数-文本 -->
                      <div :class="formDefault.red?
                            'formRed formRedTop edit-detail-item':'edit-detail-item'" v-if="selectCell.data&&selectCell.data.attributes&&selectCell.data.attributes.categoryB==$t('UI.几何图形')">
                        <div class="edit-detail-head" @click="showRightItem37=!showRightItem37">
                          <el-icon class="edit-detail-head-icon" :size="16">
                            <CaretBottom v-show="showRightItem37" />
                            <CaretRight v-show="!showRightItem37" />
                          </el-icon>{{ $t('UI.文本') }}</div>
                        <div class="edit-form-item-container" :style="{height:showRightItem37?'auto':'0'}">
                          <div class="edit-form-item">
                            <div class="edit-form-label">{{ $t('UI.点位') }}</div>
                            <div class="edit-form-value">

                              <el-input clearable :placeholder="$t('UI.分组.点位')" v-model="formDefault.textGroupItemName" :class="formDefault.red?
                            'inputRed ':''" @change="changePointIdDefaultItemName(formDefault,formDefault.textGroupItemName,'textPointId','red')"></el-input>
                              <!-- <el-select filterable placeholder="请选择点位" v-model="formDefault.textPointId" clearable @change="changePointIdDefault(formDefault,formDefault.textPointId,'textGroupItemName')">
                            <el-option :label="pointLabel(item)" :value="item.poId" v-for="(item,index) in filterPointList(pointList,'')" :key="index">
                              <span>{{ item.poName }}</span>
                            </el-option>
                          </el-select> -->
                            </div>
                          </div>
                        </div>
                      </div>
                      <!-- 参数-外观 -->
                      <div class="edit-detail-item" v-if="selectCell.data&&selectCell.data.attributes&&selectCell.data.attributes.categoryB==$t('UI.几何图形')">
                        <div class="edit-detail-head" @click="showRightItem38=!showRightItem38">
                          <el-icon class="edit-detail-head-icon" :size="16">
                            <CaretBottom v-show="showRightItem38" />
                            <CaretRight v-show="!showRightItem38" />
                          </el-icon>{{ $t('UI.外观颜色') }}</div>
                        <div class="edit-form-item-container" :style="{height:showRightItem38?'auto':'0'}">
                          <div class="edit-form-item">
                            <div class="edit-form-label">{{ $t('UI.点位') }}</div>
                            <div class="edit-form-value">
                              <!-- <el-select filterable placeholder="请选择点位" v-model="formDefault.back.pointId" clearable @change="changePointId(formDefault.back,formDefault.back.pointId,'groupItemName','几何图形')">
                            <el-option :label="pointLabel(item)" :value="item.poId" v-for="(item,index) in filterPointList(pointList,'运行状态')" :key="index">
                              <span>{{ item.poName }}</span>
                            </el-option>
                          </el-select> -->

                              <el-input clearable :placeholder="$t('UI.分组.点位')" v-model="formDefault.back.groupItemName" :class="formDefault.back.red?
                            'inputRed ':''" @change="changePointItemName(formDefault.back,formDefault.back.groupItemName,'pointId','red',$t('UI.几何图形'))"></el-input>
                            </div>
                          </div>
                          <el-radio-group class="parameterRadioGroup">
                            <!-- 选中的默认定义 -->
                            <div class="edit-form-item-container-in">
                              <div class="edit-form-item">
                                <div class="edit-form-label">{{ $t('UI.值定义') }}</div>
                                <div class="edit-form-value"> </div>
                              </div>
                              <div class="edit-form-item" v-for="(item0,index0) in formDefault.back.defineList" :key="index0" style="padding-right:8px">
                                <div style="width:49px" class="edit-form-item-more">
                                  <i class="zt-icon-jian1 ztIconfont" @click="deleteDefine(index0,formDefault.back.defineList);changeDefaultParameter()"></i>
                                  <!-- <el-radio :label="item0.value"></el-radio> -->
                                </div>
                                <div style="width:60px" class="edit-form-item-more">
                                  <el-select :placeholder="$t('UI.请选择')" v-model="item0.operator" @change="changeDefaultParameter">
                                    <el-option :label="item.label" :value="item.value" v-for="(item,index) in numberSymbolList" :key="index"></el-option>
                                  </el-select>
                                </div>
                                <div style="width:55px" class="edit-form-item-more">
                                  <div class="edit-form-value edit-form-value-line">
                                    <el-input v-model="item0.value" @change="changeDefaultParameter"></el-input>
                                  </div>
                                </div>
                                <el-tooltip :content="$t('UI.填充色')" placement="bottom">
                                  <div style="width:25px" class="edit-form-item-more">
                                    <el-color-picker v-model="item0.fillColor" @change="changeDefaultParameter"></el-color-picker>
                                  </div>
                                </el-tooltip>
                                <el-tooltip :content="$t('UI.边框色')" placement="bottom">
                                  <div style="width:25px" class="edit-form-item-more">
                                    <el-color-picker v-model="item0.borderColor" @change="changeDefaultParameter"></el-color-picker>
                                  </div>
                                </el-tooltip>
                              </div>
                            </div>

                          </el-radio-group>
                          <div class="edit-add-btn" @click="addDefineFormDefault">{{ $t('UI.添加定义') }}</div>
                        </div>
                      </div>
                      <!-- 参数-写值定义 -->
                      <div class="edit-detail-item" v-if="selectCell.data&&selectCell.data.attributes&&selectCell.data.attributes.categoryB==$t('UI.几何图形')">
                        <div class="edit-detail-head" @click="showRightItem43=!showRightItem43">
                          <el-icon class="edit-detail-head-icon" :size="16">
                            <CaretBottom v-show="showRightItem37" />
                            <CaretRight v-show="!showRightItem43" />
                          </el-icon>{{ $t('UI.写值定义') }}</div>
                        <div class="edit-form-item-container" :style="{height:showRightItem43?'auto':'0'}">
                          <div class="edit-form-item">
                            <div class="edit-form-label">{{ $t('UI.点位') }}</div>
                            <div class="edit-form-value">

                              <el-input clearable :placeholder="$t('UI.分组.点位')" v-model="formDefault.writeValue.groupItemName" :class="formDefault.writeValue.red?
                            'inputRed ':''" @change="changePointItemName(formDefault.writeValue,formDefault.writeValue.groupItemName,'pointId','red',$t('UI.几何图形'))"></el-input>
                            </div>
                          </div>
                          <el-radio-group class="parameterRadioGroup">
                            <!-- 选中的默认定义 -->
                            <div class="edit-form-item-container-in">
                              <div class="edit-form-item">
                                <div class="edit-form-label">{{ $t('UI.定义') }}</div>
                                <div class="edit-form-value"> </div>
                              </div>
                              <div class="edit-form-item" v-if="formDefault.writeValue&&formDefault.writeValue.defineList" v-show="formDefault.writeValue.defineList.length>0">
                                <div style="width:49px" class="edit-form-item-more"></div>
                                <div style="width:60px;font-size: 12px;color:#999999" class="edit-form-item-more">{{ $t('UI.操作条件') }}</div>
                                <div style="width:60px;font-size: 12px;color:#999999" class="edit-form-item-more">{{ $t('UI.原始值') }}</div>
                                <div style="width:60px;font-size: 12px;color:#999999" class="edit-form-item-more">{{ $t('UI.写入值') }}</div>
                              </div>
                              <template v-if="formDefault.writeValue&&formDefault.writeValue.defineList">
                                <div class="edit-form-item" v-for="(item0,index0) in formDefault.writeValue.defineList" :key="index0" style="padding-right:8px">
                                  <div style="width:49px" class="edit-form-item-more">
                                    <i class="zt-icon-jian1 ztIconfont" @click="deleteDefine(index0,formDefault.writeValue.defineList);changeDefaultParameter()"></i>
                                    <!-- <el-radio :label="item0.value"></el-radio> -->
                                  </div>
                                  <div style="width:60px" class="edit-form-item-more">
                                    <el-select :placeholder="$t('UI.请选择')" v-model="item0.operator" @change="changeDefaultParameter">
                                      <el-option :label="item.label" :value="item.value" v-for="(item,index) in numberSymbolList" :key="index"></el-option>
                                    </el-select>
                                  </div>
                                  <div style="width:55px" class="edit-form-item-more">
                                    <div class="edit-form-value edit-form-value-line">
                                      <el-input v-model="item0.value" @change="changeDefaultParameter" :placeholder="$t('UI.原始值')"></el-input>
                                    </div>
                                  </div>
                                  <div style="width:55px" class="edit-form-item-more">
                                    <div class="edit-form-value edit-form-value-line">
                                      <el-input v-model="item0.newValue" @change="changeDefaultParameter" :placeholder="$t('UI.写入值')"></el-input>
                                    </div>
                                  </div>
                                </div>
                              </template>

                            </div>

                          </el-radio-group>
                          <div class="edit-add-btn" @click="addDefineFormWriteValue">{{ $t('UI.添加定义') }}</div>
                        </div>
                      </div>
                      <!-- 属性-阀阵 -->
                      <div class="edit-detail-item" v-if="componentName=='ValveBattle'">
                        <div class="edit-detail-head" @click="showRightItem18=!showRightItem18">
                          <el-icon class="edit-detail-head-icon" :size="16">
                            <CaretBottom v-show="showRightItem18" />
                            <CaretRight v-show="!showRightItem18" />
                          </el-icon>{{ $t('UI.基础') }}</div>
                        <div class="edit-form-item-container" :style="{height:showRightItem18?'auto':'0'}">
                          <div class="edit-form-item">
                            <div class="edit-form-label">{{ $t('UI.编码') }}</div>
                            <div class="edit-form-value">
                              <el-input disabled v-model="formCompenent.ValveArrayCode" size="small"></el-input>
                            </div>
                          </div>
                          <div class="edit-form-item">
                            <div class="edit-form-label">{{ $t('UI.名称') }}</div>
                            <div class="edit-form-value">
                              <el-input disabled v-model="formCompenent.ValveArrayName" size="small"></el-input>
                            </div>
                          </div>
                          <div class="edit-form-item">
                            <div class="edit-form-label">{{ $t('UI.尺寸') }}</div>
                            <div class="edit-form-value">
                              <el-input disabled v-model="formCompenent.tdtrNum" size="small"></el-input>
                            </div>
                          </div>
                          <!-- <div class="edit-form-item">
                        <div class="edit-form-label">X轴大小</div>
                        <div class="edit-form-value">
                          <el-input-number disabled :controls="false" :step="1" :min="1" v-model="formCompenent.tdNum" size="small" @input="changeFormCompenent('tdNum', formCompenent.tdNum)"></el-input-number>
                        </div>
                      </div> -->
                          <!-- <div class="edit-form-item">
                        <div class="edit-form-label">Y轴大小</div>
                        <div class="edit-form-value">
                          <el-input-number disabled :controls="false" :step="1" :min="1" v-model="formCompenent.trNum" size="small" @input="changeFormCompenent('trNum', formCompenent.trNum)"></el-input-number>
                        </div>
                      </div> -->

                        </div>
                        <!-- <span v-for="(item0,index0) in formCompenent.routeList" :key="index0">
                      <div v-if="item0" style="position:relative;border:1px solid #999;padding:8px 8px;margin-bottom:10px;padding-left:32px">
                        <i style="position:absolute;left:10px;top:10px;cursor:pointer;" class="zt-icon-jian1 ztIconfont" @click="deleteValveBattlepipelines(index0)"></i>
                        <el-form-item label="进口">
                          <span style="float:left;width:10%">X:</span>
                          <el-input-number style="float:left;width:40%" :controls="false" v-model="item0.inX" size="small" @change="changeValveBattleData" :step="1" :min="0"></el-input-number>
                          <span style="float:left;width:10%">Y:</span>
                          <el-input-number style="float:left;width:40%" :controls="false" v-model="item0.inY" size="small" @change="changeValveBattleData" :step="1" :min="0"></el-input-number>
                        </el-form-item>
                        <el-form-item label="出口">
                          <span style="float:left;width:10%">X:</span>
                          <el-input-number style="float:left;width:40%" :controls="false" v-model="item0.outX" size="small" @change="changeValveBattleData" :step="1" :min="0"></el-input-number>
                          <span style="float:left;width:10%">Y:</span>
                          <el-input-number style="float:left;width:40%" :controls="false" v-model="item0.outY" size="small" @change="changeValveBattleData" :step="1" :min="0"></el-input-number>
                        </el-form-item>
                        <el-form-item label="阀门点位">
                          <el-row style="height:24px;align-items:center;font-size:17px;justify-content: right;">
                            <el-icon style="cursor:pointer;color:#646464;" @click="addValveBattleDots(item0)">
                              <CirclePlus />
                            </el-icon>
                          </el-row>
                          <div v-if="item0.ValveBattleDots">
                            <span v-for="(item1,index1) in item0.ValveBattleDots" :key="index1">
                              <el-row style="margin-bottom:10px" v-if="item1">
                                <span style="float:left;width:10%;align-items:center;font-size:17px;display:flex;cursor:pointer;color:#646464">
                                  <el-icon @click="deleteValveBattleDots(item0,index1)">
                                    <Remove />
                                  </el-icon>
                                </span>
                                <span style="float:left;width:15%;text-align:center">X:</span>
                                <el-input-number style="float:left;width:30%" :controls="false" v-model="item1.dotX" size="small" @change="changeValveBattleData" :step="1" :min="0"></el-input-number>
                                <span style="float:left;width:15%;text-align:center">Y:</span>
                                <el-input-number style="float:left;width:30%" :controls="false" v-model="item1.dotY" size="small" @change="changeValveBattleData" :step="1" :min="0"></el-input-number>
                              </el-row>
                            </span>

                          </div>
                        </el-form-item>
                      </div>
                    </span>
                    <div class="edit-add-btn" @click="addValveBattlepipelines">添加路线</div> -->
                      </div>

                      <!-- 属性-液位计 -->
                      <div class="edit-detail-item" v-if="componentName=='ProgressLevel'">
                        <div class="edit-detail-head" @click="showRightItem29=!showRightItem29">
                          <el-icon class="edit-detail-head-icon" :size="16">
                            <CaretBottom v-show="showRightItem29" />
                            <CaretRight v-show="!showRightItem29" />
                          </el-icon>{{ $t('UI.量程设置') }}</div>
                        <div class="edit-form-item-container" :style="{height:showRightItem29?'auto':'0'}">
                          <!-- <div class="edit-form-item">
                        <div class="edit-form-label">最大量程</div>
                        <div class="edit-form-value">
                          <el-input-number :min="0" v-model="formCompenent.maxCount" @change="changeFormCompenent('maxCount',formCompenent.maxCount,'LiquidMeter')"></el-input-number>
                        </div>
                      </div> -->
                          <div class="edit-form-item" :style="{'margin-bottom':formCompenent.maxred?'25px':'5px'}">
                            <div class="edit-form-label">{{ $t('UI.点位') }}</div>
                            <div class="edit-form-value">
                              <el-input clearable :placeholder="$t('UI.分组.点位')" v-model="formCompenent.maxGroupItemName" :class="formCompenent.maxred?'inputRed ':''" @change="changePointItemName(formCompenent,formCompenent.maxGroupItemName,'maxPointId','maxred');changeFormCompenent('maxPointId', formCompenent.maxPointId,);changeFormCompenent('maxGroupItemName', formCompenent.maxGroupItemName)"></el-input>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div class="edit-detail-item" v-if="componentName=='ProgressLevel'">
                        <div class="edit-detail-head" @click="showRightItem40=!showRightItem40">
                          <el-icon class="edit-detail-head-icon" :size="16">
                            <CaretBottom v-show="showRightItem40" />
                            <CaretRight v-show="!showRightItem40" />
                          </el-icon>{{ $t('UI.实际液位') }}</div>
                        <div class="edit-form-item-container" :style="{height:showRightItem40?'auto':'0'}">
                          <div class="edit-form-item" :style="{'margin-bottom':formCompenent.red?'25px':'5px'}">
                            <div class="edit-form-label">{{ $t('UI.点位') }}</div>
                            <div class="edit-form-value">
                              <el-input clearable :placeholder="$t('UI.分组.点位')" v-model="formCompenent.groupItemName" :class="formCompenent.red?'inputRed ':''" @change="changePointItemName(formCompenent,formCompenent.groupItemName,'pointId','red');changeFormCompenent('pointId', formCompenent.pointId);changeFormCompenent('groupItemName', formCompenent.groupItemName)"></el-input>
                              <!-- <el-select filterable placeholder="请选择点位" v-model="formCompenent.pointId" clearable @change="changeFormCompenent('pointId', formCompenent.pointId,'LiquidMeterPoint',formCompenent)">
                            <el-option :label="pointLabel(item)" :value="item.poId" v-for="(item,index) in filterPointList(pointList,'')" :key="index">
                              <span>{{ item.poName }}</span>
                            </el-option>
                          </el-select> -->
                            </div>
                          </div>
                        </div>
                      </div>
                      <div class="edit-detail-item" v-if="componentName=='ProgressLevel'">
                        <div class="edit-detail-head" @click="showRightItem41=!showRightItem41">
                          <el-icon class="edit-detail-head-icon" :size="16">
                            <CaretBottom v-show="showRightItem41" />
                            <CaretRight v-show="!showRightItem41" />
                          </el-icon>{{ $t('UI.液位报警') }}</div>
                        <div class="edit-form-item-container" :style="{height:showRightItem41?'auto':'0'}">
                          <div class="edit-form-item" style="width:100%;margin-top:4px">
                            <div class="edit-form-label">{{ $t('UI.点位') }}</div>
                            <div class="edit-form-value ">
                              <el-input v-model="formCompenent.alarmGroupItemName" :class="formCompenent.valuered?'inputRed':''" @change="changePointItemName(formCompenent,formCompenent.alarmGroupItemName,'alarmPointId','valuered');changeFormCompenent('alarmPointId', formCompenent.alarmPointId);changeFormCompenent('alarmGroupItemName', formCompenent.alarmGroupItemName)"></el-input>
                            </div>
                          </div>
                          <el-radio-group class="parameterRadioGroup">
                            <!-- 选中的默认定义 -->
                            <div class="edit-form-item-container-in" style='padding-bottom:18px'>
                              <div class="edit-form-item">
                                <div class="edit-form-label">{{ $t('UI.值定义') }}</div>
                                <div class="edit-form-value"> </div>
                              </div>
                              <div v-for="(item0,index0) in formCompenent.defineList" :key="index0">
                                <div class="edit-form-item" style="padding-right:10px">
                                  <!-- <div style="width:49px" class="edit-form-item-more">
                              <i class="zt-icon-jian1 ztIconfont" @click="deleteDefine(index0,formCompenent.defineList,'LiquidMeter')"></i>
                            </div> -->

                                  <div style="width:46px;justify-content: right;" class="edit-form-item-more">
                                    <el-color-picker :predefine="predefineColorsProgressLevel" v-model="item0.color" @change="changeFormCompenent('defineList',formCompenent.defineList,'LiquidMeter')"></el-color-picker>
                                  </div>
                                  <div style="width:50px" class="edit-form-item-more">
                                    <el-input v-model="item0.operator" readonly></el-input>
                                    <!-- <el-select placeholder="请选择" v-model="item0.operator" @change="changeFormCompenent('defineList',formCompenent.defineList,'LiquidMeter')">
                                <el-option :label="item.label" :value="item.value" v-for="(item,index) in numberSymbolList" :key="index"></el-option>
                              </el-select> -->
                                  </div>
                                  <div style="width:62px" class="edit-form-item-more">
                                    <div class="edit-form-value edit-form-value-line">
                                      <el-input-number :controls="false" v-model="item0.value" @change="changeFormCompenent('defineList',formCompenent.defineList,'LiquidMeter')"></el-input-number>
                                    </div>
                                  </div>
                                  <div style="width: 52px" class="edit-form-item-more">
                                    <div class="edit-form-value edit-form-value-line">
                                      <el-input v-model="item0.valueName" readonly></el-input>
                                    </div>
                                  </div>
                                  <div style="width:26px;justify-content: right;cursor:pointer;cursor:pointer" class="edit-form-item-more" @click="changeFormCompenentAlarm(index0,formCompenent.defineList)">
                                    <i class="ztIconfont zt-icon-tianchongxing-" style="font-size:20px;color:red" v-show="item0.alarmOn"></i>
                                    <i class="ztIconfont zt-icon-bofangguanbi" style="font-size:20px;color:#666" v-show="!item0.alarmOn"></i>
                                  </div>
                                </div>
                                <!-- <div class="edit-form-item" style="width:100%;margin-top:4px">
                              <div class="edit-form-label">点位</div>
                              <div class="edit-form-value ">
                                <el-input v-model="item0.groupItemName" :class="item0.red?'inputRed':''" @change="changePointItemName(item0,item0.groupItemName,'pointId','red');changeFormCompenent('defineList',formCompenent.defineList,'LiquidMeter')"></el-input>
                              </div>
                            </div> -->
                              </div>
                              <!-- <div class="edit-add-btn" @click="addDefineStatusLiquidMeter">添加定义</div> -->

                            </div>
                          </el-radio-group>
                        </div>
                      </div>
                      <!-- 喇叭 -->
                      <div class="edit-detail-item" v-if="selectCell.data&&selectCell.data.attributes&&selectCell.data.attributes.type=='voice-Image'">
                        <div class="edit-detail-head" @click="showRightItem44=!showRightItem44">
                          <el-icon class="edit-detail-head-icon" :size="16">
                            <CaretBottom v-show="showRightItem44" />
                            <CaretRight v-show="!showRightItem44" />
                          </el-icon>{{ $t('UI.报警点位') }}</div>
                        <div class="edit-form-item-container" :style="{height:showRightItem44?'auto':'0'}">
                          <div class="edit-form-item" style="width:100%;margin-top:4px">
                            <div class="edit-form-label">{{ $t('UI.点位') }}</div>
                            <div class="edit-form-value ">
                              <el-input clearable :placeholder="$t('UI.分组.点位')" v-model="formDefault.textGroupItemName" :class="formDefault.red?
                            'inputRed ':''" @change="changePointIdDefaultItemName(formDefault,formDefault.textGroupItemName,'textPointId','red')"></el-input>
                            </div>
                          </div>
                          <div class="edit-form-item" style="width:100%;margin-top:4px;height:30px">

                          </div>
                        </div>
                      </div>
                      <!-- 参数-酒罐 -->
                      <div class="edit-detail-item" v-if="form.TankId">
                        <div class="edit-detail-head" @click="showRightItem27=!showRightItem27">
                          <el-icon class="edit-detail-head-icon" :size="16">
                            <CaretBottom v-show="showRightItem27" />
                            <CaretRight v-show="!showRightItem27" />
                          </el-icon>{{ $t('UI.基础') }}</div>
                        <div class="edit-form-item-container" :style="{height:showRightItem27?'auto':'0'}">
                          <div class="edit-form-item">
                            <div class="edit-form-label">{{ $t('UI.酒罐名称') }}</div>
                            <div class="edit-form-value">
                              <el-select filterable :placeholder="$t('UI.请选择')" v-model="form.TankId" @change="changeTank(form.TankId,TankList)">
                                <el-option :label="item.TankName" :value="item.TankId" v-for="(item,index) in TankList" :key="index"></el-option>
                              </el-select>
                            </div>
                          </div>
                          <div class="edit-form-item">
                            <div class="edit-form-label">{{ $t('UI.酒罐编码') }}</div>
                            <div class="edit-form-value">
                              <el-input disabled v-model="form.TankCode" size="small"></el-input>
                            </div>
                          </div>
                          <!-- <div class="edit-form-item">
                        <div class="edit-form-label">名称</div>
                        <div class="edit-form-value">
                          <el-input disabled v-model="form.TankName" size="small"></el-input>
                        </div>
                      </div> -->
                        </div>

                      </div>
                      <!-- 酒罐-动态属性 -->
                      <div class="edit-detail-item" v-if="form.TankId">
                        <div class="edit-detail-head" @click="showRightItem31=!showRightItem31">
                          <el-icon class="edit-detail-head-icon" :size="16">
                            <CaretBottom v-show="showRightItem31" />
                            <CaretRight v-show="!showRightItem31" />
                          </el-icon>{{ $t('UI.属性') }}</div>
                        <div class="edit-form-item-container" :style="{height:showRightItem31?'auto':'0'}">
                          <div class="edit-form-item-container-in" v-for="(item0,index0) in form.TankDAQTagItems" :key="index0">
                            <div class="edit-form-item" style="padding-right:8px">
                              <div style="width:20px" class="edit-form-item-more">
                              </div>
                              <el-tooltip :content="$t('UI.是否显示')" placement="left">
                                <el-switch style="width:36px" v-model="item0.checked" @change="changeTankSwitch(item0)"></el-switch>
                              </el-tooltip>
                              <el-input style="width:202px" disabled v-model="item0.ParamTypeName" :placeholder="$t('UI.参数名称')"></el-input>

                            </div>
                          </div>
                        </div>
                      </div>
                      <!-- 参数-路线-->
                      <!-- <div class="edit-detail-item" v-if="editTitle == $t('UI.编辑连线')">
                    <div class="edit-detail-head" @click="showRightItem28=!showRightItem28">
                      <el-icon class="edit-detail-head-icon" :size="16">
                        <CaretBottom v-show="showRightItem28" />
                        <CaretRight v-show="!showRightItem28" />
                      </el-icon>
                      绑定管线
                    </div>
                    <div class="edit-form-item-container" :style="{height:showRightItem28?'auto':'0'}">
                      <div v-if="parameterData.pipelines">
                        <div v-for="(item,index) in parameterData.pipelines" :key="index" :class="checkedPipelineIndex==index?'route-item route-item-checked':'route-item'" @click="checkRoute(item,index)">
                          <i class="zt-icon-jian1 ztIconfont" @click.stop="deletepipelines(index)"></i>
                          <span class="route-item-name">{{item.PipelineCode}}</span>
                        </div>
                      </div>
                    </div>
                    <div class="edit-add-btn" @click="addpipelines">选择管道</div>
                  </div> -->

                      <!-- 参数-基础-能源仪表 -->
                      <div class="edit-detail-item" style="height:100%" v-if="selectCell.data&&parameterData&&parameterData.basics&&editTitle != $t('UI.编辑连线')&&selectCell.data.attributes&&selectCell.data.attributes.categoryB==$t('UI.能源仪表')">
                        <div class="meter-container">
                          <div class="edit-detail-head" @click="showRightItem6=!showRightItem6">
                            <el-icon class="edit-detail-head-icon" :size="16">
                              <CaretBottom v-show="showRightItem6" />
                              <CaretRight v-show="!showRightItem6" />
                            </el-icon>{{ $t('UI.基础') }}</div>
                          <div class="edit-form-item-container" :style="{height:showRightItem6?'auto':'0'}">
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.编号') }}<span class="redstar">*</span></div>
                              <div class="edit-form-value">
                                <el-select v-if="!canEdit" filterable :placeholder="$t('UI.请选择')" v-model="parameterData.basics.code" @change="changeShiTi(parameterData.basics.code,shiTiList)">
                                  <el-option :label="item.code+'【'+item.name+'】'" :value="item.code" v-for="(item,index) in shiTiList" :key="index">
                                  </el-option>
                                </el-select>
                                <el-input v-else v-model="MeterFormData.MeterCode"></el-input>
                              </div>
                            </div>
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.名称') }}<span class="redstar">*</span> </div>
                              <div class="edit-form-value">
                                <el-input disabled v-model="parameterData.basics.name" v-if="!canEdit"> </el-input>
                                <el-input v-else v-model="MeterFormData.MeterName"></el-input>
                              </div>
                            </div>
                            <template v-if="selectCell.data&&selectCell.data.attributes&&selectCell.data.attributes.categoryB==$t('UI.能源仪表')">
                              <div>
                                <div class="edit-form-item">
                                  <div class="edit-form-label">{{ $t('UI.介质') }}<span class="redstar">*</span></div>
                                  <div class="edit-form-value">
                                    <el-input v-model="parameterData.basics.EnergyName" disabled v-if="!canEdit"></el-input>
                                    <el-select v-model="MeterFormData.EnergyId" filterable clearable v-else @change="changeEnergy()">
                                      <el-option v-for="item in EnergyList" :key="item.EnergyId" :value="item.EnergyId" :label="item.EnergyName"></el-option>
                                    </el-select>
                                  </div>
                                </div>
                                <div class="edit-form-item">
                                  <div class="edit-form-label">{{ $t('UI.类型') }}<span class="redstar">*</span></div>
                                  <div class="edit-form-value">
                                    <el-input v-model="parameterData.basics.DigitalEntityTypeName" disabled v-if="!canEdit"></el-input>
                                    <el-select v-model="MeterFormData.DigitalEntityTypeId" filterable clearable v-else @change="changeDigitalEntityType">
                                      <el-option v-for="item in DigitalEntityTypeList" :key="item.DigitalEntityTypeId" :value="item.DigitalEntityTypeId" :label="item.DigitalEntityTypeName"></el-option>
                                    </el-select>
                                  </div>
                                </div>
                                <div class="edit-form-item">
                                  <div class="edit-form-label">{{ $t('UI.归属') }}</div>
                                  <div class="edit-form-value">
                                    <el-input v-model="parameterData.basics.PhysicalModelTypeName" disabled v-if="!canEdit"></el-input>
                                    <el-select v-model="MeterFormData.PhysicalModelType" filterable clearable :placeholder="$t('UI.请选择')" v-else @change="selectPhysicalModelType">
                                      <el-option v-for="item in PhysicalModelTypeList" :key="item.EnumValue" :value="item.EnumValue" :label="item.DisplayName"></el-option>
                                    </el-select>
                                  </div>
                                </div>
                                <div class="edit-form-item" v-if="MeterFormData.PhysicalModelType">
                                  <div class="edit-form-label">{{PhysicalModelIDLabel+':'}}</div>
                                  <div class="edit-form-value">
                                    <el-input v-model="parameterData.basics.PhysicalModelName" disabled v-if="!canEdit"></el-input>
                                    <el-select v-else-if="MeterFormData.PhysicalModelType==1000" v-model="MeterFormData.PhysicalModelId" filterable clearable :placeholder="$t('UI.请选择')">
                                      <el-option v-for="item in SiteList" :key="item.SiteId" :value="item.SiteId" :label="item.SiteName"></el-option>
                                    </el-select>
                                    <el-select v-else-if="MeterFormData.PhysicalModelType==1001" v-model="MeterFormData.PhysicalModelId" filterable clearable :placeholder="$t('UI.请选择')">
                                      <el-option v-for="item in AreaList" :key="item.AreaId" :value="item.AreaId" :label="item.AreaName"></el-option>
                                    </el-select>
                                    <el-select v-else-if="MeterFormData.PhysicalModelType==1002" v-model="MeterFormData.PhysicalModelId" filterable clearable :placeholder="$t('UI.请选择')">
                                      <el-option v-for="item in WorkCenterList" :key="item.WorkCenterId" :value="item.WorkCenterId" :label="item.WorkCenterName"></el-option>
                                    </el-select>
                                    <el-select v-else-if="MeterFormData.PhysicalModelType==1003" v-model="MeterFormData.PhysicalModelId" filterable clearable :placeholder="$t('UI.请选择')">
                                      <el-option v-for="item in WorkUnitList" :key="item.WorkUnitId" :value="item.WorkUnitId" :label="item.WorkUnitName"></el-option>
                                    </el-select>
                                    <el-select v-else v-model="MeterFormData.PhysicalModelId" filterable clearable :placeholder="$t('UI.请选择')">
                                    </el-select>
                                  </div>
                                </div>
                                <div class="edit-form-item">
                                  <div class="edit-form-label">{{ $t('UI.父级仪表') }}</div>
                                  <div class="edit-form-value">
                                    <el-input v-model="parameterData.basics.ParentMeterName" disabled v-if="!canEdit"></el-input>
                                    <el-select v-model="MeterFormData.ParentMeterId" filterable clearable v-else>
                                      <el-option v-for="item in filterMeterList()" :key="item.MeterId" :value="item.MeterId" :label="item.MeterName"></el-option>
                                    </el-select>
                                  </div>
                                </div>
                                <div class="edit-form-item">
                                  <div class="edit-form-label">{{ $t('UI.能源阶段') }}</div>
                                  <div class="edit-form-value">
                                    <el-input v-model="parameterData.basics.EnergyStageName" disabled v-if="!canEdit"></el-input>
                                    <el-select v-model="MeterFormData.EnergyStageId" filterable clearable v-else>
                                      <el-option v-for="item in EnergyStageList" :key="item.Key" :value="item.Key" :label="item.Description"></el-option>
                                    </el-select>
                                  </div>
                                </div>
                                <div class="edit-form-item">
                                  <div class="edit-form-label">{{ $t('UI.供应商') }}</div>
                                  <div class="edit-form-value">
                                    <el-input v-model="parameterData.basics.SupplierName" disabled v-if="!canEdit"></el-input>
                                    <el-select v-model="MeterFormData.SupplierId" filterable clearable v-else>
                                      <el-option v-for="item in SupplierList" :key="item.SupplierId" :value="item.SupplierId" :label="item.SupplierName"></el-option>
                                    </el-select>
                                  </div>
                                </div>
                                <!-- <div class="edit-form-item">
                                  <div class="edit-form-label">是否关键</div>
                                  <div class="edit-form-value">
                                    <el-checkbox disabled v-model="parameterData.basics.IsKey" style="float:right" v-if="!canEdit" :true-value="1" :false-value="0"></el-checkbox>
                                    <el-checkbox v-model="MeterFormData.IsKey" style="float:right" v-else :true-value="1" :false-value="0"></el-checkbox>
                                  </div>
                                </div> -->
                                <div class="edit-form-item">
                                  <div class="edit-form-label">{{ $t('UI.是否手动') }}</div>
                                  <div class="edit-form-value">
                                    <el-checkbox disabled v-model="parameterData.basics.IsManual" style="float:right" v-if="!canEdit" :true-value="1" :false-value="0"></el-checkbox>
                                    <el-checkbox v-model="MeterFormData.IsManual" style="float:right" v-else :true-value="1" :false-value="0"></el-checkbox>
                                  </div>
                                </div>
                                <div class="edit-form-item">
                                  <div class="edit-form-label">{{ $t('UI.是否虚拟') }}</div>
                                  <div class="edit-form-value">
                                    <el-checkbox disabled v-model="parameterData.basics.IsVirtual" style="float:right" v-if="!canEdit" :true-value="1" :false-value="0"></el-checkbox>
                                    <el-checkbox v-model="MeterFormData.IsVirtual" style="float:right" v-else :true-value="1" :false-value="0"></el-checkbox>
                                  </div>
                                </div>
                                <div class="edit-form-item">
                                  <div class="edit-form-label">{{ $t('UI.是否可用') }}</div>
                                  <div class="edit-form-value">
                                    <el-checkbox disabled v-model="parameterData.basics.IsEnable" style="float:right" v-if="!canEdit" :true-value="1" :false-value="0"></el-checkbox>
                                    <el-checkbox v-model="MeterFormData.IsEnable" style="float:right" v-else :true-value="1" :false-value="0"></el-checkbox>
                                  </div>
                                </div>
                              </div>
                            </template>
                          </div>
                          <template v-if="!canEdit">
                            <div class="edit-detail-head" @click="showRightItem45=!showRightItem45" v-if="parameterData.basics.MeterPropItem&&false">
                              <el-icon class="edit-detail-head-icon" :size="16">
                                <CaretBottom v-show="showRightItem45" />
                                <CaretRight v-show="!showRightItem45" />
                              </el-icon>{{ $t('UI.属性') }}</div>
                            <div class="edit-form-item-container" :style="{height:showRightItem45?'auto':'0'}" v-if="false">
                              <div class="edit-form-item" v-for="(item,index) in parameterData.basics.MeterPropItem" :key="index">
                                <div class="edit-form-label" style="width:32px">
                                  <el-tooltip :content="$t('UI.是否显示')" placement="left">
                                    <el-switch v-model="item.checked" @change="changeMeterPropSwitch(item)"></el-switch>
                                  </el-tooltip>
                                </div>
                                <div class="edit-form-label ">{{item.MeterPropName}}</div>
                                <div class="edit-form-value" style="width:calc(100% - 130px)">
                                  <el-select :disabled="!canEdit" v-model="item.MeterPropValue" filterable clearable :placeholder="$t('UI.请选择')" v-if="item.DataSourceType=='SelectItem'" style="width:100%">
                                    <el-option v-for="item in item.MeterPropDict" :key="item.MeterPropDictValue" :value="item.MeterPropDictValue" :label="item.MeterPropDictValue"></el-option>
                                  </el-select>
                                  <div v-else>
                                    <!-- 布尔类型 -->
                                    <el-checkbox :disabled="!canEdit" v-model="item.MeterPropValue" v-if="item.ValueType==1210" :true-label="'1'" :false-label="'0'" />
                                    <!-- Int,Int16,UInt -->
                                    <el-input-number v-model="item.MeterPropValue" :disabled="!canEdit" v-else-if="item.ValueType==1220||item.ValueType==1221||item.ValueType==1222" :precision="0"></el-input-number>
                                    <!-- Float -->
                                    <el-input-number v-model="item.MeterPropValue" :disabled="!canEdit" v-else-if="item.ValueType==1230"></el-input-number>
                                    <!-- String 1290-->
                                    <el-input v-model="item.MeterPropValue" :disabled="!canEdit" v-else :placeholder="$t('UI.请输入属性值')"></el-input>

                                  </div>
                                </div>
                              </div>
                            </div>
                            <div class="edit-detail-head" @click="showRightItem46=!showRightItem46" v-if="parameterData.basics.MeterParamItem">
                              <el-icon class="edit-detail-head-icon" :size="16">
                                <CaretBottom v-show="showRightItem46" />
                                <CaretRight v-show="!showRightItem46" />
                              </el-icon>{{ $t('UI.参数') }}</div>
                            <div class="edit-form-item-container" :style="{height:showRightItem46?'auto':'0'}">
                              <div class="edit-form-item" v-for="(item,index) in parameterData.basics.MeterParamItem" :key="index">
                                <div class="edit-form-label" style="width:32px">
                                  <el-tooltip :content="$t('UI.是否显示')" placement="left">
                                    <el-switch v-model="item.checked" @change="changeMeterParamSwitch(item)"></el-switch>
                                  </el-tooltip>
                                </div>
                                <div class="edit-form-label">{{item.ParamName}}</div>
                                <div class="edit-form-value" style="width:calc(100% - 130px)">
                                  <el-input v-model="item.TagFullName" :disabled="!canEdit" :placeholder="$t('UI.请输入点位')"></el-input>
                                </div>
                              </div>
                            </div>
                            <!-- <div class="edit-detail-head" @click="showRightItem47=!showRightItem47" v-if="parameterData.basics.EqMeter">
                          <el-icon class="edit-detail-head-icon" :size="16">
                            <CaretBottom v-show="showRightItem47" />
                            <CaretRight v-show="!showRightItem47" />
                          </el-icon>
                          绑定设备
                        </div>
                        <div class="edit-form-item-container" :style="{height:showRightItem47?'auto':'0'}">
                          <div class="edit-form-item" v-for="(item,index) in parameterData.basics.EqMeter" :key="index">
                            <div class="edit-form-label">设备名称</div>
                            <div class="edit-form-value">
                              <el-select v-model="item.EqId" filterable :clearable="false" :placeholder="$t('UI.请选择')" v-on:change="SelectEq(item)" :disabled="!canEdit">
                                <el-option v-for="(item, index) in EqList" :key="index" :value="item.EqId" :label="item.EqName">
                                </el-option>
                              </el-select>
                            </div>
                          </div>
                        </div> -->
                          </template>
                          <!-- 新增仪表的时候 -->
                          <template v-else>
                            <div class="edit-detail-head" @click="showRightItem45=!showRightItem45" v-if="MeterFormData.MeterPropItem&&MeterFormData.DigitalEntityTypeId&&false">
                              <el-icon class="edit-detail-head-icon" :size="16">
                                <CaretBottom v-show="showRightItem45" />
                                <CaretRight v-show="!showRightItem45" />
                              </el-icon>{{ $t('UI.属性') }}</div>
                            <div class="edit-form-item-container" :style="{height:showRightItem45?'auto':'0'}" v-if="false">
                              <div class="edit-form-item" v-for="(item,index) in MeterFormData.MeterPropItem" :key="index">
                                <div class="edit-form-label">{{item.MeterPropName}}</div>
                                <div class="edit-form-value">
                                  <el-select :disabled="!canEdit" v-model="item.MeterPropValue" filterable clearable :placeholder="$t('UI.请选择')" v-if="item.DataSourceType=='SelectItem'" style="width:100%">
                                    <el-option v-for="item in item.MeterPropDict" :key="item.MeterPropDictValue" :value="item.MeterPropDictValue" :label="item.MeterPropDictValue"></el-option>
                                  </el-select>
                                  <div v-else>
                                    <!-- 布尔类型 -->
                                    <el-checkbox :disabled="!canEdit" v-model="item.MeterPropValue" v-if="item.ValueType==1210" :true-label="'1'" :false-label="'0'" />
                                    <!-- Int,Int16,UInt -->
                                    <el-input-number v-model="item.MeterPropValue" :disabled="!canEdit" v-else-if="item.ValueType==1220||item.ValueType==1221||item.ValueType==1222" :precision="0"></el-input-number>
                                    <!-- Float -->
                                    <el-input-number v-model="item.MeterPropValue" :disabled="!canEdit" v-else-if="item.ValueType==1230"></el-input-number>
                                    <!-- String 1290-->
                                    <el-input v-model="item.MeterPropValue" :disabled="!canEdit" v-else :placeholder="$t('UI.请输入属性值')"></el-input>

                                  </div>
                                </div>
                              </div>
                            </div>
                            <div class="edit-detail-head" @click="showRightItem46=!showRightItem46" v-if="MeterFormData.MeterParamItem&&MeterFormData.DigitalEntityTypeId">
                              <el-icon class="edit-detail-head-icon" :size="16">
                                <CaretBottom v-show="showRightItem46" />
                                <CaretRight v-show="!showRightItem46" />
                              </el-icon>{{ $t('UI.参数') }}</div>
                            <div class="edit-form-item-container" :style="{height:showRightItem46?'auto':'0'}">
                              <div class="edit-form-item" v-for="(item,index) in MeterFormData.MeterParamItem" :key="index">
                                <div class="edit-form-label">{{item.ParamName}}</div>
                                <div class="edit-form-value">
                                  <!-- <el-input v-model="item.TagFullName" :disabled="!canEdit" placeholder="请输入点位"></el-input> -->
                                  <el-input clearable :placeholder="$t('UI.请输入点位')" v-model="item.TagFullName" :class="item.red? 'inputRed ':''" @change="changePointItemName(item,item.TagFullName,'TagId','red')"></el-input>
                                </div>
                              </div>
                            </div>
                            <!-- <div class="edit-detail-head" @click="showRightItem47=!showRightItem47" v-if="MeterFormData.EqMeter">
                          <el-icon class="edit-detail-head-icon" :size="16">
                            <CaretBottom v-show="showRightItem47" />
                            <CaretRight v-show="!showRightItem47" />
                          </el-icon>
                          绑定设备
                        </div>
                        <div class="edit-form-item-container" :style="{height:showRightItem47?'auto':'0'}">
                          <div class="edit-form-item" v-for="(item,index) in MeterFormData.EqMeter" :key="index">
                            <div class="edit-form-label">设备名称</div>
                            <div class="edit-form-value">
                              <el-select v-model="item.EqId" filterable :clearable="false" :placeholder="$t('UI.请选择')" v-on:change="SelectEq(item)" :disabled="!canEdit">
                                <el-option v-for="(item, index) in EqList" :key="index" :value="item.EqId" :label="item.EqName">
                                </el-option>
                              </el-select>
                            </div>
                          </div>
                          <div class="edit-add-btn" @click="addEq">添加设备</div>
                        </div> -->
                          </template>

                        </div>
                        <div style="position:absolute;bottom:0px;left:0;right:0;height:60px;display:flex;align-items: center;justify-content: center;">
                          <el-button style="background-color: var(--color-theme1);border-color: var(--color-theme1);color:#fff" v-if="canEdit" @click="saveMeter" :loading="edit_loading">{{ $t('UI.保存') }}</el-button>
                          <el-button v-if="canEdit" @click="cancelMeter">{{ $t('UI.取消') }}</el-button>
                          <el-button style="background-color: var(--color-theme1);border-color: var(--color-theme1);color:#fff" v-if="!canEdit" @click="addMeter">{{ $t('UI.新建仪表') }}</el-button>
                          <!-- <el-button style="background-color: var(--color-theme1);border-color: var(--color-theme1);color:#fff" v-if="!canEdit&&parameterData.basics&&parameterData.basics.code" @click="editMeter">编辑仪表</el-button> -->
                        </div>
                      </div>

                      <!-- 参数-基础-非能源仪表 -->
                      <div class="edit-detail-item" v-else-if="selectCell.data&&parameterData&&parameterData.basics&&editTitle != $t('UI.编辑连线')&&selectCell.data.attributes.categoryB!=$t('UI.能源仪表')">
                        <div class="edit-detail-head" @click="showRightItem6=!showRightItem6">
                          <el-icon class="edit-detail-head-icon" :size="16">
                            <CaretBottom v-show="showRightItem6" />
                            <CaretRight v-show="!showRightItem6" />
                          </el-icon>{{ $t('UI.基础') }}</div>
                        <div class="edit-form-item-container" :style="{height:showRightItem6?'auto':'0'}">
                          <div class="edit-form-item">
                            <div class="edit-form-label">{{ $t('UI.编号') }}<span class="redstar">*</span></div>
                            <div class="edit-form-value">
                              <!-- <el-select filterable placeholder="请选择" v-model="parameterData.basics.code" @change="changeShiTi(parameterData.basics.code,shiTiList)">
                            <el-option :label="item.code+'【'+item.name+'】'" :value="item.code" v-for="(item,index) in shiTiList" :key="index">
                            </el-option>
                          </el-select> -->
                              <el-input v-model="parameterData.basics.code"> </el-input>
                            </div>
                          </div>
                          <div class="edit-form-item">
                            <div class="edit-form-label">{{ $t('UI.名称') }}<span class="redstar">*</span> </div>
                            <div class="edit-form-value">
                              <el-input v-model="parameterData.basics.name"> </el-input>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div class="edit-detail-item-container-in" v-if="selectCell.data&&(parameterData.basics||parameterData.flowBasics)&&editTitle != $t('UI.编辑连线')&&selectCell.data.attributes.categoryB!=$t('UI.能源仪表')" :style="{top:showRightItem6&&parameterData&&(parameterData.basics)?'117px':(parameterData&&(parameterData.basics))?'57px':'0'}">
                        <!-- 参数-流量计 -->
                        <div class="edit-detail-item" v-if="parameterData&&parameterData.flowBasics">
                          <div class="edit-detail-head" @click="showRightItem30=!showRightItem30">
                            <el-icon class="edit-detail-head-icon" :size="16">
                              <CaretBottom v-show="showRightItem30" />
                              <CaretRight v-show="!showRightItem30" />
                            </el-icon>{{ $t('UI.属性') }}</div>
                          <div class="edit-form-item-container" :style="{height:showRightItem30?'auto':'0'}">
                            <div class="edit-form-item-container-in" v-for="(item0,index0) in parameterData.flowBasics" :key="index0">
                              <div class="edit-form-item">
                                <div style="width:49px" class="edit-form-label">
                                  {{ $t('UI.点位') }}
                                  <!-- <i class="zt-icon-jian1 ztIconfont" @click="deleteDefine(index0,parameterData.flowBasics)"></i> -->
                                </div>
                                <div class="edit-form-value">
                                  <!-- <el-select filterable placeholder="请选择点位" v-model="item0.pointId" clearable @change="changePointId(item0,item0.pointId,'groupItemName','flow')">
                                <el-option :label="pointLabel(item)" :value="item.poId" v-for="(item,index) in filterPointList(pointList,'')" :key="index">
                                  <span>{{ item.poName }}</span>
                                </el-option>
                              </el-select> -->

                                  <el-input clearable :placeholder="$t('UI.分组.点位')" v-model="item0.groupItemName" :class="item0.red?
                            'inputRed ':''" @change="changePointItemName(item0,item0.groupItemName,'pointId','red','flow')"></el-input>
                                </div>
                              </div>
                              <div class="edit-form-item" style="padding-right:8px">
                                <div style="width:49px" class="edit-form-item-more">
                                </div>
                                <el-tooltip :content="$t('UI.是否显示')" placement="left">
                                  <el-switch style="width:36px" v-model="item0.checked" @change="changeFlowSwitch(parameterData.flowBasics,item0)"></el-switch>
                                </el-tooltip>
                                <!-- @input="changeInputFlowLabelName(parameterData.flowBasics,item0)" -->
                                <el-input style="width:70px" v-model="item0.labelName" :placeholder="$t('UI.名称')" readonly></el-input>
                                <el-input style="width:70px" v-model="item0.unitName" :placeholder="$t('UI.单位')" @change="changeInputFlowUnitName(parameterData.flowBasics,item0)"></el-input>
                              </div>
                            </div>
                            <div class="edit-form-item" style="margin-bottom:24px">
                              <div style="width:49px" class="edit-form-label">{{ $t('UI.清零点位') }}</div>
                              <div class="edit-form-value">
                                <el-input clearable :placeholder="$t('UI.分组.点位')" v-model="parameterData.basics.clearGroupItemName" :class="parameterData.basics.red?
                            'inputRed ':''" @change="changePointItemName(parameterData.basics,parameterData.basics.clearGroupItemName,'pointId','red','flow')"></el-input>
                              </div>
                            </div>
                            <!-- <div class="edit-add-btn" @click="addDefineFlowBasics">添加参数</div> -->
                          </div>
                        </div>
                        <!-- 参数-状态 -->
                        <div class="edit-detail-item" v-if="parameterData&&parameterData.status">
                          <div class="edit-detail-head" @click="showRightItem7=!showRightItem7">
                            <el-icon class="edit-detail-head-icon" :size="16">
                              <CaretBottom v-show="showRightItem7" />
                              <CaretRight v-show="!showRightItem7" />
                            </el-icon>{{ $t('UI.运行状态') }}</div>
                          <div class="edit-form-item-container" :style="{height:showRightItem7?'auto':'0'}">
                            <!-- <div class="edit-form-item">
                          <div class="edit-form-label">设备参数</div>
                          <div class="edit-form-value">
                            <el-select v-model="parameterData.status.ParamTypeId" filterable clearable :placeholder="$t('UI.请选择')" @change="changeParamType(parameterData.status,parameterData.status.ParamTypeId)">
                              <el-option v-for="(item, index) in ParamTypeList" :key="index" :value="item.ParamTypeId" :label="item.ParamName"></el-option>
                            </el-select>
                          </div>
                        </div> -->
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.点位') }}</div>
                              <div class="edit-form-value">
                                <el-input clearable :placeholder="$t('UI.分组.点位')" v-model="parameterData.status.groupItemName" :class="parameterData.status.red?'inputRed':''" @change="changePointItemName(parameterData.status,parameterData.status.groupItemName,'pointId','red')"></el-input>
                                <!-- <el-select filterable placeholder="请选择点位" v-model="parameterData.status.pointId" clearable @change="changePointId(parameterData.status,parameterData.status.pointId,'groupItemName')">
                              <el-option :label="pointLabel(item)" :value="item.poId" v-for="(item,index) in filterPointList(pointList,'运行状态')" :key="index">
                                <span>{{ item.poName }}</span>
                              </el-option>
                            </el-select> -->
                              </div>
                            </div>
                            <el-radio-group class="parameterRadioGroup">
                              <!-- 选中的默认定义 -->
                              <div class="edit-form-item-container-in">
                                <div class="edit-form-item">
                                  <div class="edit-form-label">{{ $t('UI.值定义') }}</div>
                                  <div class="edit-form-value"> </div>
                                </div>
                                <div class="edit-form-item" v-for="(item0,index0) in parameterData.status.defineList" :key="index0" style="padding-right:8px">
                                  <div style="width:49px" class="edit-form-item-more">
                                    <i class="zt-icon-jian1 ztIconfont" @click="deleteDefine(index0,parameterData.status.defineList)"></i>
                                    <!-- <el-radio :label="item0.value"></el-radio> -->
                                  </div>
                                  <div style="width:60px" class="edit-form-item-more">
                                    <el-select :placeholder="$t('UI.请选择')" v-model="item0.operator">
                                      <el-option :label="item.label" :value="item.value" v-for="(item,index) in numberSymbolList" :key="index"></el-option>
                                    </el-select>
                                  </div>
                                  <div style="width:55px" class="edit-form-item-more">
                                    <div class="edit-form-value edit-form-value-line">
                                      <el-input v-model="item0.value"></el-input>
                                    </div>
                                  </div>
                                  <div style="width:70px" class="edit-form-item-more">
                                    <el-select :placeholder="$t('UI.请选择')" v-model="item0.type">
                                      <el-option :label="item" :value="item" v-for="(item,index) in statusList" :key="index"></el-option>
                                    </el-select>
                                  </div>
                                  <div style="width:10px" class="edit-form-item-more edit-form-item-more-dots">
                                    <el-popover placement="left" :width="200" trigger="hover" :show-arrow="false">
                                      <template #reference>
                                        <i class="zt-icon-gengduo ztIconfont "></i>
                                      </template>
                                      <div class="edit-form-item-more-action" style="display:flex" v-show="!item0.imgUrl">
                                        <!-- <el-upload style="display:inline-block" accept=".jpg,.jpeg,.png,.ico,.svg" :before-upload="beforeUpload" :http-request="(file)=>imgUploadUrlStatusDefine(file, item0) " :show-file-list="false"> -->
                                        <i class="zt-icon-tupian ztIconfont" @click="chooseStateImg(item0)"></i>
                                        <!-- </el-upload> -->
                                        <!-- <i class="zt-icon-shanchu ztIconfont" @click="deleteDefine(index0,parameterData.status.defineList)"></i> -->
                                      </div>
                                      <!-- <el-upload accept=".jpg,.jpeg,.png,.ico,.svg" v-if="item0.imgUrl" :before-upload="beforeUpload" :http-request="(file)=>imgUploadUrlStatusDefine(file, item0) " :show-file-list="false"> -->
                                      <el-image style="width: 64px; height: auto;cursor:pointer" :src=" item0.imgUrl" v-show="item0.imgUrl" fit="contain" @click="chooseStateImg(item0)" />
                                      <el-icon style="position:absolute;right:6px;top:6px;color:#ea1f1f;cursor:pointer" v-show="item0.imgUrl" @click.stop="item0.imgUrl=''">
                                        <Delete />
                                      </el-icon>
                                      <!-- </el-upload> -->
                                    </el-popover>

                                  </div>
                                </div>
                              </div>

                            </el-radio-group>
                            <div class="edit-add-btn" @click="addDefineStatus">{{ $t('UI.添加定义') }}</div>
                          </div>
                        </div>
                        <!-- 参数-模式 -->
                        <div class="edit-detail-item" v-if="parameterData&&parameterData.modes">
                          <div class="edit-detail-head" @click="showRightItem8=!showRightItem8">
                            <el-icon class="edit-detail-head-icon" :size="16">
                              <CaretBottom v-show="showRightItem8" />
                              <CaretRight v-show="!showRightItem8" />
                            </el-icon>{{ $t('UI.控制模式') }}</div>
                          <div class="edit-form-item-container" :style="{height:showRightItem8?'auto':'0'}">
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.点位') }}</div>
                              <div class="edit-form-value">
                                <el-input clearable :placeholder="$t('UI.分组.点位')" v-model="parameterData.modes.groupItemName" :class="parameterData.modes.red?'inputRed':''" @change="changePointItemName(parameterData.modes,parameterData.modes.groupItemName,'pointId','red')"></el-input>
                              </div>
                            </div>
                            <el-radio-group class="parameterRadioGroup">
                              <div class="">
                                <div class="edit-form-item">
                                  <div class="edit-form-label">{{ $t('UI.值定义') }}</div>
                                  <div class="edit-form-value"> </div>
                                </div>
                                <div class="edit-form-item" style="padding-right:8px" v-for="(item0,index0) in parameterData.modes.defineList" :key="index0">
                                  <div style="width:49px" class="edit-form-item-more">
                                  </div>
                                  <div style="width:60px" class="edit-form-item-more">
                                    <el-input readonly :value="item0.operator"></el-input>
                                  </div>
                                  <div style="width:55px" class="edit-form-item-more">
                                    <div class="edit-form-value edit-form-value-line">
                                      <el-input readonly :value="item0.value"></el-input>
                                    </div>
                                  </div>
                                  <div style="width:70px" class="edit-form-item-more">
                                    <el-input readonly :value="item0.type"></el-input>
                                  </div>
                                  <div style="width:10px" class="edit-form-item-more edit-form-item-more-dots">
                                    <el-popover placement="left" :width="200" trigger="hover" :show-arrow="false">
                                      <template #reference>
                                        <i class="zt-icon-gengduo ztIconfont "></i>
                                      </template>
                                      <div class="edit-form-item-more-action" style="display:flex" v-show="!item0.imgUrl">
                                        <i class="zt-icon-tupian ztIconfont" @click="chooseStateImg(item0)"></i>
                                      </div>
                                      <el-image style="width: 64px; height: auto;cursor:pointer" :src=" item0.imgUrl" v-show="item0.imgUrl" fit="contain" @click="chooseStateImg(item0)" />

                                      <el-icon style="position:absolute;right:6px;top:6px;color:#ea1f1f;cursor:pointer" v-show="item0.imgUrl" @click.stop="item0.imgUrl=''">
                                        <Delete />
                                      </el-icon>
                                    </el-popover>
                                  </div>
                                </div>
                                <!-- <div class="edit-form-item" style="padding-right:8px">

                              <div style="width:49px" class="edit-form-item-more">
                              </div>
                              <div style="width:60px" class="edit-form-item-more">
                                <el-input readonly value="="></el-input>
                              </div>
                              <div style="width:55px" class="edit-form-item-more">
                                <div class="edit-form-value edit-form-value-line">
                                  <el-input readonly value="false"></el-input>
                                </div>
                              </div>
                              <div style="width:70px" class="edit-form-item-more">
                                <el-input readonly value="手动"></el-input>
                              </div>
                            </div> -->

                                <!-- <div class="edit-form-item" v-for="(item0,index0) in parameterData.modes.defineList" :key="index0" style="padding-right:8px">
                              <div style="width:49px" class="edit-form-item-more">
                                <i class="zt-icon-jian1 ztIconfont" @click="deleteDefine(index0,parameterData.modes.defineList)"></i>
                              </div>
                              <div style="width:60px" class="edit-form-item-more">
                                <el-select placeholder="请选择" v-model="item0.operator">
                                  <el-option :label="item.label" :value="item.value" v-for="(item,index) in numberSymbolList" :key="index"></el-option>
                                </el-select>
                              </div>
                              <div style="width:55px" class="edit-form-item-more">
                                <div class="edit-form-value edit-form-value-line">
                                  <el-input :controls="false" v-model="item0.value"></el-input>
                                </div>
                              </div>
                              <div style="width:70px" class="edit-form-item-more">
                                <el-select placeholder="请选择" v-model="item0.type">
                                  <el-option :label="item" :value="item" v-for="(item,index) in modeList" :key="index"></el-option>
                                </el-select>
                              </div>
                           
                            </div> -->
                              </div>
                            </el-radio-group>
                            <!-- <div class="edit-add-btn" @click="addDefineModes">添加定义</div> -->
                          </div>
                        </div>
                        <!-- 参数-维修模式 -->
                        <div class="edit-detail-item" v-if="parameterData&&parameterData.repairMode">
                          <div class="edit-detail-head" @click="showRightItem34=!showRightItem34">
                            <el-icon class="edit-detail-head-icon" :size="16">
                              <CaretBottom v-show="showRightItem34" />
                              <CaretRight v-show="!showRightItem34" />
                            </el-icon>{{ $t('UI.维修模式') }}</div>
                          <div class="edit-form-item-container" :style="{height:showRightItem34?'auto':'0'}">
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.点位') }}</div>
                              <div class="edit-form-value">

                                <el-input clearable :placeholder="$t('UI.分组.点位')" v-model="parameterData.repairMode.groupItemName" :class="parameterData.repairMode.red?'inputRed':''" @change="changePointItemName(parameterData.repairMode,parameterData.repairMode.groupItemName,'pointId','red')"></el-input>
                                <!-- <el-select filterable placeholder="请选择点位" v-model="parameterData.repairMode.pointId" clearable @change="changePointId(parameterData.repairMode,parameterData.repairMode.pointId,'groupItemName')">
                              <el-option :label="pointLabel(item)" :value="item.poId" v-for="(item,index) in filterPointList(pointList,'')" :key="index">
                                <span>{{ item.poName }}</span>
                              </el-option>
                            </el-select> -->
                              </div>
                            </div>
                            <el-radio-group class="parameterRadioGroup">
                              <!-- edit-form-item-container-in -->
                              <div class="">
                                <div class="edit-form-item">
                                  <div class="edit-form-label">{{ $t('UI.值定义') }}</div>
                                  <div class="edit-form-value"> </div>
                                </div>
                                <div class="edit-form-item" style="padding-right:8px" v-for="(item0,index0) in parameterData.repairMode.defineList" :key="index0">
                                  <div style="width:49px" class="edit-form-item-more">
                                  </div>
                                  <div style="width:60px" class="edit-form-item-more">
                                    <el-input readonly :value="item0.operator"></el-input>
                                  </div>
                                  <div style="width:55px" class="edit-form-item-more">
                                    <div class="edit-form-value edit-form-value-line">
                                      <el-input readonly :value="item0.value"></el-input>
                                    </div>
                                  </div>
                                  <div style="width:70px" class="edit-form-item-more">
                                    <el-input readonly :value="item0.type"></el-input>
                                  </div>
                                  <div style="width:10px" class="edit-form-item-more edit-form-item-more-dots">
                                    <el-popover placement="left" :width="200" trigger="hover" :show-arrow="false">
                                      <template #reference>
                                        <i class="zt-icon-gengduo ztIconfont "></i>
                                      </template>
                                      <div class="edit-form-item-more-action" style="display:flex" v-show="!item0.imgUrl">
                                        <i class="zt-icon-tupian ztIconfont" @click="chooseStateImg(item0)"></i>
                                      </div>
                                      <el-image style="width: 64px; height: auto;cursor:pointer" :src=" item0.imgUrl" v-show="item0.imgUrl" fit="contain" @click="chooseStateImg(item0)" />

                                      <el-icon style="position:absolute;right:6px;top:6px;color:#ea1f1f;cursor:pointer" v-show="item0.imgUrl" @click.stop="item0.imgUrl=''">
                                        <Delete />
                                      </el-icon>
                                    </el-popover>
                                  </div>
                                </div>
                                <!-- <div class="edit-form-item" style="padding-right:8px">
                              <div style="width:49px" class="edit-form-item-more">
                              </div>
                              <div style="width:60px" class="edit-form-item-more">
                                <el-input readonly value="="></el-input>
                              </div>
                              <div style="width:55px" class="edit-form-item-more">
                                <div class="edit-form-value edit-form-value-line">
                                  <el-input readonly value="true"></el-input>
                                </div>
                              </div>
                              <div style="width:70px" class="edit-form-item-more">
                                <el-input readonly value="维修"></el-input>
                              </div>
                            </div>
                            <div class="edit-form-item" style="padding-right:8px">

                              <div style="width:49px" class="edit-form-item-more">
                              </div>
                              <div style="width:60px" class="edit-form-item-more">
                                <el-input readonly value="="></el-input>
                              </div>
                              <div style="width:55px" class="edit-form-item-more">
                                <div class="edit-form-value edit-form-value-line">
                                  <el-input readonly value="false"></el-input>
                                </div>
                              </div>
                              <div style="width:70px" class="edit-form-item-more">
                                <el-input readonly value="正常"></el-input>
                              </div>
                            </div> -->
                              </div>
                            </el-radio-group>
                          </div>
                        </div>
                        <!-- 参数-控制 -->
                        <div class="edit-detail-item" v-if="parameterData&&parameterData.controls">
                          <div class="edit-detail-head" @click="showRightItem20=!showRightItem20">
                            <el-icon class="edit-detail-head-icon" :size="16">
                              <CaretBottom v-show="showRightItem20" />
                              <CaretRight v-show="!showRightItem20" />
                            </el-icon>{{ $t('UI.运行控制') }}</div>
                          <div class="edit-form-item-container" :style="{height:showRightItem20?'auto':'0'}">
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.开') }}</div>
                              <div class="edit-form-value">

                                <el-input clearable :placeholder="$t('UI.分组.点位')" v-model="parameterData.controls.openGroupItemName" :class="parameterData.controls.openRed?'inputRed':''" @change="changePointItemName(parameterData.controls,parameterData.controls.openGroupItemName,'openPointId','openRed')"></el-input>

                              </div>
                            </div>

                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.关') }}</div>
                              <div class="edit-form-value">
                                <el-input clearable :placeholder="$t('UI.分组.点位')" v-model="parameterData.controls.closeGroupItemName" :class="parameterData.controls.closeRed?
                            'inputRed inputRedTop':''" @change="changePointItemName(parameterData.controls,parameterData.controls.closeGroupItemName,'closePointId','closeRed')"></el-input>

                              </div>
                            </div>
                            <div class="edit-form-item" v-if="selectCell.data.attributes.categoryB==$t('UI.阀门')">
                              <div class="edit-form-label">{{ $t('UI.停止') }}</div>
                              <div class="edit-form-value">
                                <el-input clearable :placeholder="$t('UI.分组.点位')" v-model="parameterData.controls.stopGroupItemName" :class="parameterData.controls.stopRed?
                            'inputRed inputRedTop':''" @change="changePointItemName(parameterData.controls,parameterData.controls.stopGroupItemName,'stopPointId','stopRed')"></el-input>

                              </div>
                            </div>

                          </div>
                        </div>
                        <!-- 参数-远程反馈-泵 -->
                        <div class="edit-detail-item" v-if="parameterData&&parameterData.yuanChengFeedback">
                          <div class="edit-detail-head" @click="showRightItem32=!showRightItem32">
                            <el-icon class="edit-detail-head-icon" :size="16">
                              <CaretBottom v-show="showRightItem32" />
                              <CaretRight v-show="!showRightItem32" />
                            </el-icon>{{ $t('UI.远程反馈') }}</div>
                          <div class="edit-form-item-container" :style="{height:showRightItem32?'auto':'0'}">
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.点位') }}</div>
                              <div class="edit-form-value">
                                <el-input clearable :placeholder="$t('UI.分组.点位')" v-model="parameterData.yuanChengFeedback.groupItemName" :class="parameterData.yuanChengFeedback.red?
                            'inputRed':''" @change="changePointItemName(parameterData.yuanChengFeedback,parameterData.yuanChengFeedback.groupItemName,'pointId','red')"></el-input>
                                <!-- <el-select filterable placeholder="请选择点位" v-model="parameterData.yuanChengFeedback.pointId" clearable @change="changePointId(parameterData.yuanChengFeedback,parameterData.yuanChengFeedback.pointId,'groupItemName')">
                              <el-option :label="pointLabel(item)" :value="item.poId" v-for="(item,index) in pointList" :key="index">
                                <span>{{ item.poName }}</span>
                              </el-option>
                            </el-select> -->
                              </div>
                            </div>
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.值定义') }}</div>
                              <div class="edit-form-value"> </div>
                            </div>
                            <div class="edit-form-item" style="padding-right:8px">
                              <div style="width:49px" class="edit-form-item-more">
                              </div>
                              <div style="width:60px" class="edit-form-item-more">
                                <el-input readonly value="="></el-input>
                              </div>
                              <div style="width:55px" class="edit-form-item-more">
                                <div class="edit-form-value edit-form-value-line">
                                  <el-input readonly value="true"></el-input>
                                </div>
                              </div>
                              <div style="width:70px" class="edit-form-item-more">
                                <el-input readonly :value="$t('UI.远程')"></el-input>
                              </div>
                            </div>
                            <div class="edit-form-item" style="padding-right:8px">
                              <div style="width:49px" class="edit-form-item-more">
                              </div>
                              <div style="width:60px" class="edit-form-item-more">
                                <el-input readonly value="="></el-input>
                              </div>
                              <div style="width:55px" class="edit-form-item-more">
                                <div class="edit-form-value edit-form-value-line">
                                  <el-input readonly value="false"></el-input>
                                </div>
                              </div>
                              <div style="width:70px" class="edit-form-item-more">
                                <el-input readonly :value="$t('UI.就地')"></el-input>
                              </div>
                            </div>
                          </div>
                        </div>
                        <!-- 参数-延迟-->
                        <div class="edit-detail-item" v-if="parameterData&&parameterData.delays">
                          <div class="edit-detail-head" @click="showRightItem9=!showRightItem9">
                            <el-icon class="edit-detail-head-icon" :size="16">
                              <CaretBottom v-show="showRightItem9" />
                              <CaretRight v-show="!showRightItem9" />
                            </el-icon>{{ $t('UI.控制延迟') }}</div>
                          <div class="edit-form-item-container" :style="{height:showRightItem9?'116px':'0'}">
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.延迟开') }}</div>
                              <div class="edit-form-value">
                                <el-input clearable :placeholder="$t('UI.分组.点位')" v-model="parameterData.delays.openGroupItemName" :class="parameterData.delays.openRed?
                            'inputRed':''" @change="changePointItemName(parameterData.delays,parameterData.delays.openGroupItemName,'openPointId','openRed')"></el-input>
                                <!-- <el-select filterable placeholder="请选择点位" v-model="parameterData.delays.openPointId" clearable @change="changePointId(parameterData.delays,parameterData.delays.openPointId,'openGroupItemName')">
                              <el-option :label="pointLabel(item)" :value="item.poId" v-for="(item,index) in pointList" :key="index">
                                <span>{{ item.poName }}</span>
                              </el-option>
                            </el-select> -->
                              </div>
                            </div>
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.默认') }}</div>
                              <div class="edit-form-value">
                                <el-input-number :min="0" :controls="false" v-model="parameterData.delays.openTime">
                                </el-input-number>
                                <span class="edit-form-value-suffix">{{ $t('UI.秒') }}</span>
                              </div>
                            </div>
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.延迟关') }}</div>
                              <div class="edit-form-value">
                                <el-input clearable :placeholder="$t('UI.分组.点位')" v-model="parameterData.delays.closeGroupItemName" :class="parameterData.delays.closeRed?
                            'inputRed':''" @change="changePointItemName(parameterData.delays,parameterData.delays.closeGroupItemName,'closePointId','closeRed')"></el-input>
                                <!-- <el-select filterable placeholder="请选择点位" v-model="parameterData.delays.closePointId" clearable @change="changePointId(parameterData.delays,parameterData.delays.closePointId,'closeGroupItemName')">
                              <el-option :label="pointLabel(item)" :value="item.poId" v-for="(item,index) in pointList" :key="index">
                                <span>{{ item.poName }}</span>
                              </el-option>
                            </el-select> -->
                              </div>
                            </div>
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.默认') }}</div>
                              <div class="edit-form-value">
                                <el-input-number :min="0" :controls="false" v-model="parameterData.delays.closeTime">
                                </el-input-number>
                                <span class="edit-form-value-suffix">{{ $t('UI.秒') }}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <!-- 参数-延迟报警-->
                        <div class="edit-detail-item" v-if="parameterData&&parameterData.delaysAlarm">
                          <div class="edit-detail-head" @click="showRightItem35=!showRightItem35">
                            <el-icon class="edit-detail-head-icon" :size="16">
                              <CaretBottom v-show="showRightItem35" />
                              <CaretRight v-show="!showRightItem35" />
                            </el-icon>{{ $t('UI.延迟报警') }}</div>
                          <div class="edit-form-item-container" :style="{height:showRightItem9?'116px':'0'}">
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.开阀延迟') }}</div>
                              <div class="edit-form-value">
                                <el-input clearable :placeholder="$t('UI.分组.点位')" v-model="parameterData.delaysAlarm.openGroupItemName" :class="parameterData.delaysAlarm.openRed?
                            'inputRed':''" @change="changePointItemName(parameterData.delaysAlarm,parameterData.delaysAlarm.openGroupItemName,'openPointId','openRed')"></el-input>
                                <!-- <el-select filterable placeholder="请选择点位" v-model="parameterData.delaysAlarm.openPointId" clearable @change="changePointId(parameterData.delaysAlarm,parameterData.delaysAlarm.openPointId,'openGroupItemName')">
                              <el-option :label="pointLabel(item)" :value="item.poId" v-for="(item,index) in pointList" :key="index">
                                <span>{{ item.poName }}</span>
                              </el-option>
                            </el-select> -->
                              </div>
                            </div>
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.时间') }}</div>
                              <div class="edit-form-value">
                                <el-input-number :min="0" :controls="false" v-model="parameterData.delaysAlarm.openTime">
                                </el-input-number>
                                <span class="edit-form-value-suffix">{{ $t('UI.秒') }}</span>
                              </div>
                            </div>
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.关阀延迟') }}</div>
                              <div class="edit-form-value">
                                <el-input clearable :placeholder="$t('UI.分组.点位')" v-model="parameterData.delaysAlarm.closeGroupItemName" :class="parameterData.delaysAlarm.closeRed?
                            'inputRed':''" @change="changePointItemName(parameterData.delaysAlarm,parameterData.delaysAlarm.closeGroupItemName,'closePointId','closeRed')"></el-input>
                                <!-- <el-select filterable placeholder="请选择点位" v-model="parameterData.delaysAlarm.closePointId" clearable @change="changePointId(parameterData.delaysAlarm,parameterData.delaysAlarm.closePointId,'closeGroupItemName')">
                              <el-option :label="pointLabel(item)" :value="item.poId" v-for="(item,index) in pointList" :key="index">
                                <span>{{ item.poName }}</span>
                              </el-option>
                            </el-select> -->
                              </div>
                            </div>
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.时间') }}</div>
                              <div class="edit-form-value">
                                <el-input-number :min="0" :controls="false" v-model="parameterData.delaysAlarm.closeTime">
                                </el-input-number>
                                <span class="edit-form-value-suffix">{{ $t('UI.秒') }}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <!-- 参数-电机频率-泵-->
                        <div class="edit-detail-item" v-if="parameterData&&parameterData.machineRate&&selectCell.data && selectCell.data.attributes && selectCell.data.attributes.categoryB == $t('UI.泵')">
                          <div class="edit-detail-head" @click="showRightItem22=!showRightItem22">
                            <el-icon class="edit-detail-head-icon" :size="16">
                              <CaretBottom v-show="showRightItem22" />
                              <CaretRight v-show="!showRightItem22" />
                            </el-icon>{{ $t('UI.电机频率') }}</div>
                          <div class="edit-form-item-container" :style="{height:showRightItem22?'auto':'0'}">
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.设定') }}</div>
                              <div class="edit-form-value">
                                <el-input clearable :placeholder="$t('UI.分组.点位')" v-model="parameterData.machineRate.settingGroupItemName" :class="parameterData.machineRate.red0?
                            'inputRed ':''" @change="changePointItemName(parameterData.machineRate,parameterData.machineRate.settingGroupItemName,'settingPointId','red0')"></el-input>
                                <!-- <el-select filterable placeholder="请选择点位" v-model="parameterData.machineRate.settingPointId" clearable @change="changePointId(parameterData.machineRate,parameterData.machineRate.settingPointId,'settingGroupItemName')">
                              <el-option :label="pointLabel(item)" :value="item.poId" v-for="(item,index) in pointList" :key="index">
                                <span>{{ item.poName }}</span>
                              </el-option>
                            </el-select> -->
                              </div>
                            </div>
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.反馈') }}</div>
                              <div class="edit-form-value">
                                <el-input clearable :placeholder="$t('UI.分组.点位')" v-model="parameterData.machineRate.feedbackGroupItemName" :class="parameterData.machineRate.red1?
                            'inputRed inputRedTop':''" @change="changePointItemName(parameterData.machineRate,parameterData.machineRate.feedbackGroupItemName,'feedbackPointId','red1')"></el-input>
                                <!-- <el-select filterable placeholder="请选择点位" v-model="parameterData.machineRate.feedbackPointId" clearable @change="changePointId(parameterData.machineRate,parameterData.machineRate.feedbackPointId,'feedbackGroupItemName')">
                              <el-option :label="pointLabel(item)" :value="item.poId" v-for="(item,index) in pointList" :key="index">
                                <span>{{ item.poName }}</span>
                              </el-option>
                            </el-select> -->
                              </div>
                            </div>
                          </div>
                        </div>
                        <!-- 参数-阀门开度控制-->
                        <div v-if="parameterData&&parameterData.kaiDu" :class="parameterData.kaiDu.red?
                            'formRed formRedTop edit-detail-item':'edit-detail-item'">
                          <div class="edit-detail-head" @click="showRightItem33=!showRightItem33">
                            <el-icon class="edit-detail-head-icon" :size="16">
                              <CaretBottom v-show="showRightItem33" />
                              <CaretRight v-show="!showRightItem33" />
                            </el-icon>{{ $t('UI.开度控制') }}</div>
                          <div class="edit-form-item-container" :style="{height:showRightItem33?'auto':'0'}">
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.点位') }}</div>
                              <div class="edit-form-value">
                                <el-input clearable :placeholder="$t('UI.分组.点位')" :class="parameterData.kaiDu.red?
                            'inputRed inputRedNo':''" v-model="parameterData.kaiDu.groupItemName" @change="changePointItemName(parameterData.kaiDu,parameterData.kaiDu.groupItemName,'pointId','red')"></el-input>
                                <!-- <el-select filterable placeholder="请选择点位" v-model="parameterData.kaiDu.pointId" clearable @change="changePointId(parameterData.kaiDu,parameterData.kaiDu.pointId,'groupItemName')">
                              <el-option :label="pointLabel(item)" :value="item.poId" v-for="(item,index) in pointList" :key="index">
                                <span>{{ item.poName }}</span>
                              </el-option>
                            </el-select> -->
                              </div>
                            </div>
                          </div>
                        </div>
                        <!-- 参数-阀门开度反馈-->
                        <div v-if="parameterData&&parameterData.kaiDuFeedback" :class="parameterData.kaiDuFeedback.red?
                            'formRed formRedTop edit-detail-item':'edit-detail-item'">
                          <div class="edit-detail-head" @click="showRightItem39=!showRightItem39">
                            <el-icon class="edit-detail-head-icon" :size="16">
                              <CaretBottom v-show="showRightItem39" />
                              <CaretRight v-show="!showRightItem39" />
                            </el-icon>{{ $t('UI.开度反馈') }}</div>
                          <div class="edit-form-item-container" :style="{height:showRightItem39?'auto':'0'}">
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.点位') }}</div>
                              <div class="edit-form-value">
                                <el-input clearable :placeholder="$t('UI.分组.点位')" :class="parameterData.kaiDuFeedback.red?
                            'inputRed inputRedNo':''" v-model="parameterData.kaiDuFeedback.groupItemName" @change="changePointItemName(parameterData.kaiDuFeedback,parameterData.kaiDuFeedback.groupItemName,'pointId','red')"></el-input>
                                <!-- <el-select filterable placeholder="请选择点位" v-model="parameterData.kaiDu.pointId" clearable @change="changePointId(parameterData.kaiDu,parameterData.kaiDu.pointId,'groupItemName')">
                              <el-option :label="pointLabel(item)" :value="item.poId" v-for="(item,index) in pointList" :key="index">
                                <span>{{ item.poName }}</span>
                              </el-option>
                            </el-select> -->
                              </div>
                            </div>
                          </div>
                        </div>
                        <!-- 参数-故障复位 -->
                        <div class="edit-detail-item" v-if="parameterData&&parameterData.faultShield">
                          <div class="edit-detail-head" @click="showRightItem24=!showRightItem24">
                            <el-icon class="edit-detail-head-icon" :size="16">
                              <CaretBottom v-show="showRightItem24" />
                              <CaretRight v-show="!showRightItem24" />
                            </el-icon>{{ $t('UI.故障复位') }}</div>
                          <div class="edit-form-item-container" :style="{height:showRightItem24?'auto':'0'}">
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.点位') }}</div>
                              <div class="edit-form-value">
                                <el-input clearable :placeholder="$t('UI.分组.点位')" v-model="parameterData.faultShield.groupItemName" :class="parameterData.faultShield.red?
                            'inputRed ':''" @change="changePointItemName(parameterData.faultShield,parameterData.faultShield.groupItemName,'pointId','red')"></el-input>
                                <!-- <el-select filterable placeholder="请选择点位" v-model="parameterData.faultShield.pointId" clearable @change="changePointId(parameterData.faultShield,parameterData.faultShield.pointId,'groupItemName')">
                              <el-option :label="pointLabel(item)" :value="item.poId" v-for="(item,index) in pointList" :key="index">
                                <span>{{ item.poName }}</span>
                              </el-option>
                            </el-select> -->
                              </div>
                            </div>
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.值定义') }}</div>
                              <div class="edit-form-value"> </div>
                            </div>
                            <div class="edit-form-item" style="padding-right:8px">
                              <div style="width:49px" class="edit-form-item-more">
                              </div>
                              <div style="width:60px" class="edit-form-item-more">
                                <el-input readonly value="="></el-input>
                              </div>
                              <div style="width:55px" class="edit-form-item-more">
                                <div class="edit-form-value edit-form-value-line">
                                  <el-input readonly value="true"></el-input>
                                </div>
                              </div>
                              <div style="width:70px" class="edit-form-item-more">
                                <el-input readonly :value="$t('UI.开启')"></el-input>
                              </div>
                            </div>
                            <div class="edit-form-item" style="padding-right:8px">
                              <div style="width:49px" class="edit-form-item-more">
                              </div>
                              <div style="width:60px" class="edit-form-item-more">
                                <el-input readonly value="="></el-input>
                              </div>
                              <div style="width:55px" class="edit-form-item-more">
                                <div class="edit-form-value edit-form-value-line">
                                  <el-input readonly value="false"></el-input>
                                </div>
                              </div>
                              <div style="width:70px" class="edit-form-item-more">
                                <el-input readonly :value="$t('UI.关闭')"></el-input>
                              </div>
                            </div>
                          </div>
                        </div>
                        <!-- 参数-故障反馈 -->
                        <div class="edit-detail-item" v-if="parameterData&&parameterData.faultFeedback">
                          <div class="edit-detail-head" @click="showRightItem25=!showRightItem25">
                            <el-icon class="edit-detail-head-icon" :size="16">
                              <CaretBottom v-show="showRightItem25" />
                              <CaretRight v-show="!showRightItem25" />
                            </el-icon>{{ $t('UI.故障反馈') }}</div>
                          <div class="edit-form-item-container" :style="{height:showRightItem25?'auto':'0'}">
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.点位') }}</div>
                              <div class="edit-form-value">
                                <el-input clearable :placeholder="$t('UI.分组.点位')" v-model="parameterData.faultFeedback.groupItemName" :class="parameterData.faultFeedback.red?
                            'inputRed ':''" @change="changePointItemName(parameterData.faultFeedback,parameterData.faultFeedback.groupItemName,'pointId','red')"></el-input>
                                <!-- <el-select filterable placeholder="请选择点位" v-model="parameterData.faultFeedback.pointId" clearable @change="changePointId(parameterData.faultFeedback,parameterData.faultFeedback.pointId,'groupItemName')">
                              <el-option :label="pointLabel(item)" :value="item.poId" v-for="(item,index) in pointList" :key="index">
                                <span>{{ item.poName }}</span>
                              </el-option>
                            </el-select> -->
                              </div>
                            </div>
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.值定义') }}</div>
                              <div class="edit-form-value"> </div>
                            </div>
                            <div class="edit-form-item" style="padding-right:8px" v-for="(item0,index0) in parameterData.faultFeedback.defineList" :key="index0">
                              <div style="width:49px" class="edit-form-item-more">
                              </div>
                              <div style="width:60px" class="edit-form-item-more">
                                <el-input readonly :value="item0.operator"></el-input>
                              </div>
                              <div style="width:55px" class="edit-form-item-more">
                                <div class="edit-form-value edit-form-value-line">
                                  <el-input readonly :value="item0.value"></el-input>
                                </div>
                              </div>
                              <div style="width:70px" class="edit-form-item-more">
                                <el-input readonly :value="item0.type"></el-input>
                              </div>
                              <div style="width:10px" class="edit-form-item-more edit-form-item-more-dots">
                                <el-popover placement="left" :width="200" trigger="hover" :show-arrow="false">
                                  <template #reference>
                                    <i class="zt-icon-gengduo ztIconfont "></i>
                                  </template>
                                  <div class="edit-form-item-more-action" style="display:flex" v-show="!item0.imgUrl">
                                    <i class="zt-icon-tupian ztIconfont" @click="chooseStateImg(item0)"></i>
                                  </div>
                                  <el-image style="width: 64px; height: auto;cursor:pointer" :src=" item0.imgUrl" v-show="item0.imgUrl" fit="contain" @click="chooseStateImg(item0)" />

                                  <el-icon style="position:absolute;right:6px;top:6px;color:#ea1f1f;cursor:pointer" v-show="item0.imgUrl" @click.stop="item0.imgUrl=''">
                                    <Delete />
                                  </el-icon>
                                </el-popover>
                              </div>
                            </div>
                          </div>
                        </div>

                        <!-- 参数-模拟仿真 -->
                        <div class="edit-detail-item" v-if="parameterData&&parameterData.analogSimulation">
                          <div class="edit-detail-head" @click="showRightItem26=!showRightItem26">
                            <el-icon class="edit-detail-head-icon" :size="16">
                              <CaretBottom v-show="showRightItem26" />
                              <CaretRight v-show="!showRightItem26" />
                            </el-icon>{{ $t('UI.模拟仿真') }}</div>
                          <div class="edit-form-item-container" :style="{height:showRightItem26?'auto':'0'}">
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.点位') }}</div>
                              <div class="edit-form-value">
                                <el-input clearable :placeholder="$t('UI.分组.点位')" v-model="parameterData.analogSimulation.groupItemName" :class="parameterData.analogSimulation.red?
                            'inputRed ':''" @change="changePointItemName(parameterData.analogSimulation,parameterData.analogSimulation.groupItemName,'pointId','red')"></el-input>
                                <!-- <el-select filterable placeholder="请选择点位" v-model="parameterData.analogSimulation.pointId" clearable @change="changePointId(parameterData.analogSimulation,parameterData.analogSimulation.pointId,'groupItemName')">
                              <el-option :label="pointLabel(item)" :value="item.poId" v-for="(item,index) in pointList" :key="index">
                                <span>{{ item.poName }}</span>
                              </el-option>
                            </el-select> -->
                              </div>
                            </div>
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.值定义') }}</div>
                              <div class="edit-form-value"> </div>
                            </div>
                            <div class="edit-form-item" style="padding-right:8px">
                              <div style="width:49px" class="edit-form-item-more">
                              </div>
                              <div style="width:60px" class="edit-form-item-more">
                                <el-input readonly value="="></el-input>
                              </div>
                              <div style="width:55px" class="edit-form-item-more">
                                <div class="edit-form-value edit-form-value-line">
                                  <el-input readonly value="true"></el-input>
                                </div>
                              </div>
                              <div style="width:70px" class="edit-form-item-more">
                                <el-input readonly :value="$t('UI.开启')"></el-input>
                              </div>
                            </div>
                            <div class="edit-form-item" style="padding-right:8px">
                              <div style="width:49px" class="edit-form-item-more">
                              </div>
                              <div style="width:60px" class="edit-form-item-more">
                                <el-input readonly value="="></el-input>
                              </div>
                              <div style="width:55px" class="edit-form-item-more">
                                <div class="edit-form-value edit-form-value-line">
                                  <el-input readonly value="false"></el-input>
                                </div>
                              </div>
                              <div style="width:70px" class="edit-form-item-more">
                                <el-input readonly :value="$t('UI.关闭')"></el-input>
                              </div>
                            </div>
                          </div>
                        </div>
                        <!-- 参数-阀门锁定 -->
                        <div class="edit-detail-item" v-if="parameterData&&parameterData.suoDing">
                          <div class="edit-detail-head" @click="showRightItem42=!showRightItem42">
                            <el-icon class="edit-detail-head-icon" :size="16">
                              <CaretBottom v-show="showRightItem42" />
                              <CaretRight v-show="!showRightItem42" />
                            </el-icon>{{ $t('UI.互锁状态') }}</div>
                          <div class="edit-form-item-container" :style="{height:showRightItem42?'auto':'0'}">
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.点位') }}</div>
                              <div class="edit-form-value">
                                <el-input clearable :placeholder="$t('UI.分组.点位')" v-model="parameterData.suoDing.groupItemName" :class="parameterData.suoDing.red?
                            'inputRed':''" @change="changePointItemName(parameterData.suoDing,parameterData.suoDing.groupItemName,'pointId','red')"></el-input>
                              </div>
                            </div>
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.值定义') }}</div>
                              <div class="edit-form-value"> </div>
                            </div>
                            <div class="edit-form-item" style="padding-right:8px">
                              <div style="width:49px" class="edit-form-item-more">
                              </div>
                              <div style="width:60px" class="edit-form-item-more">
                                <el-input readonly value="="></el-input>
                              </div>
                              <div style="width:55px" class="edit-form-item-more">
                                <div class="edit-form-value edit-form-value-line">
                                  <el-input readonly value="true"></el-input>
                                </div>
                              </div>
                              <div style="width:70px" class="edit-form-item-more">
                                <el-input readonly :value="$t('UI.锁定')"></el-input>
                              </div>
                            </div>
                            <div class="edit-form-item" style="padding-right:8px">
                              <div style="width:49px" class="edit-form-item-more">
                              </div>
                              <div style="width:60px" class="edit-form-item-more">
                                <el-input readonly value="="></el-input>
                              </div>
                              <div style="width:55px" class="edit-form-item-more">
                                <div class="edit-form-value edit-form-value-line">
                                  <el-input readonly value="false"></el-input>
                                </div>
                              </div>
                              <div style="width:70px" class="edit-form-item-more">
                                <el-input readonly :value="$t('UI.自由')"></el-input>
                              </div>
                            </div>
                          </div>
                        </div>
                        <!-- 参数-信息统计 -->
                        <div class="edit-detail-item" v-if="parameterData&&parameterData.infoStatistics">
                          <div class="edit-detail-head" @click="showRightItem11=!showRightItem11">
                            <el-icon class="edit-detail-head-icon" :size="16">
                              <CaretBottom v-show="showRightItem11" />
                              <CaretRight v-show="!showRightItem11" />
                            </el-icon>{{ $t('UI.信息统计') }}</div>
                          <div class="edit-form-item-container" :style="{height:showRightItem11?'auto':'0'}">
                            <div class="edit-form-item-container-in" v-for="(item0,index0) in parameterData.infoStatistics" :key="index0">
                              <div class="edit-form-item">
                                <!-- <div class="edit-form-label">名称</div> -->
                                <div style="width:49px" class="edit-form-item-more">
                                  <i class="zt-icon-jian1 ztIconfont" @click="deleteDefine(index0,parameterData.infoStatistics)"></i>
                                </div>
                                <div class="edit-form-value" style="display: flex;">
                                  <el-input v-model="item0.name" :placeholder="$t('UI.请输入名称')"></el-input>
                                  <!-- <el-popover placement="left" :width="400" trigger="hover" :show-arrow="false">
                                <template #reference>
                                  <i class="zt-icon-gengduo ztIconfont "></i>
                                </template>
                                <div class="edit-form-item-more-action">
                                  <i class="zt-icon-shanchu ztIconfont" @click="deleteDefine(index0,parameterData.infoStatistics)"></i>
                                </div>
                              </el-popover> -->
                                </div>
                              </div>
                              <div class="edit-form-item">
                                <div class="edit-form-label">{{ $t('UI.点位') }}</div>
                                <div class="edit-form-value">
                                  <el-input clearable :placeholder="$t('UI.分组.点位')" v-model="item0.groupItemName" :class="item0.red?
                            'inputRed ':''" @change="changePointItemName(item0,item0.groupItemName,'pointId','red')"></el-input>
                                  <!-- <el-select filterable placeholder="请选择点位" v-model="item0.pointId" clearable @change="changePointId(item0,item0.pointId,'groupItemName')">
                                <el-option :label="pointLabel(item)" :value="item.poId" v-for="(item,index) in pointList" :key="index">
                                  <span>{{ item.poName }}</span>
                                </el-option>
                              </el-select> -->
                                </div>
                              </div>
                              <div class="edit-form-item">
                                <div class="edit-form-label">{{ $t('UI.单位') }}</div>
                                <div class="edit-form-value">
                                  <el-input v-model="item0.unit"></el-input>
                                </div>
                              </div>
                            </div>
                            <div class="edit-add-btn" @click="addDefineInfoStatistics">{{ $t('UI.添加统计') }}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <!--start- 动作设置 -->
                    <div class="edit-detail-item-container" v-show="editAction=='dongzuo'">
                      <!--  动作 -->
                      <div class="edit-detail-item" v-if="editTitle != $t('UI.编辑连线')">
                        <div class="edit-form-item-container" :style="{height:'auto'}">
                          <div class="edit-form-item-container-in" v-for="(item0,index0) in actionList" :key="index0">
                            <div class="edit-form-item">
                              <!-- <div class="edit-form-label">名称</div> -->
                              <div style="width:49px" class="edit-form-item-more">
                                <i class="zt-icon-jian1 ztIconfont" @click="deleteDefine(index0,actionList,'action')"></i>
                              </div>
                              <div class="edit-form-value" style="display: flex;">
                                <el-input v-model="item0.name" @change="changeActions" :placeholder="$t('UI.请输入名称')"></el-input>
                                <!-- <el-popover placement="left" :width="400" trigger="hover" :show-arrow="false">
                              <template #reference>
                                <i class="zt-icon-gengduo ztIconfont "></i>
                              </template>
                              <div class="edit-form-item-more-action">
                                <i class="zt-icon-shanchu ztIconfont" @click="deleteDefine(index0,actionList,'action')"></i>
                              </div>
                            </el-popover> -->
                              </div>
                            </div>
                            <div class="edit-form-item">
                              <div class="edit-form-label">{{ $t('UI.交互') }}</div>
                              <div class="edit-form-value">
                                <el-select :placeholder="$t('UI.请选择')" v-model="item0.interactive" @change="changeActions">
                                  <el-option :label="item.name" :value="item.value" v-for="(item,index) in interactiveList" :key="index"></el-option>
                                </el-select>
                              </div>
                            </div>
                            <!-- <div class="edit-form-item" v-if="item0.interactive==2">
                          <div class="edit-form-label">消息类型</div>
                          <div class="edit-form-value">
                            <el-select placeholder="请选择" v-model="item0.msgType" @change="changeActions">
                              <el-option :label="item.name" :value="item.value" v-for="(item,index) in msgTypeList" :key="index"></el-option>
                            </el-select>
                          </div>
                        </div> -->
                            <div class="edit-form-item" v-if="item0.interactive==2">
                              <div class="edit-form-label">{{ $t('UI.点位') }}</div>
                              <div class="edit-form-value">

                                <el-input clearable :placeholder="$t('UI.分组.点位')" v-model="item0.groupItemName" :class="item0.red?
                            'inputRed ':''" @change="changePointItemName(item0,item0.groupItemName,'pointId','red');changeActions('point',item0,item0.pointId)"></el-input>
                                <!-- <el-select filterable placeholder="请选择" v-model="item0.pointId" @change="changeActions('point',item0,item0.pointId)" clearable>
                              <el-option :label="pointLabel(item)" :value="item.poId" v-for="(item,index) in pointList" :key="index">
                                <span>{{ item.poName }}</span>
                              </el-option>
                            </el-select> -->
                              </div>
                            </div>
                            <div class="edit-form-item" v-if="item0.interactive==2">
                              <div class="edit-form-label">{{ $t('UI.点位值') }}</div>
                              <div class="edit-form-value">
                                <el-input v-model="item0.groupItemValue" @change="changeActions"></el-input>
                              </div>
                            </div>
                            <div class="edit-form-item" v-if="item0.interactive==1">
                              <div class="edit-form-label">{{ $t('UI.地址') }}</div>
                              <div class="edit-form-value">
                                <el-input v-model="item0.href" @change="changeActions"></el-input>
                              </div>
                            </div>
                          </div>
                          <div class="edit-add-btn" @click="addAction">{{ $t('UI.添加动作') }}</div>
                        </div>
                      </div>
                    </div>
                    <!--end- 动作设置 -->
                  </div>
                  <!-- end-节点设置 -->
                  <div class="right-bottom-container">

                    <i class="zt-icon-jian ztIconfont" style="position:absolute;right:141px;cursor:pointer;font-size:17px" @click="zoomOutSmall"></i>
                    <i class="zt-icon-jia ztIconfont" style="position:absolute;right:102px;cursor:pointer;font-size:17px" @click="zoomInLarge"></i>
                    <el-dropdown @command="handleTags" style="position:absolute;right:41px;cursor:pointer;color:#262626;font-size:12px">
                      <span class="el-dropdown-link">
                        {{formPage.pageScale}}%<i class="s-iconfont s-icon-xiala"></i>
                      </span>
                      <template #dropdown>
                        <el-dropdown-menu>
                          <el-dropdown-item command="200">200%</el-dropdown-item>
                          <el-dropdown-item command="150">150%</el-dropdown-item>
                          <el-dropdown-item command="100">100%</el-dropdown-item>
                          <el-dropdown-item command="50">50%</el-dropdown-item>
                        </el-dropdown-menu>
                      </template>
                    </el-dropdown>
                  </div>
                  <!-- 切换右侧是否显示 -->
                  <div class="toogle-edit" @click="toogleEdit">
                    <el-icon :size="16" color="#c8c9ca">
                      <ArrowRight v-if="editBool" />
                      <ArrowLeft v-else />
                    </el-icon>
                  </div>
                </el-form>

              </div>
            </div>
            <!-- <div class="right-bottom-container">
          <div style="position:absolute;left:16px;font-size:12px;color:#333"><span style="display:inline-block;width:125px">{{lastUpdateTime}}</span> <span style="margin-left:16px">{{isSaving==1?$t('UI.保存中..'):isSaving==2?$t('UI.已保存'):isSaving==3?$t('UI.保存失败'):''}}</span></div>
          <i class="zt-icon-jian ztIconfont" style="position:absolute;right:141px;cursor:pointer;font-size:17px" @click="zoomOutSmall"></i>
          <i class="zt-icon-jia ztIconfont" style="position:absolute;right:102px;cursor:pointer;font-size:17px" @click="zoomInLarge"></i>
          <el-dropdown @command="handleTags" style="position:absolute;right:41px;cursor:pointer;color:#262626;font-size:12px">
            <span class="el-dropdown-link">
              {{formPage.pageScale}}%<i class="s-iconfont s-icon-xiala"></i>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="200">200%</el-dropdown-item>
                <el-dropdown-item command="150">150%</el-dropdown-item>
                <el-dropdown-item command="100">100%</el-dropdown-item>
                <el-dropdown-item command="50">50%</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div> -->
          </div>
        </div>

        <!-- 选择背景图片弹出框 -->
        <el-dialog :title="$t('UI.插入图片')" v-model="backImgVisible" custom-class="diglog-small backImgDialog" :close-on-click-modal="false" :append-to-body="true" draggable>
          <div>
            <el-upload v-model:file-list="fileList" list-type="picture-card" accept=".jpg,.jpeg,.png,.ico,.svg" :before-upload="beforeUpload" :http-request="imgUploadUrl">
              <el-icon>
                <Plus />
              </el-icon>
              <template #file="{ file }">
                <div style="position:absolute;right:0px;top:0px;background:#fff;width:20px;height:20px" v-show="currentBackImg.url==file.url">
                  <el-icon style="cursor:pointer;" :size=20 class="img-close" @click="closeFile(file)">
                    <CircleCloseFilled />
                  </el-icon>
                </div>
                <div style="positionn:relative;padding:0px 0;" :class="currentBackImg.url==file.url?'el-upload-file-container-checked':'el-upload-file-container'" @click="chooseBackFile(file)">
                  <img class="el-upload-list__item-thumbnail" :src="getFileUrl(file.url)" alt="" />
                </div>
              </template>
            </el-upload>
          </div>
          <template #footer>
            <span class="dialog-footer">
              <el-button type="primary" @click="submitBackImage" class='dialog-footer-sure'>{{ $t('UI.确 定') }}</el-button>
              <el-button @click="CancelbackImgVisible" class='dialog-footer-cancel'>{{ $t('UI.取 消') }}</el-button>
            </span>
          </template>
        </el-dialog>

        <!-- 修改图片弹出框 -->
        <el-dialog :title="$t('UI.选择图片')" v-model="chooseImgVisible" custom-class=" backImgDialog" :width='602' top="20px" :close-on-click-modal="false" :append-to-body="true" draggable>
          <div style="max-height:600px;overflow:auto">
            <el-image :class="currentBackImg2.imgIcon==item.imgIcon?'chooseImgItem chooseImgItemChecked':'chooseImgItem '" :src="item.imgIcon" fit="contain" v-for="(item,index) in fileList2" :key="index" @click="chooseBackFile2(item)" />
          </div>
          <template #footer>
            <span class="dialog-footer">
              <el-button type="primary" @click="submitChooseImage" class='dialog-footer-sure'>{{ $t('UI.确 定') }}</el-button>
              <el-button @click="chooseImgVisible=false" class='dialog-footer-cancel'>{{ $t('UI.取 消') }}</el-button>
            </span>
          </template>
        </el-dialog>
        <el-dialog :title="$t('UI.选择管道')" v-model="routeVisible" custom-class="diglog-medium" :close-on-click-modal="false" :append-to-body="true" top="20px">
          <div>
            <div class="table-main " :style="{ height: maxTableHeight -150+ 'px' }">
              <div>
                <el-row class="labelno" :gutter="10">
                  <el-col :span="5">
                    <el-form-item>
                      <el-input v-model="searchDataRoute.PipelineCode" clearable prefix-icon="el-icon-search" :placeholder="$t('UI.编号')" @keyup.enter="searchReferenceSubmit"></el-input>
                    </el-form-item>
                  </el-col>

                  <!-- <el-col :span="5">
                <el-select v-model="searchDataRoute.SourceId" filterable clearable placeholder="源储罐">
                  <el-option v-for="(item, index) in TankList" :value="item.TankId" :label="item.TankName" :key="index">
                    <span style="float: left">{{ item.TankCode }}</span>
                    <span style="float: right; color: #8492a6; font-size: 13px">{{ item.TankName }}</span>
                  </el-option>
                </el-select>
              </el-col>
              <el-col :span="5">
                <el-select v-model="searchDataRoute.TargetId" filterable clearable placeholder="目标储罐">
                  <el-option v-for="(item, index) in TankList" :value="item.TankId" :label="item.TankName" :key="index">
                    <span style="float: left">{{ item.TankCode }}</span>
                    <span style="float: right; color: #8492a6; font-size: 13px">{{ item.TankName }}</span>
                  </el-option>
                </el-select>
              </el-col> -->
                  <el-col :span="4">
                    <el-form-item>
                      <el-button icon="el-icon-search" @click="searchReferenceSubmit">{{ $t('UI.查询') }}</el-button>
                    </el-form-item>
                  </el-col>
                </el-row>
              </div>
              <div class='reference'>
                <el-table :height="maxTableHeight-180 " row-key="PipelineId" @select="handleSelectionChange" @select-all="handleSelectAll" :data="tableDataPipeline" border ref="multipleTableMain" header-cell-class-name="table-header">
                  <el-table-column type="selection" width="55">
                  </el-table-column>
                  <el-table-column prop="PipelineCode" :label="$t('UI.编号')">
                  </el-table-column>
                  <el-table-column prop="StartNodeCode" :label="$t('UI.首节点')">
                  </el-table-column>
                  <el-table-column prop="EndNodeName" :label="$t('UI.末节点')">
                  </el-table-column>
                  <el-table-column prop="PipelineType" :label="$t('UI.管线类型')">
                    <template #default="scope">
                      {{scope.row.PipelineType=='Solid'?$t('UI.实线'):scope.row.PipelineType=='Dashed'?$t('UI.虚线'):scope.row.PipelineType}}
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
            <div class="pagination">
              <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" v-model:currentPage="searchDataRoute.PageIndex" :page-sizes="[20, 30, 40, 50]" :page-size="searchDataRoute.PageSize" layout="total, prev, pager, next, jumper" :total="TotalCountPipeline"></el-pagination>
            </div>

          </div>
          <template #footer>
            <span class="dialog-footer">
              <el-button type="info" @click="ReferenceSubmit" class="dialog-footer-sure" :disabled="multipleSelection.length==0">{{$t('UI.引用')}}</el-button>
              <el-button @click="routeVisible = false" class='dialog-footer-cancel'>{{$t('UI.取消')}}</el-button>
            </span>
          </template>
        </el-dialog>

        <dialogImport ref="uploadExcel" v-model:visible="importVisible" :loadingExcel1="loadingExcel1" :loadingExcel2="loadingExcel2" @submitImport="submitImport" :title="$t('UI.阀门绑定')" :type="$t('UI.组态绑定')"></dialogImport>
      </div>
    </div>
  </div>
</template>
<script>
import bus from '../../../assets/js/bus'
import { defineComponent } from "vue";
import { register, getTeleport } from "@antv/x6-vue-shape";
import { Graph, Shape, DataUri } from '@antv/x6'
import { Keyboard } from "@antv/x6-plugin-keyboard";
import { Selection } from "@antv/x6-plugin-selection";
import { Clipboard } from "@antv/x6-plugin-clipboard";
import { History } from "@antv/x6-plugin-history";
import { Snapline } from "@antv/x6-plugin-snapline";
import { Transform } from "@antv/x6-plugin-transform";
import '@antv/x6-vue-shape'
import { configSetting, configNodePorts, configEdgeLabel, graphBindKey, defaultLineAttrs } from '@/utils/antvSetting'
import { configNodeShape } from '@/utils/antvDataSetting'
import { getRandomCode } from "@/assets/js/public.js"
import ValveBattle from './components/ValveBattle.vue'
import Iframe from './components/Iframe.vue'
import DateTime from './components/DateTime.vue'
import ProgressBar from './components/ProgressBar.vue'
import ProgressLevel from './components/ProgressLevel.vue'
import { Search } from '@element-plus/icons-vue'
import { imagesList } from '@/utils/images'
import { parametersFaMen, parametersBeng } from '@/utils/antvParameter'
import dialogImport from "../../../components/common/dialogImport.vue";
let timerCell;
let timerKeyMove;
let keyMoveLength = 0
let sourceX, sourceY, targetX, targetY
let pageSizeList = [[1920 - 350, 937 - 72], [1920 * 2 - 350, 937 - 72], [1920 * 3 - 350, 937 - 72]]//单屏，双屏，三屏的宽高
register({
  shape: "vue-shape-ValveBattle",
  component: ValveBattle,
});
register({
  shape: "vue-shape-Iframe",
  component: Iframe,
});
register({
  shape: "vue-shape-DateTime",
  component: DateTime,
});
register({
  shape: "vue-shape-ProgressBar",
  component: ProgressBar,
});
register({
  shape: "vue-shape-ProgressLevel",
  component: ProgressLevel,
});

export default {
  name: "AntV6X",
  /**
   * 这个是作为子组件分别接受了两个数据一个是高度height，一个是反显图表数据tempGroupJson
   * 作为子组件例子 <AntVXSix v-model="tempGroupJson" height="720px" />
   * 
   */
  props: {
    height: {
      type: String,
      default: '100%' //'720px'
    },
    value: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      name: this.$t('UI.监控绘制'),
      EnterpriseName: "",
      EnterpriseShortName: "",
      EnterpriseLogo: "",
      importVisible: false,
      formDefault: {},
      // TankDAQTagItemsAll: [{ ParamTypeName: this.$t('UI.酒品') }, { ParamTypeName: this.$t('UI.批次') }, { ParamTypeName: this.$t('UI.酒量') }],
      TankDAQTagItemsAll: [],
      FlowMeterAll: [{ labelName: this.$t('UI.瞬时流量'), flowItemId: 1 }, { labelName: this.$t('UI.累计流量'), flowItemId: 2 }],
      fileListImport: [],
      defaultValveColors: ["#3C3C3C", '#e1e1e1'],//#3C3C3C 对应浅色背景。#1e1e1e对应深色背景
      predefineColorsProgressLevel: ['#1D6F1E', '#96180E', '#F0F414', '#253682'],
      TotalCountPipeline: 0,
      lastUpdateTime: "",
      isSaving: 2,//1 保存中。2 已保存。 3 保存失败
      ParamTypeList: [],
      ValveList: [],//阀门列表
      PumpList: [],//泵列表
      MeterList: [],
      backColors: ['#d3d2d3', '#1f1f1f'],//#d3d2d3 浅色。#1f1f1f 深色
      defaultDashLineAttrs: {//流动线条的样式
        line: {
          strokeWidth: 4,
          stroke: '#EB6B1C',
          targetMarker: "",
          strokeDasharray: 4,
          style: {
            animation: 'ant-line 30s infinite linear',
          }
        },
        outline: {
          stroke: '#F8F9A9',
          strokeWidth: 5,
        },
      },
      defaultOutLineAttrs: {
        line: {
          strokeWidth: 4,
          stroke: '#EB6B1C',
          targetMarker: ""
        },
        outline: {
          stroke: '#F8F9A9',
          strokeWidth: 5,
        },
      },

      currentObject: "",
      antvContainerWidth: 0,
      antvContainerHeight: 0,
      firstScrollLeft: 0,
      firstScrollTop: 0,
      actionCell: "",
      today: this.$moment().format("YYYY/MM/DD"),
      actionList: [{ name: "" }],//动作 
      pointList: [],
      parameterData: {},
      shiTiList: [],
      liuLiangJiList: [],
      statusList: this.$store.state.statusList,
      modeList: this.$store.state.modeList,
      interactiveList: this.$store.state.interactiveList,//交互下拉
      msgTypeList: this.$store.state.msgTypeList,//发送消息的下拉
      numberSymbolList: [
        { label: "=", value: "=" },
        { label: "!=", value: "!=" },
        { label: ">", value: ">" },
        { label: ">=", value: ">=" },
        { label: "<", value: "<" },
        { label: "<=", value: "<=" },
      ],
      leftList: [],
      leftSearchList: [],
      notSearch: true,
      editAction: 'shuxing',
      showRightItem1: true,
      showRightItem2: true,
      showRightItem3: true,
      showRightItem4: true,
      showRightItem5: true,
      showRightItem6: true,
      showRightItem7: true,
      showRightItem8: true,
      showRightItem9: true,
      showRightItem10: true,
      showRightItem11: true,
      showRightItem12: true,
      showRightItem13: true,
      showRightItem14: true,
      showRightItem15: true,
      showRightItem16: true,
      showRightItem17: true,
      showRightItem18: true,
      showRightItem19: true,
      showRightItem20: true,
      showRightItem21: true,
      showRightItem22: true,
      showRightItem23: true,
      showRightItem24: true,
      showRightItem25: true,
      showRightItem26: true,
      showRightItem27: true,
      showRightItem28: true,
      showRightItem29: true,
      showRightItem30: true,
      showRightItem31: true,
      showRightItem32: true,
      showRightItem33: true,
      showRightItem34: true,
      showRightItem35: true,
      showRightItem36: true,
      showRightItem37: true,
      showRightItem38: true,
      showRightItem39: true,
      showRightItem40: true,
      showRightItem41: true,
      showRightItem42: true,
      showRightItem43: true,
      showRightItem44: true,
      showRightItem45: true,
      showRightItem46: true,
      showRightItem47: true,
      searchLeftValue: "",
      Search: Search,
      leftChecked: this.$t('UI.形状'),
      editBool: true,
      initiateCenterHeight: 0,
      initiateCenterWidth: 0,
      centerPageHeight: 0,
      centerPageWidth: 0,
      graphBackgroundOption: {//画布背景
        position: "center",
        repeat: 'no-repeat',
        size: 'cover',
        color: '#d3d2d3',
        type: "cover"
      },
      baseURL: this.$store.state.baseURL,
      currentBackImg: {},
      currentBackImg2: {},
      fileList: [],
      fileListExcel: [],
      fileList2: imagesList,
      triggerType: "click",
      pageBackPopoverVisible: 'auto',
      backImgVisible: false,
      chooseImgVisible: false,
      pageBackImageTypes: [
        { label: this.$t('UI.自适应'), value: 'cover' },
        { label: this.$t('UI.填充'), value: 'fill' },
        { label: this.$t('UI.按图形伸展'), value: 'contain' },
        { label: this.$t('UI.原始尺寸'), value: 'selfSize' },
        { label: this.$t('UI.平铺'), value: 'repeat' },
      ],
      lastScale: 100,
      pageSizeList: pageSizeList,//单屏，双屏，三屏的宽高
      formPage: {
        pageLineShow: true,
        pageSize: 1,//单屏
        pageScale: 100,
        pageWidth: pageSizeList[0][0],
        pageHeight: pageSizeList[0][1],
        gridSize: 10,
        pageColor: 0,//0 浅色，1 深色
        backImageType: 'cover'
      },
      clickBlank: true,//点击空白处
      DateTimeFormatOptions: [
        { label: this.$t('UI.年月日时分秒'), value: "YYYY-MM-DD HH:mm:ss" },
        { label: this.$t('UI.年月日时分'), value: "YYYY-MM-DD HH:mm" },
        { label: this.$t('UI.年月日'), value: "YYYY-MM-DD" },
        { label: this.$t('UI.年月'), value: "YYYY-MM" },
        { label: this.$t('UI.年'), value: "YYYY" },
        { label: this.$t('UI.月日'), value: "MM-DD" },
        { label: this.$t('UI.月'), value: "MM" },
        { label: this.$t('UI.日'), value: "DD" },
        { label: this.$t('UI.时分秒'), value: "HH:mm:ss" },
        { label: this.$t('UI.时分'), value: "HH:mm" },
        { label: this.$t('UI.时'), value: "HH" },
        { label: this.$t('UI.分秒'), value: "mm:ss" },
        { label: this.$t('UI.分'), value: "mm" },
        { label: this.$t('UI.秒'), value: "ss" },
      ],
      translateX: 0,
      translateY: 0,
      formCompenent: {},
      dragType: "",
      isVueComponent: false,
      componentName: "",//节点组件的名字
      actionOptions: [this.$t('UI.事件1'), this.$t('UI.事件2')],//节点和线绑定操作事件
      graph: null,
      isChange: false,
      isPortsShow: false,
      menuItem: '',
      selectCell: '',
      editDrawer: false,
      editTitle: '',
      form: {},
      labelForm: {
        fontColor: '#333',
        fill: '#FFF',
        stroke: '#555'
      },
      formMoreAttrs: [],//右侧的自定义属性
      zoomNumber: 100,//缩放比例
      targetMarker: {//箭头默认的样式
        // name: "block",
        d: 'M 7 -3 7 -7 -2 0 7 7 7 3',
        // d: 'M 0 -4 0 -10 -12 0 0 10 0 4',
        // stroke: "#545252",
        stroke: "none",
        strokeWidth: 1,
        tagName: "path",

      },
      TankList: [],
      ValveArrayList: [],
      TankTypeList: [],
      otherProductList: [],//
      statusPointList: [],
      EnergyScadaId: "",
      antvContent: "",
      formData: "",
      loading: false,
      showAntvContainer: false,
      parameterDataNew: false,
      searchDataRoute: {
        PageIndex: 1,
        PageSize: 15
      },
      tableDataPipeline: [],
      routeVisible: false,
      multipleSelection: [],
      checkedPipelineIndex: -1,
      checkedPipelineItem: "",
      maxX: 0,//antv-contaner的宽度减去antv-wrapper的宽度
      maxY: 0,//antv-contaner的高度减去antv-wrapper的高度
      loadingExcel1: false,
      loadingExcel2: false,
      paramsList: [],
      DigitalEntityTypeList: [],
      EqList: [],
      EnergyId: "",
      EnergyName: "",
      EnergyAreaId: "",
      EnergyAreaName: "",
      lang: localStorage.lang == 'en' ? 'en' : 'zh-CN',
      canEdit: false,
      MeterFormData: {
        MeterPropItem: [],
        MeterParamItem: [],
        EqMeter: []
      },
      edit_loading: false,
      filterDigitalEntityTypeId: "",
      PhysicalModelTypeList: [],
      WorkCenterList: [],
      WorkUnitList: [],
      AreaList: [],
      SiteList: [],
      EnergyStageList: [],
      SupplierList: [],
      EnergyList: [],
      PhysicalModelIDLabel: ""
    }
  },
  created() {
  },

  watch: {
    FrameId: {
      handler: function (newv) {
        if (newv) {
          this.getById(newv)
        }
      }
    },
    parameterData: {
      handler: function (newv) {
        if (this.parameterDataNew) {//点击组态的时候，不触发保存，只有改变了右侧的参数的时候才触发保存
          this.parameterDataNew = false
          return
        } else {
          if (this.selectCell.data && this.selectCell.data.attributes && (this.selectCell.data.attributes.categoryB == this.$t('UI.阀门') || this.selectCell.data.attributes.categoryB == this.$t('UI.泵') || this.selectCell.data.attributes.categoryB == this.$t('UI.流量计') || this.selectCell.data.attributes.categoryB == this.$t('UI.能源仪表'))) {
            this.selectCell.setData({ parameters: "" })
            this.selectCell.setData({ parameters: JSON.parse(JSON.stringify(newv)) })
            // this.selectCell.setData({ parameters: JSON.parse(JSON.stringify(newv)) })
          }
          this.savePage()
        }
      },
      deep: true,
    },
    // value: {
    //   handler: function () {
    //     // if (this.graph) {
    //     //   this.isChange = false
    //     //   this.isPortsShow = false
    //     //   this.menuItem = ''
    //     //   this.selectCell = ''
    //     //   this.editDrawer = false
    //     //   this.graph.dispose()
    //     //   this.initGraph()
    //     // }
    //   },
    //   deep: true,
    //   immediate: true
    // },
    backImgVisible: {
      handler: function (newv) {
        if (newv) {
          this.triggerType = "manual"
          this.pageBackPopoverVisible = true
        } else {
          this.triggerType = "click"
          this.pageBackPopoverVisible = 'auto'
        }
      }
    },
    'formPage.pageHeight': {
      handler: function (newv) {
        if (newv > this.initiateCenterHeight) {
          this.centerPageHeight = newv + 80
        } else {
          this.centerPageHeight = this.initiateCenterHeight
        }
      }
    },
    'formPage.pageWidth': {
      handler: function (newv) {
        if (newv > this.initiateCenterWidth) {
          this.centerPageWidth = newv + 80
        } else {
          this.centerPageWidth = this.initiateCenterWidth
        }
      }
    }
  },
  components: { dialogImport },
  mounted() {
    let doc = this
    this.getEnterprise()
    // Graph.registerVueComponent("ValveBattle", ValveBattle, true);//渲染vue组件节点
    // Graph.registerVueComponent("Iframe", Iframe, true);//渲染vue组件节点
    // Graph.registerVueComponent("DateTime", DateTime, true);//渲染vue组件节点
    // Graph.registerVueComponent("ProgressBar", ProgressBar, true);//渲染vue组件节点
    // Graph.registerVueComponent("ProgressLevel", ProgressLevel, true);//渲染vue组件节点


    // this.getTankParam() //酒罐的属性
    // this.getValve()//阀门
    // this.getPump()//泵
    this.getTagItemList()//点位
    // this.InitTankList();
    // this.getFlowMeter()

    this.getEqList()
    this.getDigitalEntityTypes()
    this.getWorkCenter()
    this.getWorkUnit()
    this.getArea()
    this.getSite()
    this.getEnergyStage()
    this.getPhysicalModelType()
    this.getEnergyList()

    this.getLeftList()
    this.getMeterList()
    // this.initGraph()
    if (this.FrameId) {
      this.getById(this.FrameId)
    }
    if (this.$route.query.id) {
      this.FrameId = this.$route.query.id
      this.getById(this.FrameId)
      // this.EnergyId = parseInt(this.$route.query.EnergyId)
      // this.EnergyName = this.$route.query.EnergyName
      // this.EnergyAreaId = parseInt(this.$route.query.EnergyAreaId)
      // this.EnergyAreaName = this.$route.query.EnergyAreaName
      // this.getMeterList()
      // this.MeterFormData.EnergyId = parseInt(this.$route.query.EnergyId)
      // this.MeterFormData.EnergyAreaId = parseInt(this.$route.query.EnergyAreaId)
    } else {
      this.showAntvContainer = true
      this.setPageSize()
      this.initGraph()
    }

    //点击鼠标左键，隐藏右键的菜单工具
    document.addEventListener('click', doc.clickDocument, false);
    //键盘ctrl+s保存事件
    document.addEventListener('keydown', doc.ctrlS, false);
    //鼠标滚轮事件
    document.addEventListener('mousewheel', doc.mousewheel, { passive: false });
    // this.StartRun()
    //鼠标右击事件

    var menu = document.getElementById('contextMenu');
    document.getElementById("contextMenu-delete").onclick = function () {
      if (doc.actionCell) {
        doc.graph.removeCells([doc.actionCell])
        doc.clickBlank = true
        doc.selectCell = ""
        setTimeout(() => {
          menu.style.display = "none"
          doc.actionCell = ""
        }, 100)
      }

    }
    document.getElementById("contextMenu-copy").onclick = function () {
      if (doc.actionCell) {
        doc.graph.copy([doc.actionCell])
        doc.$message.success(this.$t('UI.复制成功'))
        setTimeout(() => {
          menu.style.display = "none"
          doc.actionCell = ""
        }, 100)
      }
    }
    document.getElementById("contextMenu-paste").onclick = function () {
      const cells0 = doc.graph.getSelectedCells()
      if (cells0.length) {
        const cells = doc.graph.paste({ offset: 32, edgeProps: { zIndex: 1 } })//复制粘贴的时候，线的层级为1
        cells0.forEach((item, index) => {
          if (item.shape.indexOf('edge') == -1) {//复制的时候，节点的层级和之前的节点一样
            cells[index].zIndex = cells0[index].zIndex
          }
        })
        doc.graph.cleanSelection()
        doc.graph.select(cells)
      }
      setTimeout(() => {
        menu.style.display = "none"
        doc.actionCell = ""
      }, 100)
    }
  },
  beforeRouteLeave(to, from, next) {
    // if (this.graph) {
    //   this.graph.dispose()
    // }
    document.removeEventListener('keydown', this.ctrlS, false);
    document.removeEventListener('mousewheel', this.mousewheel, { passive: false });
    document.removeEventListener('click', this.clickDocument, false);
    next()
  },
  methods: {
    changeEnergy() {
      this.SupplierList = []
      if (this.MeterFormData.EnergyId) {
        this.getSupplier()
      }
    },
    getSupplier() {
      let sortFilter = {
        FilterConditions: [{
          FieldName: 'EnergyId',
          FieldValues: [this.MeterFormData.EnergyId],
          Operator: 'equals'
        }]
      }
      this.$http.post("/api/EnergyMgmt/GetEnergyPriceList", JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection
          let SupplierIDs = []
          let SupplierArr = []
          result.forEach(a => {
            if (SupplierIDs.indexOf(a.SupplierId) < 0) {
              SupplierIDs.push(a.SupplierId)
              SupplierArr.push(a)
            }
          })
          this.SupplierList = SupplierArr
        } else {
          this.$message.error(this.resMessage(res));
        }
      })
    },
    filterMeterList() {
      if (this.MeterFormData.MeterId) {
        let json = this.MeterList.filter(a => { return a.MeterId != this.MeterFormData.MeterId })
        return json
      } else {
        return this.MeterList
      }
    },
    selectPhysicalModelType() {
      this.MeterFormData.PhysicalModelId = ""
      let obj = this.PhysicalModelTypeList.find(a => {
        return a.EnumValue == this.MeterFormData.PhysicalModelType
      })
      this.PhysicalModelIDLabel = obj.DisplayName
    },
    getWorkCenter() {
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetWorkCenterList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.WorkCenterList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getWorkUnit() {
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetWorkUnitList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.WorkUnitList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getArea() {
      var sortFilter = {};
      var filters = [];
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetAreaList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.AreaList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getSite() {
      var sortFilter = {};
      var filters = [];
      filters.push({ FieldName: "SiteId", FieldValues: [this.$store.state.defaultSiteId], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      return new Promise((resolve, reject) => {
        this.$http
          .post("/api/FactoryModel/GetSiteList", JSON.stringify(sortFilter))
          .then(res => {
            if (res.status == 200) {
              this.SiteList = JSON.parse(res.data).Collection
              resolve(JSON.parse(res.data).Collection)
            } else {
              doc.$message.error(doc.resMessage(res));
            }
          })
      })
    },
    getEnergyList() {
      var doc = this;
      var url = '/api/EnergyMgmt/GetEnergyList';
      var sortFilter = {}
      var filters = [];
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.EnergyList = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });

    },
    getEnergyStage() {
      var doc = this;
      return new Promise((resolve, reject) => {
        var url = "/api/SystemMgmt/GetDictionaryByEnumType";
        var filter = { type: "EnergyStageType" };
        this.$http.get(url, filter).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.EnergyStageList = result
            this.EnergyStageList.forEach(item => {
              item.Key = parseInt(item.Key)
            })
            this.EnergyStageList = [{
              Key: 1,
              Description: this.$t('UI.购入存储')
            }, {
              Key: 2,
              Description: this.$t('UI.加工转换')
            }, {
              Key: 3,
              Description: this.$t('UI.输送分配')
            }, {
              Key: 4,
              Description: this.$t('UI.最终使用')
            }]
            resolve()
          }
        });
      })
    },
    getPhysicalModelType() {
      var doc = this;
      return new Promise((resolve, reject) => {
        var url = "/api/FactoryModel/GetPhysicalModelTypeList";
        this.$http.post(url).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            this.PhysicalModelTypeList = result
            resolve()
          }
        });
      })
    },
    getEqList() {
      var doc = this;
      var url = '/api/FactoryModel/GetEqList';
      var sortFilter = {}
      var filters = [];
      filters.push({ FieldName: "IsEnable", FieldValues: [true], Operator: "Equals" });
      sortFilter.filterConditions = filters;
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          doc.EqList = JSON.parse(res.data).Collection;
        } else {
          doc.$message.error(doc.resMessage(res));
        }
      });
    },
    //仪表类型
    getDigitalEntityTypes() {
      var url = "/api/DigitalEntity/GetDigitalEntityTypeList";
      let sortFilter = {
        filterConditions: [{
          FieldName: "DigitalEntityBizType",
          FieldValues: [2], //0,Other; 1,Equipment; 2,Meter;3,Mold,
          Operator: "Equals"
        }]
      }
      this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
        if (res.status == 200) {
          let result = JSON.parse(res.data).Collection;
          this.DigitalEntityTypeList = result
        } else {
          let str = this.resMessage(res);
          this.$message.error(str);
        }
      });
    },
    //所有者
    getEnterprise() {
      var filters = [];
      this.$http
        .get("/api/FactoryModel/GetEnterprise")
        .then((res) => {
          this.loading = false;
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            if (result) {
              this.EnterpriseName = result.EnterpriseName ? result.EnterpriseName : result.EnterpriseName
              this.EnterpriseShortName = result.EnterpriseShortName ? result.EnterpriseShortName : result.EnterpriseShortName
              this.EnterpriseLogo = result.EnterpriseLogo ? result.EnterpriseLogo : result.EnterpriseLogo
            }
          }
        })
        .catch((e) => { });
    },
    //酒罐属性
    getTankParam() {
      var url = "/api/TankParamValue/GetTankParamList";
      var filter = {};
      this.$http.post(url, JSON.stringify(filter)).then(res => {
        if (res.success == true) {
          let result = JSON.parse(res.result);
          this.paramsList = result
          this.paramsList.forEach(a => {
            this.TankDAQTagItemsAll.push({
              ParamTypeName: a.TankParamName,
              TankParamId: a.TankParamId,
              TankParamCode: a.TankParamCode

            })
          })
          // TankDAQTagItemsAll: [{ ParamTypeName: this.$t('UI.酒品') }, { ParamTypeName: this.$t('UI.批次') }, { ParamTypeName: this.$t('UI.酒量') }],
        }
      });
    },
    ctrlS() {
      let event = window.event
      let doc = this
      if ((event.ctrlKey === true || event.metaKey === true)
        && (event.keyCode === 61 || event.keyCode === 107
          || event.keyCode === 173 || event.keyCode === 109
          || event.keyCode === 187 || event.keyCode === 189)) {
        event.preventDefault();
      }

      if (event.ctrlKey && event.which == 83) {//禁用浏览器自带的ctrl+s保存浏览器事件

        event.preventDefault();
        if (timerCell) {
          clearTimeout(timerCell)
        }
        doc.handlerSend('click')
      }
    },
    mousewheel() {
      let e = window.event
      let doc = this
      e = e || window.event;
      if ((e.wheelDelta && e.ctrlKey) || e.detail) {
        e.preventDefault();
      }
      if (e.ctrlKey && (e.wheelDelta > 0 || e.detail < 0)) {//火狐event.detail  向上滚动-3 向下滚动+3   放大
        doc.zoomInLarge()
      } else if (e.ctrlKey) {
        doc.zoomOutSmall()
      }
    },
    clickDocument() {
      let e = window.event
      if (e.button == 0) {
        var menu = document.getElementById('contextMenu');
        if (menu) {
          setTimeout(() => {
            menu.style.display = "none"
          }, 100)
        }
      }
    },
    beforeUploadFile(file) {
      var extension = file.name.substring(file.name.lastIndexOf('.') + 1);
      var size = file.size / 1024 / 1024;
      if (extension !== 'json') {
        this.$message.warning(this.$t('UI.上传json格式的文件'))
        return false;
      }
      // if (size > 5) {
      //   this.$message.warning(this.$t('UI.文件大小不得超过5M'))
      //   return false;
      // }
    },
    clickExcel() {
      this.importVisible = true
    },
    submitImport(excelData, n) {//1 覆盖  ，2 不覆盖
      if (!excelData || excelData.length == 0) {
        this.$message.warning(this.$t('UI.未选择文件'))
        return
      }
      if (n == 1) {
        this.loadingExcel1 = true
      }
      if (n == 2) {
        this.loadingExcel2 = true
      }
      let antvData = this.getResult()
      let cells = JSON.parse(JSON.stringify(antvData.cells))
      cells.forEach(item0 => {
        if (item0.data && item0.data.attributes && item0.data.attributes.categoryB == this.$t('UI.阀门') && item0.data.parameters && item0.data.parameters.basics && item0.data.parameters.basics.code) {
          excelData.forEach(item1 => {
            if (item1[this.$t('UI.名称')] && item1[this.$t('UI.名称')] == item0.data.parameters.basics.code) {
              if (item1[this.$t('UI.运行状态')] && item0.data.parameters.status) {
                item0.data.parameters.status.groupItemName = n == 1 || (n == 2 && !item0.data.parameters.status.groupItemName) ? item1[this.$t('UI.运行状态')] : item0.data.parameters.status.groupItemName
                item0.data.parameters.status.pointId = n == 1 || (n == 2 && !item0.data.parameters.status.pointId) ? this.getIdByePointItemName(item1[this.$t('UI.运行状态')]) : item0.data.parameters.status.pointId

              }
              if (item1[this.$t('UI.控制模式')] && item0.data.parameters.modes) {
                item0.data.parameters.modes.groupItemName = n == 1 || (n == 2 && !item0.data.parameters.modes.groupItemName) ? item1[this.$t('UI.控制模式')] : item0.data.parameters.modes.groupItemName
                item0.data.parameters.modes.pointId = n == 1 || (n == 2 && !item0.data.parameters.modes.pointId) ? this.getIdByePointItemName(item1[this.$t('UI.控制模式')]) : item0.data.parameters.modes.pointId
              }
              if (item1[this.$t('UI.维修模式')] && item0.data.parameters.repairMode) {
                item0.data.parameters.repairMode.groupItemName = n == 1 || (n == 2 && !item0.data.parameters.repairMode.groupItemName) ? item1[this.$t('UI.维修模式')] : item0.data.parameters.repairMode.groupItemName
                item0.data.parameters.repairMode.pointId = n == 1 || (n == 2 && !item0.data.parameters.repairMode.pointId) ? this.getIdByePointItemName(item1[this.$t('UI.维修模式')]) : item0.data.parameters.repairMode.pointId
              }
              if (item1[this.$t('UI.运行控制-开')] && item0.data.parameters.controls) {
                item0.data.parameters.controls.openGroupItemName = n == 1 || (n == 2 && !item0.data.parameters.controls.openGroupItemName) ? item1[this.$t('UI.运行控制-开')] : item0.data.parameters.controls.openGroupItemName
                item0.data.parameters.controls.openPointId = n == 1 || (n == 2 && !item0.data.parameters.controls.openPointId) ? this.getIdByePointItemName(item1[this.$t('UI.运行控制-开')]) : item0.data.parameters.controls.openPointId
              }
              if (item1[this.$t('UI.运行控制-关')] && item0.data.parameters.controls) {
                item0.data.parameters.controls.closeGroupItemName = n == 1 || (n == 2 && !item0.data.parameters.controls.closeGroupItemName) ? item1[this.$t('UI.运行控制-关')] : item0.data.parameters.controls.closeGroupItemName
                item0.data.parameters.controls.closePointId = n == 1 || (n == 2 && !item0.data.parameters.controls.closePointId) ? this.getIdByePointItemName(item1[this.$t('UI.运行控制-关')]) : item0.data.parameters.controls.closePointId
              }
              if (item1[this.$t('UI.故障复位')] && item0.data.parameters.faultShield) {
                item0.data.parameters.faultShield.groupItemName = n == 1 || (n == 2 && !item0.data.parameters.faultShield.groupItemName) ? item1[this.$t('UI.故障复位')] : item0.data.parameters.faultShield.groupItemName
                item0.data.parameters.faultShield.pointId = n == 1 || (n == 2 && !item0.data.parameters.faultShield.pointId) ? this.getIdByePointItemName(item1[this.$t('UI.故障复位')]) : item0.data.parameters.faultShield.pointId
              }
              if (item1[this.$t('UI.延迟开时间')] && item0.data.parameters.delays) {
                item0.data.parameters.delays.openGroupItemName = n == 1 || (n == 2 && !item0.data.parameters.delays.openGroupItemName) ? item1[this.$t('UI.延迟开时间')] : item0.data.parameters.delays.openGroupItemName
                item0.data.parameters.delays.openPointId = n == 1 || (n == 2 && !item0.data.parameters.delays.openPointId) ? this.getIdByePointItemName(item1[this.$t('UI.延迟开时间')]) : item0.data.parameters.delays.openPointId
              }
              if (item1[this.$t('UI.延迟关时间')] && item0.data.parameters.delays) {
                item0.data.parameters.delays.closeGroupItemName = n == 1 || (n == 2 && !item0.data.parameters.delays.closeGroupItemName) ? item1[this.$t('UI.延迟关时间')] : item0.data.parameters.delays.closeGroupItemName
                item0.data.parameters.delays.closePointId = n == 1 || (n == 2 && !item0.data.parameters.delays.closePointId) ? this.getIdByePointItemName(item1[this.$t('UI.延迟关时间')]) : item0.data.parameters.delays.closePointId
              }
              if (item1[this.$t('UI.开延迟报警时间')] && item0.data.parameters.delaysAlarm) {
                item0.data.parameters.delaysAlarm.openGroupItemName = n == 1 || (n == 2 && !item0.data.parameters.delaysAlarm.openGroupItemName) ? item1[this.$t('UI.开延迟报警时间')] : item0.data.parameters.delaysAlarm.openGroupItemName
                item0.data.parameters.delaysAlarm.openPointId = n == 1 || (n == 2 && !item0.data.parameters.delaysAlarm.openPointId) ? this.getIdByePointItemName(item1[this.$t('UI.开延迟报警时间')]) : item0.data.parameters.delaysAlarm.openPointId
              }
              if (item1[this.$t('UI.关延迟报警时间')] && item0.data.parameters.delaysAlarm) {
                item0.data.parameters.delaysAlarm.closeGroupItemName = n == 1 || (n == 2 && !item0.data.parameters.delaysAlarm.closeGroupItemName) ? item1[this.$t('UI.关延迟报警时间')] : item0.data.parameters.delaysAlarm.closeGroupItemName
                item0.data.parameters.delaysAlarm.closePointId = n == 1 || (n == 2 && !item0.data.parameters.delaysAlarm.closePointId) ? this.getIdByePointItemName(item1[this.$t('UI.关延迟报警时间')]) : item0.data.parameters.delaysAlarm.closePointId
              }
              if (item1[this.$t('UI.开度设置')] && item0.data.parameters.kaiDu) {
                item0.data.parameters.kaiDu.groupItemName = n == 1 || (n == 2 && !item0.data.parameters.kaiDu.groupItemName) ? item1[this.$t('UI.开度设置')] : item0.data.parameters.kaiDu.groupItemName
                item0.data.parameters.kaiDu.pointId = n == 1 || (n == 2 && !item0.data.parameters.kaiDu.pointId) ? this.getIdByePointItemName(item1[this.$t('UI.开度设置')]) : item0.data.parameters.kaiDu.pointId
              }
              if (item1[this.$t('UI.开度反馈')] && item0.data.parameters.kaiDuFeedback) {
                item0.data.parameters.kaiDuFeedback.groupItemName = n == 1 || (n == 2 && !item0.data.parameters.kaiDuFeedback.groupItemName) ? item1[this.$t('UI.开度反馈')] : item0.data.parameters.kaiDuFeedback.groupItemName
                item0.data.parameters.kaiDuFeedback.pointId = n == 1 || (n == 2 && !item0.data.parameters.kaiDuFeedback.pointId) ? this.getIdByePointItemName(item1[this.$t('UI.开度反馈')]) : item0.data.parameters.kaiDuFeedback.pointId
              }
              if (item1[this.$t('UI.远程反馈')] && item0.data.parameters.yuanChengFeedback) {
                item0.data.parameters.yuanChengFeedback.groupItemName = n == 1 || (n == 2 && !item0.data.parameters.yuanChengFeedback.groupItemName) ? item1[this.$t('UI.远程反馈')] : item0.data.parameters.yuanChengFeedback.groupItemName
                item0.data.parameters.yuanChengFeedback.pointId = n == 1 || (n == 2 && !item0.data.parameters.yuanChengFeedback.pointId) ? this.getIdByePointItemName(item1[this.$t('UI.远程反馈')]) : item0.data.parameters.yuanChengFeedback.pointId
              }
              if (item1[this.$t('UI.故障反馈')] && item0.data.parameters.faultFeedback) {
                item0.data.parameters.faultFeedback.groupItemName = n == 1 || (n == 2 && !item0.data.parameters.faultFeedback.groupItemName) ? item1[this.$t('UI.故障反馈')] : item0.data.parameters.faultFeedback.groupItemName
                item0.data.parameters.faultFeedback.pointId = n == 1 || (n == 2 && !item0.data.parameters.faultFeedback.pointId) ? this.getIdByePointItemName(item1[this.$t('UI.故障反馈')]) : item0.data.parameters.faultFeedback.pointId
              }
            }


          })
        }
      })


      this.clickBlank = true
      this.importVisible = false
      antvData.cells = cells
      this.antvContent = JSON.stringify(antvData)
      this.drawAntv()
      this.$nextTick(function () {
        this.loadingExcel1 = false
        this.loadingExcel2 = false
      })
      this.handlerSend('click')

    },
    changeFile(file, fileList) {
      let doc = this
      if (fileList.length == 0) {
        fileList.push({
          url: "",
          name: file.raw.name
        })
      }
      var fileReader = new FileReader();
      if (file.raw) {
        fileReader.readAsText(file.raw, 'UTF-8');
        fileReader.onload = function (ev) {
          try {
            var data = ev.target.result;
            let json = JSON.parse(data)
            let bool = true
            if (!json.cells || !json.graphBackground || !json.graphPage) {
              doc.$message.error(this.$t('UI.文件格式不正确'))
              bool = false
              return;
            }
            let cells = json.cells
            if (!(cells instanceof Array) || !(json.graphBackground instanceof Object) || !(json.graphPage instanceof Object)) {
              doc.$message.error(this.$t('UI.文件格式不正确'))
              bool = false
              return;
            }
            cells.forEach(c => {
              if (!c.shape || !c.id) {
                doc.$message.error(this.$t('UI.文件格式不正确'))
                bool = false
                return;
              }
            })
            if (!bool) {
              return
            }
            json.graphPage.pageWidth = json.graphPage.pageWidth ? json.graphPage.pageWidth : doc.pageSizeList[0][0]
            json.graphPage.pageHeight = json.graphPage.pageHeight ? json.graphPage.pageHeight : doc.pageSizeList[0][1]
            doc.antvContent = JSON.stringify(json)
            doc.drawAntv()
            doc.handlerSend('click')
          } catch (err) {
            doc.$message.error(this.$t('UI.文件格式不正确'))
            return;
          }

        }
      }
    },

    handleCommand(e) {
      if (e == 'baoCun') {
        this.handlerSend('click')
      } else if (e == 'yunXing') {
        this.toRun()
      } else if (e == 'cheXiao') {
        this.handlerHistoryUndo()
      } else if (e == 'huiFu') {
        this.handlerHistoryRedo()
      } else if (e == "daochu") {
        this.saveJSON()
      } else if (e == 'daKai') {
        document.querySelector('.uploadExcel').querySelector('.el-upload__input').click()
      } else if (e == 'fanHui') {
        this.toBack()
      }
    },
    saveJSON() {
      let data = this.getResult('click')
      let filename = this.formData.FrameName + '.json'
      if (typeof data === 'object') {
        data = JSON.stringify(data, undefined, 4)
      }
      var blob = new Blob([data], { type: 'text/json' }),
        e = document.createEvent('MouseEvents'),
        a = document.createElement('a')
      a.download = filename
      a.href = window.URL.createObjectURL(blob)
      a.dataset.downloadurl = ['text/json', a.download, a.href].join(':')
      e.initMouseEvent('click', true, false, window, 0, 0, 0, 0, 0, false, false, false, false, 0, null)
      a.dispatchEvent(e)
    },
    clickLogo() {
      this.$router.push("/")
    },
    InitTankList: function () {
      var doc = this;
      var url = "/api/Tank/GetList";
      var filter = {};
      this.$http.post(url, JSON.stringify(filter)).then(res => {
        if (res.success == true) {
          doc.TankList = JSON.parse(res.result);
        }
      });
    },
    getRowKeys(row) {
      return row.PipelineId;
    },
    //引用选中，加入集合
    handleSelectionChange(val) {
      if (val.length > 1) {
        //单选
        this.multipleSelection = [val[val.length - 1]];
        this.$refs.multipleTableMain.clearSelection();
        this.$refs.multipleTableMain.toggleRowSelection(val.pop());
      } else if (val.length == 1) {
        this.multipleSelection = [val[0]];
      } else if (val.length == 0) {
        this.multipleSelection = [];
      }
      // if (this.multipleSelection.find((item) => item.PipelineId == row.PipelineId)) {
      //   //下面这个filter方法就是删除的方法
      //   this.multipleSelection = this.multipleSelection.filter(
      //     (item) => item.PipelineId != row.PipelineId
      //   );
      // } else {
      //   this.multipleSelection.push(row);
      // }
    },
    handleSelectAll(rows) {
      if (rows.length) {
        rows.forEach((row) => {
          if (!this.multipleSelection.find((item) => item.PipelineId == row.PipelineId)) {
            this.multipleSelection.push(row);
          }
        });
      } else {
        this.tableDataPipeline.forEach((row) => {
          this.multipleSelection = this.multipleSelection.filter(
            (item) => item.PipelineId != row.PipelineId
          );
        });
      }
    },
    getRoutePumps(row) {
      let arr = []
      row.RoutePumps.forEach((item, index) => {
        arr.push(item.PumpCode)
      })
      return arr.join(",")
    },
    getRouteValvesOpen(row) {
      let arr = []
      let valve = row.RouteValves.filter(a => { return a.NeedOpen == true })
      valve.forEach((item, index) => {
        arr.push(item.ValveCode)
      })
      return arr.join("，")
    },
    getRouteValves(row) {
      let arr = []
      let valve = row.RouteValves.filter(a => { return a.NeedOpen == false })
      valve.forEach((item, index) => {
        arr.push(item.ValveCode)
      })
      return arr.join("，")
    },
    getRouteValveArrays(row) {
      let arr = []
      row.RouteValveArrays.forEach((item, index) => {
        arr.push('【' + item.ValveArrayCode + '，（' + item.X_IndexIn + '，' + item.Y_IndexIn + '），（' + item.X_IndexOut + '，' + item.Y_IndexOut + '）】')
      })
      return arr.join("，")
    },
    //绑定管线
    addpipelines() {
      this.routeVisible = true
      this.searchDataRoute.PageIndex = 1;
      this.multipleSelection = this.parameterData.pipelines ? JSON.parse(JSON.stringify(this.parameterData.pipelines)) : []
      this.getPipelineList()//路线
      this.$nextTick(function () {
        this.$refs.multipleTableMain.clearSelection()

      })
      // multipleTableMain
      // parameterData.pipelines
    },

    handleSizeChange(val) {
      this.searchDataRoute.PageSize = val;
      this.searchDataRoute.PageIndex = 1;
      this.getPipelineList();
    },
    // 分页导航
    handleCurrentChange(val) {
      this.searchDataRoute.PageIndex = val;
      this.getPipelineList();
    },
    searchReferenceSubmit() {
      this.searchDataRoute.PageIndex = 1;
      this.getPipelineList();
    },
    ReferenceSubmit() {
      this.routeVisible = false
      let arr = []
      this.multipleSelection.forEach(item => {
        let obj0 = {
          PipelineId: item.PipelineId,
          PipelineCode: item.PipelineCode,
          PipelineType: item.PipelineType
        }
        obj0.color = this.selectCell.attrs.line.stroke
        obj0.outcolor = this.selectCell.attrs.outline.stroke
        obj0.reverseDirection = ""
        if (this.parameterData.pipelines && this.parameterData.pipelines.length > 0) {
          let arr1 = this.parameterData.pipelines.filter(a => {
            return a.Pipeline == item.Pipeline
          })
          if (arr1.length > 0) {
            obj0.reverseDirection = arr1[0].reverseDirection ? arr1[0].reverseDirection : ''
            obj0.color = arr1[0].color
            obj0.outcolor = arr1[0].outcolor
          }
        }
        arr.push(obj0)
      })
      this.parameterData = { pipelines: arr }
      let parameters = { parameters: this.parameterData }
      this.selectCell.setData(JSON.parse(JSON.stringify(parameters)))
      // this.selectCell.data = JSON.parse(JSON.stringify(parameters))
      this.checkedPipelineIndex = 0
      this.checkedPipelineItem = arr.length > 0 ? arr[0] : ""
      if (arr.length > 0) {
        this.checkRoute(arr[0], 0)
      }
    },
    checkRoute(item, index) {
      this.checkedPipelineIndex = index
      this.checkedPipelineItem = item
      // this.selectCell.attr(item.attrs)
    },
    deletepipelines(index) {
      this.parameterData.pipelines.splice(index, 1)
      let parameters = { parameters: this.parameterData }
      this.selectCell.setData(JSON.parse(JSON.stringify(parameters)))
    },
    changepipelines() {

      let parameters = { parameters: this.parameterData }
      this.selectCell.setData(JSON.parse(JSON.stringify(parameters)))
    },
    getPipelineList() {
      var sortFilter = {
        PageIndex: this.searchDataRoute.PageIndex,
        PageSize: this.searchDataRoute.PageSize
      };
      var filters = [];
      if (
        this.searchDataRoute.PipelineCode &&
        this.searchDataRoute.PipelineCode != ""
      ) {
        filters.push({
          FieldName: "PipelineCode",
          Value: this.searchDataRoute.PipelineCode,
          Operator: "Contains"
        });
      }

      sortFilter.Filters = filters;
      this.loading = true;
      this.$http
        .post("/api/Pipeline/GetPagination", JSON.stringify(sortFilter))
        .then(res => {
          this.loading = false;
          if (res.status == 1) {
            let result = JSON.parse(res.result);
            this.TotalCountPipeline = result.TotalCount;
            this.tableDataPipeline = result.Collection;
            this.$nextTick(function () {
              if (this.multipleSelection && this.multipleSelection.length > 0) {
                this.tableDataPipeline.forEach(a => {
                  this.multipleSelection.forEach(b => {
                    if (a.PipelineId == b.PipelineId) {
                      this.$refs.multipleTableMain.toggleRowSelection(a, true)
                    }
                  })
                })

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
    setPageSize() {
      // this.initiateCenterHeight = document.documentElement.clientHeight - 72 - 46 - 32 - 10
      this.initiateCenterHeight = document.documentElement.clientHeight - 72 - 10
      this.centerPageHeight = this.formPage.pageHeight + 100 > this.initiateCenterHeight ? this.formPage.pageHeight + 80 : this.initiateCenterHeight
      this.initiateCenterWidth = document.documentElement.clientWidth - 285 - 280 - 10
      this.centerPageWidth = this.formPage.pageWidth > this.initiateCenterWidth ? this.formPage.pageWidth + 80 : this.initiateCenterWidth
      if (this.initiateCenterHeight < this.centerPageHeight) {//为了将画板区域的高度全部显示在视图里面，进行适当的缩小
        let scale = this.initiateCenterHeight / this.centerPageHeight
        this.formPage.pageScale = parseInt(Math.round(scale * 10)) * 10 >= 10 ? parseInt(Math.round(scale * 10)) * 10 : 10
        this.lastScale = this.formPage.pageScale

      }
      this.$nextTick(function () {
        this.maxX = document.querySelector('.antv-container').offsetWidth - document.querySelector('.antv-wrapper').offsetWidth
        this.maxY = document.querySelector('.antv-container').offsetHeight - document.querySelector('.antv-wrapper').offsetHeight
        // this.dragMove()
      })
    },

    getById(id) {
      this.loading = true
      return new Promise(resolve => {
        this.$http.get("/api/Scada/GetFrameById", {
          id: id
        }).then(res => {
          this.loading = false
          if (res.status == 200) {
            let result = JSON.parse(res.data);
            // this.lastUpdateTime = this.$moment(result.LastUpdateDateTime).format("YYYY-MM-DD HH:mm:ss")
            this.antvContent = result.Content
            this.formData = result
            if (this.antvContent) {
              this.drawAntv()
            }
            resolve()
          } else {
            resolve()
            this.$message.error(this.resMessage(res));
          }
        })
          .catch(err => { this.loading = false });
      })

    },
    //回显
    drawAntv() {
      let allJson = JSON.parse(this.antvContent)
      if (!allJson.graphBackground) {
        this.showAntvContainer = true
        this.setPageSize()
        this.initGraph()
        return
      }
      this.isChange = true
      let graphBackground = allJson.graphBackground
      let graphPage = allJson.graphPage
      let resData = allJson.cells
      this.formPage.pageWidth = graphPage.pageWidth
      this.formPage.pageHeight = graphPage.pageHeight
      this.showAntvContainer = true
      this.setPageSize()
      if (!this.graph) {
        this.initGraph()

      }
      const portsGroups = configNodePorts().groups
      let doc = this
      if (resData.length) {
        const jsonTemp = resData.map(item => {
          // delete item.tools
          // if (item.shape.indexOf('edge') < 0) {
          //   let obj = configNodePorts()
          //   item.ports = obj
          // }

          if (item.shape == "html") {//处理html格式
            let div = document.createElement("div")
            div.innerHTML = item.showHtml
            item.html = () => {
              return div
            }
          }
          if (item.shape == 'vue-shape' && item.data && item.data.attributes && item.data.attributes.type) {//处理vue组件.antvx6 升级到2.0后，兼容1.0
            let v = item.data.attributes.type.split('vueComponent')[1]
            item.shape = 'vue-shape-' + v
          }
          // if (item.parent) {
          //   let parent = resData.filter(a => {
          //     return a.id == item.parent
          //   })
          //   item.setParent(parent, { silent: true })
          // }
          return item
        })
        doc.graph.fromJSON(jsonTemp)
      }
      // doc.graph.centerContent()
      if (graphBackground) {
        doc.$nextTick(function () {
          if (graphBackground.color == doc.backColors[0]) {
            this.changePageColor(0, 'first')
          } else if (graphBackground.color == doc.backColors[1]) {
            this.changePageColor(1, 'first')
          }
        })

      }
      // //回显右侧的页面设置
      if (graphPage.pageWidth == pageSizeList[0][0]) {
        this.formPage.pageSize = 1
      }
      if (graphPage.pageWidth == pageSizeList[1][0]) {
        this.formPage.pageSize = 2
      }
      if (graphPage.pageWidth == pageSizeList[2][0]) {
        this.formPage.pageSize = 3
      }
      if (graphBackground.color == this.backColors[0]) {
        this.formPage.pageColor = 0
      } else if (graphBackground.color == this.backColors[1]) {
        this.formPage.pageColor = 1
      }
      this.graphBackgroundOption = graphBackground
      this.formPage.backImageType = graphBackground.type

    },
    //设备参数列表
    getParamTypeList() {
      var url = "/api/ParamType/GetPagination";
      var sortFilter = {};
      var filter = {
        "pageIndex": 1,
        pageEnable: false,
      };
      sortFilter.Filters = filter;
      this.$http.post(url, JSON.stringify(filter)).then(res => {
        if (res.success) {
          this.ParamTypeList = JSON.parse((res.result)).Collection
        }
      });
    },
    pointLabel(item) {
      return item.poName
    },
    getValve() {//阀门
      return new Promise(resolve => {
        var url = "/api/Valve/GetList";
        var sortFilter = {};
        var filter = {

        };
        sortFilter.Filters = filter;
        this.$http.post(url, JSON.stringify(filter)).then(res => {
          if (res.success) {
            let Collection = JSON.parse((res.result))
            Collection.forEach(item => {
              let obj = {
                id: item.ValveId,
                name: item.ValveName,
                code: item.ValveCode
              }
              this.ValveList.push(obj)
            })
          }
          resolve()
        });
      })
    },
    //流量计
    getFlowMeter() {
      return new Promise(resolve => {
        var url = "/api/FlowMeter/GetList";
        var sortFilter = {};
        var filter = {

        };
        sortFilter.Filters = filter;
        this.$http.post(url, JSON.stringify(filter)).then(res => {
          if (res.success) {
            let Collection = JSON.parse((res.result))
            Collection.forEach(item => {
              let obj = {
                id: item.FlowMeterId,
                name: item.FlowMeterName,
                code: item.FlowMeterCode
              }
              this.liuLiangJiList.push(obj)
            })
          }
          resolve()
        });
      })
    },
    getPump() {//泵  
      return new Promise(resolve => {
        var url = "/api/Pump/GetList";
        var sortFilter = {};
        var filter = {

        };
        sortFilter.Filters = filter;
        this.$http.post(url, JSON.stringify(filter)).then(res => {
          if (res.success) {
            let Collection = JSON.parse((res.result))
            Collection.forEach(item => {
              let obj = {
                id: item.PumpId,
                name: item.PumpName,
                code: item.PumpCode
              }
              this.PumpList.push(obj)
            })
          }
          resolve()
        });
      })
    },
    //点位列表
    getTagItemList() {
      var url = "/api/Iot/GetTagList";
      this.$http.post(url, JSON.stringify({})).then(res => {
        if (res.status == 200) {
          let Collection = JSON.parse((res.data)).Collection
          Collection.forEach(item => {
            let obj = {
              TagFullName: item.TagFullName,
              poId: item.TagId,
              poName: item.TagFullName,
            }
            this.pointList.push(obj)
          })
        }
      });
    },
    //几何图形改外观颜色的值定义
    changeDefaultParameter() {
      let defaultParameter = this.selectCell.data.defaultParameter ? this.selectCell.data.defaultParameter : {
        textPointId: "",
        textGroupItemName: "",
        back: { pointId: "", groupItemName: "" },
        writeValue: { pointId: "", groupItemName: "", defineList: [] }
      }
      defaultParameter.writeValue = defaultParameter.writeValue ? defaultParameter.writeValue : { pointId: "", groupItemName: "" }
      defaultParameter.back.defineList = this.formDefault.back.defineList
      defaultParameter.writeValue.defineList = this.formDefault.writeValue.defineList
      this.selectCell.setData({ defaultParameter: defaultParameter })
      this.savePage()
    },
    //几何图形改变绑定的点位
    changePointIdDefault(item, id, name) {
      if (!id) {
        item[name] = ''
      }
      let groupItemName = ''
      this.pointList.forEach(a => {
        if (a.poId == id) {
          item[name] = a.TagFullName
          groupItemName = a.TagFullName
        }
      })
      let defaultParameter = this.selectCell.data.defaultParameter ? this.selectCell.data.defaultParameter : {
        textPointId: "",
        textGroupItemName: "",
        back: { pointId: "", groupItemName: "" }
      }
      defaultParameter.textPointId = id
      defaultParameter.textGroupItemName = groupItemName
      this.selectCell.setData({ defaultParameter: defaultParameter })
      this.savePage()
    },
    changePointIdDefaultItemName(item, groupItem, pointId, red) {
      item[red] = false
      item[pointId] = ''
      let groupItemName = ''
      let point = this.pointList.find(a => {
        return a.TagFullName == groupItem
      })
      if (point) {
        item[red] = false
        groupItemName = point.TagFullName
        item[pointId] = point.poId
      } else if (groupItem) {
        item[red] = true
      }
      let defaultObj = {}
      if (this.selectCell.data.attributes && this.selectCell.data.attributes.type == "voice-Image") {//喇叭
        defaultObj = {
          textPointId: "",
          textGroupItemName: "",
        }
      } else {//几何图形
        defaultObj = {
          textPointId: "",
          textGroupItemName: "",
          back: { pointId: "", groupItemName: "" },
          writeValue: { pointId: "", groupItemName: "" }
        }
      }
      let defaultParameter = this.selectCell.data.defaultParameter ? this.selectCell.data.defaultParameter : defaultObj
      defaultParameter.textPointId = point ? point.poId : ""
      defaultParameter.textGroupItemName = groupItem
      this.selectCell.setData({ defaultParameter: defaultParameter })
      this.savePage()
    },
    getIdByePointItemName(groupItem) {
      let point = this.pointList.find(a => {
        return a.TagFullName == groupItem
      })
      if (point) {
        return point.poId
      } else {
        return ""
      }
    },
    changePointItemName(item, groupItem, pointId, red, type) {
      item[red] = false
      item[pointId] = ''
      let groupItemName = ''
      let point = this.pointList.find(a => {
        return a.TagFullName == groupItem
      })
      if (point) {
        item[red] = false
        groupItemName = point.TagFullName
        item[pointId] = point.poId
      } else if (groupItem) {
        item[red] = true
      }
      if (type == 'flow') {//流量计-改组态输入框的点位
        let parentChildren = this.selectCell.parent.children.filter(a => {
          return a.shape != 'image'
        })
        parentChildren.forEach(a => {
          if (a.data.labelName == item.labelName) {
            a.data.parameters.flowPoint.pointId = point ? point.poId : ""
            a.data.parameters.flowPoint.groupItemName = point ? groupItemName : ""
          }
        })
      }
      if (type == this.$t('UI.几何图形')) {
        let defaultParameter = this.selectCell.data.defaultParameter ? this.selectCell.data.defaultParameter : {
          textPointId: "",
          textGroupItemName: "",
          back: { pointId: "", groupItemName: "" },
          writeValue: { pointId: "", groupItemName: "" }
        }
        defaultParameter.back.pointId = point ? point.poId : ""
        defaultParameter.back.groupItemName = point ? groupItemName : ""
        this.selectCell.setData({ defaultParameter: defaultParameter })
        this.savePage()
      }
    },
    changePointId(item, id, name, type) {
      if (!id) {
        item[name] = ''
        // return
      }
      let groupItemName = ''
      this.pointList.forEach(a => {
        if (a.poId == id) {
          item[name] = a.TagFullName
          groupItemName = a.TagFullName
        }
      })
      if (type == 'flow') {//流量计-改组态输入框的点位
        let parentChildren = this.selectCell.parent.children.filter(a => {
          return a.shape != 'image'
        })
        parentChildren.forEach(a => {
          if (a.data.flowItemId == item.flowItemId) {
            a.children[1].data.parameters.flowPoint.pointId = id
            a.children[1].data.parameters.flowPoint.groupItemName = groupItemName
          }
        })
      }
      if (type == this.$t('UI.几何图形')) {
        let defaultParameter = this.selectCell.data.defaultParameter ? this.selectCell.data.defaultParameter : {
          textPointId: "",
          textGroupItemName: "",
          back: { pointId: "", groupItemName: "" }
        }
        defaultParameter.back.pointId = id
        defaultParameter.back.groupItemName = groupItemName
        this.selectCell.setData({ defaultParameter: defaultParameter })
        this.savePage()
      }
    },
    filterPointList(pointList, ParamTypeLabel) {
      let ParamCode = ''
      if (ParamTypeLabel == this.$t('UI.运行状态')) {
        if (this.selectCell.data.attributes.categoryB == this.$t('UI.阀门')) {
          ParamCode = 'ValveStatus'//阀门状态
        }
        if (this.selectCell.data.attributes.categoryB == this.$t('UI.泵')) {
          ParamCode = 'PumpStatus'//泵状态
        }
      }

      if (ParamTypeLabel == this.$t('UI.运行模式')) {
        if (this.selectCell.data.attributes.categoryB == this.$t('UI.阀门')) {
          ParamCode = 'ValveRunningMode'//阀门运行模式
        }
        if (this.selectCell.data.attributes.categoryB == this.$t('UI.泵')) {
          ParamCode = 'PumpRunningMode'//泵运行模式
        }
      }
      if (ParamTypeLabel == this.$t('UI.运行控制-开') || ParamTypeLabel == this.$t('UI.控制反馈-开')) {
        if (this.selectCell.data.attributes.categoryB == this.$t('UI.阀门')) {
          ParamCode = 'ValveOpen'//阀门开
        }
        if (this.selectCell.data.attributes.categoryB == this.$t('UI.泵')) {
          ParamCode = 'PumpStart'//泵启动
        }
      }
      if (ParamTypeLabel == this.$t('UI.运行控制-开到位') || ParamTypeLabel == this.$t('UI.控制反馈-开到位')) {
        if (this.selectCell.data.attributes.categoryB == this.$t('UI.阀门')) {
          ParamCode = 'ValveOpenComplete'//阀门开到位
        }
      }
      if (ParamTypeLabel == this.$t('UI.运行控制-关到位') || ParamTypeLabel == this.$t('UI.控制反馈-关到位')) {
        if (this.selectCell.data.attributes.categoryB == this.$t('UI.阀门')) {
          ParamCode = 'ValveCloseComplete'//阀门关到位
        }
      }
      if (ParamTypeLabel == this.$t('UI.运行控制-关') || ParamTypeLabel == this.$t('UI.控制反馈-关')) {
        if (this.selectCell.data.attributes.categoryB == this.$t('UI.阀门')) {
          ParamCode = 'ValveClose'//阀门关
        }
        if (this.selectCell.data.attributes.categoryB == this.$t('UI.泵')) {
          ParamCode = 'PumpStop'//泵停止
        }
      }
      let arr = pointList.filter(a => {
        return a.ParamCode == ParamCode || ParamCode == ''
      })
      return arr
    },
    getMeterList() {//仪表
      return new Promise(resolve => {
        var url = "/api/EnergyMgmt/GetMeterList";
        var sortFilter = {}
        var filters = [];
        // filters.push({ FieldName: "EnergyId", FieldValues: [this.EnergyId], Operator: "Equals" });
        // filters.push({ FieldName: "EnergyAreaId", FieldValues: [this.EnergyAreaId], Operator: "Equals" });
        sortFilter.filterConditions = filters;
        this.$http.post(url, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            let result = JSON.parse((res.data)).Collection
            this.MeterList = result
            this.MeterList.forEach(a => {
              a.code = a.MeterCode
              a.name = a.MeterName
            })
            this.shiTiList = this.MeterList
            resolve(result)

          }
        });
      })

    },
    getTankListTaoTan() {//陶坛
      // return new Promise(resolve => {
      //   var url = "/api/Configure/GetTankList";
      //   var filter = {
      //     Filters: [{
      //       FieldName: "IsFixed",
      //       Operator: "Equals",
      //       Value: "false"
      //     }]
      //   };
      //   this.$http.post(url, JSON.stringify(filter)).then(res => {
      //     if (res.success) {
      //       let result = JSON.parse((res.result))
      //       resolve(result)

      //     }
      //   });
      // })

    },
    getValveArray() {//阀阵
      return //阀阵去掉
      return new Promise(resolve => {
        var url = "/api/ValveArray/GetPagination";
        var sortFilter = {};
        var filter = {
          "pageIndex": 1,
          pageEnable: false,
          Filters: [{
            FieldName: "IsEnable",
            Operator: "Equals",
            Value: "true"
          }]
        };
        sortFilter.Filters = filter;
        this.$http.post(url, JSON.stringify(filter)).then(res => {
          if (res.success) {
            this.ValveArrayList = JSON.parse((res.result)).Collection
            resolve()

          }
        });
      })
    },
    changeLeftType(type) {
      this.notSearch = true
      this.leftSearchList = []
      this.searchLeftValue = ""
      this.leftChecked = type
      this.leftList = []
      this.getLeftList()
    },
    //键盘上下键 
    keyMove() {
      let doc = this
      let antvContainer = document.querySelector(".antv-wrapper")
      antvContainer.addEventListener('keydown', e => keydown_(e))
      function keydown_(e) {
        e.preventDefault()
        if (timerKeyMove) {
          keyMoveLength = keyMoveLength + 1
          clearTimeout(timerKeyMove)
        }
        timerKeyMove = setTimeout(() => {
          doc.keyDownMove(e)
        }, 200)
      }
    },
    keyDownMove(e) {
      let doc = this
      let selectedCells = doc.graph.getSelectedCells()
      selectedCells.forEach(cell => {
        if (cell.shape.indexOf("edge") < 0) {//移动节点
          let x = cell.position().x
          let y = cell.position().y
          if (e.keyCode === 38) {//上
            cell.position(x, y - keyMoveLength)
          }
          if (e.keyCode === 40) {//下
            // let maxY = doc.formPage.pageHeight - cell.size().height
            cell.position(x, y + keyMoveLength)
          }
          if (e.keyCode === 37) {//左
            cell.position(x - keyMoveLength, y)
          }
          if (e.keyCode === 39) {//右
            // let maxX = doc.formPage.pageWidth - cell.size().width
            cell.position(x + keyMoveLength, y)
          }
          if (doc.selectCell.id == cell.id) {
            doc.form.cellX = cell.position().x
            doc.form.cellY = cell.position().y
          }

        }
        if (cell.shape.indexOf("edge") >= 0 && (cell.source.x || cell.source.y || cell.target.x || cell.target.y)) {//移动线
          let sourceX = cell.source.x
          let sourceY = cell.source.y
          let targetX = cell.target.x
          let targetY = cell.target.y
          if (e.keyCode === 38) {//上
            cell.setSource({ x: sourceX, y: sourceY - keyMoveLength })
            cell.setTarget({ x: targetX, y: targetY - keyMoveLength })
            if (cell.vertices.length > 0) {
              cell.vertices.forEach(v => {
                v.y = v.y - keyMoveLength
              })
            }
          }
          if (e.keyCode === 40) {//下
            cell.setSource({ x: sourceX, y: sourceY + keyMoveLength })
            cell.setTarget({ x: targetX, y: targetY + keyMoveLength })
            if (cell.vertices.length > 0) {
              cell.vertices.forEach(v => {
                v.y = v.y + keyMoveLength
              })
            }
          }
          if (e.keyCode === 37) {//左
            cell.setSource({ x: sourceX - keyMoveLength, y: sourceY })
            cell.setTarget({ x: targetX - keyMoveLength, y: targetY })
            if (cell.vertices.length > 0) {
              cell.vertices.forEach(v => {
                v.x = v.x - keyMoveLength
              })
            }
          }
          if (e.keyCode === 39) {//右
            cell.setSource({ x: sourceX + keyMoveLength, y: sourceY })
            cell.setTarget({ x: targetX + keyMoveLength, y: targetY })
            if (cell.vertices.length > 0) {
              cell.vertices.forEach(v => {
                v.x = v.x + keyMoveLength
              })
            }
          }
          if (doc.selectCell.id == cell.id) {
            doc.form.sourceX = cell.source.x
            doc.form.sourceY = cell.source.y
            doc.form.targetX = cell.target.x
            doc.form.targetY = cell.target.y
          }

        }
      })
      keyMoveLength = 0
    },
    dragMove() {
      let isKeyDown = false
      let doc = this
      let antvWrapper = document.querySelector(".antv-wrapper")
      let downx, downy, movex, movey
      let scrollX; // 获取当前的x轴距离
      let scrollY // 获取当前的y轴距离
      document.addEventListener('keydown', e => keydown_(e))
      document.addEventListener('keyup', e => keyup_(e))
      antvWrapper.addEventListener('mousedown', mousedown_)
      document.querySelector('.all').addEventListener('mouseup', mouseup_)
      function keyup_(e0) {
        if (e0.keyCode == 32) {
          document.querySelector('.antv-wrapper').style.cursor = "auto"
          isKeyDown = false
          if (doc.graph) {
            doc.graph.enableSelection()//启用用框选
          }
          doc.$store.state.disabledAntv = false
        }
      }
      function keydown_(e0) {
        e0.preventDefault()
        if (e0.keyCode == 32) {
          isKeyDown = true
          doc.$store.state.disabledAntv = true //禁止编辑画布
          doc.changePortsShow(false)//隐藏链接桩
          if (doc.graph) {
            doc.graph.disableSelection()//禁用框选
          }
        }
      }
      function mousedown_(e) {
        if (!isKeyDown || e.button != 0) {
          return
        }
        document.querySelector('.antv-wrapper').style.cursor = "grabbing"
        document.querySelector('.all').addEventListener('mousemove', mousemove_)
        scrollX = (antvWrapper.scrollLeft) // 获取当前的x轴距离
        scrollY = antvWrapper.scrollTop// 获取当前的y轴距离
        downx = e.clientX
        downy = e.clientY
      }
      function mouseup_(e) {
        document.querySelector('.all').removeEventListener('mousemove', mousemove_)
        downx = 0
        downy = 0
        movex = 0
        movey = 0
        if (isKeyDown) {
          document.querySelector('.antv-wrapper').style.cursor = "grab"
        } else {
          document.querySelector('.antv-wrapper').style.cursor = "auto"

        }
      }
      function mousemove_(e) {
        if (!isKeyDown || e.button != 0) {
          return
        }
        document.querySelector('.antv-wrapper').style.cursor = "grabbing"
        movex = e.clientX
        movey = e.clientY
        let SX = scrollX - (movex - downx) <= doc.maxX ? scrollX - (movex - downx) : doc.maxX
        let SY = scrollY - (movey - downy) <= doc.maxY ? scrollY - (movey - downy) : doc.maxY
        antvWrapper.scrollTo(SX >= 0 ? SX : 0, SY >= 0 ? SY : 0)
      }
    },
    getHeight(list, h, number) {//list 总数组。h 一行高度.number一行的数量
      let categoryA = list[0] ? list[0].data.attributes.categoryA : ""
      // if (categoryA == this.$t('UI.产品')) {
      //   h = 26
      //   number = 1
      // }
      let num = Math.ceil(list.length / number)
      return h * num + 'px'
    },
    getHeight2(item, h, number) {
      let list1 = item.listJiuguan
      let list2 = item.listTaotan
      let num1 = Math.ceil(list1.length / number)
      let num2 = Math.ceil(list2.length / number)
      if (item.hiddenItem1 && item.hiddenItem2) {
        return 26 * 2 + 'px'
      } else if (!item.hiddenItem1 && !item.hiddenItem2) {
        return h * num1 + h * num2 + 26 * 2 + 'px'
      } else if (!item.hiddenItem1 && item.hiddenItem2) {
        return h * num1 + 26 * 2 + 'px'
      } else if (item.hiddenItem1 && !item.hiddenItem2) {
        return h * num2 + 26 * 2 + 'px'
      }
    },
    offsetPopover(index) {
      if ((index - 2) % 3 == 0) {
        return 26
      }
      if ((index - 1) % 3 == 0) {
        return 26 + 69 * 1
      }
      if ((index) % 3 == 0) {
        return 26 + 69 * 2
      }
    },
    //不区分酒罐和陶坛
    getLeftList() {
      let arr0 = configNodeShape().filter(a => {
        return a.data.attributes.categoryA == this.leftChecked
      })
      let arr1 = this.otherProductList.filter(a => {
        return a.data.attributes.categoryA == this.leftChecked
      })
      let list0 = this.groupArr(arr0)
      let list1 = this.groupArr(arr1)
      this.leftList = list0.concat(list1)
    },
    groupArr(arr) {
      let map = {}
      for (let i = 0; i < arr.length; i++) {
        let ai = arr[i]
        if (!map[ai.data.attributes.categoryB]) {
          map[ai.data.attributes.categoryB] = [ai]
        } else {
          map[ai.data.attributes.categoryB].push(ai)
        }
      }
      let res = []
      Object.keys(map).forEach(key => {
        res.push({
          categoryB: key,
          list: map[key],
        })
      })
      return res
    },
    groupArr1(arr) {
      let map = {}
      for (let i = 0; i < arr.length; i++) {
        let ai = arr[i]
        if (!map[ai.data.attributes.categoryC]) {
          map[ai.data.attributes.categoryC] = [ai]
        } else {
          map[ai.data.attributes.categoryC].push(ai)
        }
      }
      let res = []
      Object.keys(map).forEach(key => {
        res.push({
          categoryC: key,
          list: map[key],
        })
      })
      return res
    },
    toSearchLeft() {
      if (!this.searchLeftValue) {
        return
      }
      let arr0 = configNodeShape().filter(a => {
        return a.data.attributes.categoryA == this.leftChecked
      })
      let arr01 = this.otherProductList.filter(a => {
        return a.data.attributes.categoryA == this.leftChecked
      })
      let arr02 = arr0.concat(arr01)
      let arr1 = arr02.filter(a => {
        return a.data.attributes.name.indexOf(this.searchLeftValue) > -1
      })
      this.leftSearchList = arr1
      this.notSearch = false

    },
    changeSearchInput() {
      if (!this.searchLeftValue) {
        this.notSearch = true
        this.leftSearchList = []
      }
    },
    toogleEdit() {
      this.editBool = !this.editBool
      if (this.editBool) {
        this.initiateCenterWidth = document.documentElement.clientWidth - 285 - 280 - 10
        this.centerPageWidth = this.formPage.pageWidth > this.initiateCenterWidth ? this.formPage.pageWidth + 400 : this.initiateCenterWidth
      } else {
        this.initiateCenterWidth = document.documentElement.clientWidth - 285 - 20 - 10
        this.centerPageWidth = this.formPage.pageWidth > this.initiateCenterWidth ? this.formPage.pageWidth + 400 : this.initiateCenterWidth
      }
    },
    // 链接桩的显示与隐藏，主要是照顾菱形
    changePortsShow(val) {
      const container = document.getElementById('wrapper')
      const ports = container.querySelectorAll('.x6-port-body')
      for (let i = 0, len = ports.length; i < len; i = i + 1) {
        ports[i].style.visibility = val ? 'visible' : 'hidden'
      }
    },

    handleTags(command) {
      if (this.firstScrollLeft == 0) {
        this.firstScrollLeft = document.querySelector(".antv-wrapper").scrollLeft
      }
      if (this.firstScrollTop == 0) {
        this.firstScrollTop = document.querySelector(".antv-wrapper").scrollTop
      }
      let s = this.lastScale
      let antvContainer = document.querySelector(".antv-container")
      this.formPage.pageScale = parseInt(command)

      this.lastScale = this.formPage.pageScale
      this.graph.zoom(-(s - this.lastScale) / 100, { center: { x: 0, y: 0 } })
      this.$nextTick(function () {
        let newWidth = antvContainer.offsetWidth
        let newHeight = antvContainer.offsetHeight
        var event = event || window.event;
        let pageX = event.pageX > document.documentElement.clientWidth - 280 ? ((document.documentElement.clientWidth - 280 - 285) / 2 + 285) : event.pageX
        let pageY = event.pageY > document.documentElement.clientHeight - 32 ? ((document.documentElement.clientWidth - 113 - 32) / 2 + 113) : event.pageY
        let nx = (pageX - 285 + this.firstScrollLeft) * ((this.lastScale - s) / 100)
        let sx = document.querySelector(".antv-wrapper").scrollLeft + nx < newWidth - document.querySelector(".antv-wrapper").offsetWidth ? document.querySelector(".antv-wrapper").scrollLeft + nx : newWidth - document.querySelector(".antv-wrapper").offsetWidth
        document.querySelector(".antv-wrapper").scrollLeft = sx

        let ny = (pageY - 113 + this.firstScrollTop) * ((this.lastScale - s) / 100)
        let sy = document.querySelector(".antv-wrapper").scrollTop + ny < newHeight - document.querySelector(".antv-wrapper").offsetHeight ? document.querySelector(".antv-wrapper").scrollTop + ny : newHeight - document.querySelector(".antv-wrapper").offsetHeight
        document.querySelector(".antv-wrapper").scrollTop = sy
        this.$nextTick(function () {

          this.maxX = document.querySelector('.antv-container').offsetWidth - document.querySelector('.antv-wrapper').offsetWidth
          this.maxY = document.querySelector('.antv-container').offsetHeight - document.querySelector('.antv-wrapper').offsetHeight
        })
      })
    },
    //放大画布
    zoomInLarge() {
      if (this.firstScrollLeft == 0) {
        this.firstScrollLeft = document.querySelector(".antv-wrapper").scrollLeft
      }
      if (this.firstScrollTop == 0) {
        this.firstScrollTop = document.querySelector(".antv-wrapper").scrollTop
      }
      let s = this.lastScale
      let antvContainer = document.querySelector(".antv-container")
      this.formPage.pageScale = this.formPage.pageScale + 10 < 500 ? this.formPage.pageScale + 10 : 500
      this.lastScale = this.formPage.pageScale

      this.$nextTick(function () {
        let newWidth = antvContainer.offsetWidth
        let newHeight = antvContainer.offsetHeight
        var event = event || window.event;
        let nx = (event.pageX - 285 + this.firstScrollLeft) * ((this.lastScale - s) / 100)
        let sx = document.querySelector(".antv-wrapper").scrollLeft + nx < newWidth - document.querySelector(".antv-wrapper").offsetWidth ? document.querySelector(".antv-wrapper").scrollLeft + nx : newWidth - document.querySelector(".antv-wrapper").offsetWidth
        document.querySelector(".antv-wrapper").scrollLeft = sx


        let ny = (event.pageY - 113 + this.firstScrollTop) * ((this.lastScale - s) / 100)
        let sy = document.querySelector(".antv-wrapper").scrollTop + ny < newHeight - document.querySelector(".antv-wrapper").offsetHeight ? document.querySelector(".antv-wrapper").scrollTop + ny : newHeight - document.querySelector(".antv-wrapper").offsetHeight
        document.querySelector(".antv-wrapper").scrollTop = sy
        this.$nextTick(function () {

          this.maxX = document.querySelector('.antv-container').offsetWidth - document.querySelector('.antv-wrapper').offsetWidth
          this.maxY = document.querySelector('.antv-container').offsetHeight - document.querySelector('.antv-wrapper').offsetHeight
        })
      })
      this.graph.zoom(-(s - this.lastScale) / 100, { center: { x: 0, y: 0 } })
      // this.graph.zoomToRect(-(s - this.lastScale) / 100, { center: { x: 0, y: 0 } })
    },
    //缩小画布
    zoomOutSmall() {

      if (this.firstScrollLeft == 0) {
        this.firstScrollLeft = document.querySelector(".antv-wrapper").scrollLeft
      }
      if (this.firstScrollTop == 0) {
        this.firstScrollTop = document.querySelector(".antv-wrapper").scrollTop
      }
      let s = this.lastScale
      let antvContainer = document.querySelector(".antv-container")
      this.formPage.pageScale = this.formPage.pageScale - 10 > 10 ? this.formPage.pageScale - 10 : 10
      this.lastScale = this.formPage.pageScale
      this.$nextTick(function () {
        let newWidth = antvContainer.offsetWidth
        let newHeight = antvContainer.offsetHeight
        var event = event || window.event;
        let n = (event.pageX - 285 + this.firstScrollLeft) * ((this.lastScale - s) / 100)
        let sx = document.querySelector(".antv-wrapper").scrollLeft + n < newWidth - document.querySelector(".antv-wrapper").offsetWidth ? document.querySelector(".antv-wrapper").scrollLeft + n : newWidth - document.querySelector(".antv-wrapper").offsetWidth
        document.querySelector(".antv-wrapper").scrollLeft = sx


        let ny = (event.pageY - 113 + this.firstScrollTop) * ((this.lastScale - s) / 100)
        let sy = document.querySelector(".antv-wrapper").scrollTop + ny < newHeight - document.querySelector(".antv-wrapper").offsetHeight ? document.querySelector(".antv-wrapper").scrollTop + ny : newHeight - document.querySelector(".antv-wrapper").offsetHeight
        document.querySelector(".antv-wrapper").scrollTop = sy
        this.$nextTick(function () {

          this.maxX = document.querySelector('.antv-container').offsetWidth - document.querySelector('.antv-wrapper').offsetWidth
          this.maxY = document.querySelector('.antv-container').offsetHeight - document.querySelector('.antv-wrapper').offsetHeight
        })
      })

      this.graph.zoom(-(s - this.lastScale) / 100, { center: { x: 0, y: 0 } })
    },
    // 初始化渲染画布
    initGraph() {
      let doc = this
      const graph = new Graph({
        ...configSetting(Shape),
        multiple: true,
        multipleSelectionModifiers: ['ctrl'],//多选
        history: true,//允许撤销
        keyboard: true,//可以用复制ctrl+c和粘贴ctrl+v
        panning: {//支持拖拽画布平移
          enabled: false,
          modifiers: 'shift',//按住shift键，可以鼠标点击拖拽
        },
        mousewheel: {//ctrl键加鼠标滚轮，可以缩放画布
          enabled: false,
          // modifiers: ['ctrl', 'meta'],
        },
        container: document.getElementById('wrapper'),
        grid: {
          visible: true,
          type: 'mesh',
          args: {
            color: '#c3c3c3', // 主网格线颜色
            thickness: 1,     // 主网格线宽度
          },
        },
        interacting: function (cellView) {
          if (doc.$store.state.disabledAntv) {
            return { nodeMovable: false }
          }
          return true
        },


      })
      //使用选中功能
      graph.use(
        new Selection({
          enabled: true,
          rubberband: true,//是否启用框选
          showNodeSelectionBox: true,
          showEdgeSelectionBox: true,
          rubberEdge: true,//框选线条
          pointerEvents: 'none'
        })
      );
      // 画布事件
      graph.on('node:mouseenter', ({ e, cell, node, view }) => {
        if (doc.$store.state.disabledAntv) {
          return
        }
        const ports = view.container.querySelectorAll('.x6-port-body')
        for (let i = 0, len = ports.length; i < len; i = i + 1) {
          // ports[i].style.visibility = 'visible'
        }
        // this.changePortsShow(true)
      })
      graph.on('node:mouseleave', ({ e, cell, node, view }) => {
        if (this.isPortsShow) return
        this.changePortsShow(false)
      })
      // 点击编辑
      graph.on('cell:click', ({ cell }) => {
        this.editForm(cell)
      })
      graph.on('edge:mousedown', ({ edge }) => {
        if (edge.source.x != undefined) {
          sourceX = edge.source.x
        }
        if (edge.source.y != undefined) {
          sourceY = edge.source.y
        }
        if (edge.target.x != undefined) {
          targetX = edge.target.x
        }
        if (edge.target.y != undefined) {
          targetY = edge.target.y
        }
      })
      graph.on('edge:mousemove', ({ edge }) => {
        if (edge.source.x != undefined) {
          sourceX = edge.source.x
        }
        if (edge.source.y != undefined) {
          sourceY = edge.source.y
        }
        if (edge.target.x != undefined) {
          targetX = edge.target.x
        }
        if (edge.target.y != undefined) {
          targetY = edge.target.y
        }
      })
      graph.on('edge:mouseup', ({ edge }) => {
        if (!this.form.isTools) {
          return
        }
        if ((edge.source.x && edge.source.y && edge.target.x && edge.target.y)) {
          edge.setSource({ x: sourceX, y: sourceY })
          edge.setTarget({ x: targetX, y: targetY })
        }
      })

      // 点击画布空白处，隐藏链接桩
      graph.on('blank:click', () => {
        this.clickBlank = true
        if (this.selectCell) {
          this.selectCell.removeTools()
        }
        this.selectCell = ""
        if (this.isPortsShow) return
        this.changePortsShow(false)
      })
      // 画布键盘事件
      graph.use(
        new Keyboard({
          enabled: true,
        })
      );
      //复制粘贴
      graph.use(
        new Clipboard({
          enabled: true,
        })
      );
      //撤销重做
      graph.use(
        new History({
          enabled: true,
        })
      );
      //对齐线
      graph.use(
        new Snapline({
          enabled: true,
        })
      );
      //图形变换
      graph.use(
        new Transform({
          resizing: { enabled: true },
          rotating: { enabled: true },
        })
      );
      graphBindKey(graph)
      // 删除
      graph.bindKey(['delete'], () => {
        this.handlerDel()
      })


      // graph.bindKey(['ctrl+s'], () => {
      //   if (timerCell) {
      //     clearTimeout(timerCell)
      //   }
      //   this.handlerSend('click')
      // })
      // 赋值
      this.graph = graph
      this.graph.zoom((this.formPage.pageScale - 100) / 100, { center: { x: 0, y: 0 } })//初始的时候，画布缩小了

      this.graphDrawBackground()
      this.keyMove()

      // 返现方法
      // if (this.value && JSON.parse(this.value).length) {
      //   const resArr = JSON.parse(this.value)
      //   // 导出的时候删除了链接桩设置加回来
      //   const portsGroups = configNodePorts().groups
      //   if (resArr.length) {
      //     const jsonTemp = resArr.map(item => {
      //       if (item.ports) item.ports.groups = portsGroups
      //       return item
      //     })
      //     graph.fromJSON(jsonTemp)
      //   }
      // }
      // 画布有变化
      graph.on('cell:changed', (e) => {
        this.savePage()
        if (e.cell.id == this.selectCell.id) {
          this.form.labelText = e.cell.label
          if (e.cell.shape != 'edge' && e.cell.shape != 'double-edge') {
            this.form.nodeWidth = e.cell.size().width
            this.form.nodeHeight = e.cell.size().height
          }

        }
        this.isChangeValue()
      })
      graph.on('cell:added', ({ cell, index, options }) => {
        this.savePage()
      })
      graph.on('cell:removed', ({ cell, index, options }) => {
        this.savePage()
      })

      //监听画布缩放事件
      graph.on('scale', ({ sx, sy, ox, oy }) => {
        doc.zoomNumber = parseInt(sx * 100)
      })
      //监听画布平移事件
      graph.on('translate', ({ tx, ty }) => {
        doc.translateX = tx
        doc.translateY = ty
      })
      graph.on('node:changed', ({ node, options }) => {
        if (this.selectCell.id == node.id) {
          this.form.cellX = node.position().x
          this.form.cellY = node.position().y
        }
      })
      graph.on('edge:changed', ({ edge, options }) => {
        if (this.selectCell.id == edge.id) {
          this.form.sourceX = edge.source.x
          this.form.sourceY = edge.source.y
          this.form.targetX = edge.target.x
          this.form.targetY = edge.target.y
          if (edge.labels) {
            let arr = []
            edge.labels.forEach(a => {
              if (a.attrs.label.text) {
                arr.push({
                  position: a.position,
                  attrs: {
                    label: {
                      text: a.attrs.label.text,
                      fontColor: a.attrs.label.fill || '#333',
                    },
                    body: {
                      fill: (a.attrs.body && a.attrs.body.fill) || '#fff',
                      stroke: (a.attrs.body && a.attrs.body.stroke) || '#fff'
                    }
                  }
                })
              }
            })
            this.form.labels = arr
          }
        }
      })
      //双击编辑文字
      // graph.on('cell:dblclick', ({ cell, e }) => {
      //   if (cell.data && (cell.data.attributes && (cell.data.attributes.type == 'progressBar' || cell.data.attributes.type == "vueComponent")) || (cell.data && cell.data.hiddenText)) {//进度条和隐藏文字编辑的
      //     return
      //   }
      //   // const isNode = cell.isNode()
      //   const name = cell.isNode() ? 'node-editor' : 'edge-editor'
      //   cell.removeTool(name)
      //   cell.addTools({
      //     name,
      //     args: {
      //       event: e,
      //       attrs: {
      //         // backgroundColor: isNode ? '#EFF4FF' : '#FFF',
      //       },
      //     },
      //   })
      // })
      // 双击进入编辑模式
      graph.on("edge:dblclick", ({ cell, e }) => {
        cell.addTools({
          name: "edge-editor",
          args: {
            event: e,
          },
        });
      });
      // graph.on("node:dblclick", ({ node, e }) => {
      //   node.addTools({
      //     name: "node-editor",
      //     args: {
      //       event: e,
      //     },
      //   });
      // });
      //右键菜单
      graph.on('node:contextmenu', ({ cell, e }) => {
        doc.actionCell = cell
        var menu = document.getElementById('contextMenu');
        const p = graph.clientToGraph(e.clientX, e.clientY)
        // menu.style.left = p.x + 'px';
        // menu.style.top = p.y + 'px';
        menu.style.left = e.clientX + 'px';
        menu.style.top = e.clientY + 'px';
        menu.style.display = "block"
        document.getElementById("contextMenu-delete").style.display = "block"
        document.getElementById("contextMenu-copy").style.display = "block"
        document.getElementById("contextMenu-paste").style.display = "block"
      })
      graph.on('edge:contextmenu', ({ cell, e }) => {
        doc.actionCell = cell
        var menu = document.getElementById('contextMenu');
        const p = graph.clientToGraph(e.clientX, e.clientY)
        menu.style.left = e.clientX + 'px';
        menu.style.top = e.clientY + 'px';
        menu.style.display = "block"
        document.getElementById("contextMenu-delete").style.display = "block"
        document.getElementById("contextMenu-copy").style.display = "block"
        document.getElementById("contextMenu-paste").style.display = "block"
      })
      graph.on('blank:contextmenu', ({ e }) => {
        doc.actionCell = ""
        if (doc.isChange) {
          var menu = document.getElementById('contextMenu');
          const p = graph.clientToGraph(e.clientX, e.clientY)
          menu.style.left = e.clientX + 'px';
          menu.style.top = e.clientY + 'px';
          menu.style.display = "block"
          document.getElementById("contextMenu-delete").style.display = "none"
          document.getElementById("contextMenu-copy").style.display = "none"
          document.getElementById("contextMenu-paste").style.display = "block"
        }

      })
      // //改变调整线条长度的箭头样式
      // Graph.registerEdgeTool('circle-target-arrowhead', {
      //   inherit: 'target-arrowhead',
      //   tagName: 'circle',
      //   attrs: {
      //     r: 6,
      //     fill: '#333333',
      //     'fill-opacity': 0.1,
      //     // stroke: '#333',
      //     // 'stroke-width': 4,
      //     cursor: 'move',
      //   },
      // })
      // //改变调整线条长度的箭头样式
      // Graph.registerEdgeTool('circle-source-arrowhead', {
      //   inherit: 'source-arrowhead',
      //   tagName: 'circle',
      //   attrs: {
      //     r: 6,
      //     fill: '#333333',
      //     'fill-opacity': 0.1,
      //     // stroke: '#333',
      //     // 'stroke-width': 4,
      //     cursor: 'move',
      //   },
      // })
      // graph.addEdge({
      //   shape: 'double-edge',
      //   source: { x: 320, y: 100 },
      //   target: { x: 320, y: 300 },
      //   // vertices: [{ x: 320, y: 200 }],
      //   // connector: { name: 'rounded' },
      //   attrs: {
      //     line: {
      //       strokeWidth: 6,
      //       stroke: '#a1a2a1',
      //       targetMarker: ""
      //       //  {
      //       // name: "block",
      //       // // tagName: 'path',
      //       // stroke: '#237804',
      //       // strokeWidth: 2,
      //       // size: 10,
      //       // width: 20,
      //       // height: 20,
      //       // d: 'M 0 -4 0 -10 -12 0 0 10 0 4',
      //       // },
      //     },
      //     outline: {
      //       stroke: '#545252',
      //       strokeWidth: 8,
      //     },
      //   },
      // })
      // graph.addEdge({
      //   shape: 'double-edge',
      //   source: { x: 320, y: 100 },
      //   target: { x: 320, y: 300 },
      //   // vertices: [{ x: 320, y: 200 }],
      //   // connector: { name: 'rounded' },
      //   attrs: {
      //     line: {
      //       strokeWidth: 8,
      //       stroke: '#C8DFF8',
      //       targetMarker: ""
      //       //  {
      //       // name: "block",
      //       // // tagName: 'path',
      //       // stroke: '#237804',
      //       // strokeWidth: 2,
      //       // size: 10,
      //       // width: 20,
      //       // height: 20,
      //       // d: 'M 0 -4 0 -10 -12 0 0 10 0 4',
      //       // },
      //     },
      //     outline: {
      //       stroke: '#CBCBCB',
      //       strokeWidth: 12,
      //     },
      //   },
      // })
    },
    // 画布是否有变动
    isChangeValue() {
      if (!this.isChange) {
        this.isChange = true
        this.$emit('cellChanged', true)
      }
    },
    menuDrag(type) {
      this.dragType = type
      this.menuItem = this.getConfigNodeShape(type)
    },
    getConfigNodeShape(type) {
      let nodeShapeList = configNodeShape().concat(this.otherProductList)
      const obj = nodeShapeList.find(item => { return item.data.attributes.type === type })
      return obj
    },
    drop(event) {
      let doc = this
      const nodeItem = {
        ...this.menuItem,
        x: parseInt(((event.offsetX / (this.formPage.pageScale / 100) - (this.menuItem.width / 2)) - this.translateX)),
        y: parseInt(((event.offsetY / (this.formPage.pageScale / 100) - (this.menuItem.height / 2)) - this.translateY)),
        ports: configNodePorts(),

      }

      if (this.dragType.includes('EdgeLineVertical')) {//竖直管道-不带箭头
        this.graph.addEdge({
          shape: 'double-edge',
          // shape: 'edge',
          source: { x: parseInt(((event.offsetX / (this.formPage.pageScale / 100)) - this.translateX)), y: parseInt(((event.offsetY) / (this.formPage.pageScale / 100) - this.translateY)) },
          target: { x: parseInt(((event.offsetX / (this.formPage.pageScale / 100)) - this.translateX)), y: parseInt(((event.offsetY) / (this.formPage.pageScale / 100) + 100 - this.translateY)) },
          zIndex: 1,
        })
      } else if (this.dragType.includes('EdgeLineHorizontal')) {//水平管道-不带箭头
        this.graph.addEdge({
          shape: 'double-edge',
          source: { x: parseInt(((event.offsetX / (this.formPage.pageScale / 100)) - this.translateX)), y: parseInt(((event.offsetY) / (this.formPage.pageScale / 100) - this.translateY)) },
          target: { x: parseInt(((event.offsetX / (this.formPage.pageScale / 100)) + 100 - this.translateX)), y: parseInt(((event.offsetY) / (this.formPage.pageScale / 100) - this.translateY)) },
          zIndex: 1,

        })
      } else if (this.dragType.includes('defaultLineHorizontal')) {//直线-带箭头
        let defaultLineAttrs1 = JSON.parse(JSON.stringify(defaultLineAttrs))
        let targetMarker = JSON.parse(JSON.stringify(this.targetMarker))
        defaultLineAttrs1.outline.targetMarker = targetMarker
        this.graph.addEdge({
          shape: 'double-edge',
          source: { x: parseInt(((event.offsetX) / (this.formPage.pageScale / 100) - this.translateX)), y: parseInt(((event.offsetY) / (this.formPage.pageScale / 100) - this.translateY)) },
          target: { x: parseInt(((event.offsetX / (this.formPage.pageScale / 100)) + 100 - this.translateX)), y: parseInt(((event.offsetY) / (this.formPage.pageScale / 100) - this.translateY)) },
          attrs: defaultLineAttrs1,
          zIndex: 1,
          // attrs: {
          //   line: {
          //     strokeWidth: 8,
          //     stroke: '#C8DFF8',
          //     targetMarker: ""
          //   },
          //   outline: {
          //     stroke: '#CBCBCB',
          //     strokeWidth: 12,
          //   },
          // },
        })
      } else if (this.dragType.includes('vueComponentValveBattle')) {//阀阵
        let nodeName = "ValveBattle"
        this.menuItem.data.currentColorIndex = this.formPage.pageColor
        // Graph.registerVueComponent(nodeName, ValveBattle, true);
        this.graph.addNode({
          shape: 'vue-shape-ValveBattle',
          // component: nodeName,
          x: parseInt(((event.offsetX / (this.formPage.pageScale / 100)) - this.translateX)),
          y: parseInt(((event.offsetY / (this.formPage.pageScale / 100)) - this.translateY)),
          ports: configNodePorts(),
          data: this.menuItem.data,
          zIndex: 3,
          width: (this.menuItem.data.tdNum + 1) * this.menuItem.data.itemWidth + 10,
          height: (this.menuItem.data.trNum + 1) * this.menuItem.data.itemHeight + 10,
        });
      } else if (this.dragType.includes('Iframe')) {//iframe
        let nodeName = "Iframe"
        // Graph.registerVueComponent(nodeName, Iframe, true);
        this.graph.addNode({
          shape: 'vue-shape-Iframe',
          // component: nodeName,
          x: parseInt(((event.offsetX / (this.formPage.pageScale / 100)) - this.translateX)),
          y: parseInt(((event.offsetY / (this.formPage.pageScale / 100)) - this.translateY)),
          ports: configNodePorts(),
          data: this.menuItem.data,
          width: 500,
          height: 300,
        });
      } else if (this.dragType.includes('DateTime')) {//时间
        let nodeName = "DateTime"
        // Graph.registerVueComponent(nodeName, DateTime, true);
        this.graph.addNode({
          shape: 'vue-shape-DateTime',
          // component: nodeName,
          x: parseInt(((event.offsetX / (this.formPage.pageScale / 100)) - this.translateX)),
          y: parseInt(((event.offsetY / (this.formPage.pageScale / 100)) - this.translateY)),
          ports: configNodePorts(),
          data: this.menuItem.data,
          width: 180,
          height: 25,
        });
      } else if (this.dragType.includes('ProgressBar')) {//进度条 
        let nodeName = "ProgressBar"
        // Graph.registerVueComponent(nodeName, ProgressBar, true);
        this.graph.addNode({
          shape: 'vue-shape-ProgressBar',
          // component: nodeName,
          x: parseInt(((event.offsetX / (this.formPage.pageScale / 100)) - this.translateX)),
          y: parseInt(((event.offsetY / (this.formPage.pageScale / 100)) - this.translateY)),
          ports: configNodePorts(),
          data: this.menuItem.data,
          width: 150,
          height: 20,
        });
      } else if (this.dragType.includes('ProgressLevel')) {//液位
        let nodeName = "ProgressLevel"
        // Graph.registerVueComponent(nodeName, ProgressLevel, true);
        this.graph.addNode({
          shape: 'vue-shape-ProgressLevel',
          // component: nodeName,
          x: parseInt(((event.offsetX / (this.formPage.pageScale / 100) - 45) - this.translateX)),
          y: parseInt(((event.offsetY / (this.formPage.pageScale / 100) + 45) - this.translateY)),
          ports: configNodePorts(),
          data: this.menuItem.data,
          zIndex: 5,
          width: 94,
          height: 7,
          angle: -90
        });
      } else if (this.dragType.includes('liu-liang-ji')) {//流量计
        this.shiTiList = this.liuLiangJiList
        let x = parseInt(((event.offsetX / (this.formPage.pageScale / 100) - (this.menuItem.width / 2)) - this.translateX))
        let y = parseInt(((event.offsetY / (this.formPage.pageScale / 100) - (this.menuItem.height / 2)) - this.translateY)) + 35
        const child1 = this.graph.addNode({//图片
          x: x + 80,
          y: y,
          width: 70,
          height: 50,
          zIndex: this.menuItem.zIndex,
          shape: 'image',
          attrs: this.menuItem.attrs,
          data: this.menuItem.data
          // attrs: {
          //   body: {
          //     fill: 'green',
          //   },
          //   label: {
          //     fill: '#fff',
          //   },
          // },
        })
        // const parent1 = this.graph.addNode({//瞬时流量这一行的父级
        //   x: x,
        //   y: y + 60,
        //   width: this.menuItem.width,
        //   height: 25,
        //   zIndex: this.menuItem.zIndex,
        //   data: {
        //     liuLiangJiItem: true,//瞬时流量这一行的父级
        //   },
        //   attrs: {
        //     body: {
        //       fill: 'none',
        //       stroke: 'none'
        //     },
        //   },
        // })
        // const parent1_1 = this.graph.addNode({//瞬时流量
        //   x: x,
        //   y: y + 60,
        //   width: 70,
        //   height: 25,
        //   zIndex: this.menuItem.zIndex,
        //   attrs: {
        //     text: {
        //       text: this.$t('UI.瞬时流量'),
        //       fontSize: 16,
        //       fill: '#000'
        //     },
        //     body: {
        //       fill: 'none',
        //       stroke: 'none'
        //     },
        //   },
        // })
        // const parent1_2 = this.graph.addNode({//瞬时流量输入框
        //   x: x + 70 + 10,
        //   y: y + 60,
        //   width: 80,
        //   height: 25,
        //   zIndex: this.menuItem.zIndex,
        //   attrs: {
        //     text: {
        //       text: '',//输入框的值
        //       fontSize: 20,
        //       fill: '#F7F1F1'
        //     },
        //     body: {
        //       fill: '#5E83AB',
        //       stroke: '#324D6C'
        //     },
        //   },
        // })
        // const parent1_3 = this.graph.addNode({//瞬时流量单位
        //   x: x + 70 + 80 + 20,
        //   y: y + 60,
        //   width: 40,
        //   height: 25,
        //   zIndex: this.menuItem.zIndex,
        //   attrs: {
        //     text: {
        //       text: 'm',
        //       fontSize: 16,
        //       fill: '#000',
        //     },
        //     body: {
        //       fill: 'none',
        //       stroke: 'none'
        //     },
        //   },
        // })
        // parent1.addChild(parent1_1)
        // parent1.addChild(parent1_2)
        // parent1.addChild(parent1_3)
        const parent = this.graph.addNode({
          x: x,
          y: y,
          width: this.menuItem.width,
          height: this.menuItem.height,
          zIndex: this.menuItem.zIndex,
          attrs: {
            body: {
              fill: 'none',
              stroke: 'none'
            },
          },
        })
        parent.addChild(child1)
        // parent.addChild(parent1)
      } else if (this.dragType.includes('jiuguan')) {//酒罐
        let x = parseInt(((event.offsetX / (this.formPage.pageScale / 100) - (this.menuItem.width / 2)) - this.translateX))
        let y = parseInt(((event.offsetY / (this.formPage.pageScale / 100) - (this.menuItem.height / 2)) - this.translateY))
        //酒罐图片
        const child1 = this.graph.addNode(nodeItem)
        let nodeName = "ProgressLevel"
        //液位计
        const child2 = this.graph.addNode({
          shape: 'vue-shape-ProgressLevel',
          // component: nodeName,
          x: parseInt(((event.offsetX / (this.formPage.pageScale / 100) - 45) - this.translateX)) - 51,
          y: parseInt(((event.offsetY / (this.formPage.pageScale / 100) + 45) - this.translateY)) - 51,
          ports: configNodePorts(),
          data: {//液位计的属性
            attributes: {
              type: 'vueComponentProgressLevel',
              categoryA: this.$t('UI.组态'),
              categoryB: this.$t('UI.动态图形'),
              name: this.$t('UI.液位')
            },
            percentage: 50,
            strokeWidth: 7,
            lineColor: "#E0DDDD",
            inColor: "#1D6F1E",
            radiusWidth: 0,
            borderWidth: 0,
            borderColor: "#000000",
            pointId: this.menuItem.data.attributes.LiquidMeterOPCItemId ? this.menuItem.data.attributes.LiquidMeterOPCItemId : "",
            groupItemName: this.menuItem.data.attributes.LiquidMeterTagName ? this.menuItem.data.attributes.LiquidMeterTagName : "",
            defineList: [//值定义
            ]
          },
          zIndex: 5,
          width: 113,
          height: 7,
          angle: -90
        })
        //罐号
        const child3 = this.graph.addNode({
          x: x + 15,
          y: y + 9,
          ports: configNodePorts(),
          label: "",//文字
          data: {
            attributes: {
              TankId: this.menuItem.data.attributes.TankId,
              TankCode: this.menuItem.data.attributes.TankCode,
              TankName: this.menuItem.data.attributes.TankName,
            }
          },
          shape: 'rect',
          zIndex: 5,
          width: 68,
          height: 21,
          attrs: {
            text: {
              text: this.menuItem.data.attributes.TankCode,
              fontSize: 12,
              fill: '#333'
            },
            body: {
              fill: '#fff',
              stroke: '#333'
            }
          },
        })
        // const parent = this.graph.addNode({
        //   x: x,
        //   y: y,
        //   width: this.menuItem.width,
        //   height: this.menuItem.height,
        //   zIndex: this.menuItem.zIndex,
        //   attrs: {
        //     body: {
        //       fill: 'none',
        //       stroke: 'none'
        //     },
        //   },
        // })
        // parent.addChild(child1)
        child1.addChild(child2)
        child1.addChild(child3)
      } else if (this.dragType.includes('meter')) {//能源仪表
        let x = parseInt(((event.offsetX / (this.formPage.pageScale / 100) - (this.menuItem.width / 2)) - this.translateX))
        let y = parseInt(((event.offsetY / (this.formPage.pageScale / 100) - (this.menuItem.height / 2)) - this.translateY))
        //酒罐图片
        const child1 = this.graph.addNode(nodeItem)
        const parent = this.graph.addNode({
          x: x,
          y: y,
          width: this.menuItem.width,
          height: this.menuItem.height,
          zIndex: this.menuItem.zIndex,
          attrs: {
            body: {
              fill: 'none',
              stroke: 'none'
            },
          },
        })
        parent.addChild(child1)
      } else {
        // 创建节点
        this.graph.addNode(nodeItem)
      }
      if (this.dragType.includes('fa') && this.dragType.includes('-Image')) {//阀门
        this.shiTiList = this.ValveList
      }
      if (this.dragType.includes('beng')) {//泵
        this.shiTiList = this.PumpList
      }
      if (this.dragType.includes('circuit')) {//能源仪表
        this.shiTiList = this.MeterList
      }
      this.isChangeValue()
    },
    editForm(cell) {
      if (this.$store.state.disabledAntv) {
        return
      }
      this.clickBlank = false
      this.componentName = ""
      if (cell.component) {//antv x6 1.0
        this.componentName = cell.component
      } else if (cell.shape.indexOf('vue-shape-') > -1) {//antv x6 2.0
        this.componentName = cell.shape.split('vue-shape-')[1]
      }
      this.isVueComponent = cell.data && cell.data.attributes && cell.data.attributes.type && cell.data.attributes.type.includes('vueComponent') ? true : false
      if (this.selectCell) this.selectCell.removeTools() // 删除修改线的工具
      this.selectCell = cell
      this.parameterData = {}
      if (cell.data && cell.data.attributes && cell.data.attributes.categoryB == this.$t('UI.阀门')) {
        this.parameterData = JSON.parse(JSON.stringify(parametersFaMen))
        this.statusList = this.$store.state.statusFamenList
      }
      if (cell.data && cell.data.attributes && cell.data.attributes.categoryB == this.$t('UI.泵')) {
        this.parameterData = JSON.parse(JSON.stringify(parametersBeng))
        this.statusList = this.$store.state.statusList
      }
      if (cell.data && cell.data.attributes && cell.data.attributes.categoryB == this.$t('UI.流量计')) {
        let obj = { basics: {}, flowBasics: this.FlowMeterAll }
        this.parameterData = JSON.parse(JSON.stringify(obj))
      }
      if (cell.data && cell.data.attributes && cell.data.attributes.categoryB == this.$t('UI.能源仪表')) {
        let obj = { basics: {}, }
        this.parameterData = JSON.parse(JSON.stringify(obj))
      }
      console.log(cell)
      this.formDefault = {}
      //针对几何图形
      if (cell.data && cell.data.attributes && cell.data.attributes.categoryB == this.$t('UI.几何图形')) {
        this.formDefault = {
          textPointId: "",
          textGroupItemName: "",
          back: {
            pointId: "",
            groupItemName: "",
            defineList: [
              //  {
              //    operator: this.numberSymbolList[0].value,// ==
              //   value: "", // 1024
              //   fillColor: "",//填充颜色
              //   borderColor: "",//背景颜色
              //  }
            ],
          },
          writeValue: {
            pointId: "",
            groupItemName: "",
            defineList: [

            ],
          }
        }
      } else if (cell.data && cell.data.attributes && cell.data.attributes.type == 'voice-Image') {//喇叭
        this.formDefault = {
          textPointId: "",
          textGroupItemName: "",
        }
      }

      if (cell.data && cell.data.attributes && cell.data.attributes.categoryB == this.$t('UI.几何图形') && cell.data.defaultParameter) {
        for (let n in cell.data.defaultParameter) {
          this.formDefault[n] = cell.data.defaultParameter[n]
        }
      }
      if (cell.data && cell.data.attributes && cell.data.attributes.type == 'voice-Image' && cell.data.defaultParameter) {//喇叭
        for (let n in cell.data.defaultParameter) {
          this.formDefault[n] = cell.data.defaultParameter[n]
        }
      }
      if (cell.data && cell.data.parameters) {
        for (let n in cell.data.parameters) {
          if (n == 'flowBasics' && cell.data && cell.data.attributes && cell.data.attributes.categoryB == this.$t('UI.流量计') && cell.data.parameters.flowBasics && cell.data.parameters.flowBasics.length == 0) {
            //
          } else {
            if (n == 'flowBasics' && cell.data && cell.data.attributes && cell.data.attributes.categoryB == this.$t('UI.流量计') && cell.data.parameters.flowBasics && cell.data.parameters.flowBasics.length == 1 && !cell.data.parameters.flowBasics[0].labelName) {//遗留的之前的流量计，做兼容
              //
            } else {
              this.parameterData[n] = cell.data.parameters[n]

            }
          }
          if (cell.data && cell.data.attributes && cell.data.attributes.type == "voice-Image") {//喇叭
            this.parameterData[n] = cell.data.parameters[n]
          }
        }
      }

      // this.parameterData = cell.data.parameters
      if (this.parameterData.status && !this.parameterData.status.defaultType) {
        this.parameterData.status.defaultType = null //默认选中的为null
      }
      if (this.parameterData.modes && !this.parameterData.modes.defaultType) {
        this.parameterData.modes.defaultType = null //默认选中的为null
      }
      if (cell.data && cell.data.attributes && (cell.data.attributes.categoryB == this.$t('UI.阀门') || cell.data.attributes.categoryB == this.$t('UI.泵'))) {
        let defineList_modes = [
          {
            operator: "=",// ==
            value: "false", // 1024
            type: this.$t('UI.自动'),
            imgUrl: ""
          },
          {
            operator: "=",// ==
            value: "true", // 1024
            type: this.$t('UI.手动'),
            imgUrl: ""
          }
        ]
        if (cell.data.parameters && cell.data.parameters.modes && cell.data.parameters.modes.defineList) {
          this.parameterData.modes.defineList = cell.data.parameters.modes.defineList //控制模式

        } else {
          this.parameterData.modes.defineList = defineList_modes
        }
        ///////
        let defineList_faultFeedback = [
          {
            operator: "=",// ==
            value: "true", // 1024
            type: this.$t('UI.故障'),
            imgUrl: ""
          },
          {
            operator: "=",// ==
            value: "false", // 1024
            type: this.$t('UI.正常'),
            imgUrl: ""
          }
        ]
        if (cell.data.parameters && cell.data.parameters.faultFeedback && cell.data.parameters.faultFeedback.defineList) {
          this.parameterData.faultFeedback.defineList = cell.data.parameters.faultFeedback.defineList //故障反馈

        } else {
          this.parameterData.faultFeedback.defineList = defineList_faultFeedback
        }
        /////
        if (cell.data.attributes.categoryB == this.$t('UI.阀门') || cell.data.attributes.categoryB == this.$t('UI.泵')) {
          let defineList_repairMode = [
            {
              operator: "=",// ==
              value: "true", // 1024
              type: this.$t('UI.维修'),
              imgUrl: ""
            },
            {
              operator: "=",// ==
              value: "false", // 1024
              type: this.$t('UI.正常'),
              imgUrl: ""
            }
          ]
          if (cell.data.parameters && cell.data.parameters.repairMode && cell.data.parameters.repairMode.defineList) {
            this.parameterData.repairMode.defineList = cell.data.parameters.repairMode.defineList //维修模式
          } else {
            this.parameterData.repairMode.defineList = defineList_repairMode

          }

        }

      }
      this.parameterDataNew = true
      if (cell.data && cell.data.actions) {
        this.actionList = cell.data.actions
      } else {
        this.actionList = [{ name: "", interactive: 2 }]
      }
      let topPortsNum = 0
      let rightPortsNum = 0
      let bottomPortsNum = 0
      let leftPortsNum = 0
      this.formMoreAttrs = []
      if (cell.data && cell.data.moreAttrs) {
        this.formMoreAttrs = cell.data.moreAttrs
      }
      // 编辑node节点
      // if (cell.isNode() && cell.data && cell.data.attributes && cell.data.attributes.type && (cell.data.attributes.type.includes('default') || cell.data.attributes.type.includes('vueComponent'))) {
      if (cell.isNode() && cell.shape == "rect" || cell.data && cell.data.attributes && cell.data.attributes.type.includes('vueComponent')) {
        this.editTitle = this.$t('UI.编辑节点')
        const body = cell.attrs.body || cell.attrs.rect || cell.attrs.polygon || cell.attrs.circle
        this.form = {
          labelText: (cell.attrs.text && cell.attrs.text.text) || '',
          fontSize: (cell.attrs.text && cell.attrs.text.fontSize) || 14,
          zIndex: cell.zIndex || 0,
          nodeWidth: cell.size().width,
          nodeHeight: cell.size().height,
          fontFill: (cell.attrs.text && cell.attrs.text.fill) || '',
          fill: body.fill && body.fill != 'none' ? body.fill : '',
          strokeWidth: body.strokeWidth || 2,
          stroke: body.stroke && body.stroke != 'none' ? body.stroke : '',
          actions: cell.data && cell.data.selfActions && cell.data.selfActions.actions ? cell.data.selfActions.actions : '',
        }
        this.editDrawer = true
      }
      // if (cell.isNode() && cell.data.attributes.type && cell.data.attributes.type.includes('progressBar')) {//编辑进度条-html
      //   this.editTitle = this.$t('UI.编辑进度条')
      //   let htmlDiv = cell.html()
      //   let progressOut = htmlDiv.querySelector(".antv-progress-out")
      //   let progressIn = htmlDiv.querySelector(".antv-progress-in")
      //   let width = parseFloat(progressOut.style.height) //进度条宽度
      //   let outLength = parseFloat(progressOut.style.width)//进度条外长度
      //   // let inLength = parseInt(progressIn.style.width)//进度条内长度
      //   // let progressPercentage = outLength ? parseFloat((inLength / outLength * 100).toFixed(1)) : 0

      //   let progressPercentage = parseFloat(progressIn.style.width)

      //   let outColor = progressOut.style.background
      //   let inColor = progressIn.style.background
      //   this.form = {
      //     nodeWidth: cell.size().width,
      //     nodeHeight: cell.size().height,
      //     zIndex: cell.zIndex || 0,
      //     labelText: cell.attrs.label && cell.attrs.label.text ? cell.attrs.label.text : cell.attrs.text ? cell.attrs.text.text : "",
      //     fontSize: cell.attrs.label && cell.attrs.label.fontSize ? cell.attrs.label.fontSize : cell.attrs.text ? cell.attrs.text.fontSize : 14,
      //     fontFill: cell.attrs.label && cell.attrs.label.fill ? cell.attrs.label.fill : cell.attrs.text ? cell.attrs.text.fill : "",
      //     progressWidth: width,
      //     progressPercentage: progressPercentage,
      //     progressOutLength: outLength,
      //     progressOutColor: outColor,
      //     progressInColor: inColor,
      //     actions: cell.data && cell.data.selfActions && cell.data.selfActions.actions ? cell.data.selfActions.actions : '',

      //   }
      //   this.editDrawer = true
      // }
      // 编辑图片节点 
      // if (cell.isNode() && cell.data && cell.data.attributes.type && cell.data.attributes.type.includes('Image')) {
      if (cell.isNode() && cell.shape == 'image') {
        this.editTitle = this.$t('UI.编辑图片')
        const attrs = cell.attrs || { body: { fill: '' }, label: { text: '', fill: '' }, image: { xlinkHref: '', height: 80, width: 80 } }
        this.form = {
          nodeWidth: cell.size().width,
          nodeHeight: cell.size().height,
          zIndex: cell.zIndex || 0,
          labelText: attrs.text.text,
          labelFill: attrs.text.fill,
          fontSize: cell.attrs.text.fontSize || 14,
          fontFill: cell.attrs.text.fill || '',
          // height: (attrs.image && attrs.image.height) || 80,
          // width: (attrs.image && attrs.image.width) || 80,
          xlinkHref: (attrs.image.xlinkHref) || '', //attrs.xlinkHref &&attrs.image.xlinkHref,
          actions: cell.data && cell.data.selfActions && cell.data.selfActions.actions ? cell.data.selfActions.actions : '',
        }
        this.editDrawer = true
      }
      this.checkedPipelineItem = ""
      this.checkedPipelineIndex = 0
      // 编辑线
      if (!cell.isNode() && (cell.shape === 'double-edge' || cell.shape === 'edge')) {
        this.editTitle = this.$t('UI.编辑连线')
        this.form = {
          sourceX: cell.source.x,
          sourceY: cell.source.y,
          targetX: cell.target.x,
          targetY: cell.target.y,
          zIndex: cell.zIndex || 0,
          // label: (cell.labels && cell.labels[0]) ? cell.labels[0].attrs.labelText.text : '',
          stroke: cell.attrs.line.stroke || '',
          outstroke: cell.attrs.outline.stroke || '',
          connector: cell.connector ? cell.connector.name : 'normal',
          strokeWidth: cell.attrs.outline.strokeWidth || '',
          strokeSize: (cell.attrs.outline.targetMarker && cell.attrs.outline.targetMarker.size) || 10,
          isArrows: cell.attrs.outline.sourceMarker ? true : false,
          isShowArrow: cell.attrs.outline.targetMarker ? false : true,
          isAnit: cell.attrs.line.strokeDasharray ? true : false,
          strokeDasharray: cell.attrs.line.strokeDasharray ? cell.attrs.line.strokeDasharray : 4,
          isTools: false,
          dynamicsStroke: cell.attrs.selfAttrs && cell.attrs.selfAttrs.dynamicsStroke ? true : false,
          dynamicsStrokeFunction: cell.attrs.selfAttrs && cell.attrs.selfAttrs.dynamicsStrokeFunction ? cell.attrs.selfAttrs.dynamicsStrokeFunction : "",
          actions: cell.data && cell.data.selfActions && cell.data.selfActions.actions ? cell.data.selfActions.actions : '',
        }
        // 看是否有label
        // const edgeCellLabel = cell.labels && cell.labels[0] && cell.labels[0].attrs || false
        const edgeCellLabel = cell.labels
        if (edgeCellLabel) {
          let arr = []
          cell.labels.forEach(a => {
            if (a.attrs.label.text) {
              arr.push({
                position: a.position,
                attrs: {
                  label: {
                    text: a.attrs.label.text,
                    fontColor: a.attrs.label.fill || '#333333',
                  },
                  body: {
                    fill: (a.attrs.body && a.attrs.body.fill) || '#fff',
                    stroke: (a.attrs.body && a.attrs.body.stroke) || '#fff'
                  }
                }
              })
            }
          })
          this.form.labels = arr
        }
        // if (edgeCellLabel) {
        //   this.labelForm = {
        //     fontColor: edgeCellLabel.labelText.fill || '#333',
        //     fill: edgeCellLabel.labelBody.fill || '#fff',
        //     stroke: edgeCellLabel.labelBody.stroke || '#555'
        //   }
        // } else {
        //   this.labelForm = { fontColor: '#333', fill: '#FFF', stroke: '#555' }
        // }
        this.editDrawer = true
      } else {
        let x = cell.position().x //节点的起始x
        let y = cell.position().y//节点的起始y
        this.form.cellX = x
        this.form.cellY = y
        let ports = this.selectCell.getPorts()//链接桩数量
        ports.forEach(item => {
          if (item.group == 'top') {
            topPortsNum++
          }
          if (item.group == 'right') {
            rightPortsNum++
          }
          if (item.group == 'bottom') {
            bottomPortsNum++
          }
          if (item.group == 'left') {
            leftPortsNum++
          }
        })
        this.$nextTick(function () {
          let number_input = document.querySelectorAll('.number-input')
          number_input.forEach(item => {
            let input_number = item.querySelector(".el-input__inner")
            input_number.setAttribute("disabled", true)
          })
        })
      }
      if (this.formMoreAttrs.length > 0) {//更多自定义属性
        let moreAttrs = cell.data.moreAttrs
        moreAttrs.forEach(item => {
          this.form[item.field] = item.value
        })
      }
      this.form.topPortsNum = topPortsNum
      this.form.rightPortsNum = rightPortsNum
      this.form.bottomPortsNum = bottomPortsNum
      this.form.leftPortsNum = leftPortsNum
      this.form.visible = cell.visible

      if (this.componentName === 'DateTime') {
        this.formCompenent.fontSize = cell.data.fontSize
        this.formCompenent.fontColor = cell.data.fontColor
        this.formCompenent.formatData = cell.data.formatData
      }
      if (this.componentName === 'Iframe') {
        this.formCompenent.href = cell.data.href
      }
      if (this.componentName === 'ProgressLevel') {//液位计
        this.formCompenent.percentage = cell.data.percentage
        this.formCompenent.strokeWidth = cell.data.strokeWidth
        this.formCompenent.lineColor = cell.data.lineColor
        this.formCompenent.inColor = cell.data.inColor
        this.formCompenent.radiusWidth = cell.data.radiusWidth
        this.formCompenent.borderWidth = cell.data.borderWidth
        this.formCompenent.borderColor = cell.data.borderColor
        this.formCompenent.maxCount = cell.data.maxCount
        this.formCompenent.pointId = cell.data.pointId
        this.formCompenent.maxPointId = cell.data.maxPointId
        this.formCompenent.maxGroupItemName = cell.data.maxGroupItemName
        this.formCompenent.groupItemName = cell.data.groupItemName
        this.formCompenent.alarmPointId = cell.data.alarmPointId
        this.formCompenent.alarmGroupItemName = cell.data.alarmGroupItemName
        this.formCompenent.defineList = cell.data.defineList && cell.data.defineList.length == 3 ? cell.data.defineList :
          [
            { color: "#409eff", operator: '=', value: undefined, valueName: this.$t('UI.低') },
            { color: "#409eff", operator: '=', value: undefined, valueName: this.$t('UI.高') },
            { color: "#409eff", operator: '=', value: undefined, valueName: this.$t('UI.超高') }
          ]
      }
      if (this.componentName === 'ProgressBar') {
        this.formCompenent.percentage = cell.data.percentage
        this.formCompenent.strokeWidth = cell.data.strokeWidth
        this.formCompenent.lineColor = cell.data.lineColor
        this.formCompenent.inColor = cell.data.inColor
        this.formCompenent.showText = cell.data.showText
        this.formCompenent.textInside = cell.data.textInside

      }
      if (this.componentName === 'ValveBattle') {//阀阵     
        this.formCompenent.trNum = cell.data.trNum
        this.formCompenent.tdNum = cell.data.tdNum
        this.formCompenent.tdtrNum = cell.data.tdNum + '*' + cell.data.trNum
        this.formCompenent.itemHeight = cell.data.itemHeight
        this.formCompenent.itemWidth = cell.data.itemWidth
        this.formCompenent.lineWidth = cell.data.lineWidth
        this.formCompenent.dotcircleR = cell.data.dotcircleR
        this.formCompenent.colorLine = cell.data.colorLine
        this.formCompenent.colorFlowLine = cell.data.colorFlowLine
        this.formCompenent.colorValve = cell.data.colorValve
        this.formCompenent.ValveArrayName = cell.data.attributes.ValveArrayName
        this.formCompenent.ValveArrayCode = cell.data.attributes.ValveArrayCode
        this.formCompenent.ValveArrayId = cell.data.attributes.ValveArrayId
        cell.data.routeList = cell.data.routeList.filter(a => {
          return a != null
        })
        cell.data.routeList.forEach((a) => {
          a.centerDot = a.centerDot.filter(b => {
            return b != null
          })
        })
        let routeList = cell.data.routeList
        let rList = []
        routeList.forEach(a => {
          let obj = {
            inX: a.inDot[0],
            inY: a.inDot[1],
            outX: a.outDot[0],
            outY: a.outDot[1],
          }
          let ValveBattleDots = []
          a.centerDot.forEach(b => {
            ValveBattleDots.push(
              {
                dotX: b[0],
                dotY: b[1]
              }
            )
          })
          obj.ValveBattleDots = ValveBattleDots
          rList.push(obj)
        })
        let list = [
          {
            inX: null,
            inY: null,
            outX: null,
            outY: null,
            ValveBattleDots: []
          }
        ]
        this.formCompenent.routeList = rList.length > 0 ? rList : list
      }
      if (cell.data && cell.data.attributes && cell.data.attributes.TankId && cell.data.attributes.imgIcon) {//产品-储罐图片
        this.form.TankId = cell.data.attributes.TankId
        this.form.TankName = cell.data.attributes.TankName
        this.form.TankCode = cell.data.attributes.TankCode
        // this.form.TankDAQTagItems = this.getTankDAQTagItems(cell.data.attributes.TankId)

        this.form.TankDAQTagItems = this.TankDAQTagItemsAll
        this.form.TankDAQTagItems.forEach(b => {
          b.checked = false
        })
        if (this.selectCell.children) {
          let parentChildren = this.selectCell.children.filter(a => {
            return a.shape != 'vue-shape' && a.shape != 'image'
          })
          if (parentChildren.length > 0) {
            parentChildren.forEach(a => {
              this.form.TankDAQTagItems.forEach(b => {
                if (a.attrs.text && a.attrs.text.text == b.ParamTypeName) {
                  b.checked = true
                }
              })
            })
          }
        }

      }
      if (cell.data && cell.data.attributes && cell.data.attributes.categoryB == this.$t('UI.阀门')) {//阀门的时候，获取基础下拉框
        this.shiTiList = this.ValveList
      }
      if (cell.data && cell.data.attributes && cell.data.attributes.categoryB == this.$t('UI.泵')) {//泵的时候，获取基础下拉框
        this.shiTiList = this.PumpList
      }
      if (cell.data && cell.data.attributes && cell.data.attributes.categoryB == this.$t('UI.能源仪表')) {//仪表的时候，获取基础下拉框
        this.shiTiList = this.MeterList
      }
      if (cell.data && cell.data.attributes && cell.data.attributes.categoryB == this.$t('UI.流量计')) {//泵的时候，获取基础下拉框
        this.shiTiList = this.liuLiangJiList
        // this.parameterData.flowBasics = this.FlowMeterAll
        // this.form.FlowMeterItems.forEach(b => {
        //   b.checked = false
        // })
        if (this.selectCell.parent && this.selectCell.parent.children) {
          let parentChildren = this.selectCell.parent.children.filter(a => {
            return a.shape != 'vue-shape' && a.shape != 'image'
          })
          let bool_leiji = false
          let bool_shunshi = false
          if (parentChildren.length > 0) {
            parentChildren.forEach(a => {
              if (a.label == this.$t('UI.累计流量')) {//有累计流量的框
                bool_leiji = true
              }
              if (a.label == this.$t('UI.瞬时流量')) {//有累计流量的框
                bool_shunshi = true
              }
              // this.form.FlowMeterItems.forEach(b => {
              //   if (a.children && a.children[0] && a.children[0].attrs.text && a.children[0].attrs.text.text == b.labelName) {
              //     b.checked = true
              //   }
              // })
            })
          }
          // if (!bool_leiji && this.parameterData.flowBasics) {//没有累计流量输入框了，把右侧的属性隐藏--手动删除了累计流量框的情况
          //   this.parameterData.flowBasics.forEach(a => {
          //     if (a.labelName == this.$t('UI.累计流量')) {
          //       a.checked = false
          //       a.pointId = ""
          //       a.unitName = ""
          //       a.groupItemName = ""
          //     }
          //   })
          // }
          // if (!bool_shunshi && this.parameterData.flowBasics) {//没有瞬时流量输入框了，把右侧的属性隐藏--手动删除了瞬时流量框的情况
          //   this.parameterData.flowBasics.forEach(a => {
          //     if (a.labelName == this.$t('UI.瞬时流量')) {
          //       a.checked = false
          //       a.pointId = ""
          //       a.unitName = ""
          //       a.groupItemName = ""
          //     }
          //   })
          // }
        }

      }
      // if (cell.data && cell.data.attributes && cell.data.attributes.type == 'liu-liang-ji') {

      // }

    },
    getTankDAQTagItems(TankId) {
      let list = []
      let arr = this.tankAllList.filter(a => {
        return a.TankId == TankId
      })
      if (arr.length > 0) {
        list = arr[0].TankDAQTagItems
        list.forEach(a => {
          a.checked = false
        })
      }
      return list
    },
    closeEditForm() {
      this.editDrawer = false
      if (this.selectCell) this.selectCell.removeTools()
    },
    closeEditPage() {
      this.clickBlank = false
      this.editDrawer = false
      if (this.selectCell) this.selectCell.removeTools()
    },
    //修改背景颜色
    changePageColor(color, first) {
      this.graphBackgroundOption.color = this.backColors[color]
      this.graphDrawBackground()
      let meshColor = color == 0 ? '#c3c3c3' : '#383838'
      this.graph.drawGrid({
        type: 'mesh',
        args: {
          color: meshColor, // 主网格线颜色
          thickness: 1,     // 主网格线宽度
        },
      })
      let nodes = this.graph.getNodes()
      nodes.forEach(item => {
        if (item.component == "ValveBattle") {//修改阀阵里面的颜色
          item.setData({ currentColorIndex: color })//修改组件
        }
      })
      if (!first) {
        this.savePage()
      }
    },
    //修改网格大小
    changePageGridSize(size) {
      this.graph.setGridSize(size)
    },
    savePage() {
      if (timerCell) {
        clearTimeout(timerCell)
      }
      timerCell = setTimeout(() => {
        this.handlerSend()
      }, 1500)
    },
    //修改页面大小
    changePageSize(pageSize) {
      if (pageSize == 1) {//单屏pageSizeList
        this.formPage.pageWidth = this.pageSizeList[0][0]
        this.formPage.pageHeight = this.pageSizeList[0][1]
      }
      if (pageSize == 2) {//双屏
        this.formPage.pageWidth = this.pageSizeList[1][0]
        this.formPage.pageHeight = this.pageSizeList[1][1]
      }
      if (pageSize == 3) {//三屏
        this.formPage.pageWidth = this.pageSizeList[2][0]
        this.formPage.pageHeight = this.pageSizeList[2][1]
      }
      this.savePage()
    },
    //显示网格线
    changePageLineShow() {

      if (this.formPage.pageLineShow) {
        this.graph.showGrid()
      } else {
        this.graph.hideGrid()
      }
    },
    //选择图片
    choosePageBackImg() {
      this.backImgVisible = true
    },
    clearPageBackImg() {
      this.graphBackgroundOption.image = ""
      this.graphDrawBackground()

      this.savePage()
    },
    CancelbackImgVisible() {
      this.backImgVisible = false

    },
    submitBackImage() {
      this.graphBackgroundOption.image = this.currentBackImg.url
      if (this.currentBackImg.url) {
        this.graphDrawBackground()
      }
      this.backImgVisible = false

      this.savePage()
    },
    graphDrawBackground() {
      this.graph.drawBackground(this.graphBackgroundOption)
    },
    //图片转base64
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
    getFileUrl(url) {
      return url
      // if (url.indexOf("blob") > -1) {
      //   return url
      // } else {
      //   return this.baseURL + url
      // }
    },
    beforeUpload(file) {
      const ispng = file.type == "image/png";
      const isjpg = file.type == "image/jpg";
      const isjpeg = file.type == "image/jpeg";
      const isicon = file.type == "image/x-icon";
      const issvg = file.type == "image/svg+xml";
      const isLt2M = file.size / 1024 / 1024 < 2;
      if (!ispng && !isjpg && !isjpeg && !isicon && !issvg) {
        this.$message.warning(this.$t('UI.不支持的图片格式'));
        return false;
      }
      if (!isLt2M) {
        this.$message.warning(this.$t('UI.图片大小不能超过2M'));
        return false;
      }
      return true;
    },
    //组态-参数-状态-传自定义图片
    imgUploadUrlStatusDefine(file, item0) {
      this.saveFileUpload(file.file).then(res => {
        item0.imgUrl = res
      })
    },
    //组件-属性-图片更改
    imgUploadUrlStatusDefine2(file) {
      this.saveFileUpload(file.file).then(res => {
        // file.file.url = res
        // this.form.xlinkHref = this.baseURL + res
        this.form.xlinkHref = res
        let attr = JSON.parse(JSON.stringify(this.selectCell.attrs))
        // attr.image.xlinkHref = this.baseURL + res
        attr.image.xlinkHref = res
        this.selectCell.attr(attr)
      })
    },
    imgUploadUrl(file) {
      this.saveFile(file.file).then(res => {
        file.file.url = res
        this.fileList[this.fileList.length - 1].url = res

      })
      // this.imageUploadFile = file;
    },
    //上传图片
    saveFile(file) {
      return new Promise(resolve => {
        let reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = function (e) {
          resolve(e.target.result)
        }

      })
    },
    //上传图片到服务器
    saveFileUpload(file) {
      return new Promise(resolve => {
        let reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = function (e) {
          resolve(e.target.result)
        }
        // if (!file) {
        //   resolve()
        // }
        // var tempFormData = new FormData();
        // let url0 = "/api/Server/Upload"
        // tempFormData.append("file", file, file.name);
        // this.$http.post(url0, tempFormData).then(res => {
        //   if (res.success == true) {
        //     resolve(this.resMessage(res))
        //   } else {
        //     this.$message.error(this.resMessage(res));
        //     resolve()
        //   }
        // })
      })
    },
    closeFile(file) {
      this.fileList.forEach((a, i) => {
        if (a.url == file.url) {
          this.fileList.splice(i, 1)
        }
      })
    },
    chooseBackFile(file) {
      this.currentBackImg = file
    },
    chooseBackFile2(file) {
      this.currentBackImg2 = file
    },
    //修改背景图片样式
    changePageBackImageTypes(type) {
      this.graphBackgroundOption.type = type
      switch (type) {
        case 'cover'://自适应
          this.graphBackgroundOption.position = "center"
          this.graphBackgroundOption.repeat = "no-repeat"
          this.graphBackgroundOption.size = "cover"
          break;
        case 'fill'://填充
          this.graphBackgroundOption.position = "center"
          this.graphBackgroundOption.repeat = "no-repeat"
          this.graphBackgroundOption.size = "100% 100%"
          break;
        case 'contain'://按图形伸展
          this.graphBackgroundOption.position = "center"
          this.graphBackgroundOption.repeat = "no-repeat"
          this.graphBackgroundOption.size = "contain"
          break;
        case 'selfSize'://原始尺寸
          this.graphBackgroundOption.position = "center"
          this.graphBackgroundOption.repeat = "no-repeat"
          this.graphBackgroundOption.size = "auto auto"
          break;
        case 'repeat'://平铺
          this.graphBackgroundOption.position = "center"
          this.graphBackgroundOption.repeat = "repeat"
          this.graphBackgroundOption.size = "auto auto"
          break;
      }
      this.graphDrawBackground()

      this.savePage()

    },
    // 修改一般节点
    changeNode(type, value, dataType) {
      let htmlDiv, progressOut, progressIn;
      // if (dataType == 'progressBar') {//修改进度条属性
      //   htmlDiv = this.selectCell.html()
      //   progressOut = htmlDiv.querySelector(".antv-progress-out")
      //   progressIn = htmlDiv.querySelector(".antv-progress-in")
      // }
      switch (type) {
        case 'labelText':
          this.selectCell.attr('text/text', value)
          break;
        case 'labelTextField':
          this.selectCell.attr('selfAttrs/labelTextField', value)//自定义节点属性
          break
        case 'fontSize':
          this.selectCell.attr('text/fontSize', value)
          break;
        case 'fontFill':
          this.selectCell.attr('text/fill', value)
          break;
        case 'fill':
          value = value ? value : 'none'
          this.selectCell.attr('body/fill', value)
          break;
        case 'stroke':
          value = value ? value : 'none'
          this.selectCell.attr('body/stroke', value)
          break;
        case 'strokeWidth':
          value = value ? value : 'none'
          this.selectCell.attr('body/strokeWidth', value)
          break;
        case 'zIndex':
          this.selectCell.zIndex = value
          break;
        case 'nodeWidth':
          this.selectCell.resize(value, this.selectCell.size().height)
          break;
        case 'nodeHeight':
          this.selectCell.resize(this.selectCell.size().width, value)
          this.selectCell.height = value
          break;
        case 'visible':
          if (!value) {
            this.selectCell.setVisible(false)
          } else {
            this.selectCell.setVisible(true)
          }
          break;
        case 'progressWidth':
          progressOut.style.height = value + "px"
          this.selectCell.html = () => {
            return htmlDiv
          }
          break;
        case 'progressOutLength':
          progressOut.style.width = value + "px"
          this.selectCell.html = () => {
            return htmlDiv
          }
          break;
        case 'progressPercentage':
          progressIn.style.width = value + "%"
          this.selectCell.html = () => {
            return htmlDiv
          }
          break;
        case 'progressOutColor':
          progressOut.style.background = value
          this.selectCell.html = () => {
            return htmlDiv
          }
          break;
        case 'progressInColor':
          progressIn.style.background = value
          this.selectCell.html = () => {
            return htmlDiv
          }
          break;
        case 'cellX':
          this.selectCell.position(value, this.form.cellY)
          break;
        case 'cellY':
          this.selectCell.position(this.form.cellX, value)
          break;
      }
    },
    //修改更多的自定义属性
    changeNodeMoreAttrs(type, value) {
      let moreAttrs = this.selectCell.data.moreAttrs
      moreAttrs.forEach(item => {
        if (item.field == type) {
          item.value = value
        }
      })
    },
    changeAction(value) {
      let action = {
        actions: value
      }
      this.selectCell.data.selfActions = action
    },
    //动作修改
    changeActions(type, item0, pointId) {
      // if (type == 'point') {
      //   this.changePointId(item0, pointId, 'groupItemName')
      // }
      this.selectCell.data.actions = this.actionList
      this.savePage()
    },
    //修改链接桩数量
    changePorts(type, value) {
      let allPorts = this.selectCell.getPorts()
      let lastPort;
      let leftPort = allPorts.filter(a => {
        return a.group.indexOf("left") > -1
      })
      let rightPort = allPorts.filter(a => {
        return a.group.indexOf("right") > -1
      })
      let topPort = allPorts.filter(a => {
        return a.group.indexOf("top") > -1
      })
      let bottomPort = allPorts.filter(a => {
        return a.group.indexOf("bottom") > -1
      })
      let groupType = ""
      let actionType = ""
      switch (type) {
        case "leftPortsNum":
          groupType = this.selectCell.shape == 'circle' ? "leftEllipse" : "left"
          actionType = leftPort.length > value ? 'reduce' : 'plus'
          lastPort = leftPort[leftPort.length - 1]
          break;
        case "rightPortsNum":
          groupType = groupType = this.selectCell.shape == 'circle' ? "rightEllipse" : "right"
          actionType = rightPort.length > value ? 'reduce' : 'plus'
          lastPort = rightPort[rightPort.length - 1]
          break;
        case "topPortsNum":
          groupType = groupType = this.selectCell.shape == 'circle' ? "topEllipse" : "top"
          actionType = topPort.length > value ? 'reduce' : 'plus'
          lastPort = topPort[topPort.length - 1]
          break;
        case "bottomPortsNum":
          groupType = groupType = this.selectCell.shape == 'circle' ? "bottomEllipse" : "bottom"
          actionType = bottomPort.length > value ? 'reduce' : 'plus'
          lastPort = bottomPort[bottomPort.length - 1]
          break;
      }
      if (actionType == 'plus') {
        this.selectCell.addPort({ group: groupType })
      } else {
        let deleteIndex = -1
        allPorts.forEach((item, index) => {
          if (item.id == lastPort.id) {
            deleteIndex = index
          }
        })
        if (deleteIndex > -1) {
          this.selectCell.removePortAt(deleteIndex)
        }
      }
      this.$nextTick(function () {
        const container = document.getElementById('wrapper')
        const ports = container.querySelectorAll('.x6-port-body')
        for (let i = 0, len = ports.length; i < len; i = i + 1) {
          ports[i].style.visibility = 'visible'
        }

      })
    },
    // 修改图片节点
    changeImageNode(type, value) {
      switch (type) {
        case 'labelText':
          this.selectCell.attr('label/text', value)
          break;
        case 'labelFill':
          this.selectCell.attr('label/fill', value)
          break;
        case 'fill':
          this.selectCell.attr('body/fill', value)
          break;
        case 'xlinkHref':
          this.selectCell.attr('image/xlinkHref', value)
          break;
        case 'height':
          this.selectCell.attr('image/height', value)
          break;
        case 'width':
          this.selectCell.attr('image/width', value)
          break;
      }
    },
    // 修改边label属性
    // changeEdgeLabel(label, fontColor, fill, stroke) {
    //   this.selectCell.setLabels([configEdgeLabel(label, fontColor, fill, stroke)])
    //   if (!label) this.labelForm = { fontColor: '#333', fill: '#FFF', stroke: '#555' }
    // },
    changeEdgeLabel() {
      let arr = []
      this.form.labels.forEach(a => {
        let b = configEdgeLabel(a.attrs.label.text, a.attrs.label.fontColor, a.attrs.body.fill, a.attrs.body.stroke, a.position)
        arr.push(b)
      })
      this.selectCell.setLabels(arr)
    },
    // 修改流水的颜色
    changeEdgeStroke(val) {
      this.selectCell.attr('line/stroke', val)
    },
    //修改边框颜色
    changeEdgeStrokeOut(val) {
      this.selectCell.attr('outline/stroke', val)
    },
    // 边的样式
    changeEdgeConnector(val) {
      switch (val) {
        case 'normal':
          this.selectCell.setConnector(val)
          break;
        case 'smooth':
          this.selectCell.setConnector(val)
          break;
        case 'rounded':
          this.selectCell.setConnector(val, { radius: 20 })
          break;
        case 'jumpover':
          this.selectCell.setConnector(val, { radius: 20 })
          break;
      }
    },

    //调整线条位置
    changeEdgePosition(type, val) {
      switch (type) {
        case 'sourceX':
          this.selectCell.setSource({ x: val, y: this.selectCell.source.y })
          break;
        case 'sourceY':
          this.selectCell.setSource({ x: this.selectCell.source.x, y: val })
          break;
        case 'targetX':
          this.selectCell.setTarget({ x: val, y: this.selectCell.target.y })
          break;
        case 'targetY':
          this.selectCell.setTarget({ x: this.selectCell.target.x, y: val })
          break;
      }
    },
    // 边的宽度
    changeEdgeStrokeWidth(val) {
      if (val) {
        let attr = JSON.parse(JSON.stringify(this.selectCell.attrs))
        // attr.line.strokeWidth = val
        // if (attr.outline && attr.outline.stroke != 'none') {
        //   attr.outline.strokeWidth = val + 2
        // }
        attr.outline.strokeWidth = val
        if (attr.line.strokeDasharray > 0) {
          attr.line.strokeWidth = val >= 5 ? val - 2 : val - 1
        }
        this.selectCell.attr(attr)
      }

    },
    //箭头大小
    changeEdgeStrokeSize(val) {
      let attr = JSON.parse(JSON.stringify(this.selectCell.attrs))
      this.targetMarker.size = val
      attr.outline.targetMarker.size = val
      attr.outline.targetMarker.width = val
      attr.outline.targetMarker.height = val
      if (this.form.isArrows) {
        attr.outline.sourceMarker.size = val
      }
      this.selectCell.attr(attr)


    },
    // 边的箭头
    changeEdgeArrows(val) {
      let attr = JSON.parse(JSON.stringify(this.selectCell.attrs))
      if (val) {
        this.form.strokeSize = 10
        attr.outline.targetMarker.size = this.form.strokeSize || 10
        attr.outline.sourceMarker = attr.outline.targetMarker
      } else {
        attr.outline.sourceMarker = ""
      }
      this.selectCell.attr(attr)
    },
    //隐藏箭头
    changeEdgeIsShowArrow(val) {
      let attr = JSON.parse(JSON.stringify(this.selectCell.attrs))
      if (this.form.isArrows) {
        attr.outline.targetMarker = val ? "" : this.targetMarker
        attr.outline.sourceMarker = val ? "" : this.targetMarker
      } else {
        attr.outline.targetMarker = val ? "" : this.targetMarker
      }
      this.selectCell.attr(attr)
    },
    // 边的添加蚂蚁线
    changeEdgeAnit(val) {
      if (val) {
        this.selectCell.attr({
          line: {
            strokeWidth: this.selectCell.attrs.outline.strokeWidth - 1,
            strokeDasharray: 4,
            style: {
              animation: 'ant-line 30s infinite linear',
            }
          }
        })
      } else {
        this.selectCell.attr({
          line: {
            strokeWidth: 0,
            strokeDasharray: 0,
            style: {
              animation: '',
            }
          },
        })
      }
    },
    //流水宽度
    changeEdgeAnitStrokeDasharray(val) {
      this.selectCell.attr({
        line: {
          strokeDasharray: val,
        }
      })
    },
    //反向流动
    changeEdgeflow() {
      let source = this.selectCell.source
      let target = this.selectCell.target
      let vertices = this.selectCell.vertices.reverse()
      this.selectCell.source = target
      this.selectCell.target = source
      this.selectCell.vertices = vertices
    },
    // 给线添加调节工具
    changeEdgeTools(val) {
      if (val) {
        if (this.selectCell.source.x || this.selectCell.source.y || this.selectCell.target.x || this.selectCell.target.y) {
          // this.selectCell.addTools(['target-arrowhead', 'source-arrowhead', 'vertices', 'segments'])
          this.selectCell.addTools(['circle-target-arrowhead', 'circle-source-arrowhead', 'vertices', 'segments'])
        } else {
          this.selectCell.addTools(['vertices', 'segments'])
        }
      }
      else { this.selectCell.removeTools() }
    },
    changeEdgeDynamicsStroke(val) {
      if (val) {
        this.form.dynamicsStrokeFunction = this.form.dynamicsStrokeFunction ? this.form.dynamicsStrokeFunction : "function(form){return '" + this.form.stroke + "'}"
        this.selectCell.attr('selfAttrs/dynamicsStrokeFunction', this.form.dynamicsStrokeFunction)//自定义节点属性
      } else {
        this.form.dynamicsStrokeFunction = ""
        this.selectCell.attr('selfAttrs/dynamicsStrokeFunction', "")//自定义节点属性
      }
      this.selectCell.attr('selfAttrs/dynamicsStroke', val)//自定义节点属性
    },
    //修改线条颜色函数
    changeEdgeStrokeFunction(val) {
      // return form.strokeWidth==2?"#9BEF09":"#000000"
      let doc = this
      function todo(args) {
        try {
          let str = `${val}`
          // let data = new Function('form', str)(args)
          // return data
          let funstr = eval("(" + str + ")")(args)
          return funstr
        } catch (err) {
          doc.$message.warning(err.message)
        }
      }
      // let result = todo(this.form.strokeWidth)
      let result = todo(this.form)
      // this.selectCell.attr('label/body/dynamicsStrokeFunction', val)//自定义节点属性
      if (result) {
        this.selectCell.attr('selfAttrs/dynamicsStrokeFunction', val)//自定义节点属性
        this.form.stroke = result
        this.changeEdgeStroke(result)
      }
    },
    //修改组件里面的属性
    changeFormCompenent(type, value, changeType, form) {
      let obj = {}
      obj[type] = value

      if (changeType == 'LiquidMeter') {
        this.savePage()
      }

      this.selectCell.setData(obj)//修改组件
    },
    //修改液位计的报警喇叭是否开启
    changeFormCompenentAlarm(index, defineList) {
      if (defineList[index].alarmOn) {
        defineList[index].alarmOn = false
      } else {
        defineList[index].alarmOn = true
      }
      this.savePage()
    },
    //阀阵-添加路线
    addValveBattlepipelines() {
      this.formCompenent.routeList.push({ ValveBattleDots: [] })
    },
    //阀阵-删除路线
    deleteValveBattlepipelines(index) {
      this.formCompenent.routeList[index] = null
      // this.formCompenent.routeList.splice(index, 1)
      this.changeValveBattleData()
    },
    //阀阵-添加阀门点
    addValveBattleDots(item) {
      item.ValveBattleDots.push({})
    },
    //阀阵-删除阀门点
    deleteValveBattleDots(item0, index1) {
      item0.ValveBattleDots[index1] = null
      // item0.ValveBattleDots.splice(index1, 1)
      this.changeValveBattleData()
    },
    //阀阵-改阀阵的数据
    changeValveBattleData() {
      let list = this.formCompenent.routeList
      let routeList = []
      list.forEach(a => {
        if (a) {
          let obj = {
            inDot: [a.inX, a.inY],
            outDot: [a.outX, a.outY],
          }
          let rList = []
          a.ValveBattleDots.forEach(b => {
            if (b) {
              rList.push([b.dotX, b.dotY])
            } else {
              rList.push(null)
            }
          })

          obj.centerDot = rList.length > 0 ? rList : null
          routeList.push(obj)
        } else {
          routeList.push(null)
        }

      })
      this.selectCell.setData({ routeList: JSON.stringify(routeList) })
    },
    //组态-参数-基础-选择实体
    changeShiTi(code, list) {
      if (code) {
        let arr = list.filter(a => {
          return a.code == code
        })
        if (arr.length > 0) {
          this.parameterData.basics.name = arr[0].name
          this.parameterData.basics.code = arr[0].code
          // this.parameterData.basics.id = arr[0].id
          if (this.selectCell.data && this.selectCell.data.attributes && this.selectCell.data.attributes.categoryB == this.$t('UI.能源仪表')) {

            // this.parameterData.basics.EnergyAreaName = arr[0].EnergyAreaName
            this.parameterData.basics.EnergyName = arr[0].EnergyName
            this.parameterData.basics.DigitalEntityTypeName = arr[0].DigitalEntityTypeName
            this.parameterData.basics.IsKey = arr[0].IsKey
            this.parameterData.basics.IsManual = arr[0].IsManual
            this.parameterData.basics.IsVirtual = arr[0].IsVirtual
            this.parameterData.basics.IsEnable = arr[0].IsEnable
            this.parameterData.basics.SupplierName = arr[0].SupplierName
            this.MeterFormData.PhysicalModelType = arr[0].PhysicalModelType
            this.parameterData.basics.PhysicalModelName = arr[0].PhysicalModelName
            if (arr[0].MeterSiteAsgmt.length > 0) {
              this.parameterData.basics.PhysicalModelType = 1000
              this.parameterData.basics.PhysicalModelId = arr[0].MeterSiteAsgmt[0].SiteId
            }
            if (arr[0].MeterAreaAsgmt.length > 0) {
              this.parameterData.basics.PhysicalModelType = 1001
              this.parameterData.basics.PhysicalModelId = arr[0].MeterAreaAsgmt[0].AreaId
            }
            if (arr[0].MeterCenterAsgmt.length > 0) {
              this.parameterData.basics.PhysicalModelType = 1002
              this.parameterData.basics.PhysicalModelId = arr[0].MeterCenterAsgmt[0].WorkCenterId
            }
            let type = this.PhysicalModelTypeList.filter(a => { return a.EnumValue == arr[0].PhysicalModelType })
            if (type.length > 0) {
              this.parameterData.basics.PhysicalModelTypeName = type[0].DisplayName
              this.PhysicalModelIDLabel = type[0].DisplayName
            } else {
              this.parameterData.basics.PhysicalModelTypeName = ""
              this.PhysicalModelIDLabel = ""
            }
            if (arr[0].MeterHierarchyRelParentMeter.length > 0) {
              let parent = this.MeterList.filter(a => { return a.MeterId == arr[0].MeterHierarchyRelParentMeter[0].ParentMeterId })
              if (parent.length > 0) {
                this.parameterData.basics.ParentMeterName = parent[0].MeterName
              } else {
                this.parameterData.basics.ParentMeterName = ""
              }
            } else {
              this.parameterData.basics.ParentMeterName = ""
            }
            if (arr[0].EnergyStageMeter.length > 0) {
              this.parameterData.basics.EnergyStageName = arr[0].EnergyStageMeter[0].EnergyStageName
            } else {
              this.parameterData.basics.EnergyStageName = ""
            }
            // this.parameterData.basics.MeterPropItem = JSON.parse(JSON.stringify(arr[0].MeterPropItem))
            this.parameterData.basics.MeterParamItem = JSON.parse(JSON.stringify(arr[0].DigitalEntityParamItem))
            // this.parameterData.basics.EqMeter = JSON.parse(JSON.stringify(arr[0].EqMeter))
            // this.getMeterPropItem(arr[0].DigitalEntityTypeId).then(result1 => {
            //   this.parameterData.basics.MeterPropItem.forEach(a => {
            //     a.MeterPropId = parseInt(a.MeterPropId)
            //     let obj = result1.find(b => {
            //       return a.MeterPropId == b.MeterPropId
            //     })
            //     if (obj) {
            //       a.IsKey = obj.IsKey
            //       a.DataSourceType = obj.DataSourceType
            //       a.ValueType = obj.ValueType
            //       a.MeterPropDict = obj.MeterPropDict
            //     }
            //   })

            // })
            // this.getMeterParamItem(arr[0].DigitalEntityTypeId).then(result1 => {
            //   this.parameterData.basics.MeterParamItem.forEach(a => {
            //     a.MeterParamId = parseInt(a.MeterParamId)
            //     let obj = result1.find(b => {
            //       return a.MeterParamId == b.MeterParamId
            //     })
            //     if (obj) {
            //       a.IsKey = obj.IsKey
            //     }
            //   })
            // })

            if (!this.selectCell) {
              return
            }
            //添加节点到仪表上面
            //仪表编码
            let doc = this
            let children = this.selectCell.children
            if (children) {
              let codeChildren = children.find(a => {
                return a.data && a.data.attributes && a.data.attributes.MeterCode
              })
              let nameChildren = children.find(a => {
                return a.data && a.data.attributes && a.data.attributes.MeterName
              })
              if (codeChildren) {
                codeChildren.attr('text/text', arr[0].code)
              } else {
                addCode()
              }
              if (nameChildren) {
                nameChildren.attr('text/text', arr[0].name)
              } else {
                // addName()
              }
            } else {
              addCode()
              // addName()
            }
            //去掉属性和参数
            let parentChildren = this.selectCell.parent.children.filter(a => {
              return a.data && a.data.attributes && (a.data.attributes.isMeterPropNameValueText || a.data.attributes.isParamNameValueText)
            })
            parentChildren.forEach((a, index) => {
              this.graph.removeNode(a.id)
            })

            function addCode() {
              const child1 = doc.graph.addNode({
                x: doc.selectCell.position().x - (150 - doc.selectCell.size().width) / 2,
                y: doc.selectCell.position().y + doc.selectCell.size().height + 5,
                ports: configNodePorts(),
                label: "",//文字
                data: {
                  attributes: {
                    MeterCode: arr[0].code,
                  }
                },
                shape: 'rect',
                zIndex: 5,
                width: 150,
                height: 26,
                attrs: {
                  text: {
                    text: arr[0].code,
                    fontSize: 12,
                    fill: '#333'
                  },
                  body: {
                    fill: '#fff',
                    stroke: '#333'
                  }
                },
              })
              doc.selectCell.parent.addChild(child1)
            }

            function addName() {

              //仪表名称
              const child2 = doc.graph.addNode({
                x: doc.selectCell.position().x - (150 - doc.selectCell.size().width) / 2,
                y: doc.selectCell.position().y + doc.selectCell.size().height + 5 + 26,
                ports: configNodePorts(),
                label: "",//文字
                data: {
                  attributes: {
                    MeterName: arr[0].name,
                  }
                },
                shape: 'rect',
                zIndex: 5,
                width: 150,
                height: 26,
                attrs: {
                  text: {
                    text: arr[0].name,
                    fontSize: 12,
                    fill: '#333'
                  },
                  body: {
                    fill: '#fff',
                    stroke: '#333'
                  }
                },
              })
              doc.selectCell.parent.addChild(child2)
            }

          }
        }
      }

    },

    //组态-仪表-是否显示属性
    changeMeterPropSwitch(item0) {
      let doc = this
      if (!this.selectCell.parent.children) {
        return
      }
      let parentChildren = this.selectCell.parent.children.filter(a => {
        return a.data && a.data.attributes && (a.data.attributes.isMeterPropNameValueText || a.data.attributes.isParamNameValueText)
      })

      let len = parentChildren.length
      if (item0.checked) {//选中
        let itemY = this.selectCell.position().y + this.selectCell.size().height + 5 + (26) * (len + 1) //21是文本框的高度

        //添加属性名称
        const child1 = this.graph.addNode({
          x: doc.selectCell.position().x - (150 - doc.selectCell.size().width) / 2,
          y: itemY,
          data: { attributes: { MeterPropName: item0.MeterPropName, isMeterPropText: true } },//ParamTypeName放属性的名字
          shape: 'rect',
          zIndex: 5,
          width: 150 / 2,
          height: 26,
          attrs: {
            text: {
              text: item0.MeterPropName,
              fontSize: 12,
              fill: '#333'
            },
            body: {
              fill: '#fff',
              stroke: '#333'
            }
          },
        })
        //添加属性值
        const child2 = this.graph.addNode({
          x: doc.selectCell.position().x - (150 - doc.selectCell.size().width) / 2 + 150 / 2,
          y: itemY,
          data: { attributes: { MeterPropValue: item0.MeterPropValue, isMeterPropText: true } },//ParamTypeName放属性的名字
          shape: 'rect',
          zIndex: 5,
          width: 150 / 2,
          height: 26,
          attrs: {
            text: {
              text: item0.MeterPropValue,
              fontSize: 12,
              fill: '#333'
            },
            body: {
              fill: '#fff',
              stroke: '#333'
            }
          },
        })
        const child0 = this.graph.addNode({
          width: 0,
          height: 0,
          data: { attributes: { MeterPropValue: item0.MeterPropValue, MeterPropName: item0.MeterPropName, isMeterPropNameValueText: true } },//ParamTypeName放属性的名字
        })
        this.selectCell.parent.addChild(child0)
        child0.addChild(child1)
        child0.addChild(child2)


      } else {//取消选中
        parentChildren.forEach((a, index) => {
          if (a.data.attributes && (a.data.attributes.MeterPropName == item0.MeterPropName && a.data.attributes.MeterPropValue == item0.MeterPropValue)) {
            parentChildren.splice(index, 1)
            this.graph.removeNode(a.id)
          }
        })
        this.$nextTick(function () {
          parentChildren.forEach((a, index) => {
            let itemY = this.selectCell.position().y + this.selectCell.size().height + 5 + (26) * (index + 1)
            a.children.forEach(c => {
              c.position(c.position().x, itemY)
            })
          })
        })
      }
    },
    //组态-仪表-是否显示参数
    changeMeterParamSwitch(item0) {
      let doc = this
      if (!this.selectCell.parent.children) {
        return
      }
      let parentChildren = this.selectCell.parent.children.filter(a => {
        return a.data && a.data.attributes && (a.data.attributes.isMeterPropNameValueText || a.data.attributes.isParamNameValueText)
      })

      let len = parentChildren.length
      if (item0.checked) {//选中
        let itemY = this.selectCell.position().y + this.selectCell.size().height + 5 + (26) * (len + 1) //21是文本框的高度
        const child0 = this.graph.addNode({
          width: 0,
          height: 0,
          data: { attributes: { TagFullName: item0.TagFullName, ParamName: item0.ParamName, isParamNameValueText: true } },//ParamTypeName放属性的名字
        })
        //添加参数名称
        const child1 = this.graph.addNode({
          x: doc.selectCell.position().x - (150 - doc.selectCell.size().width) / 2,
          y: itemY,
          data: { attributes: { ParamName: item0.ParamName, isMeterParamText: true } },//ParamTypeName放属性的名字
          shape: 'rect',
          zIndex: 5,
          width: 150 / 2,
          height: 26,
          attrs: {
            text: {
              text: item0.ParamName,
              fontSize: 12,
              fill: '#333'
            },
            body: {
              fill: '#fff',
              stroke: '#333'
            }
          },
        })
        child0.addChild(child1)
        //添加参数点位
        const child2 = this.graph.addNode({
          x: doc.selectCell.position().x - (150 - doc.selectCell.size().width) / 2 + 150 / 2,
          y: itemY,
          data: { attributes: { TagFullName: item0.TagFullName, isMeterParamText: true } },//ParamTypeName放属性的名字
          shape: 'rect',
          zIndex: 5,
          width: 150 / 2,
          height: 26,
          attrs: {
            text: {
              text: "",
              fontSize: 12,
              fill: '#333'
            },
            body: {
              fill: '#fff',
              stroke: '#333'
            }
          },
        })
        child0.addChild(child2)
        this.selectCell.parent.addChild(child0)

      } else {//取消选中
        parentChildren.forEach((a, index) => {
          if (a.data.attributes && (a.data.attributes.MeterPropName == item0.MeterPropName && a.data.attributes.TagFullName == item0.TagFullName)) {
            parentChildren.splice(index, 1)
            this.graph.removeNode(a.id)
          }
        })
        this.$nextTick(function () {
          parentChildren.forEach((a, index) => {
            let itemY = this.selectCell.position().y + this.selectCell.size().height + 5 + (26) * (index + 1)
            a.children.forEach(c => {
              c.position(c.position().x, itemY)
            })
          })
        })
      }
    },
    changeDigitalEntityType() {
      if (this.filterDigitalEntityTypeId != this.MeterFormData.DigitalEntityTypeId) {
        this.MeterFormData.MeterParamItem = []
      }
      this.filterDigitalEntityTypeId = this.MeterFormData.DigitalEntityTypeId
      this.getDigitalEntityParamTmplByType()
    },
    getDigitalEntityParamTmplByType() {
      return new Promise(resolve => {
        if (this.MeterFormData.DigitalEntityTypeId) {
          this.$http.post("/api/DigitalEntity/GeDigitalEntityParamTmplByType?DigitalEntityTypeId=" + this.MeterFormData.DigitalEntityTypeId).then(res => {
            if (res.status == 200) {
              let result = JSON.parse(res.data)
              this.MeterFormData.MeterParamItem = result
              resolve()
            }
          })
        }
      })
    },
    //新增仪表
    addMeter() {
      this.MeterFormData = {
        MeterPropItem: [],
        MeterParamItem: [],
        EqMeter: [],
        // EnergyId: parseInt(this.$route.query.EnergyId),
        // EnergyAreaId: parseInt(this.$route.query.EnergyAreaId),
      }
      this.canEdit = true
    },
    //编辑仪表
    editMeter() {
      let obj = this.MeterList.find(a => {
        return a.MeterCode == this.parameterData.basics.code
      })
    },
    saveMeter() {
      if (!this.MeterFormData.MeterCode) {
        this.$message.warning(this.$t('UI.编号不能为空'))
        return
      }
      if (!this.MeterFormData.MeterName) {
        this.$message.warning(this.$t('UI.名称不能为空'))
        return
      }
      if (!this.MeterFormData.EnergyId) {
        this.$message.warning(this.$t('UI.介质不能为空'))
        return
      }
      if (!this.MeterFormData.DigitalEntityTypeId) {
        this.$message.warning(this.$t('UI.类型不能为空'))
        return
      }
      if (!this.MeterFormData.PhysicalModelType) {
        this.$message.warning(this.$t('UI.归属不能为空'))
        return
      }
      if (!this.MeterFormData.PhysicalModelId) {
        this.$message.warning(this.PhysicalModelIDLabel + this.$t('UI.不能为空'))
        return
      }

      var doc = this;
      var url = "/api/EnergyMgmt/CreateMeter"

      if (this.edit_loading) {
        return;
      }
      this.edit_loading = true;
      let MeterFormData = JSON.parse(JSON.stringify(this.MeterFormData))
      let arrParam = MeterFormData.MeterParamItem.filter(a => {
        return a.TagId
      })
      MeterFormData.DigitalEntityParamItem = arrParam
      MeterFormData.MeterSiteAsgmt = []
      MeterFormData.MeterAreaAsgmt = []
      MeterFormData.MeterCenterAsgmt = []

      if (this.MeterFormData.PhysicalModelType && this.MeterFormData.PhysicalModelId) {
        if (this.MeterFormData.PhysicalModelType == 1000) {
          MeterFormData.MeterSiteAsgmt = [{ SiteId: this.MeterFormData.PhysicalModelId }]
        }
        if (this.MeterFormData.PhysicalModelType == 1001) {
          MeterFormData.MeterAreaAsgmt = [{ AreaId: this.MeterFormData.PhysicalModelId }]
        }
        if (this.MeterFormData.PhysicalModelType == 1002) {
          MeterFormData.MeterCenterAsgmt = [{ WorkCenterId: this.MeterFormData.PhysicalModelId }]
        }
      }
      if (this.MeterFormData.ParentMeterId && this.MeterFormData.ParentMeterId) {
        MeterFormData.MeterHierarchyRelParentMeter = [{ ParentMeterId: this.MeterFormData.ParentMeterId }]
      } else {
        MeterFormData.MeterHierarchyRelParentMeter = []
      }
      if (this.MeterFormData.EnergyStageId) {
        MeterFormData.EnergyStageMeter = [{ EnergyStageId: this.MeterFormData.EnergyStageId }]
      } else {
        MeterFormData.EnergyStageMeter = []
      }
      if (this.MeterFormData.SupplierId) {
        MeterFormData.MeterToSupplier = [{
          SupplierId: this.MeterFormData.SupplierId,
        }]
      }
      MeterFormData.Memo = ""
      this.$http
        .post(url, JSON.stringify(MeterFormData))
        .then((res) => {
          this.edit_loading = false;
          if (res.status == 200) {
            doc.$message.success(doc.$t("UI.保存成功"));
            this.canEdit = false
            this.getMeterList().then(r => {
              this.changeShiTi(MeterFormData.MeterCode, this.shiTiList)

            })
          } else {
            doc.$message.error(this.resMessage(res));
          }
        })
        .catch(() => {
          this.edit_loading = false;
        });

    },
    cancelMeter() {
      this.canEdit = false
    },
    addEq() {
      this.MeterFormData.EqMeter.push({})
    },
    SelectEq(item) {
      if (item.EqId) {
        let obj = this.EqList.find(a => {
          return a.EqId == item.EqId
        })
        if (obj) {
          item.EqName = obj.EqName
          item.EqCode = obj.EqCode
        }
      }
    },
    //仪表属性
    getMeterPropItem(filterDigitalEntityTypeId) {
      return new Promise(resolve => {
        if (!filterDigitalEntityTypeId) {
          resolve([])
          return
        }
        var sortFilter = {
        };
        var filters = [];
        filters.push({
          FieldName: "DigitalEntityTypeId",
          FieldValues: [filterDigitalEntityTypeId],
          Operator: "Equals"
        });
        sortFilter.filterConditions = filters;
        this.$http.post("/api/EnergyMgmt/GetMeterProps?language=" + this.lang, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection;
            result.forEach(item => {
              item.DataSourceType = item.MeterPropTemplate ? item.MeterPropTemplate.DataSourceType : ""
              item.ValueType = item.MeterPropTemplate ? item.MeterPropTemplate.ValueType : ""
              item.IsKey = item.MeterPropTemplate ? item.MeterPropTemplate.IsKey : false
            })
            resolve(result)
          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
      })

    },
    //仪表参数
    getMeterParamItem(filterDigitalEntityTypeId) {
      return new Promise(resolve => {
        if (!filterDigitalEntityTypeId) {
          resolve([])
          return
        }
        var sortFilter = {
        };
        var filters = [];
        filters.push({
          FieldName: "DigitalEntityTypeId",
          FieldValues: [filterDigitalEntityTypeId],
          Operator: "Equals"
        });
        sortFilter.filterConditions = filters;
        this.$http.post("/api/EnergyMgmt/GetMeterParams?language=" + this.lang, JSON.stringify(sortFilter)).then(res => {
          if (res.status == 200) {
            let result = JSON.parse(res.data).Collection;
            result.forEach(item => {
              item.IsKey = item.MeterParamTemplate ? item.MeterParamTemplate.IsKey : false
            })
            resolve(result)

          } else {
            let str = this.resMessage(res);
            this.$message.error(str);
          }
        })
      })


    },
    //组态-参数-基础-选择流量计
    changeLiuLiangJi(id, list) {
      if (id) {
        let arr = list.filter(a => {
          return a.id == id
        })
        if (arr.length > 0) {
          this.parameterData.basics.name = arr[0].name
          this.parameterData.basics.code = arr[0].code
        }
      }
    },
    //组态-参数-状态-选择图片
    chooseStateImg(item0) {
      this.currentObject = item0
      this.currentBackImg2 = {}
      this.chooseImgVisible = true
    },
    submitChooseImage() {
      this.chooseImgVisible = false
      this.currentObject.imgUrl = this.currentBackImg2.imgIcon
    },
    //组态=参数-删除定义
    deleteDefine(index, list, type) {
      list.splice(index, 1)
      if (type == 'action') {
        this.changeActions()
      }
      if (type == 'LiquidMeter') {
        this.changeFormCompenent('defineList', this.formCompenent.defineList, 'LiquidMeter')
      }
    },
    // 几何图形-参数-添加背景颜色定义
    addDefineFormDefault() {
      if (!this.formDefault.back.defineList) {
        this.formDefault.back.defineList = []
      }
      for (let i = 0; i < this.formDefault.back.defineList.length; i++) {
        let item = this.formDefault.back.defineList[i]
        if (!item.operator || !item.value) {
          this.$message.warning(this.$t('UI.第') + (i + 1) + this.$t('UI.行还有未填写的定义'))
          return
        }
      }
      this.formDefault.back.defineList.push({
        operator: this.numberSymbolList[0].value,// ==
        value: "", // 1024
        fillColor: "#ffffff",//填充颜色
        borderColor: "#333333",//边框颜色
      })
    },
    //几何图形-参数-添加写值定义
    addDefineFormWriteValue() {

      if (!this.formDefault.writeValue.defineList) {
        this.formDefault.writeValue.defineList = []
      }
      for (let i = 0; i < this.formDefault.writeValue.defineList.length; i++) {
        let item = this.formDefault.writeValue.defineList[i]
        if (!item.operator || !item.value || !item.newValue) {
          this.$message.warning(this.$t('UI.第') + (i + 1) + this.$t('UI.行还有未填写的定义'))
          return
        }
      }
      this.formDefault.writeValue.defineList.push({
        operator: this.numberSymbolList[0].value,// ==
        value: "", // 1024
        newValue: ""
      })
    },
    //组态-参数-状态-添加定义
    addDefineStatus() {
      if (!this.parameterData.status.defineList) {
        this.parameterData.status.defineList = []
      }
      for (let i = 0; i < this.parameterData.status.defineList.length; i++) {
        let item = this.parameterData.status.defineList[i]
        if (!item.operator || !item.value || !item.type) {
          this.$message.warning(this.$t('UI.第') + (i + 1) + this.$t('UI.行还有未填写的定义'))
          return
        }
      }
      this.parameterData.status.defineList.push({
        operator: this.numberSymbolList[0].value,// ==
        value: "", // 1024
        type: "",//空闲
        imgUrl: ""
      })
    },
    //组态-液位-添加报警定义
    addDefineStatusLiquidMeter() {
      if (!this.formCompenent.defineList) {
        this.formCompenent.defineList = []
      }
      for (let i = 0; i < this.formCompenent.defineList.length; i++) {
        let item = this.formCompenent.defineList[i]
        if (!item.operator || !item.color || item.value == undefined) {
          this.$message.warning(this.$t('UI.第') + (i + 1) + this.$t('UI.行还有未填写的定义'))
          return
        }
      }
      this.formCompenent.defineList.push({
        operator: this.numberSymbolList[0].value,// ==
        value: undefined, // 1024
        color: "#409eff",//默认蓝色液位计
      })
      this.changeFormCompenent('defineList', this.formCompenent.defineList, 'LiquidMeter')
    },
    //组态-参数-模式-添加定义
    addDefineModes() {
      if (!this.parameterData.modes.defineList) {
        this.parameterData.modes.defineList = []
      }
      for (let i = 0; i < this.parameterData.modes.defineList.length; i++) {
        let item = this.parameterData.modes.defineList[i]
        if (!item.operator || !item.value || !item.type) {
          this.$message.warning(this.$t('UI.第') + (i + 1) + this.$t('UI.行还有未填写的定义'))
          return
        }
      }
      this.parameterData.modes.defineList.push({
        operator: this.numberSymbolList[0].value,// ==
        value: "", // 1024
        type: "",//空闲
      })
    },
    //组态-参数-模式-添加报警
    addDefineAlarms() {
      if (!this.parameterData.alarms) {
        this.parameterData.alarms = []
      }
      for (let i = 0; i < this.parameterData.alarms.length; i++) {
        let item = this.parameterData.alarms[i]
        if (!item.pointId || !item.value || !item.operator || !item.value || !item.name) {
          this.$message.warning(this.$t('UI.第') + (i + 1) + this.$t('UI.行还有未填写的内容'))
          return
        }
      }
      this.parameterData.alarms.push({
        pointId: "",
        name: "",
        operator: this.numberSymbolList[0].value,// ==
        value: "", // true
        checked: false,//选中
      })
    },
    //组态-参数-流量计-添加参数
    addDefineFlowBasics() {
      if (!this.parameterData.flowBasics) {
        this.parameterData.flowBasics = []
      }
      for (let i = 0; i < this.parameterData.flowBasics.length; i++) {
        let item = this.parameterData.flowBasics[i]
        if (!item.pointId || !item.labelName || !item.unitName) {
          this.$message.warning(this.$t('UI.第') + (i + 1) + this.$t('UI.行还有未填写的内容'))
          return
        }
      }
      this.parameterData.flowBasics.push({
        flowItemId: getRandomCode(),
        labelName: "",//名字，如瞬时流量
        unitName: "",//单位，如m
        pointId: "",
        groupItemName: "",//点位的TagFullName
        checked: false,//选中的会在组态呈现
      })
    },
    //组态-参数-流量计-修改名字
    changeInputFlowLabelName(flowBasics, item0) {
      let parentChildren = this.selectCell.parent.children.filter(a => {
        return a.shape != 'image'
      })
      parentChildren.forEach(item => {
        if (item.data.flowItemId == item0.flowItemId) {
          item.children[0].attr('text/text', item0.labelName)
        }
      })
    },
    //组态-参数-流量计-修改单位
    changeInputFlowUnitName(flowBasics, item0) {
      let parentChildren = this.selectCell.parent.children.filter(a => {
        return a.shape != 'image'
      })
      parentChildren.forEach(item => {
        if (item.data.flowItemId == item0.flowItemId) {
          item.children[2].attr('text/text', item0.unitName)
        }
      })

    },
    //组态-参数-流量计切换switch
    changeFlowSwitch(flowBasics, item0) {
      if (item0.checked && (!item0.pointId)) {
        this.$message.warning(this.$t('UI.请选择点位'))
        item0.checked = false
        return
      }
      if (item0.checked && (!item0.unitName)) {
        this.$message.warning(this.$t('UI.请填写单位'))
        item0.checked = false
        return
      }
      let parentChildrenAll = this.selectCell.parent.children.filter(a => {//包含清零按钮
        return a.shape != 'image'
      })
      let parentChildren = this.selectCell.parent.children.filter(a => {//不包含清零按钮
        return a.shape != 'image' && (a.label == this.$t('UI.瞬时流量') || a.label == this.$t('UI.累计流量'))
      })
      if (item0.checked) {//选中 
        let itemY = item0.labelName == this.$t('UI.瞬时流量') ? this.selectCell.position().y + this.selectCell.size().height + 6 : this.selectCell.position().y + this.selectCell.size().height + 4 + 32 * 1
        // let itemY = this.selectCell.parent.position().y + 60 + 32 * parentChildren.length//60是流量计图片的高度减去10
        // const parent1 = this.graph.addNode({//瞬时流量这一行的父级
        //   x: this.selectCell.parent.position().x,
        //   y: itemY,
        //   width: this.selectCell.parent.size().width,
        //   height: 25,
        //   zIndex: 3,
        //   data: { flowItemId: item0.flowItemId },
        //   attrs: {
        //     body: {
        //       fill: 'none',
        //       stroke: 'none'
        //     },
        //   },
        // })
        // const parent1_1 = this.graph.addNode({//瞬时流量
        //   x: this.selectCell.parent.position().x,
        //   y: itemY,
        //   width: 70,
        //   height: 25,
        //   zIndex: 3,
        //   data: { hiddenText: true },
        //   attrs: {
        //     text: {
        //       text: item0.labelName,
        //       fontSize: 16,
        //       fill: '#000'
        //     },
        //     body: {
        //       fill: 'none',
        //       stroke: 'none'
        //     },
        //   },
        // })

        const parent1_2 = this.graph.addNode({//流量输入框
          x: this.selectCell.position().x - (135 - this.selectCell.size().width) / 2,
          y: itemY,
          width: 80,
          height: 25,
          zIndex: 3,
          data: {
            hiddenText: true,
            labelName: item0.labelName,
            parameters: {
              hiddenParameters: true,//在组态呈现页面，点击不弹出框
              flowPoint: {//给输入框绑定点位
                pointId: item0.pointId,
                groupItemName: item0.groupItemName,//点位的TagFullName
              }
            }
          },
          attrs: {
            text: {
              text: item0.labelName,//输入框的值
              fontSize: 15,
              fill: '#F7F1F1'
            },
            body: {
              fill: '#5E83AB',
              stroke: '#324D6C'
            },
          },
        })
        let parent1_4;
        if (item0.labelName == this.$t('UI.累计流量')) {
          parent1_4 = this.graph.addNode({//清零
            x: this.selectCell.position().x - (135 - this.selectCell.size().width) / 2 + 84,
            y: this.selectCell.position().y + this.selectCell.size().height + 6,
            width: 50,
            height: 55,
            zIndex: 3,
            data: {
              hiddenText: true,
              labelName: this.$t('UI.清零'),
              parameters: {
                hiddenParameters: true,//在组态呈现页面，点击不弹出框
                flowClearBtn: true,//清零按钮

              }
            },
            attrs: {
              text: {
                text: this.$t('UI.清零'),//输入框的值
                fontSize: 14,
                fill: '#ffffff'
              },
              body: {
                fill: '#CB2020',
                stroke: '#CB2020'
              },
              rect: {
                fill: "#ffffff",
                stroke: "#333333"
              }
            },
          })
        }
        // const parent1_3 = this.graph.addNode({//瞬时流量单位
        //   x: this.selectCell.parent.position().x + 70 + 80 + 10,
        //   y: itemY,
        //   width: 40,
        //   height: 25,
        //   zIndex: 3,
        //   data: { hiddenText: true },
        //   attrs: {
        //     text: {
        //       text: item0.unitName,
        //       fontSize: 16,
        //       fill: '#000',
        //     },
        //     body: {
        //       fill: 'none',
        //       stroke: 'none'
        //     },
        //   },
        // })
        // parent1.addChild(parent1_1)
        // parent1.addChild(parent1_2)
        if (parent1_4) {
          this.selectCell.parent.addChild(parent1_4)

        }
        // parent1.addChild(parent1_3)
        // this.selectCell.parent.addChild(parent1)
        this.selectCell.parent.addChild(parent1_2)
      } else {//取消选中
        parentChildren.forEach((a, index) => {
          if (a.data.labelName == item0.labelName) {
            parentChildren.splice(index, 1)
            this.graph.removeNode(a.id)
          }
        })
        // this.$nextTick(function () {
        //   parentChildren.forEach((a, index) => {
        //     let itemY = this.selectCell.parent.position().y + 60 + 32 * index
        //     a.position(a.position().x, itemY)

        //   })
        // })
        //如果隐藏了累计流量，把清零按钮也去掉
        if (item0.labelName == this.$t('UI.累计流量')) {
          parentChildrenAll.forEach(a => {
            if (a.label == this.$t('UI.清零')) {
              this.graph.removeNode(a.id)
            }
          })
        }

      }
    },
    changeTank(TankId, TankList) {
      let obj = TankList.find(a => {
        return a.TankId == TankId
      })
      if (obj && this.selectCell.data && this.selectCell.data.attributes) {
        let attributes = JSON.parse(JSON.stringify(this.selectCell.data.attributes))
        attributes.TankId = TankId
        attributes.TankName = obj.TankName
        attributes.TankCode = obj.TankCode
        this.selectCell.setData({ attributes: attributes })
        this.form.TankCode = obj.TankCode
        this.form.TankName = obj.TankName
        let children = this.selectCell.children
        if (children && children.length > 0) {
          children.forEach(item => {
            if (item.shape == 'rect') {
              let attributes1 = JSON.parse(JSON.stringify(item.data.attributes))
              attributes1.TankId = TankId
              attributes1.TankName = obj.TankName
              attributes1.TankCode = obj.TankCode
              if (!attributes1.isChuGuanText) {
                item.attr('text/text', obj.TankCode)
              }
              item.setData({ attributes: attributes1 })
            }
          })
        }
      }
    },

    changeTankSwitch(item0) {
      if (!this.selectCell.children) {
        return
      }
      let parentChildren = this.selectCell.children.filter(a => {
        return a.shape.indexOf('vue-shape') < 0 && a.shape != 'image'
      })

      let len = parentChildren.length - 1 >= 0 ? parentChildren.length - 1 : 0
      if (item0.checked) {//选中
        let num = 0
        this.form.TankDAQTagItems.forEach(a => {
          if (a.checked) {
            num = num + 1
          }
        })
        if (num > 3) {
          this.$message.warning(this.$t('UI.最多选择3个显示'))
          item0.checked = false
          return
        }
        let itemY = this.selectCell.position().y + 7 + 21 + (21 + 5) * len + 7 //21是文本框的高度
        const parent1 = this.graph.addNode({
          x: this.selectCell.position().x + 15,
          y: itemY,
          data: { attributes: { TankId: this.form.TankId, TankName: this.form.TankName, TankCode: this.form.TankCode, ParamTypeName: item0.ParamTypeName, TankParamId: item0.TankParamId, TankParamCode: item0.TankParamCode, isChuGuanText: true } },//ParamTypeName放属性的名字
          shape: 'rect',
          zIndex: 5,
          width: 68,
          height: 21,
          attrs: {
            text: {
              text: item0.ParamTypeName,
              fontSize: 12,
              fill: '#333'
            },
            body: {
              fill: '#fff',
              stroke: '#333'
            }
          },
        })
        this.selectCell.addChild(parent1)
      } else {//取消选中
        parentChildren.forEach((a, index) => {
          if (a.data.attributes && a.data.attributes.ParamTypeName == item0.ParamTypeName) {
            parentChildren.splice(index, 1)
            this.graph.removeNode(a.id)
          }
        })
        this.$nextTick(function () {
          parentChildren.forEach((a, index) => {
            if (index != 0) {
              let itemY = this.selectCell.position().y + 7 + 21 + (21 + 5) * (index - 1) + 7
              a.position(a.position().x, itemY)
            }
          })
        })
      }
    },
    //组态-参数-模式-添加信息统计
    addDefineInfoStatistics() {
      if (!this.parameterData.infoStatistics) {
        this.parameterData.infoStatistics = []
      }
      for (let i = 0; i < this.parameterData.infoStatistics.length; i++) {
        let item = this.parameterData.infoStatistics[i]
        if (!item.pointId) {
          this.$message.warning(this.$t('UI.第') + (i + 1) + this.$t('UI.行请选择点位'))
          return
        }
      }
      this.parameterData.infoStatistics.push({
        pointId: "",
        name: "",
        unit: "",// ==
      })
    },
    //添加动作
    addAction() {
      this.actionList.push({ name: "", interactive: 2 })
    },
    // 删除节点
    handlerDel() {
      this.$confirm(this.$t('UI.确定删除选中对象吗?'), this.$t('UI.提示'), {
        confirmButtonText: this.$t('UI.确定'),
        cancelButtonText: this.$t('UI.取消'),
        type: 'warning'
      }).then(() => {
        if (this.editTitle == this.$t('UI.编辑连线')) {
          this.changeEdgeTools(false)
        }
        const cells = this.graph.getSelectedCells()
        if (cells.length) {
          this.graph.removeCells(cells)
          this.form = {}
          this.editDrawer = false
          this.clickBlank = true
          this.selectCell = ""
          // this.$message({ type: 'success', message: '删除成功!' })
        }
      }).catch(() => { })
    },
    // 保存数据
    handlerSend(type) {
      // this.$emit('finish', JSON.stringify(tempGroupJson))
      let data = this.getResult(type)
      if (data.cells && data.cells.length == 0 && type == "click") {//偶发现象突然全部清空画布内容?
        this.$message.warning(this.$t('UI.画布内容不能为空'))
        return
      }
      if (this.formData.FrameId) {
        this.isSaving = 1
        this.formData.Content = JSON.stringify(data)
        this.$http.post("/api/Scada/UpdateFrame", JSON.stringify(this.formData)).then(res => {
          if (res.status == 200) {
            // this.lastUpdateTime = this.$moment().format("YYYY-MM-DD HH:mm:ss")
            this.isSaving = 2
            if (type == 'click') {
              this.$message.success(this.$t('UI.保存成功'));
            }
          } else {
            this.isSaving = 3
            if (type == 'click') {
              this.$message.error(this.resMessage(res));
            }
          }
        });
      }
    },
    //运行
    toRun() {
      window.open("/#/EnergyScadaView?id=" + this.FrameId)
      // this.$router.push({ path: '/EnergyScadaView', query: { id: this.FrameId } })
    },
    getResult(type) {

      if (type == 'click') {
        let Edges = this.graph.getEdges()
        Edges.forEach(e => {
          e.removeTools()
        })
      }
      const { cells: jsonArr } = this.graph.toJSON()
      const tempGroupJson = jsonArr.map(item => {
        if (item.shape == "html") {//绘制html类型的节点
          let html = item.html().innerHTML
          item.showHtml = html
        }
        if (type == 'click' && item.shape.indexOf("edge") > -1) {
          // if (this.selectCell && this.selectCell.target && !this.selectCell.target.cell) {
          //   this.selectCell.removeTools()
          //   // this.selectCell = ''
          // }
          // delete item.tools //保存的时候删除工具

        }
        // delete item.ports
        return item
      })
      let allJson = {
        graphBackground: this.graphBackgroundOption,
        graphPage: {
          pageWidth: this.formPage.pageWidth,
          pageHeight: this.formPage.pageHeight,
        },
        cells: tempGroupJson
      }

      console.log(allJson)
      return allJson
    },
    //导出图片
    handlerToPng() {
      this.graph.toPNG((dataUri) => {
        // 下载
        DataUri.downloadDataUri(dataUri, 'chart.png')
      })
    },
    //撤销操作
    handlerHistoryUndo() {
      this.graph.undo()
    },
    //取消撤销
    handlerHistoryRedo() {
      this.graph.redo() //取消撤销
    },
    toBack() {
      // let PageIndex = this.$route.query.PageIndex ? this.$route.query.PageIndex : 1
      // this.$router.push({ name: 'EnergyScada', params: { PageIndex: PageIndex } })
      this.$emit("changeType")
    }
  }
}
</script>
<style >
@keyframes ant-line {
  to {
    stroke-dashoffset: -1000;
  }
}
.popper-menu {
  width: 240px;
  box-sizing: border-box;
  transform: translate(100px, -4px);
}
.popper-item-more {
  color: #a9afb8;
}
.popper-menu li {
  justify-content: space-between;
  padding-left: 40px !important;
  padding-right: 28px !important;
}
.popper-menu .el-popper__arrow {
  display: none;
}
</style>
<style scoped>
.reference >>> .el-table__header .el-checkbox {
  display: none;
}
.labelno >>> .el-select {
  width: 100%;
}
</style>
<style lang="scss" scoped="scoped">
div::-webkit-scrollbar {
  /*滚动条整体样式*/
  width: 11px; /*高宽分别对应横竖滚动条的尺寸*/
  height: 11px;
  background: rgba(255, 255, 255, 1);
}
div::-webkit-scrollbar-thumb {
  /*滚动条里面小方块*/
  background: rgba(209, 209, 209, 0.8);
}
div::-webkit-scrollbar-thumb:hover {
  /*滚动条里面小方块*/
  background: rgba(14, 13, 13, 0.2);
}
.left-detail-container::-webkit-scrollbar,
.edit-detail-item-container-in::-webkit-scrollbar,
.edit-form-item-container::-webkit-scrollbar,
.edit-detail-item-container::-webkit-scrollbar,
.meter-container::-webkit-scrollbar {
  width: 0;
  height: 0;
}
.meter-container {
  position: absolute;
  left: 5px;
  right: 8px;
  top: 16px;
  bottom: 60px;
  overflow: auto;
}
.all {
  position: relative;
  overflow: hidden;
  width: 100%;
  height: 100%;
}
#contextMenu {
  position: fixed;
  z-index: 1;
  width: 180px;
  display: none;
  ::v-deep .el-menu-item {
    padding-left: 0;
    padding-right: 0;
  }
}
.contextMenu-do {
  font-size: 14px;
  display: inline-block;
  width: 100%;
  padding: 0 15px;
  box-sizing: border-box;
}
.header-container {
  position: relative;
  width: 100%;
  height: 72px;
  background-color: #fff;
  border-bottom: 1px solid #f0f2f5;
  box-sizing: border-box;
  font-size: 16px;
  color: #666666;
  text-align: center;
  line-height: 72px;
  .logo-left {
    position: absolute;
    left: 0;
    // width: 260px;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    img {
      // height: 36px;
    }
  }
  .logo-right {
    position: absolute;
    right: 36px;
    top: 0;
    height: 100%;
    display: flex;
    align-items: center;
    img {
      height: 26px;
    }
  }
}
.menu-down-container {
  position: absolute;
  left: 300px;
  height: 100%;
  top: 0;
  display: flex;
  align-items: center;
  .menu-down {
    position: relative;
    float: left;
    line-height: 12px;
    cursor: pointer;
    margin-right: 10px;
    border-radius: 4px;
    font-size: 13px;
    &:hover {
      background-color: #e8e8e8;
    }
    ::v-deep .el-dropdown-link {
      padding: 6px 10px;
    }
  }
}
.header-icons {
  float: right;
  font-size: 20px;
  line-height: 46px;
  margin-right: 36px;
  color: #333333;
  cursor: pointer;
}
.content-container {
  position: relative;
  width: 100%;
  height: calc(100% - 31px);
  background-color: #fff;
  display: flex;
}
.left-container {
  position: relative;
  width: 45px;
  height: 100%;
  background-color: #f0f0f1;
}
.left-item {
  position: relative;
  width: 100%;
  height: 75px;
  text-align: center;
  font-size: 12px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  color: #333;
  .ztIconfont {
    margin-top: 18px;
  }
  .left-item-name {
    width: 100%;
    margin-bottom: 18px;
  }
}
.left-item-checked {
  background-color: var(--color-theme1);
  color: #fff;
}
.left-more-container {
  position: relative;
  width: 240px;
  height: 100%;
  background-color: #f9f9fa;
  .left-search {
    position: relative;
    width: 208px;
    height: 30px;
    margin: 8px auto;
    &:before {
      position: absolute;
      content: "";
      width: 1px;
      height: 10px;
      right: 40px;
      top: 9px;
      background-color: #d6d6d6;
      z-index: 1;
    }
    &:after {
      position: absolute;
      content: "";
      width: 100%;
      height: 1px;
      right: 16px;
      left: -16px;
      bottom: -8px;
      background-color: #f0f2f5;
      z-index: 1;
    }
    .left-search-icon {
      position: absolute;
      right: 12px;
      top: 6px;
      color: var(--color-theme1);
      cursor: pointer;
    }
    ::v-deep .el-input {
      --el-input-border-color: #d6d6d6;
      .el-input__wrapper {
        padding-right: 50px;
      }
    }
  }
  .left-detail-container {
    position: relative;
    width: 201px;
    height: calc(100% - 46px);
    margin: auto;
    overflow: auto;
    .left-detail-item {
      padding-top: 16px;
    }
    .left-detail-head {
      font-size: 14px;
      color: #4d4e5d;
      line-height: 16px;
      padding-bottom: 10px;
      cursor: pointer;
    }
    .left-detail-icon {
      position: absolute;
      right: 0;
    }
    .left-detail-item-container {
      position: relative;
      clear: both;
      transition: all ease-out 0.1s;
      overflow: hidden;
    }
    .left-detail-item-img {
      cursor: pointer;
      float: left;
      width: 67px;
      height: 89px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      img {
        width: 50px;
        height: 50px;
      }
    }
    .left-detail-item-img-name {
      height: 20px;
      color: #666666;
      line-height: 20px;
      width: 100%;
      text-align: center;
      font-size: 12px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .left-detail-item-chanpin {
      cursor: pointer;
      .left-detail-item-img-name {
        height: 26px;
        line-height: 26px;
        text-align: left;
        padding-left: 20px;
        box-sizing: border-box;
      }
    }
  }
}
.left-img-popover {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 190px;
  flex-wrap: wrap;
  div {
    width: 100%;
    text-align: center;
  }
}
.right-container {
  position: relative;
  width: calc(100% - 45px - 240px);
  height: 100%;
  background-color: #fff;
}
.right-header-container {
  position: relative;
  width: 100%;
  height: 46px;
  border-bottom: 1px solid #dfe3e8;
  box-sizing: border-box;
}
.right-content-container {
  position: relative;
  width: 100%;
  height: 100%;
  background: #f2f3f5;
  display: flex;
}
.right-bottom-container {
  position: absolute;
  bottom: 0;
  width: 100%;
  height: 32px;
  border-top: 1px solid #dfe3e8;
  box-sizing: border-box;
  display: flex;
  align-items: center;
}
.antv-wrapper {
  width: calc(100% - 280px);
  max-height: 100%;
  background: #b3b5c1;
  position: relative;
  overflow: auto;
  .antv-container {
    position: relative;
    background: #b3b5c1;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .antv-page {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    transform-origin: center center;
    background: #fff;
    box-shadow: 2px 2px 10px rgba(0, 0, 0, 0.1),
      -2px -2px 10px rgba(0, 0, 0, 0.1);
  }
  .wrapper-canvas {
    position: relative;
    background: #fff;
  }
}
.edit-container {
  position: relative;
  width: 280px;
  height: 100%;
  background-color: #fff;
  border-left: 1px solid #dfe3e8;
  .edit-detail-item-container {
    position: absolute;
    top: 39px;
    bottom: 32px;
    width: 100%;
    left: 0;
    overflow: auto;
  }
  .edit-detail-item-container-in {
    position: absolute;
    bottom: 0;
    width: 100%;
    left: 0;
    overflow: auto;
  }
  .edit-detail-item {
    position: relative;
    // height: 100%;
    padding: 16px 5px 12px 8px;
    box-sizing: border-box;
    &:after {
      position: absolute;
      content: "";
      height: 1px;
      left: 21px;
      right: 21px;
      bottom: 0px;
      background: #dfe3e8;
    }
  }
  .edit-detail-item-container .edit-detail-item:nth-last-child(1) {
    &:after {
      display: none;
    }
  }

  .edit-header {
    position: relative;
    width: 100%;
    height: 39px;
    border-bottom: 1px solid #dfe3e8;
    display: flex;
    align-items: center;
    justify-content: left;
    box-sizing: border-box;
  }
  .edit-header-item {
    position: relative;
    cursor: pointer;
    font-size: 12px;
    color: #333333;
    padding: 11px 16px;
  }
  .edit-header-item-current:after {
    position: absolute;
    content: "";
    width: 100%;
    height: 3px;
    background-color: var(--color-theme1);
    left: 0;
    bottom: 0;
  }
  .edit-detail-head {
    font-size: 12px;
    color: #4d4e5d;
    line-height: 25px;
    cursor: pointer;
    padding-left: 30px;
  }
  .edit-detail-head-icon {
    position: absolute;
    left: 16px;
    margin-top: 4px;
  }
  .edit-form-item-container {
    position: relative;
    width: 100%;
    max-height: 100%;
    overflow: auto;
    transition: all ease-out 0s;
  }
  .edit-form-item-container-in {
    position: relative;
    padding-bottom: 10px;
    &:after {
      position: absolute;
      content: "";
      height: 1px;
      left: 0px;
      right: 0px;
      bottom: 5px;
      background: #dfe3e8;
    }
  }
  .edit-add-btn {
    width: 234px;
    height: 24px;
    line-height: 24px;
    text-align: center;
    background-color: var(--color-theme1);
    color: #fff;
    cursor: pointer;
    font-size: 12px;
    border-radius: 12px;
    margin: auto;
    margin-top: 8px;
  }
  .edit-form-item {
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    align-items: center;
    margin-bottom: 5px;
    ::v-deep .el-select .el-input .el-select__caret.el-icon {
      line-height: 24px;
      padding-right: 2px;
      padding-top: 2px;
    }
    ::v-deep .el-switch.is-checked .el-switch__core {
      background-color: #f5b191;
      border-color: #f5b191;
    }
    ::v-deep .el-button--small {
      height: 24px;
      min-height: 24px;
      padding: 7px 7px;
    }
    ::v-deep .el-radio-group {
      display: flex;
    }
    ::v-deep .el-radio__label {
      font-size: 12px;
      color: #999999;
    }
    ::v-deep .el-radio {
      margin-right: 9px;
    }
    ::v-deep .el-select .el-input .el-select__caret {
      width: 8px;
    }
    .zt-icon-gengduo {
      color: #999999;
      cursor: pointer;
    }
    .label-style {
      display: flex;
      width: 100%;
      font-size: 12px;
      color: #999999;
      justify-content: space-between;
      padding: 0 10px 6px 10px;
      border-bottom: 1px solid #ededed;
      ::v-deep .el-color-picker__trigger {
        height: 24px;
        width: 24px;
      }
    }
    .zt-icon-jian1 {
      margin-left: 30px;
    }
  }

  .zt-icon-jian1 {
    color: var(--color-theme1);
    cursor: pointer;
    &:hover {
      color: #fb7373;
    }
  }
  .edit-form-item-more {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    justify-content: left;
    margin-top: 6px;
    .edit-form-item-more-text {
      width: 100%;
      font-size: 12px;
      color: #999999;
      margin-top: 6px;
    }

    &::v-deep .el-input__wrapper {
      height: 24px !important;
      line-height: 24px !important;
      border-radius: 3px;
    }
    .edit-form-value {
      width: 100%;
      height: 24px;
      margin-right: 0;
    }
  }
  .edit-form-item-more-dots {
    position: absolute;
    right: 0;
  }
  .edit-form-label {
    width: 60px;
    font-size: 12px;
    color: #999999;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
    ::v-deep .el-form-item__label {
      font-size: 12px;
      color: #999999;
    }
  }
  .edit-form-label-page {
    color: #333;
  }
  .edit-form-value {
    position: relative;
    width: calc(100% - 70px);
    margin-right: 10px;
    height: 24px;

    ::v-deep .el-input-number--small {
      width: 100%;
    }

    ::v-deep .el-select,
    ::v-deep .el-input {
      width: 100%;
    }
    ::v-deep .el-input-number.is-without-controls .el-input__wrapper {
      padding-right: 30px;
      box-sizing: border-box;
    }
    ::v-deep .inputnumber-no-px.is-without-controls .el-input__wrapper {
      //不带单位的数字框
      padding-right: 15px;
    }
    ::v-deep .el-color-picker {
      float: right;
    }
    ::v-deep .el-color-picker--small .el-color-picker__trigger {
      height: 24px;
      width: 24px;
      border: 1px solid #bfbfbf;
      border-radius: 2px;
    }
    ::v-deep .el-input__inner:not(.multi-select .el-input__inner) {
      height: 24px !important;
    }
    ::v-deep .el-input-number__decrease,
    ::v-deep .el-input-number__increase {
      height: 22px;
      line-height: 22px;
    }
  }
  .edit-form-value-line {
    ::v-deep .el-input-number.is-without-controls .el-input__wrapper {
      padding-right: 10px;
      padding-left: 10px;
      box-sizing: border-box;
    }
  }
  .edit-form-value ::v-deep .el-input__wrapper {
    height: 24px !important;
    line-height: 24px !important;
    border-radius: 3px;
  }
  .edit-form-value-suffix {
    position: absolute;
    right: 11px;
    line-height: 24px;
    top: 0;
    font-size: 12px;
    color: #999999;
  }
}
.parameterRadioGroup {
  display: block;
  ::v-deep .el-radio__label {
    display: none;
  }
}
.redstar {
  color: red;
  margin-left: 4px;
}
::v-deep .inputRed {
  --el-input-border-color: #ff0000;
}
::v-deep .inputRed .is-focus {
  box-shadow: 0 0 0 1px #ff0000 inset !important;
}

::v-deep .formRed:before {
  position: absolute;
  content: var(--form-red-msg);
  bottom: -12px;
  left: 62px;
  color: #ff0000;
  font-size: 12px;
  z-index: 1;
  background: #ececec;
  width: 202px;
  line-height: 28px;
}

::v-deep .inputRed:after {
  position: absolute;
  content: var(--form-red-msg);
  bottom: -28px;
  left: 0;
  color: #ff0000;
  font-size: 12px;
  z-index: 1;
  background: #ececec;
  width: 100%;
}
::v-deep .inputRedTop:after {
  top: -28px;
  bottom: auto;
}
::v-deep .inputRedNo:after {
  display: none;
}
.toogle-edit {
  z-index: 1;
  cursor: pointer;
  position: absolute;
  display: flex;
  justify-content: center;
  align-items: center;
  left: -26px;
  bottom: 30px;
  width: 24px;
  height: 32px;
  padding: 0;
  border-radius: 4px 0 0 4px;
  visibility: visible;
  background: #fafbfc;
  border-color: #e0e0e0;
  transition: opacity 0.3s;
  border: 1px solid #dfe3e8;
}
.antv-content {
  background: #fff;
  display: flex;
  overflow: hidden;
  position: relative;
  width: 100%;
  height: 100%;
  .antv-menu {
    width: 200px;
    border-right: 1px solid #d5d5d5;
    padding: 10px;
    overflow: auto;
    max-height: 100%;
    box-sizing: border-box;
    h3 {
      padding: 10px;
    }
    li {
      padding: 10px;
      border-radius: 8px;
      border: 1px solid #555;
      background: #fff;
      margin: 5px 10px;
      font-size: 12px;
      display: flex;
      align-items: center;
      cursor: pointer;
      transition: all 0.5s ease;
      &:hover {
        box-shadow: 0 0 5px rgba($color: #000000, $alpha: 0.3);
      }
      i {
        font-size: 18px;
        margin-right: 10px;
      }
      strong {
        flex: 1;
      }
    }
  }
}
.wrapper-tips {
  padding: 10px;
  display: flex;
  align-items: center;
  position: absolute;
  top: 0;
  left: 0;
  .wrapper-tips-item {
    display: flex;
    align-items: center;
    margin-right: 10px;
    span {
      padding-left: 10px;
      font-size: 12px;
    }
  }
}
i.icon-oval {
  display: inline-block;
  width: 16px;
  height: 10px;
  border-radius: 10px;
  border: 2px solid #555;
}
i.icon-square {
  display: inline-block;
  width: 16px;
  height: 10px;
  border: 2px solid #555;
}
i.icon-ysquare {
  display: inline-block;
  width: 16px;
  height: 10px;
  border-radius: 4px;
  border: 2px solid #555;
}
i.icon-rhombus {
  display: inline-block;
  width: 10px;
  height: 10px;
  border: 2px solid #555;
  transform: rotate(45deg);
}
i.icon-rhomboid {
  display: inline-block;
  width: 10px;
  height: 10px;
  border: 2px solid #555;
  transform: skew(-30deg);
}
i.icon-circle {
  display: inline-block;
  width: 16px;
  height: 16px;
  border-radius: 16px;
  border: 2px solid #555;
}
.edit-main {
  position: absolute;
  right: 0;
  top: 0;
  height: 100%;
  width: 280px;
  border-left: 1px solid #f2f2f2;
  box-shadow: 0 -10px 10px rgba($color: #000000, $alpha: 0.3);
  padding: 20px;
  background: #fff;
  box-sizing: border-box;
  .edit-main-title {
    display: flex;
    justify-content: space-between;
    align-items: center;
    h3 {
      flex: 1;
    }
    i {
      cursor: pointer;
      font-size: 20px;
      opacity: 0.7;
      &:hover {
        opacity: 1;
      }
    }
  }

  .form-main {
    padding: 20px 0;
  }
  .edit-btn {
  }
  .see-box {
    padding: 20px;
    background: #f2f2f2;
    h5 {
      padding-bottom: 10px;
    }
    .see-item {
      padding: 10px 30px;
      border: 2px solid #999;
      text-align: center;
    }
  }
}
.wrapper-btn {
  text-align: center;
  padding: 20px;
  button {
    width: 100%;
  }
}

.edit-form-item-more-action {
  line-height: 30px;
  color: #666;
  font-size: 12px;
  padding: 0 4px;
  cursor: pointer;
  .ztIconfont {
    color: #666;
    font-size: 16px;
    cursor: pointer;
    &:hover {
      background: #f0f0f0;
    }
  }
  .zt-icon-tupian {
    // margin-right: 25px;
    position: relative;
    // &:after {
    //   position: absolute;
    //   content: "";
    //   width: 1px;
    //   top: 0;
    //   bottom: 0;
    //   right: -12px;
    //   background: #dcd7d7;
    // }
  }
}

.chooseImgItem {
  width: 100px;
  height: 100px;
  margin: 5px;
  border: 1px solid #e8e8e8;
  padding: 10px;
  box-sizing: border-box;
  border-radius: 4px;
  cursor: pointer;
}
.chooseImgItemChecked {
  border: 2px solid var(--color-theme2);
}
</style>

<style lang="less" >
.number-input {
  .el-input__inner {
    background-color: #ededed;
  }
}
.antv-progress-out {
  position: relative;
  border-radius: 5px;
  .antv-progress-in {
    position: absolute;
    left: 0;
    top: 0;
    border-radius: 5px;
  }
}
.page-back-image-container {
  position: relative;
  width: 225px;
  height: 110px;
  display: flex;
  justify-content: space-around;
  .page-back-image-left {
    width: 80px;
    height: 100%;
    .page-back-image-left-img-container {
      position: relative;
      width: 80px;
      height: 80px;
      background-color: #ececec;
      background-position: center;
      background-repeat: no-repeat;
      background-size: contain;
      display: flex;
      justify-content: center;
      align-items: center;
    }
    .page-back-image-left-btns {
      position: relative;
      width: 100%;
      display: flex;
      justify-content: space-around;
    }
    .page-back-image-left-btn {
      font-size: 12px;
      color: #176bff;
      margin-top: 8px;
      margin-bottom: 4px;
      cursor: pointer;
      text-decoration: underline;
    }
  }
  .page-back-image-right {
    width: 110px;
    height: 100%;
  }
}
.el-upload-file-container-checked {
  border: 2px solid var(--color-theme2);
  border-radius: 4px;
}
.el-upload-file-container {
  border: 1px solid #d1d0d0;
  border-radius: 4px;
}
.img-close {
  color: var(--color-theme2);
  right: 0px;
  top: 0px;
}
.route-item {
  position: relative;
  height: 26px;
  line-height: 26px;
  text-align: left;
  padding-left: 44px;
  box-sizing: border-box;
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
}
.route-item-checked {
  // background-color: #f1f1f1;
}
.route-item i {
  position: absolute;
  left: 22px;
  display: none;
}
.route-item:hover i {
  display: block;
}
.route-item-btn {
  position: absolute;
  right: 6px;
  // font-size: 11px;
  color: #666;
  // text-decoration: underline;
}
.route-item-btn:hover {
  color: #333;
}
.route-item-name {
  display: inline-block;
  width: 100%;
  // width: calc(100% - 46px);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.el-upload-list--picture-card .el-upload-list__item {
  padding: 10px;
  border: none;
}
.el-upload--picture-card {
  width: calc(var(--el-upload-picture-card-size) - 20px);
  height: calc(var(--el-upload-picture-card-size) - 20px);
  margin-top: 10px;
}
.x6-widget-selection-box {
  box-shadow: none;
  // box-sizing: border-box !important;
  // border: none;
}
</style>
