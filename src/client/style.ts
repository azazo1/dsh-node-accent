import { PLUGIN_ID, STYLE_ATTR, STYLE_ID, type NodeAccentSettings } from '../shared.ts'
import { CARD_CSS, CARD_STYLE_ID } from './card-css.ts'
import { buildCss } from './palette.ts'
import type { SettingsScope } from './scope.ts'

/** 每次挂载持有独立节点, 旧实例的延迟释放不会移除新规则. */
function sheet(doc: Document, id: string): HTMLStyleElement {
  doc.querySelector(`style[${STYLE_ATTR}="${id}"]`)?.remove()
  const tag = doc.createElement('style')
  tag.setAttribute(STYLE_ATTR, id)
  tag.setAttribute('data-plugin', PLUGIN_ID)
  doc.head.appendChild(tag)
  return tag
}

/** 只观察已保存的配置, 草稿与未就绪的快照不参与着色. */
export function mountAccent(doc: Document, scope: SettingsScope<NodeAccentSettings>): () => void {
  const card = sheet(doc, CARD_STYLE_ID)
  card.textContent = CARD_CSS
  const rules = sheet(doc, STYLE_ID)
  const sync = (): void => {
    const { status, value } = scope.getSnapshot()
    const css = status === 'ready' && !(value?.paintIcon === false && value.paintTitle === false)
      ? buildCss(value) : ''
    if (rules.textContent !== css) rules.textContent = css
  }
  const unsubscribe = scope.subscribe(sync)
  sync()
  return () => {
    unsubscribe()
    rules.remove()
    card.remove()
  }
}
