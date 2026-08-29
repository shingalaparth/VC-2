import dayjs from 'dayjs';
import localizedFormat from 'dayjs/plugin/localizedFormat';

dayjs.extend(localizedFormat);

export const dateTimeHelper = () => {
  const format = (date: string | Date | number, format: string = 'LL') => {
    return dayjs(date).format(format);
  };

  return { format };
};
