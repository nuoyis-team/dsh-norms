/**
 * 用假 ctx 跑一遍 dsh-norms 2.0：只验证 AGENTS.md / 主题 / 项目模板。
 * 不连接真实 DSH，只在临时目录里建一个迷你工作区。
 */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { apply, isForbiddenRoot } from '../index.js'

const root = mkdtempSync(join(tmpdir(), 'norms-apply-'))
writeFileSync(join(root, 'AGENTS.md'), '# 测试工作区\n\n原有内容必须原样保留。\n', 'utf8')

const sections = []
const tools = []
const commands = []
const ctx = {
  logger: { warn: message => console.warn('[warn]', message) },
  get(name) {
    if (name === 'workingDirectory') {
      return { defaultDirectory: root, get: () => root, ensure: async () => root }
    }
    return undefined
  },
  inject(_deps, callback) {
    callback({
      systemPrompt: { section: section => sections.push(section) },
      commands: { register: definition => commands.push(definition) },
    })
    return { dispose() { /* noop */ } }
  },
  tools: { register: definition => tools.push(definition) },
  effect(fn) { return fn() },
}

apply(ctx, { sessionRootDir: 'session' })
const agent = { id: 'test-agent-0001', session: { header: { cwd: root } } }
const findTool = name => tools.find(item => item.name === name)
let failures = 0
function check(label, condition, extra = '') {
  if (!condition) failures += 1
  console.log(`${condition ? 'ok  ' : 'FAIL'} ${label}${condition || extra === '' ? '' : ` — ${extra}`}`)
}

// prompt
check('注册 prompt section', sections.length === 1 && sections[0].name === 'norms:index' && sections[0].order === 950)
const prompt = sections[0].text({ agent })
check('prompt 提到 AGENTS.md', prompt.includes('AGENTS.md'))
check('prompt 提到按需主题', prompt.includes('norms_read(topic="index")'))
check('prompt 不再内联能力顺序/上下文细节', !prompt.includes('能力顺序') && !prompt.includes('每次用户发消息前'))

// tools
const names = tools.map(item => item.name).sort()
check('只注册 AGENTS 相关工具', names.join(',') === 'norms_project,norms_read,norms_rule,norms_status', names.join(','))

// workspace read + rule
const read = await findTool('norms_read').execute({}, { agent })
check('norms_read 读到工作区 AGENTS.md', read.sources[0].path.endsWith('AGENTS.md') && read.sources[0].exists)
const rule = await findTool('norms_rule').execute({ rule: '所有会话的产出放进 session 目录。' }, { agent })
check('norms_rule 写入', rule.added === true && rule.count === 1)

// local topic
const topicDir = join(root, '.norms', 'topics')
mkdirSync(topicDir, { recursive: true })
writeFileSync(join(topicDir, 'workspace-rule.md'), '# 本地规则\n\n只用于本工作区。\n', 'utf8')
const topic = await findTool('norms_read').execute({ topic: 'workspace-rule' }, { agent })
check('norms_read 读取本地主题', topic.sources[0].exists === true && topic.sources[0].content.includes('只用于本工作区'))

// plugin topic
const pluginTopic = await findTool('norms_read').execute({ topic: 'folder-format' }, { agent })
check('norms_read 读取插件主题', pluginTopic.sources[0].exists === true && pluginTopic.sources[0].content.includes('文件夹格式'))
const fillTopic = await findTool('norms_read').execute({ topic: 'template-fill' }, { agent })
check('template-fill 主题存在且写明只填写不改模板', fillTopic.sources[0].exists === true && fillTopic.sources[0].content.includes('禁止任何途径修改模板') && fillTopic.sources[0].content.includes('A4 8–12 页'))
const workflowTopic = await findTool('norms_read').execute({ topic: 'workflow' }, { agent })
check('workflow 主题存在', workflowTopic.sources[0].exists === true && workflowTopic.sources[0].content.includes('能力顺序'))

// status
const status = await findTool('norms_status').execute({}, { agent })
check('norms_status 统计规则', status.agents.rules === 1)
check('norms_status 列出主题', status.topics.includes('workspace-rule') && status.topics.includes('folder-format'))

// project template
const projectDir = join(root, 'demo-project')
mkdirSync(projectDir, { recursive: true })
const ensured = await findTool('norms_project').execute({ action: 'ensure', path: 'demo-project' }, { agent })
check('norms_project 创建项目 AGENTS.md', ensured.exists === true && ensured.created === true && existsSync(join(projectDir, 'AGENTS.md')))
const projectRead = await findTool('norms_project').execute({ action: 'read', path: 'demo-project' }, { agent })
check('norms_project 读取项目 AGENTS.md', projectRead.exists === true && projectRead.content.includes('项目约定'))

