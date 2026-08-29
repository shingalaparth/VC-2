export const safeStringify = (value?: string | object) => {
  if (!value) {
    return value;
  }

  try {
    return JSON.stringify(value);
  } catch (reason) {
    console.error(reason);

    return value;
  }
};

export const safeJsonParse = (value?: string) => {
  if (!value) {
    return value;
  }

  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
};

export const beautyJSON = (value?: string | object) => {
  if (!value) {
    return JSON.stringify({}, undefined, 4);
  }

  try {
    return JSON.stringify(typeof value === 'string' ? JSON.parse(value) : value, undefined, 4);
  } catch {
    return value;
  }
};
