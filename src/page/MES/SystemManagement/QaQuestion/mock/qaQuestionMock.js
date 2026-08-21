const STORAGE_KEY = 'qa_exchange_store_v7'

function nowStr() {
  const d = new Date()
  const p = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

let seq = 1000
function nextId() {
  seq += 1
  return seq
}

function seedStore() {
  const userA = { UserId: 1, UserCode: 'zhangsan', UserName: '张三' }
  const userB = { UserId: 2, UserCode: 'lisi', UserName: '李四' }
  const userC = { UserId: 3, UserCode: 'wangwu', UserName: '王五' }
  return {
    questions: [
      {
        QuestionId: 4,
        TitleName: '',
        QuestionDescription:
          '今天白班包装工序连续出现标签打印错位，想请教一下大家有没有更好的排查步骤。\n' +
          '现象：同一批次里大约有 15% 的标签偏上约 2～3mm，扫码偶尔失败。\n' +
          '已尝试：更换碳带、清洁打印头、重新校准标签间隙，暂时好转后又复发。\n' +
          '环境：车间温度偏高，打印任务是连续大批量下发。\n' +
          '想确认：这类问题优先查打印机硬件、标签纸规格，还是上位机下发的打印模板参数？有完整排查清单的话麻烦分享一下。',
        IsPublic: false,
        IsEnable: true,
        CreateBy: userA.UserId,
        CreateUserCode: userA.UserCode,
        CreateUserName: userA.UserName,
        CreateAt: '2026-08-20 08:40:00',
        Memo: '',
        Attachment: [],
        QuestionAttention: [
          { QuestionAttentionId: 1, QuestionId: 4, UserId: 2, UserCode: 'lisi', UserName: '李四' },
          { QuestionAttentionId: 2, QuestionId: 4, UserId: 3, UserCode: 'wangwu', UserName: '王五' },
          { QuestionAttentionId: 3, QuestionId: 4, UserId: 4, UserCode: 'u4', UserName: '用户4' }
        ],
        Answer: []
      },
      {
        QuestionId: 1,
        TitleName: '',
        QuestionDescription:
          '产线 A 最近 IPQC 抽检不良率偏高，有没有同事遇到过类似情况？主要集中在焊接工序，外观不良比较多，想请教一下大家的排查思路和改善经验。',
        IsPublic: false,
        IsEnable: true,
        CreateBy: userA.UserId,
        CreateUserCode: userA.UserCode,
        CreateUserName: userA.UserName,
        CreateAt: '2026-08-18 09:30:00',
        Memo: '',
        Attachment: [],
        QuestionAttention: Array.from({ length: 12 }, (_, i) => ({
          QuestionAttentionId: 10 + i,
          QuestionId: 1,
          UserId: 100 + i,
          UserCode: `u${100 + i}`,
          UserName: `用户${100 + i}`
        })),
        Answer: [
          {
            AnswerId: 101,
            QuestionId: 1,
            AnswerContent: '先核对当班物料批次和烙铁温度设定，我们之前是温度漂移导致的。',
            CreateBy: userB.UserId,
            CreateUserCode: userB.UserCode,
            CreateUserName: userB.UserName,
            CreateAt: '2026-08-18 10:00:00',
            IsDelete: false,
            IsStandardAnswer: false,
            Memo: '',
            Attachment: []
          },
          {
            AnswerId: 102,
            QuestionId: 1,
            AnswerContent: '也可以把不良照片发出来，方便对照不良分类。我这边参考附件如下：',
            CreateBy: userC.UserId,
            CreateUserCode: userC.UserCode,
            CreateUserName: userC.UserName,
            CreateAt: '2026-08-18 11:20:00',
            IsDelete: false,
            IsStandardAnswer: false,
            Memo: '',
            Attachment: [
              {
                FileName: '不良对照图1',
                ServerPath: 'https://picsum.photos/seed/qa-reply1/400/400',
                FileType: '.png'
              },
              {
                FileName: '不良分析说明',
                ServerPath: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                FileType: '.pdf'
              }
            ]
          }
        ]
      },
      {
        QuestionId: 3,
        TitleName: '',
        QuestionDescription:
          '现场设备异常停机，操作面板报错截图如下，有没有人知道怎么处理？今天上午开始偶发，重启后暂时恢复，但半小时后又出现。',
        IsPublic: false,
        IsEnable: true,
        CreateBy: userA.UserId,
        CreateUserCode: userA.UserCode,
        CreateUserName: userA.UserName,
        CreateAt: '2026-08-19 14:20:00',
        Memo: '',
        Attachment: [
          { ServerPath: 'https://picsum.photos/seed/qa-eq1/400/400', FileName: 'eq1', FileType: '.png' },
          { ServerPath: 'https://picsum.photos/seed/qa-eq2/400/400', FileName: 'eq2', FileType: '.png' },
          { ServerPath: 'https://picsum.photos/seed/qa-eq3/400/400', FileName: 'eq3', FileType: '.png' }
        ],
        QuestionAttention: Array.from({ length: 5 }, (_, i) => ({
          QuestionAttentionId: 20 + i,
          QuestionId: 3,
          UserId: 200 + i,
          UserCode: `u${200 + i}`,
          UserName: `用户${200 + i}`
        })),
        Answer: [
          {
            AnswerId: 201,
            QuestionId: 3,
            AnswerContent:
              '看报错像是通讯中断，先查网线接头和交换机指示灯，我们上次也是类似现象。现场视频见附件。',
            CreateBy: userB.UserId,
            CreateUserCode: userB.UserCode,
            CreateUserName: userB.UserName,
            CreateAt: '2026-08-19 15:05:00',
            IsDelete: false,
            IsStandardAnswer: false,
            Memo: '',
            Attachment: [
              {
                FileName: '现场排查说明',
                ServerPath: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                FileType: '.pdf'
              }
            ]
          }
        ]
      },
      {
        QuestionId: 2,
        TitleName: '',
        QuestionDescription: 'SOP 更新后现场扫码提示版本不一致，该怎么处理？',
        IsPublic: false,
        IsEnable: true,
        CreateBy: userB.UserId,
        CreateUserCode: userB.UserCode,
        CreateUserName: userB.UserName,
        CreateAt: '2026-08-19 10:15:00',
        Memo: '',
        Attachment: [],
        QuestionAttention: [],
        Answer: []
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

function clone(obj) {
  return JSON.parse(JSON.stringify(obj))
}

function ok(data) {
  return Promise.resolve({ status: 200, data })
}

function fail(message) {
  return Promise.resolve({ status: 400, data: { Message: message }, message })
}

export function getQuestionList(params) {
  const store = loadStore()
  const pageIndex = params.PageIndex || 1
  const pageSize = params.PageSize || 20
  const keyword = (params.Keyword || '').trim().toLowerCase()
  let list = store.questions
    .filter(q => q.IsEnable !== false)
    .sort((a, b) => (a.CreateAt < b.CreateAt ? 1 : -1))
  if (keyword) {
    list = list.filter(q => (q.QuestionDescription || '').toLowerCase().includes(keyword))
  }
  const total = list.length
  const start = (pageIndex - 1) * pageSize
  return ok({ TotalCount: total, Collection: list.slice(start, start + pageSize).map(clone) })
}

export function getQuestionById(id) {
  const store = loadStore()
  const q = store.questions.find(x => x.QuestionId == id && x.IsEnable !== false)
  if (!q) return fail('未找到记录')
  return ok(clone(q))
}

export function createQuestion(payload, user) {
  const content = (payload.QuestionDescription || '').trim()
  const attachment = payload.Attachment || []
  if (!content) return fail('问题正文不能为空')
  if (attachment.length > 9) return fail('图片最多9张')
  const store = loadStore()
  const item = {
    QuestionId: nextId(),
    TitleName: payload.TitleName || '',
    QuestionDescription: content,
    IsPublic: false,
    IsEnable: true,
    CreateBy: user.UserId,
    CreateUserCode: user.UserCode || '',
    CreateUserName: user.UserName || user.UserCode || '用户',
    CreateAt: nowStr(),
    Memo: payload.Memo || '',
    Attachment: attachment.slice(0, 9).map(a => ({
      ServerPath: a.ServerPath,
      FileName: a.FileName || '',
      FileType: a.FileType || ''
    })),
    QuestionAttention: [],
    Answer: []
  }
  store.questions.unshift(item)
  saveStore(store)
  return ok(item.QuestionId)
}

export function disableQuestionById(id, user) {
  const store = loadStore()
  const q = store.questions.find(x => x.QuestionId == id)
  if (!q) return fail('问题不存在')
  if (String(q.CreateBy) !== String(user.UserId)) return fail('只能删除自己的问题')
  q.IsEnable = false
  saveStore(store)
  return ok(true)
}

export function createAnswer(payload, user) {
  const content = (payload.AnswerContent || '').trim()
  const attachment = payload.Attachment || []
  if (!content) return fail('请填写回复内容')
  if (attachment.length > 9) return fail('附件最多9个')
  const store = loadStore()
  const question = store.questions.find(
    q => q.QuestionId == payload.QuestionId && q.IsEnable !== false
  )
  if (!question) return fail('问题不存在')
  if (!Array.isArray(question.Answer)) question.Answer = []
  const item = {
    AnswerId: nextId(),
    QuestionId: payload.QuestionId,
    AnswerContent: content,
    CreateBy: user.UserId,
    CreateUserCode: user.UserCode || '',
    CreateUserName: user.UserName || user.UserCode || '用户',
    CreateAt: nowStr(),
    IsDelete: false,
    IsStandardAnswer: false,
    Memo: payload.Memo || '',
    Attachment: attachment.slice(0, 9).map(a => ({
      FileName: a.FileName || '附件',
      ServerPath: a.ServerPath,
      FileType: a.FileType || ''
    }))
  }
  question.Answer.push(item)
  saveStore(store)
  return ok(item.AnswerId)
}

export function deleteAnswerById(id, user) {
  const store = loadStore()
  for (const q of store.questions) {
    const answers = q.Answer || []
    const idx = answers.findIndex(r => r.AnswerId == id)
    if (idx < 0) continue
    const reply = answers[idx]
    if (String(reply.CreateBy) !== String(user.UserId)) return fail('只能删除自己的回复')
    reply.IsDelete = true
    reply.IsStandardAnswer = false
    q.Answer = answers.filter(r => !r.IsDelete)
    saveStore(store)
    return ok(true)
  }
  return fail('回复不存在')
}

export function toggleQuestionAttend(id, user) {
  const store = loadStore()
  const question = store.questions.find(q => q.QuestionId == id)
  if (!question) return fail('问题不存在')
  if (!Array.isArray(question.QuestionAttention)) question.QuestionAttention = []
  const uidStr = String(user.UserId)
  const idx = question.QuestionAttention.findIndex(x => String(x.UserId) === uidStr)
  if (idx >= 0) {
    question.QuestionAttention.splice(idx, 1)
  } else {
    question.QuestionAttention.push({
      QuestionAttentionId: nextId(),
      QuestionId: question.QuestionId,
      UserId: user.UserId,
      UserCode: user.UserCode || '',
      UserName: user.UserName || ''
    })
  }
  saveStore(store)
  return ok(clone(question.QuestionAttention))
}

export function setAnswerStandard(answerId, isStandardAnswer, _user) {
  const store = loadStore()
  for (const q of store.questions) {
    const answers = q.Answer || []
    const reply = answers.find(r => r.AnswerId == answerId)
    if (!reply) continue
    if (isStandardAnswer) {
      answers.forEach(r => {
        r.IsStandardAnswer = false
      })
      reply.IsStandardAnswer = true
    } else {
      reply.IsStandardAnswer = false
    }
    saveStore(store)
    return ok(true)
  }
  return fail('回复不存在')
}
