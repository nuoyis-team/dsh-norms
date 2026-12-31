/**
 * dsh-norms 2.1 — AGENTS.md only.
 *
 * 只做三件事：
 *   1. 维护工作区/项目的最小核心 AGENTS.md（模板区块）。
 *   2. 把长期规则写入 AGENTS.md 的 norms 规则区块。
 *   3. 从 `.norms/topics/`（项目本地）或插件 `assets/topics/`（内置）按需读取详细规范。
 *
 * 不再负责任意 Python 审计、会话根文档或 toolkit 复制。
 */

import { existsSync, mkdirSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, posix, relative, resolve, win32 } from 'node:path'
import { fileURLToPath } from 'node:url'
import { appendRule, applyTemplate, parseRules, readText } from './lib/agentsmd.js'

export const name = 'dsh-norms'
export const inject = ['tools']

const PACKAGE_ROOT = dirname(fileURLToPath(import.meta.url))
const PROMPT_SECTION = 'norms:index'
const PROMPT_ORDER = 950
const TOPIC_NAME = /^[a-z0-9][a-z0-9-]*$/

const DEFAULTS = {
  enabled: true,
  /** 工作区根 AGENTS.md 模板（相对包根）。 */
  agentsTemplate: 'assets/AGENTS.md',
  /** 项目级 AGENTS.md 模板（相对包根）。 */
  projectTemplate: 'assets/project-AGENTS.md',
  /** 插件内置主题目录（相对包根）。 */
  topicsDir: 'assets/topics',
  /** 工作区/项目本地主题目录（相对 AGENTS.md 所在目录）。 */
  localTopicsDir: '.norms/topics',
  /** 新建工作区时写入 AGENTS.md 模板。 */
  installAgentsTemplate: true,
  /** 单条规则最大字符数。 */
  maxRuleChars: 500,
  /** 是否注入规则链摘要。 */
  injectPrompt: true,
  /** 是否注册工具。 */
  tool: true,
  /** 是否注册 /rule 命令。 */
  command: true,
}

const TEXT_BLOCK = text => [{ type: 'text', text }]

function normalizePath(value) {
  return String(value ?? '').replace(/\\/g, '/')
}

/**
 * 是否禁止写入的系统根目录：
 * - Windows：任意盘符根目录（`C:\`、`D:\` …），尤其 C 盘根目录
 * - macOS / Linux：`/`（含挂载卷根目录）
 * 可用第二个参数注入平台，便于跨平台自测。
 */
