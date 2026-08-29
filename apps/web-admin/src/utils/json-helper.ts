export const safeParseJSON = (value: string) => {
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
};

export const safeStringifyJSON = (value: any, fn?: () => void, space?: number) => {
  try {
    return JSON.stringify(value, fn, space);
  } catch {
    return value;
  }
};
