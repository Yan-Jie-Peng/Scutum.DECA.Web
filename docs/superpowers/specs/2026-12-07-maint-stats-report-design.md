# 维保统计报表 — 设计说明

**日期：** 2026-12-07  
**状态：** 已确认  
**范围：** 设备报表分析下新增「维保统计」页；后端聚合接口 + 前端看板

## 背景与目标

参考维保统计看板原型，在本项目落地一页报表。只做图中红框模块，中间趋势改为点检次数与合格率（双轴图）。对齐现有点检单 / 保养单 / 维修申请·维修单数据模型。

## 决策摘要

| 项 | 决策 |
|----|------|
| 菜单位置 | 设备报表分析 → 维保统计 |
| 路由 | `/MaintStats`（或等价），标题 `UI.维保统计` |
| 筛选 | 时间范围、车间(Area)、设备分类、设备 |
| KPI 环比 | 一期不做 |
| 维修及时 SLA | 固定 24 小时（申请 `CreatedAt` → 维修单 `CompletedAt`） |
| 趋势 | 仅点检（次数柱 + 合格率线） |
| 再报修快捷 | 不做 7/30/90；时间跟顶栏筛选 |
| 中间甜甜圈 / 故障饼图 | 不做 |

## 布局

1. `SearchToolbar`：时间范围、车间、设备分类、设备 + 查询 / 重置  
2. KPI 五卡：点检完成率 | 保养完成率 | 维修及时率 | 点检合格率 | 设备故障次数  
3. 通栏：点检趋势分析（ECharts 双轴：左次数柱、右合格率线）  
4. 下排：左「同类故障再报修率」| 右「机台故障排行」TOP10  

## 公共筛选与设备范围

- `BeginDate` / `EndDate`（必填）  
- 可选：`AreaId`、`EqClassId`、`EqId`  
- 设备归属：`Eq` → `EqUnitAsgmt` → `WorkUnit` → `WorkCenter.AreaId`；分类用 `Eq.EqClassId`  
- 列表全量：接口不分页时不传 `pageCondition`，禁止超大 `PageSize`

## 指标口径

### 1. 点检完成率

- 表：`EqInspOrder`  
- 应做：`PlanDate` ∈ [Begin, End]  
- 已完成：`EqInspOrderStatus = 400`（已审核）  
- **完成率 = 已完成数 / 应做数 × 100%**（应做为 0 则 0）

### 2. 保养完成率

- 表：`EqMaintOrder`  
- 口径同点检（`PlanDate` + `EqMaintOrderStatus = 400`）

### 3. 维修及时率

- 表：`EqRepairReq` + `EqRepairOrder`  
- 样本：区间内已结案申请（`EqRepairReqStatus = 300`），且能关联到有 `CompletedAt` 的维修单  
- 耗时：`EqRepairOrder.CompletedAt − EqRepairReq.CreatedAt`  
- **及时：耗时 ≤ 24 小时**  
- **及时率 = 及时数 / 样本数 × 100%**

### 4. 点检合格率

- 表：`EqInspOrder` + `EqInspDetail`  
- 仅统计已完成点检单（`Status = 400`）  
- 单合格：该单全部明细 `EqInspResult = 1`（无 `-1`）  
- **合格率 = 合格单数 / 已完成单数 × 100%**

### 5. 设备故障次数

- 表：`EqRepairReq`  
- **次数 = `CreatedAt` ∈ 区间的申请条数**

### 6. 点检趋势

- 按自然日聚合  
- 归日：优先 `ReviewedAt` 的日期，否则 `PlanDate`  
- **点检次数**：当日已完成单数  
- **合格率**：当日合格单数 / 当日已完成单数（同 §4）  
- 左轴次数柱、右轴合格率线（0~100%）

### 7. 同类故障再报修率

- 表：`EqRepairReq`（`EqId` + `EqFailureId` → `EqFailure.EqFailureName`）  
- 时间：顶栏 `BeginDate`～`EndDate`（按申请 `CreatedAt`）  
- **故障次数**：按 `EqFailureId` 分组计数  
- **再报修次数**：同一 `EqId` + 同一 `EqFailureId`，在前一次结案（`Status=300` 的申请对应结案时间，取关联维修单 `ClosedAt`/`CompletedAt`，否则该申请 `ApprovedAt`/`CreatedAt`）之后、且仍在筛选窗内又产生新申请，计 1 次再报  
- **再报率 = 再报修次数 / 故障次数 × 100%**  
- 输出列：故障类型、故障次数、再报修次数、再报率；按故障次数 DESC

### 8. 机台故障排行

- 表：`EqRepairReq` + `Eq` + `EqRepairOrder`  
- **故障次数**：按 `EqId` 计申请数（`CreatedAt` ∈ 区间）  
- **故障停机时长（h）**：`SUM(CompletedAt − StartedAt)`，缺一端则该段不计  
- **设备故障率**：停机时长 / 区间日历小时数（`(End−Begin+1天)` 的小时）  
- 按故障次数 DESC，取 TOP 10  
- 输出列：排名、设备名称、故障次数、故障停机时长、设备故障率

## 后端接口（建议）

挂在 `PerfAnalysis`（或设备报表服务），四个只读接口：

| 接口 | 用途 |
|------|------|
| `GetMaintStatsSummary` | KPI 五卡 |
| `GetInspTrend` | 点检日趋势 |
| `GetFailureRerepairList` | 再报修表（全量，不传 pageCondition） |
| `GetEqFailureRankList` | 机台排行 TOP10（全量） |

请求统一：`filterConditions` 带 `BeginDate`/`EndDate`/`AreaId`/`EqClassId`/`EqId`。

## 前端

- 新页：`src/page/MES/EquipmentManagement/Report/MaintStats.vue`  
- 路由 + i18n + ACL seed（参考 `15-eq-report-analysis-nav.sql` 增一条）  
- 图表：ECharts（与开动率/报警页一致）  
- 样式：卡片 KPI + 白底区块，对齐设备报表现有视觉

## 不做

- KPI 较上期环比  
- 维保任务执行甜甜圈、故障类型饼图  
- 保养/维修趋势 Tab  
- 再报修 7/30/90 快捷切换  
- 可配置 SLA、列设置、导出（一期）

## 开放风险（实现时注意）

- 点检/保养「完成」是否仅 `400`：按本设计用已审核；若现场把「提交 300」也算完成，再改枚举集合  
- 再报修「结案时间」字段取舍见 §7；无结案时间的历史单不参与再报判定链  
- 故障率分母用日历小时，与 SEMI 故障态时长不同；一期接受此简化  
