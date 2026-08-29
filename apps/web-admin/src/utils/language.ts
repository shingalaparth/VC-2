const supportedLanguage = {
  en: {
    iso: 'en',
    longIso: 'en-GB',
    label: 'English (United Kingdom)',
  },
  fr: {
    iso: 'fr',
    longIso: 'fr-FR',
    label: 'French',
  },
};

export const isSupportedLanguage = (pathname: string) => {
  return Object.keys(supportedLanguage).some((key) => pathname?.startsWith(`/${key}`));
};
