import 'src/global.css';

import { ToastProvider } from '@repo/ui';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from 'src/auth/context/jwt';
import { MotionLazy } from 'src/components/animate/motion-lazy';
import { defaultSettings, SettingsDrawer, SettingsProvider } from 'src/components/settings';
import { LocalizationProvider } from 'src/locales';
import { I18nProvider } from 'src/locales/i18n-provider';
import { router } from 'src/routes';
import { ThemeProvider } from 'src/theme/theme-provider';

const queryClient = new QueryClient();

export const App = () => {
  return (
    <I18nProvider>
      <LocalizationProvider>
        <AuthProvider>
          <SettingsProvider settings={defaultSettings}>
            <ThemeProvider>
              <MotionLazy>
                <QueryClientProvider client={queryClient}>
                  <ToastProvider />
                  <SettingsDrawer />

                  <RouterProvider router={router} />
                </QueryClientProvider>
              </MotionLazy>
            </ThemeProvider>
          </SettingsProvider>
        </AuthProvider>
      </LocalizationProvider>
    </I18nProvider>
  );
};
