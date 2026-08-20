const STORAGE_KEY = 'qa_exchange_store_v3'

function nowStr() {
  const d = new Date()
  const p = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

function uid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

function seedStore() {
  const q1 = uid()
  const q2 = uid()
  const q3 = uid()
  const q4 = uid()
  const userA = { Id: 'demo-1', Name: '张三' }
  const userB = { Id: 'demo-2', Name: '李四' }
  return {
    questions: [
      {
        Id: q4,
        Content:
          '今天白班包装工序连续出现标签打印错位，想请教一下大家有没有更好的排查步骤。\n' +
          '现象：同一批次里大约有 15% 的标签偏上约 2～3mm，扫码偶尔失败。\n' +
          '已尝试：更换碳带、清洁打印头、重新校准标签间隙，暂时好转后又复发。\n' +
          '环境：车间温度偏高，打印任务是连续大批量下发。\n' +
          '想确认：这类问题优先查打印机硬件、标签纸规格，还是上位机下发的打印模板参数？有完整排查清单的话麻烦分享一下。',
        ImageUrls: [],
        CreatorId: userA.Id,
        CreatorName: userA.Name,
        CreatedTime: '2026-08-20 08:40:00',
        ReplyCount: 0
      },
      {
        Id: q1,
        Content:
          '产线 A 最近 IPQC 抽检不良率偏高，有没有同事遇到过类似情况？主要集中在焊接工序，外观不良比较多，想请教一下大家的排查思路和改善经验。',
        ImageUrls: [],
        CreatorId: userA.Id,
        CreatorName: userA.Name,
        CreatedTime: '2026-08-18 09:30:00',
        ReplyCount: 2
      },
      {
        Id: q3,
        Content:
          '现场设备异常停机，操作面板报错截图如下，有没有人知道怎么处理？今天上午开始偶发，重启后暂时恢复，但半小时后又出现。',
        ImageUrls: [
          'https://picsum.photos/seed/qa-eq1/400/400',
          'https://picsum.photos/seed/qa-eq2/400/400',
          'https://picsum.photos/seed/qa-eq3/400/400'
        ],
        CreatorId: userA.Id,
        CreatorName: userA.Name,
        CreatedTime: '2026-08-19 14:20:00',
        ReplyCount: 1
      },
      {
        Id: q2,
        Content: 'SOP 更新后现场扫码提示版本不一致，该怎么处理？',
        ImageUrls: [],
        CreatorId: userB.Id,
        CreatorName: userB.Name,
        CreatedTime: '2026-08-19 10:15:00',
        ReplyCount: 0
      }
    ],
    replies: [
      {
        Id: uid(),
        QuestionId: q1,
        Content: '先核对当班物料批次和烙铁温度设定，我们之前是温度漂移导致的。',
        ImageUrls: [],
        CreatorId: userB.Id,
        CreatorName: userB.Name,
        CreatedTime: '2026-08-18 10:00:00'
      },
      {
        Id: uid(),
        QuestionId: q1,
        Content: '也可以把不良照片发出来，方便对照不良分类。我这边参考图如下：',
        ImageUrls: [
          'https://picsum.photos/seed/qa-reply1/400/400',
          'https://picsum.photos/seed/qa-reply2/400/400'
        ],
        CreatorId: 'demo-3',
        CreatorName: '王五',
        CreatedTime: '2026-08-18 11:20:00'
      },
      {
        Id: uid(),
        QuestionId: q3,
        Content: '看报错像是通讯中断，先查网线接头和交换机指示灯，我们上次也是类似现象。',
        ImageUrls: ['https://picsum.photos/seed/qa-reply3/400/400'],
        CreatorId: userB.Id,
        CreatorName: userB.Name,
        CreatedTime: '2026-08-19 15:05:00'
      }
    ]
  }
}

function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch (e) {
    /* ignore */
  }
  const seeded = seedStore()
  saveStore(seeded)
  return seeded
}

function saveStore(store) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
}

