export const hashCode = (text: string) => {
  if (text.length === 0) {
    return '';
  }

  let hash = 0;

  for (let i = 0; i < text.length; i++) {
    const chr = text.charCodeAt(i);

    hash = (hash << 5) - hash + chr;
    hash |= 0;
  }

  return hash.toString();
};
