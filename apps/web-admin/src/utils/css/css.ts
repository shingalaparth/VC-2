export const mergeCSSClass = (...classes: (string | undefined)[]) => {
  return classes.filter((item) => item).join(' ');
};
