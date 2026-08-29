interface CookieOptions {
  maxAge?: number;
  domain?: string;
  path?: string;
  expires?: string;
}

export const CookieStore = () => {
  const parseCookies = () => {
    return document.cookie.split(';').reduce((obj, next) => {
      const [key, value] = next.split('=');

      if (value && value.trim() && key) {
        Object.assign(obj, { [key.trim()]: value.trim() });
      }

      return obj;
    }, {});
  };

  const get = (key: string) => {
    const cookies = parseCookies();
    const value = cookies[key as keyof typeof cookies];

    return value;
  };

  const set = (key: string, value: string | number | boolean, options?: CookieOptions) => {
    if ([null, undefined, 'undefined', 'null', '', ' '].includes(value as string)) {
      return false;
    }

    const cookieOptions = transformCookieOptions(options);
    document.cookie = `${key}=${value}; ${cookieOptions}`;

    return true;
  };

  const remove = (key: string, options: CookieOptions) => {
    if (key) {
      options.maxAge = 0;
      options.expires = 'Thu, 01 Jan 1970 00:00:01 GMT';

      set(key, '_remove_', options);
    }
  };

  const transformCookieOptions = (options: CookieOptions = {}) => {
    return Object.keys(options || {})
      .reduce((arr, next) => {
        const value = options[next as keyof typeof options];

        if (value) {
          switch (next as keyof CookieOptions) {
            case 'maxAge':
              arr.push(`max-age=${value}`);
              break;
            default:
              arr.push(`${next}=${value}`);
          }
        }

        return arr;
      }, [] as string[])
      .join('; ');
  };

  return { get, set, remove };
};
