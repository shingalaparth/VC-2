import { paths } from 'src/routes/paths';

import { appConfig } from 'src/provider/app-config/app-config-provider';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export const navData = [
  {
    title: 'Home',
    path: '/',
    icon: (
      <Iconify
        width={22}
        icon='solar:home-2-bold-duotone'
      />
    ),
  },
  {
    title: 'Components',
    path: paths.components,
    icon: (
      <Iconify
        width={22}
        icon='solar:atom-bold-duotone'
      />
    ),
  },
  {
    title: 'Pages',
    path: '/pages',
    icon: (
      <Iconify
        width={22}
        icon='solar:file-bold-duotone'
      />
    ),
    children: [
      {
        subheader: 'Other',
        items: [
          { title: 'About us', path: paths.about },
          { title: 'Contact us', path: paths.contact },
          { title: 'FAQs', path: paths.faqs },
          { title: 'Pricing', path: paths.pricing },
          { title: 'Payment', path: paths.payment },
          { title: 'Maintenance', path: paths.maintenance },
          { title: 'Coming soon', path: paths.comingSoon },
        ],
      },
      {
        subheader: 'Error',
        items: [
          { title: 'Page 403', path: paths.page403 },
          { title: 'Page 404', path: paths.page404 },
          { title: 'Page 500', path: paths.page500 },
        ],
      },
      {
        subheader: 'Dashboard',
        items: [{ title: 'Dashboard', path: appConfig.auth.redirectPath }],
      },
    ],
  },
  {
    title: 'Docs',
    icon: (
      <Iconify
        width={22}
        icon='solar:notebook-bold-duotone'
      />
    ),
    path: paths.docs,
  },
];
