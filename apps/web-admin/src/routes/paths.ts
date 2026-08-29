import { paramCase } from 'src/utils/change-case';

const LANG_PREFIXED: string = '';
const ROOT: string = `${LANG_PREFIXED}`;
const AUTH_ROOT: string = `${ROOT}/auth`;
const DASHBOARD_ROOT: string = `${ROOT}/dashboard`;

export const paths = {
  root: ROOT,
  notFound: '/404',
  comingSoon: '/coming-soon',
  maintenance: '/maintenance',
  pricing: '/pricing',
  payment: '/payment',
  about: '/about-us',
  contact: '/contact-us',
  faqs: '/faqs',
  page403: '/error/403',
  page404: '/error/404',
  page500: '/error/500',
  components: '/components',
  // MY_NEW_BRAND: Template-vendor links were removed; replace MY_DOMAIN with pages you control.
  docs: 'https://MY_DOMAIN/docs',
  changelog: 'https://MY_DOMAIN/changelog',
  zoneStore: 'https://MY_DOMAIN',
  productSite: 'https://MY_DOMAIN',
  freeUI: 'https://MY_DOMAIN',
  figmaUrl: 'https://MY_DOMAIN/design',
  // AUTH_ROOT
  auth: {
    root: AUTH_ROOT,
    amplify: {
      signIn: `${AUTH_ROOT}/amplify/sign-in`,
      verify: `${AUTH_ROOT}/amplify/verify`,
      signUp: `${AUTH_ROOT}/amplify/sign-up`,
      updatePassword: `${AUTH_ROOT}/amplify/update-password`,
      resetPassword: `${AUTH_ROOT}/amplify/reset-password`,
    },
    jwt: {
      signIn: `${AUTH_ROOT}/sign-in`,
      signUp: `${AUTH_ROOT}/sign-up`,
    },
    firebase: {
      signIn: `${AUTH_ROOT}/firebase/sign-in`,
      verify: `${AUTH_ROOT}/firebase/verify`,
      signUp: `${AUTH_ROOT}/firebase/sign-up`,
      resetPassword: `${AUTH_ROOT}/firebase/reset-password`,
    },
    auth0: {
      signIn: `${AUTH_ROOT}/auth0/sign-in`,
    },
    supabase: {
      signIn: `${AUTH_ROOT}/supabase/sign-in`,
      verify: `${AUTH_ROOT}/supabase/verify`,
      signUp: `${AUTH_ROOT}/supabase/sign-up`,
      updatePassword: `${AUTH_ROOT}/supabase/update-password`,
      resetPassword: `${AUTH_ROOT}/supabase/reset-password`,
    },
  },
  // DASHBOARD_ROOT
  dashboard: {
    root: DASHBOARD_ROOT,
    agent: {
      root: `${DASHBOARD_ROOT}/agent`,
      list: `${DASHBOARD_ROOT}/agent/list`,
      new: `${DASHBOARD_ROOT}/agent/new`,
      details: (id: string) => `${DASHBOARD_ROOT}/agent/${id}`,
      edit: (id: string) => `${DASHBOARD_ROOT}/agent/${id}/edit`,
      initiateCall: (id: string) => `${DASHBOARD_ROOT}/agent/${id}/initiate-call`,
    },
    functions: {
      root: `${DASHBOARD_ROOT}/function`,
      list: `${DASHBOARD_ROOT}/function/list`,
      new: `${DASHBOARD_ROOT}/function/new`,
      details: (id: string) => `${DASHBOARD_ROOT}/function/${id}`,
      edit: (id: string) => `${DASHBOARD_ROOT}/function/${id}/edit`,
    },
    agentFunction: {
      root: `${DASHBOARD_ROOT}/binding`,
      list: `${DASHBOARD_ROOT}/binding/list`,
      new: `${DASHBOARD_ROOT}/binding/new`,
      details: (id: string) => `${DASHBOARD_ROOT}/binding/${id}`,
      edit: (id: string) => `${DASHBOARD_ROOT}/binding/${id}/edit`,
    },

    llm: {
      root: `${DASHBOARD_ROOT}/llm`,
      list: `${DASHBOARD_ROOT}/llm/list`,
      new: `${DASHBOARD_ROOT}/llm/new`,
      details: (id: string) => `${DASHBOARD_ROOT}/llm/${id}`,
      edit: (id: string) => `${DASHBOARD_ROOT}/llm/${id}/edit`,
    },
    stt: {
      root: `${DASHBOARD_ROOT}/stt`,
      list: `${DASHBOARD_ROOT}/stt/list`,
      new: `${DASHBOARD_ROOT}/stt/new`,
      details: (id: string) => `${DASHBOARD_ROOT}/stt/${id}`,
      edit: (id: string) => `${DASHBOARD_ROOT}/stt/${id}/edit`,
    },
    tts: {
      root: `${DASHBOARD_ROOT}/tts`,
      list: `${DASHBOARD_ROOT}/tts/list`,
      new: `${DASHBOARD_ROOT}/tts/new`,
      details: (id: string) => `${DASHBOARD_ROOT}/tts/${id}`,
      edit: (id: string) => `${DASHBOARD_ROOT}/tts/${id}/edit`,
    },
    did: {
      root: `${DASHBOARD_ROOT}/did`,
      list: `${DASHBOARD_ROOT}/did/list`,
      new: `${DASHBOARD_ROOT}/did/new`,
      details: (id: string) => `${DASHBOARD_ROOT}/did/${id}`,
      edit: (id: string) => `${DASHBOARD_ROOT}/did/${id}/edit`,
    },

    user: {
      root: `${DASHBOARD_ROOT}/user`,
      new: `${DASHBOARD_ROOT}/user/new`,
      list: `${DASHBOARD_ROOT}/user/list`,
      cards: `${DASHBOARD_ROOT}/user/cards`,
      profile: `${DASHBOARD_ROOT}/user/profile`,
      account: `${DASHBOARD_ROOT}/user/account`,
      edit: (id: string) => `${DASHBOARD_ROOT}/user/${id}/edit`,
    },

    logs: {
      root: `${DASHBOARD_ROOT}/logs`,
      list: `${DASHBOARD_ROOT}/logs/list`,
    },
    podLogs: {
      root: `${DASHBOARD_ROOT}/pod-logs`,
    },
    recordings: {
      root: `${DASHBOARD_ROOT}/recordings`,
      list: `${DASHBOARD_ROOT}/recordings/list`,
    },
    campaign: {
      root: `${DASHBOARD_ROOT}/campaign`,
      list: `${DASHBOARD_ROOT}/campaign/list`,
      new: `${DASHBOARD_ROOT}/campaign/new`,
      details: (id: string) => `${DASHBOARD_ROOT}/campaign/${id}`,
    },

    // TODO: remove below
    mail: `${DASHBOARD_ROOT}/mail`,
    chat: `${DASHBOARD_ROOT}/chat`,
    blank: `${DASHBOARD_ROOT}/blank`,
    kanban: `${DASHBOARD_ROOT}/kanban`,
    calendar: `${DASHBOARD_ROOT}/calendar`,
    fileManager: `${DASHBOARD_ROOT}/file-manager`,
    permission: `${DASHBOARD_ROOT}/permission`,
    general: {
      app: `${DASHBOARD_ROOT}/app`,
      ecommerce: `${DASHBOARD_ROOT}/ecommerce`,
      analytics: `${DASHBOARD_ROOT}/analytics`,
      banking: `${DASHBOARD_ROOT}/banking`,
      booking: `${DASHBOARD_ROOT}/booking`,
      file: `${DASHBOARD_ROOT}/file`,
      course: `${DASHBOARD_ROOT}/course`,
    },
    product: {
      root: `${DASHBOARD_ROOT}/product`,
      new: `${DASHBOARD_ROOT}/product/new`,
      details: (id: string) => `${DASHBOARD_ROOT}/product/${id}`,
      edit: (id: string) => `${DASHBOARD_ROOT}/product/${id}/edit`,
    },
    invoice: {
      root: `${DASHBOARD_ROOT}/invoice`,
      new: `${DASHBOARD_ROOT}/invoice/new`,
      details: (id: string) => `${DASHBOARD_ROOT}/invoice/${id}`,
      edit: (id: string) => `${DASHBOARD_ROOT}/invoice/${id}/edit`,
    },
    post: {
      root: `${DASHBOARD_ROOT}/post`,
      new: `${DASHBOARD_ROOT}/post/new`,
      details: (title: string) => `${DASHBOARD_ROOT}/post/${paramCase(title)}`,
      edit: (title: string) => `${DASHBOARD_ROOT}/post/${paramCase(title)}/edit`,
    },
    order: {
      root: `${DASHBOARD_ROOT}/order`,
      details: (id: string) => `${DASHBOARD_ROOT}/order/${id}`,
    },
    job: {
      root: `${DASHBOARD_ROOT}/job`,
      new: `${DASHBOARD_ROOT}/job/new`,
      details: (id: string) => `${DASHBOARD_ROOT}/job/${id}`,
      edit: (id: string) => `${DASHBOARD_ROOT}/job/${id}/edit`,
    },
    tour: {
      root: `${DASHBOARD_ROOT}/tour`,
      new: `${DASHBOARD_ROOT}/tour/new`,
      details: (id: string) => `${DASHBOARD_ROOT}/tour/${id}`,
      edit: (id: string) => `${DASHBOARD_ROOT}/tour/${id}/edit`,
    },
  },
};

export const isLangRequiredInRoute = () => {
  return LANG_PREFIXED !== '';
};