export function isForbiddenRoot(target, platform = process.platform) {
  if (typeof target !== 'string' || target.trim() === '') return false
  if (platform === 'win32') {
    const normalized = target.replace(/\//g, '\\')
    const resolved = win32.resolve(normalized)
    const root = win32.parse(resolved).root
    return root !== '' && resolved.toLowerCase() === root.toLowerCase()
  }
  return posix.resolve(String(target)) === '/'
}

/** 拒绝写入系统根目录时的统一提示。 */
export function forbiddenRootMessage(target, platform = process.platform) {
  const where = platform === 'win32'
    ? 'Windows 禁止写入 C:\\ 根目录及其他盘符根目录'
    : 'macOS/Linux 禁止写入 / 根目录'
  return `拒绝写入系统根目录（${normalizePath(target)}）：${where}，请改用工作区或用户目录。`
}

function displayPath(cwd, absolute) {
  const rel = relative(cwd, absolute)
  if (rel === '') return '.'
  return rel.startsWith('..') || rel.includes(':') ? normalizePath(absolute) : normalizePath(rel)
}

function readIfExists(file, max = 200000) {
  try {
    const stat = statSync(file)
    if (!stat.isFile()) return undefined
    const text = readFileSync(file, 'utf8')
    return text.length <= max ? text : `${text.slice(0, max)}\n…（已截断）`
  } catch {
    return undefined
  }
}

function resolveConfig(config = {}) {
  const cfg = { ...DEFAULTS }
  for (const key of Object.keys(DEFAULTS)) {
    if (config[key] !== undefined && config[key] !== null) cfg[key] = config[key]
  }
  if (!Number.isFinite(cfg.maxRuleChars) || cfg.maxRuleChars < 20) cfg.maxRuleChars = DEFAULTS.maxRuleChars
  return cfg
}

/** 工作区根：优先取 workingDirectory 当前值，其次会话 cwd。 */
function workspaceOf(ctx, agent) {
  const wd = ctx.get?.('workingDirectory')
  try {
    if (wd !== undefined && agent?.session !== undefined) {
      const current = wd.get(agent.session)
      if (typeof current === 'string' && current !== '') return current
    }
  } catch {
    // 取不到就回退
  }
  const headerCwd = agent?.session?.header?.cwd
  if (typeof headerCwd === 'string' && headerCwd !== '') return headerCwd
  if (typeof wd?.defaultDirectory === 'string' && wd.defaultDirectory !== '') return wd.defaultDirectory
  return process.cwd()
}

async function cwdForTool(ctx, exec) {
  const wd = ctx.get?.('workingDirectory')
  if (exec?.agent !== undefined && wd?.ensure !== undefined) {
    return await wd.ensure(exec.agent, exec.signal)
  }
  return workspaceOf(ctx, exec?.agent)
}

/** 主题文件路径：本地 `.norms/topics` 优先，其次插件 `assets/topics`。 */
function topicFilePath(cwd, cfg, name) {
  const topic = String(name ?? '').trim()
  if (!TOPIC_NAME.test(topic)) return undefined
  const local = join(cwd, cfg.localTopicsDir, `${topic}.md`)
  if (existsSync(local)) return local
  return join(PACKAGE_ROOT, cfg.topicsDir, `${topic}.md`)
}

/** 合并本地与插件主题名。 */
function listTopics(cwd, cfg) {
  const names = new Set()
  for (const dir of [join(cwd, cfg.localTopicsDir), join(PACKAGE_ROOT, cfg.topicsDir)]) {
    try {
      for (const name of readdirSync(dir)) {
        if (name.endsWith('.md')) names.add(name.slice(0, -3))
      }
    } catch {
      // 目录不存在就跳过
    }
  }
  return [...names].sort()
}

/** 系统提示只给最小规则索引，不内联任何主题正文。 */
function buildPromptIndex(ctx, cfg, agent) {
  try {
    const cwd = workspaceOf(ctx, agent)
    const agentsPath = join(cwd, 'AGENTS.md')
    const agentsText = readIfExists(agentsPath, 200000) ?? ''
    const rules = agentsText === '' ? [] : parseRules(agentsText)
    const topics = listTopics(cwd, cfg)
    const lines = [
      '## 规范化入口（dsh-norms）',
      `规则：用户当前指令 > 工作区 AGENTS.md（${normalizePath(agentsPath)}${existsSync(agentsPath) ? `，追加规则 ${rules.length} 条` : '，缺失'}）> 项目/会话 AGENTS.md > 按需主题。`,
      '详细规范按需读取：先 norms_read(topic="index") 看目录，不要一次全部加载。',
    ]
    if (topics.length > 0) lines.push(`可用主题：${topics.join('、')}`)
    return lines.join('\n')
  } catch (error) {
    ctx.logger?.warn?.(`dsh-norms: prompt section degraded: ${error?.message ?? error}`)
    return '## 规范化入口（dsh-norms）\n规则：先读工作区 AGENTS.md；详细规范用 norms_read(topic=...) 按需读取。'
  }
}

function ensureAgentsTemplate(cwd, cfg, templateName = cfg.agentsTemplate) {
  const source = join(PACKAGE_ROOT, templateName)
  const target = join(cwd, 'AGENTS.md')
  if (isForbiddenRoot(cwd)) {
    return { source: normalizePath(source), target: normalizePath(target), action: 'blocked', missing: false, reason: forbiddenRootMessage(cwd) }
  }
  const result = { source: normalizePath(source), target: normalizePath(target), action: 'kept', missing: !existsSync(source) }
  if (result.missing) return result
  const template = readIfExists(source, 200000)
  if (template === undefined) {
    result.action = 'skipped'
    return result
  }
  try {
    const applied = applyTemplate(target, template, { backupDir: join(cwd, '.norms', 'backups') })
    result.action = applied.created ? 'created' : applied.changed ? 'updated' : 'kept'
    if (applied.backup !== undefined) result.backup = applied.backup
  } catch (error) {
    result.action = 'skipped'
    result.error = String(error?.message ?? error)
  }
  return result
}

/**
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {Record<string, unknown>} [config]
 */
export function apply(ctx, config = {}) {
  const cfg = resolveConfig(config)
  if (!cfg.enabled) return
  const fibers = []
  const backupDir = cwd => join(cwd, '.norms', 'backups')

  if (cfg.installAgentsTemplate) {
    try {
      const wd = ctx.workingDirectory ?? ctx.get?.('workingDirectory')
      const base = wd?.defaultDirectory
      if (typeof base === 'string' && base.trim() !== '') {
        const applied = ensureAgentsTemplate(base, cfg)
        if (applied.action === 'blocked') ctx.logger?.warn?.(`dsh-norms: ${applied.reason}`)
      }
    } catch (error) {
      ctx.logger?.warn?.(`dsh-norms: workspace template skipped: ${error?.message ?? error}`)
    }
    if (typeof ctx.on === 'function') {
      const dispose = ctx.on('agent/created', ({ agent }) => {
        try {
          const base = workspaceOf(ctx, agent)
          if (typeof base === 'string' && base.trim() !== '') {
            const applied = ensureAgentsTemplate(base, cfg)
            if (applied.action === 'blocked') ctx.logger?.warn?.(`dsh-norms: ${applied.reason}`)
          }
        } catch (error) {
          ctx.logger?.warn?.(`dsh-norms: workspace template skipped: ${error?.message ?? error}`)
        }
      })
      if (typeof dispose === 'function') fibers.push({ dispose })
    }
  }

  if (cfg.injectPrompt) {
    try {
      const fiber = ctx.inject(['systemPrompt'], (scope) => {
        scope.systemPrompt.section({
          name: PROMPT_SECTION,
          order: PROMPT_ORDER,
          interpolate: false,
          text: context => buildPromptIndex(ctx, cfg, context?.agent),
        })
      })
      fibers.push(fiber)
    } catch (error) {
      ctx.logger?.warn?.(`dsh-norms: prompt injection unavailable: ${error?.message ?? error}`)
    }
  }

  if (cfg.command) {
    try {
      const fiber = ctx.inject(['commands'], (scope) => {
        scope.commands.register({
          name: 'rule',
          description: '把一条长期生效的总规则写入工作区根 AGENTS.md（norms 维护区块）',
          input: { hint: '<要长期生效的总规则>' },
          async handler(invocation) {
            const raw = String(invocation?.rawInput ?? '').trim()
            if (raw === '') return { kind: 'error', text: '用法：/rule <规则文本>' }
            try {
              const cwd = await cwdForTool(ctx, invocation)
              if (isForbiddenRoot(cwd)) return { kind: 'error', text: forbiddenRootMessage(cwd) }
              const agentsPath = join(cwd, 'AGENTS.md')
              const result = appendRule(agentsPath, raw, {
                maxRuleChars: cfg.maxRuleChars,
                backupDir: backupDir(cwd),
                keepBackups: 20,
              })
              return {
                kind: 'success',
                text: result.duplicate
                  ? `这条规则已经存在，没有重复写入。\n${normalizePath(agentsPath)}（共 ${result.count} 条追加规则）`
                  : `已写入根 AGENTS.md。\n${normalizePath(agentsPath)}（共 ${result.count} 条追加规则）`,
              }
            } catch (error) {
              return { kind: 'error', text: `写规则失败：${error?.message ?? error}` }
            }
          },
        })
      })
      fibers.push(fiber)
    } catch (error) {
      ctx.logger?.warn?.(`dsh-norms: /rule command unavailable: ${error?.message ?? error}`)
    }
  }

  if (cfg.tool) {
    ctx.tools.register({
      name: 'norms_read',
      description: '读取工作区/项目 AGENTS.md，或按 topic 读取 `.norms/topics` 与插件内置主题（先 topic="index"）。只读。',
      parameters: {
        type: 'object',
        properties: {
          path: { type: 'string', description: '可选：读取指定文件，或目录下的 AGENTS.md。' },
          topic: { type: 'string', description: '可选：主题名，如 index、folder-format、mirror-sources、env-startup、env-config；本地 `.norms/topics` 优先。' },
          full: { type: 'boolean', description: 'true 时不截断内容。' },
        },
        required: [],
        additionalProperties: false,
      },
      output: {
        schema: {
          type: 'object',
          properties: {
            sources: { type: 'array' },
            workspace: { type: 'string' },
            topics: { type: 'array' },
          },
          required: ['sources', 'workspace'],
        },
        render: (_args, value) => {
          const parts = [`规范入口（工作区 ${value.workspace}）`]
          for (const source of value.sources) {
            parts.push('')
            parts.push(`### ${source.priority}. ${source.label}`)
            parts.push(`路径：${source.path}${source.exists ? `（${source.bytes} 字节）` : '（不存在）'}`)
            if (source.content !== undefined) parts.push(String(source.content).trim())
          }
          return TEXT_BLOCK(parts.join('\n'))
        },
      },
      async execute(args, exec) {
        const cwd = await cwdForTool(ctx, exec)
        const full = args?.full === true
        const limit = full ? 200000 : 6000
        const topics = listTopics(cwd, cfg)
        const sources = []
        if (args?.topic !== undefined) {
          const topic = String(args.topic).trim()
          const file = topicFilePath(cwd, cfg, topic)
          const content = file === undefined ? undefined : readIfExists(file, limit)
          sources.push({
            priority: 0,
            label: `规范主题：${topic}`,
            path: file === undefined ? `norms://${cfg.topicsDir}/${topic}.md` : normalizePath(file),
            exists: content !== undefined,
            bytes: content === undefined ? 0 : statSync(file).size,
            content: content ?? `未找到主题「${topic}」。可用主题：${topics.join('、')}`,
          })
        } else if (args?.path !== undefined) {
          const absolute = resolve(cwd, String(args.path))
          const file = existsSync(absolute) && statSync(absolute).isDirectory() ? join(absolute, 'AGENTS.md') : absolute
          const content = readIfExists(file, limit)
          sources.push({
            priority: 1,
            label: '指定 AGENTS 路径',
            path: normalizePath(file),
            exists: content !== undefined,
            bytes: content === undefined ? 0 : statSync(file).size,
            content,
          })
        } else {
          const agentsPath = join(cwd, 'AGENTS.md')
          const content = readIfExists(agentsPath, limit)
          sources.push({
            priority: 1,
            label: '工作区 AGENTS.md',
            path: normalizePath(agentsPath),
            exists: content !== undefined,
            bytes: content === undefined ? 0 : statSync(agentsPath).size,
            content,
          })
        }
        return { sources, workspace: normalizePath(cwd), topics }
      },
    })

    ctx.tools.register({
      name: 'norms_rule',
      description: '把用户重点强调、要求长期生效的总规则追加到根 AGENTS.md（带 marker 的 norms 区块），自动去重并备份。',
      parameters: {
        type: 'object',
        properties: {
          rule: { type: 'string', description: '规则正文，一句话说清；不要带列表前缀。' },
        },
        required: ['rule'],
        additionalProperties: false,
      },
      output: {
        schema: {
          type: 'object',
          properties: {
            added: { type: 'boolean' },
            duplicate: { type: 'boolean' },
            count: { type: 'number' },
            path: { type: 'string' },
            backup: { type: 'string' },
          },
          required: ['added', 'duplicate', 'count', 'path'],
        },
        render: (_args, value) => TEXT_BLOCK(value.duplicate
          ? `规则已存在，未重复写入。\n${value.path}（共 ${value.count} 条追加规则）`
          : `已写入根 AGENTS.md。\n${value.path}（共 ${value.count} 条追加规则）${value.backup === undefined ? '' : `\n备份：${value.backup}`}`),
      },
      async execute(args, exec) {
        const rule = args?.rule
        if (typeof rule !== 'string' || rule.trim() === '') throw new Error('norms_rule 需要非空 rule')
        const cwd = await cwdForTool(ctx, exec)
        if (isForbiddenRoot(cwd)) throw new Error(forbiddenRootMessage(cwd))
        return appendRule(join(cwd, 'AGENTS.md'), rule, {
          maxRuleChars: cfg.maxRuleChars,
          backupDir: backupDir(cwd),
          keepBackups: 20,
        })
      },
    })

    ctx.tools.register({
      name: 'norms_status',
      description: '查看 AGENTS.md 与规范主题现状：规则数、字节数、本地/插件主题列表。只读。',
      parameters: {
        type: 'object',
        properties: {},
        required: [],
        additionalProperties: false,
      },
      output: {
        schema: {
          type: 'object',
          properties: {
            workspace: { type: 'string' },
            agents: { type: 'object' },
            localTopicsDir: { type: 'string' },
            topics: { type: 'array' },
          },
          required: ['workspace', 'agents', 'topics'],
        },
        render: (_args, value) => {
          const lines = [
            `工作区：${value.workspace}`,
            `AGENTS.md：${value.agents.exists ? `${value.agents.bytes} 字节，追加规则 ${value.agents.rules} 条` : '不存在'}`,
            `本地主题目录：${value.localTopicsDir}（${value.agents.localTopics} 个）`,
            `可用主题：${value.topics.length === 0 ? '（无）' : value.topics.join('、')}`,
          ]
          return TEXT_BLOCK(lines.join('\n'))
        },
      },
      async execute(_args, exec) {
        const cwd = await cwdForTool(ctx, exec)
        const agentsPath = join(cwd, 'AGENTS.md')
        const text = readIfExists(agentsPath, 200000) ?? ''
        const localDir = join(cwd, cfg.localTopicsDir)
        const localTopics = (() => {
          try {
            return readdirSync(localDir).filter(name => name.endsWith('.md')).length
          } catch {
            return 0
          }
        })()
        return {
          workspace: normalizePath(cwd),
          agents: {
            path: normalizePath(agentsPath),
            exists: existsSync(agentsPath),
            bytes: existsSync(agentsPath) ? statSync(agentsPath).size : 0,
            rules: text === '' ? 0 : parseRules(text).length,
            localTopics,
          },
          localTopicsDir: normalizePath(localDir),
          topics: listTopics(cwd, cfg),
        }
      },
    })

    ctx.tools.register({
      name: 'norms_project',
      description: '项目级 AGENTS.md：ensure 在项目目录创建最小核心模板（已存在不覆盖）；read 读取项目 AGENTS.md。',
      parameters: {
        type: 'object',
        properties: {
          action: { type: 'string', enum: ['ensure', 'read'] },
          path: { type: 'string', description: '项目目录，相对当前工作区或绝对路径。' },
        },
        required: ['action', 'path'],
        additionalProperties: false,
      },
      output: {
        schema: {
          type: 'object',
          properties: {
            action: { type: 'string' },
            path: { type: 'string' },
            exists: { type: 'boolean' },
            created: { type: 'boolean' },
            changed: { type: 'boolean' },
            content: { type: 'string' },
          },
          required: ['action', 'path', 'exists'],
        },
        render: (_args, value) => TEXT_BLOCK(
          value.action === 'ensure'
            ? `项目 AGENTS.md：${value.path}\n${value.exists ? (value.created ? '已创建' : '已存在，未覆盖') : '未创建'}${value.changed ? '（模板已更新）' : ''}`
            : `项目 AGENTS.md：${value.path}\n${value.exists ? String(value.content ?? '').trim() : '不存在'}`,
        ),
      },
      async execute(args, exec) {
        const cwd = await cwdForTool(ctx, exec)
        if (typeof args?.path !== 'string' || args.path.trim() === '') throw new Error('norms_project 需要 path')
        const projectDir = resolve(cwd, args.path)
        const target = join(projectDir, 'AGENTS.md')
        if (args.action === 'read') {
          const content = readIfExists(target, 200000)
          return { action: 'read', path: normalizePath(target), exists: content !== undefined, content }
        }
        if (isForbiddenRoot(projectDir)) throw new Error(forbiddenRootMessage(projectDir))
        if (existsSync(target)) {
          return { action: 'ensure', path: normalizePath(target), exists: true, created: false, changed: false }
        }
        const template = readIfExists(join(PACKAGE_ROOT, cfg.projectTemplate), 200000)
        if (template === undefined) throw new Error(`项目模板不存在：${cfg.projectTemplate}`)
        const applied = applyTemplate(target, template, { backupDir: join(projectDir, '.norms', 'backups') })
        return { action: 'ensure', path: normalizePath(target), exists: true, created: applied.created, changed: applied.changed }
      },
    })
  }
}
