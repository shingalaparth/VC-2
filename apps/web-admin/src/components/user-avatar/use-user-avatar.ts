export const useUserAvatar = () => {
  const stringToColor = (string: string) => {
    let hash = 0;

    for (let i = 0; i < string.length; i += 1) {
      hash = string.charCodeAt(i) + ((hash << 5) - hash);
    }

    let color = '#';

    for (let i = 0; i < 3; i += 1) {
      const value = (hash >> (i * 8)) & 0xff;
      color += `00${value.toString(16)}`.slice(-2);
    }

    return color;
  };

  const stringAvatar = (name: string) => {
    const [first, second] = name.split(' ') as unknown as [Array<any>, Array<any>];
    return {
      sx: {
        backgroundColor: stringToColor(name),
      },
      children: `${first[0]}${second[0]}`,
    };
  };

  return { stringToColor, stringAvatar };
};
