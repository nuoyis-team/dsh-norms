/**
 * 用假 ctx 跑一遍 dsh-norms 2.0：只验证 AGENTS.md / 主题 / 项目模板。
 * 不连接真实 DSH，只在临时目录里建一个迷你工作区。
 */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { apply } from '../index.js'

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
check('AGENTS.md 换成最小模板', agents.includes('本文件由 dsh-norms 维护'))
check('AGENTS.md 有模板区块', agents.includes('norms:template:begin') && agents.includes('norms:template:end'))
check('AGENTS.md 有规则区块', agents.includes('norms:rules:start') && agents.includes('命令入口也要能落盘。'))

console.log(`\nworkspace: ${root}`)
console.log(failures === 0 ? 'ALL PASS' : `${failures} FAILED`)
process.exitCode = failures === 0 ? 0 : 1