// command
check('注册 /rule 命令', commands.length === 1 && commands[0].name === 'rule')
const commandResult = await commands[0].handler({ agent, rawInput: '命令入口也要能落盘。', signal: undefined })
check('/rule 成功', commandResult.kind === 'success', commandResult.text)

const agents = readFileSync(join(root, 'AGENTS.md'), 'utf8')
check('AGENTS.md 换成最小模板（约 1KB）', agents.includes('硬规则；细节按需读') && readFileSync(new URL('../assets/AGENTS.md', import.meta.url)).length <= 1100, `bytes=${readFileSync(new URL('../assets/AGENTS.md', import.meta.url)).length}`)
check('AGENTS.md 有模板区块', agents.includes('norms:template:begin') && agents.includes('norms:template:end'))
check('AGENTS.md 有规则区块', agents.includes('norms:rules:start') && agents.includes('命令入口也要能落盘。'))
check('AGENTS.md 写明模板只读保格式规则', agents.includes('用户提供的模板文件禁止以任何途径修改') && agents.includes('填后保持原格式'))
check('AGENTS.md 写明版面不确定先问用户', agents.includes('版面、纸张、页数、方向不确定时先问用户') && agents.includes('A4 8–12 页'))
check('AGENTS.md 写明禁止写入系统根目录', agents.includes('禁止写入系统根目录') && agents.includes('Windows 盘符根目录') && agents.includes('macOS/Linux /') && agents.includes('自测数据'))
check('folder-format 主题写入根目录事故教训', pluginTopic.sources[0].content.includes('C:\\hclaw') && pluginTopic.sources[0].content.includes('C:\\selftest-data') && pluginTopic.sources[0].content.includes('pwd -W'))

// 禁止写入系统根目录：路径判定（跨平台注入）
check('Windows C 盘根目录被禁止', isForbiddenRoot('C:\\', 'win32') && isForbiddenRoot('C:/', 'win32') && isForbiddenRoot('D:\\', 'win32'))
check('Windows 普通目录允许', !isForbiddenRoot('C:\\Users\\nuoyi', 'win32') && !isForbiddenRoot('D:\\work', 'win32'))
check('macOS/Linux 根目录被禁止', isForbiddenRoot('/', 'darwin') && isForbiddenRoot('/', 'linux'))
check('macOS/Linux 普通目录允许', !isForbiddenRoot('/Users/nuoyi', 'darwin') && !isForbiddenRoot('/home/nuoyi', 'linux'))

// 工具层拦截：用假 ctx 把 cwd 指向根目录，norms_rule 必须拒绝（不触碰磁盘）
if (process.platform === 'win32') {
  const fakeRoot = 'Z:\\'
  const guardSections = []
  const guardTools = []
  const guardCtx = {
    logger: { warn: () => {} },
    get(name) {
      if (name === 'workingDirectory') {
        return { defaultDirectory: root, get: () => fakeRoot, ensure: async () => fakeRoot }
      }
      return undefined
    },
    inject(_deps, callback) {
      callback({ systemPrompt: { section: section => guardSections.push(section) }, commands: { register: () => {} } })
      return { dispose() {} }
    },
    tools: { register: definition => guardTools.push(definition) },
    effect(fn) { return fn() },
  }
  apply(guardCtx, {})
  const guardAgent = { id: 'guard-agent', session: { header: { cwd: fakeRoot } } }
  let ruleBlocked = false
  try {
    await guardTools.find(item => item.name === 'norms_rule').execute({ rule: '不应写入根目录' }, { agent: guardAgent })
  } catch (error) {
    ruleBlocked = String(error?.message ?? error).includes('拒绝写入系统根目录')
  }
  check('norms_rule 拒绝写入系统根目录', ruleBlocked)
  let projectBlocked = false
  try {
    await guardTools.find(item => item.name === 'norms_project').execute({ action: 'ensure', path: fakeRoot }, { agent: guardAgent })
  } catch (error) {
    projectBlocked = String(error?.message ?? error).includes('拒绝写入系统根目录')
  }
  check('norms_project 拒绝写入系统根目录', projectBlocked)
}

console.log(`\nworkspace: ${root}`)
console.log(failures === 0 ? 'ALL PASS' : `${failures} FAILED`)
process.exitCode = failures === 0 ? 0 : 1
