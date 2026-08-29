import type { NavSectionProps } from 'src/components/nav-section';

import { paths } from 'src/routes/paths';

import { appConfig } from 'src/provider/app-config/app-config-provider';

import { Iconify } from 'src/components/iconify';
import { SvgColor } from 'src/components/svg-color';
import { ELEVATED_ROLES, isElevatedRole } from 'src/utils/role-permissions';

// ----------------------------------------------------------------------

const icon = (name: string) => (
  <SvgColor src={`${appConfig.assetsDir}/assets/icons/navbar/${name}.svg`} />
);

const iconify = (name: string) => <Iconify icon={name} />;

const ICONS = {
  agent: iconify('ic:outline-support-agent'),
  functions: iconify('ic:outline-functions'),
  agentFunction: iconify('ic:outline-compare-arrows'),
  llm: iconify('ic:outline-model-training'),
  stt: iconify('ic:outline-speaker-notes'),
  tts: iconify('ic:sharp-speaker-phone'),
  did: iconify('ic:sharp-dialer-sip'),
  user: iconify('ic:baseline-supervised-user-circle'),
  recordings: iconify('ic:outline-fiber-manual-record'),
  campaign: iconify('material-symbols:campaign-outline'),
  podLogs: iconify('ic:outline-terminal'),

  // remove below
  job: icon('ic-job'),
  blog: icon('ic-blog'),
  chat: icon('ic-chat'),
  mail: icon('ic-mail'),
  file: icon('ic-file'),
  lock: icon('ic-lock'),
  tour: icon('ic-tour'),
  order: icon('ic-order'),
  label: icon('ic-label'),
  blank: icon('ic-blank'),
  kanban: icon('ic-kanban'),
  folder: icon('ic-folder'),
  course: icon('ic-course'),
  banking: icon('ic-banking'),
  booking: icon('ic-booking'),
  invoice: icon('ic-invoice'),
  product: icon('ic-product'),
  calendar: icon('ic-calendar'),
  disabled: icon('ic-disabled'),
  external: icon('ic-external'),
  menuItem: icon('ic-menu-item'),
  ecommerce: icon('ic-ecommerce'),
  analytics: icon('ic-analytics'),
  dashboard: icon('ic-dashboard'),
  parameter: icon('ic-parameter'),
};

// ----------------------------------------------------------------------

type NavItems = NavSectionProps['data'][number]['items'];

const managerNavItems: NavItems = [
  {
    title: 'Dashboard',
    path: paths.dashboard.root,
    icon: ICONS.dashboard,
  },
  {
    title: 'Agents',
    path: paths.dashboard.agent.root,
    icon: ICONS.agent,
    permission: 'agents',
    children: [
      { title: 'List', path: paths.dashboard.agent.list },
      { title: 'Create', path: paths.dashboard.agent.new },
    ],
  },
  {
    title: 'Campaign',
    path: paths.dashboard.campaign.root,
    icon: ICONS.campaign,
    permission: 'campaign',
    children: [
      { title: 'List', path: paths.dashboard.campaign.list },
      { title: 'Create', path: paths.dashboard.campaign.new },
    ],
  },
  {
    title: 'Recordings',
    path: paths.dashboard.recordings.list,
    icon: ICONS.recordings,
    permission: 'recordings',
  },
  {
    title: 'Users',
    path: paths.dashboard.user.root,
    icon: ICONS.user,
    permission: 'users',
    children: [
      { title: 'List', path: paths.dashboard.user.list },
      { title: 'Create', path: paths.dashboard.user.new, roles: ['admin', 'superAdmin'] },
    ],
  },
];

const adminNavItems: NavItems = [
  {
    title: 'Functions',
    path: paths.dashboard.functions.root,
    icon: ICONS.functions,
    roles: [...ELEVATED_ROLES],
    children: [
      { title: 'List', path: paths.dashboard.functions.list },
      { title: 'Create', path: paths.dashboard.functions.new },
    ],
  },
  {
    title: 'Agent<>Function',
    path: paths.dashboard.agentFunction.root,
    icon: ICONS.agentFunction,
    roles: [...ELEVATED_ROLES],
    children: [
      { title: 'List', path: paths.dashboard.agentFunction.list },
      { title: 'Create', path: paths.dashboard.agentFunction.new },
    ],
  },
  {
    title: 'LLM',
    path: paths.dashboard.llm.root,
    icon: ICONS.llm,
    roles: [...ELEVATED_ROLES],
    children: [
      { title: 'List', path: paths.dashboard.llm.list },
      { title: 'Create', path: paths.dashboard.llm.new },
    ],
  },
  {
    title: 'STT',
    path: paths.dashboard.stt.root,
    icon: ICONS.stt,
    roles: [...ELEVATED_ROLES],
    children: [
      { title: 'List', path: paths.dashboard.stt.list },
      { title: 'Create', path: paths.dashboard.stt.new },
    ],
  },
  {
    title: 'TTS',
    path: paths.dashboard.tts.root,
    icon: ICONS.tts,
    roles: [...ELEVATED_ROLES],
    children: [
      { title: 'List', path: paths.dashboard.tts.list },
      { title: 'Create', path: paths.dashboard.tts.new },
    ],
  },
  {
    title: 'DID',
    path: paths.dashboard.did.root,
    icon: ICONS.did,
    roles: [...ELEVATED_ROLES],
    children: [
      { title: 'List', path: paths.dashboard.did.list },
      { title: 'Create', path: paths.dashboard.did.new },
    ],
  },
  {
    title: 'Pod Logs',
    path: paths.dashboard.podLogs.root,
    icon: ICONS.podLogs,
    roles: [...ELEVATED_ROLES],
  },
];

/** Left sidebar, mobile drawer, and page icon resolution */
export const sidebarNavData: NavSectionProps['data'] = [
  { subheader: 'Manager', items: managerNavItems, defaultOpen: true },
  { subheader: 'Admin', items: adminNavItems, defaultOpen: false },
];

/** Filter navigation data based on user role and granular permissions */
export function getFilteredNavData(
  role: string | undefined | null,
  permissions: string[] | undefined | null
): NavSectionProps['data'] {
  if (!role) {
    return [];
  }

  // Admin and SuperAdmin have full access
  if (isElevatedRole(role)) {
    return sidebarNavData;
  }

  const userPerms = permissions ?? [];

  const filterItems = (items: NavItems): NavItems => {
    return items
      .filter((item) => {
        // If an item specifies allowed roles, check it
        if (item.roles && !item.roles.includes(role)) {
          return false;
        }

        // If an item specifies a required permission, check if the user has it
        if (item.permission && !userPerms.includes(item.permission)) {
          return false;
        }

        return true;
      })
      .map((item) => {
        if (!item.children) {
          return item;
        }

        const filteredChildren = item.children.filter((child: any) => {
          if (child.roles && !child.roles.includes(role)) {
            return false;
          }
          if (child.permission && !userPerms.includes(child.permission)) {
            return false;
          }
          return true;
        });

        return {
          ...item,
          children: filteredChildren.length > 0 ? filteredChildren : undefined,
        };
      });
  };

  const filteredManager = filterItems(managerNavItems);
  const sections: NavSectionProps['data'] = [];

  if (filteredManager.length > 0) {
    sections.push({ subheader: 'Manager', items: filteredManager, defaultOpen: true });
  }

  return sections;
}

/** @deprecated Use sidebarNavData — kept for existing imports */
export const navData: NavSectionProps['data'] = sidebarNavData;
