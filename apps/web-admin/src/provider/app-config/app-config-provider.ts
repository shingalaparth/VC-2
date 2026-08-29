import type { AppConfigOptions } from 'src/provider/app-config/interface';
import { paths } from 'src/routes/paths';

const appConfigProvider = (): AppConfigOptions => {
  return {
    // MY_NEW_BRAND: Browser branding and API routing now use owner-controlled variables with standalone defaults.
    appName: import.meta.env.VITE_APP_NAME ?? 'MY_NEW_BRAND',
    appVersion: import.meta.env.VITE_APP_VERSION ?? '',
    assetsDir: import.meta.env.VITE_ASSETS_DIR ?? '',

    systemApi: {
      baseUrl: import.meta.env.VITE_SYSTEM_API_BASE_URL ?? 'http://localhost:7022',
    },

    // TODO: should remove below lines
    serverUrl: import.meta.env.VITE_SERVER_URL ?? '',
    auth: {
      method: 'jwt',
      skip: false,
      redirectPath: paths.dashboard.root,
    },
    mapboxApiKey: import.meta.env.VITE_MAPBOX_API_KEY ?? '',
    firebase: {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? '',
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? '',
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? '',
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? '',
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '',
      appId: import.meta.env.VITE_FIREBASE_APPID ?? '',
      measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID ?? '',
    },
    amplify: {
      userPoolId: import.meta.env.VITE_AWS_AMPLIFY_USER_POOL_ID ?? '',
      userPoolWebClientId: import.meta.env.VITE_AWS_AMPLIFY_USER_POOL_WEB_CLIENT_ID ?? '',
      region: import.meta.env.VITE_AWS_AMPLIFY_REGION ?? '',
    },
    auth0: {
      clientId: import.meta.env.VITE_AUTH0_CLIENT_ID ?? '',
      domain: import.meta.env.VITE_AUTH0_DOMAIN ?? '',
      callbackUrl: import.meta.env.VITE_AUTH0_CALLBACK_URL ?? '',
    },
    supabase: {
      url: import.meta.env.VITE_SUPABASE_URL ?? '',
      key: import.meta.env.VITE_SUPABASE_ANON_KEY ?? '',
    },
  };
};

export const appConfig: AppConfigOptions = appConfigProvider();
