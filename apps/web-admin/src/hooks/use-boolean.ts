import { useCallback, useMemo, useState } from 'react';

export type UseBooleanReturn = {
  value: boolean;
  bag: any;
  setBag: (bag: any) => void;
  onTrue: () => void;
  onFalse: () => void;
  onToggle: () => void;
  setValue: React.Dispatch<React.SetStateAction<boolean>>;
};

export function useBoolean(defaultValue: boolean = false): UseBooleanReturn {
  const [value, setValue] = useState(defaultValue);
  const [bag, setBag] = useState({});

  const onTrue = useCallback(() => {
    setValue(true);
  }, []);

  const onFalse = useCallback(() => {
    setValue(false);
  }, []);

  const onToggle = useCallback(() => {
    setValue((prev) => !prev);
  }, []);

  const memoizedValue = useMemo(
    () => ({
      value,
      bag,
      setBag,
      onTrue,
      onFalse,
      onToggle,
      setValue,
    }),
    [value, bag, setBag, onTrue, onFalse, onToggle, setValue]
  );

  return memoizedValue;
}
