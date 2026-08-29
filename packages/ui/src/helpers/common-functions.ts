export const sleep = async (timeout = 1000) => {
  return new Promise((resolve) => {
    setTimeout(resolve, timeout);
  });
};

export const isTruthy = (value: unknown | undefined | null | string | boolean) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return ['true', true].includes(value as any);
};
