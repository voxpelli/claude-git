import { relative } from 'node:path'

import yaml from 'js-yaml'

export const ROOT = new URL('.', import.meta.url).pathname.replace(/\/$/, '')

/**
 * @param {string} file
 * @param {string} message
 * @returns {string}
 */
export function formatLocation (file, message) {
  return `${relative(ROOT, file)}: ${message}`
}

/**
 * @typedef {{ ok: true, fm: Record<string, unknown> }} FrontmatterOk
 * @typedef {{ ok: false, error: Error }} FrontmatterErr
 * @typedef {FrontmatterOk | FrontmatterErr} FrontmatterResult
 */

/**
 * @param {string} content
 * @returns {FrontmatterResult}
 */
export function extractFrontmatter (content) {
  // Normalize CRLF — the frontmatter regex `^---\n...\n---` won't
  // match `---\r\n...` if a Windows contributor commits with autocrlf
  const normalized = content.replace(/\r\n/g, '\n')
  const match = normalized.match(/^---\n([\s\S]*?)\n---/)
  if (!match) return { ok: false, error: new Error('No frontmatter block found') }
  try {
    const parsed = yaml.load(match[1])
    if (typeof parsed === 'object' && parsed !== null) {
      return { ok: true, fm: /** @type {Record<string, unknown>} */ (parsed) }
    }
    return { ok: false, error: new Error('Frontmatter parsed to a non-object value') }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err : new Error(String(err)) }
  }
}
