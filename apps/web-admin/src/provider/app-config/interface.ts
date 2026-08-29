type AuthMethod = 'jwt' | 'amplify' | 'firebase' | 'supabase' | 'auth0';

export type AppConfigOptions = {
  appName: string;
  appVersion: string;
  assetsDir: string;

  systemApi: {
    baseUrl: string;
  };

  // TODO: should remove below lines on production
  serverUrl: string;
  auth: {
    method: AuthMethod;
    skip: boolean;
    redirectPath: string;
  };
  mapboxApiKey: string;
  firebase: {
    appId: string;
    apiKey: string;
    projectId: string;
    authDomain: string;
    storageBucket: string;
    measurementId: string;
    messagingSenderId: string;
  };
  amplify: { userPoolId: string; userPoolWebClientId: string; region: string };
  auth0: { clientId: string; domain: string; callbackUrl: string };
  supabase: { url: string; key: string };
};
