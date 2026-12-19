/**
 * clarity.js
 * Integración ligera y asíncrona de Microsoft Clarity para SPA (React Router).
 * - Solo se inicializa cuando existe VITE_CLARITY_PROJECT_ID y fuera de localhost
 *   (a menos que VITE_CLARITY_DEBUG=true).
 * - Permite etiquetar rutas y eventos del embudo (Home → Catálogo → Producto → Checkout).
 */

let initialized = false

function isLocalHostname () {
  if (typeof window === 'undefined') return true
  const host = window.location.hostname
  return host === 'localhost' || host === '127.0.0.1' || host === '::1'
}

export function initClarity () {
  if (initialized || typeof window === 'undefined' || typeof document === 'undefined') return

  const projectId = (import.meta.env.VITE_CLARITY_PROJECT_ID || 'zvor7g6qsx').trim()
  const allowLocalDebug = import.meta.env.VITE_CLARITY_DEBUG === 'true'

  if (!projectId) return
  if (isLocalHostname() && !allowLocalDebug) return

  initialized = true

  window.clarity = window.clarity || function () {
    ;(window.clarity.q = window.clarity.q || []).push(arguments)
  }

  const existing = document.querySelector(`script[src*="clarity.ms/tag/${projectId}"]`)
  if (existing) return

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.clarity.ms/tag/${projectId}`
  const firstScript = document.getElementsByTagName('script')[0]
  if (firstScript && firstScript.parentNode) {
    firstScript.parentNode.insertBefore(script, firstScript)
  } else {
    document.head.appendChild(script)
  }
}

export function setClarityTag (key, value) {
  if (typeof window === 'undefined' || typeof window.clarity !== 'function') return
  if (!key || value === undefined || value === null || value === '') return
  try {
    window.clarity('set', String(key), String(value))
  } catch {
    // Evitar que analytics rompa la UI
  }
}

export function trackClarityEvent (eventName) {
  if (typeof window === 'undefined' || typeof window.clarity !== 'function') return
  if (!eventName) return
  try {
    window.clarity('event', String(eventName))
  } catch {
    // Evitar que analytics rompa la UI
  }
}

export function trackClarityPage (pathname = '/', search = '') {
  if (typeof window === 'undefined' || typeof window.clarity !== 'function') return

  let pageSection = 'other'
  if (pathname === '/') {
    pageSection = 'home'
  } else if (pathname.startsWith('/categorias') || pathname.startsWith('/catalogo')) {
    pageSection = 'catalog'
  } else if (pathname.startsWith('/producto') || pathname.startsWith('/product')) {
    pageSection = 'product'
  } else if (pathname.startsWith('/checkout')) {
    pageSection = 'checkout'
  }

  setClarityTag('page_section', pageSection)
  setClarityTag('route', `${pathname}${search || ''}`)

  if (pageSection === 'catalog') {
    setClarityTag('reached_catalog', 'true')
    trackClarityEvent('view_catalog')
  } else if (pageSection === 'product') {
    setClarityTag('reached_product', 'true')
    trackClarityEvent('view_product')
  } else if (pageSection === 'checkout') {
    setClarityTag('reached_checkout', 'true')
    trackClarityEvent('view_checkout')
  }
}
