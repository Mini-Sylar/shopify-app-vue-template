import { createRouter, createWebHistory, type LocationQuery } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import AboutView from '../views/AboutView.vue'
import {
  setI18nLanguage,
  SUPPORT_LOCALES,
  loadLocaleMessages,
  getPreferredLocale,
  i18n
} from '@/i18n'
import ExitIframe from '../views/ExitIframe.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/:locale?',
      children: [
        {
          path: '',
          name: 'home',
          component: HomeView
        },
        {
          path: 'about',
          name: 'about',
          component: AboutView
        }
      ]
    },
    {
      path: '/exitiframe',
      name: 'exitiframe',
      component: ExitIframe
    },
    {
      path: '/pathMatch(.*)',
      component: () => import('../views/NotFoundView.vue')
    }
  ]
})

// The server needs these to serve the page inside the Shopify admin iframe, so keep them in the
// URL. Otherwise reloading the iframe after a navigation fails with "No shop provided".
const EMBED_PARAMS = ['shop', 'host', 'embedded']

function pickEmbedParams(query: LocationQuery): LocationQuery {
  return Object.fromEntries(
    EMBED_PARAMS.filter((key) => query[key]).map((key) => [key, query[key]])
  )
}

router.beforeEach((to, from) => {
  const embedParams = pickEmbedParams(from.query)
  if (Object.keys(embedParams).some((key) => !to.query[key])) {
    return { ...to, query: { ...embedParams, ...to.query } }
  }
})

// i18n navigation guard (use return values instead of the deprecated next())
router.beforeEach(async (to) => {
  // Not a localized page, and it needs its own query params
  if (to.name === 'exitiframe') return

  const paramsLocale = Array.isArray(to.params.locale)
    ? (to.params.locale[0] as (typeof SUPPORT_LOCALES)[number])
    : (to.params.locale as (typeof SUPPORT_LOCALES)[number])

  // use locale if paramsLocale is not in SUPPORT_LOCALES
  if (!SUPPORT_LOCALES.includes(paramsLocale)) {
    return { path: `/${getPreferredLocale()}`, query: pickEmbedParams(to.query) }
  }

  // load locale messages
  await loadLocaleMessages(i18n, paramsLocale)

  // set i18n language
  setI18nLanguage(i18n, paramsLocale)

  // no return means allow navigation to proceed
  return
})

export default router