function withCanDelete(item, userId) {
  return {
    ...item,
    CanDelete: String(item.CreatorId) === String(userId)
  }
}

function ok(data) {
  return Promise.resolve({ status: 200, data })
}

function fail(message) {
  return Promise.resolve({ status: 400, data: { Message: message }, message })
}

export function getQuestionList(params, user) {
  const store = loadStore()
  const pageIndex = params.PageIndex || 1
  const pageSize = params.PageSize || 20
  const keyword = (params.Keyword || '').trim().toLowerCase()
  let list = [...store.questions].sort((a, b) => (a.CreatedTime < b.CreatedTime ? 1 : -1))
  if (keyword) {
    list = list.filter(q => (q.Content || '').toLowerCase().includes(keyword))
  }
  const total = list.length
  const start = (pageIndex - 1) * pageSize
  const items = list.slice(start, start + pageSize).map(q => withCanDelete(q, user.UserId))
  return ok({ TotalCount: total, Items: items })
}

export function createQuestion(payload, user) {
  const content = (payload.Content || '').trim()
  const images = payload.ImageUrls || []
  if (!content) return fail('问题正文不能为空')
  if (images.length > 9) return fail('图片最多9张')
  const store = loadStore()
  const item = {
    Id: uid(),
    Content: content,
    ImageUrls: images.slice(0, 9),
    CreatorId: user.UserId,
    CreatorName: user.UserName || user.UserCode || '用户',
    CreatedTime: nowStr(),
    ReplyCount: 0
  }
  store.questions.unshift(item)
  saveStore(store)
  return ok(withCanDelete(item, user.UserId))
}

export function deleteQuestionById(id, user) {
  const store = loadStore()
  const idx = store.questions.findIndex(q => q.Id === id)
  if (idx < 0) return fail('问题不存在')
  if (String(store.questions[idx].CreatorId) !== String(user.UserId)) return fail('只能删除自己的问题')
  store.questions.splice(idx, 1)
  store.replies = store.replies.filter(r => r.QuestionId !== id)
  saveStore(store)
  return ok(true)
}

export function getReplyList(params, user) {
  const store = loadStore()
  const pageIndex = params.PageIndex || 1
  const pageSize = params.PageSize || 50
  let list = store.replies
    .filter(r => r.QuestionId === params.QuestionId)
    .sort((a, b) => (a.CreatedTime > b.CreatedTime ? 1 : -1))
  const total = list.length
  const start = (pageIndex - 1) * pageSize
  const items = list.slice(start, start + pageSize).map(r => withCanDelete(r, user.UserId))
  return ok({ TotalCount: total, Items: items })
}

export function createReply(payload, user) {
  const content = (payload.Content || '').trim()
  const images = payload.ImageUrls || []
  if (!content && images.length === 0) return fail('请填写回复内容或上传图片')
  if (images.length > 9) return fail('图片最多9张')
  const store = loadStore()
  const question = store.questions.find(q => q.Id === payload.QuestionId)
  if (!question) return fail('问题不存在')
  const item = {
    Id: uid(),
    QuestionId: payload.QuestionId,
    Content: content,
    ImageUrls: images.slice(0, 9),
    CreatorId: user.UserId,
    CreatorName: user.UserName || user.UserCode || '用户',
    CreatedTime: nowStr()
  }
  store.replies.push(item)
  question.ReplyCount = (question.ReplyCount || 0) + 1
  saveStore(store)
  return ok(withCanDelete(item, user.UserId))
}

export function deleteReplyById(id, user) {
  const store = loadStore()
  const idx = store.replies.findIndex(r => r.Id === id)
  if (idx < 0) return fail('回复不存在')
  const reply = store.replies[idx]
  if (String(reply.CreatorId) !== String(user.UserId)) return fail('只能删除自己的回复')
  store.replies.splice(idx, 1)
  const question = store.questions.find(q => q.Id === reply.QuestionId)
  if (question && question.ReplyCount > 0) question.ReplyCount -= 1
  saveStore(store)
  return ok(true)
}
