import { Button, Typography } from '@mui/material';
import { ReactBasicProps } from '@repo/ui';
import { ReactNode } from 'react';
import { Term } from 'src/components/term/term';
import { MuiModal } from '../mui-modal';

type ConfirmModalProps = ReactBasicProps & {
  open: boolean;
  handleClose: () => void;
  handleConfirm: () => void;
  title?: string | ReactNode;
};

export const ConfirmModal = ({
  open,
  handleClose,
  handleConfirm,
  children,
  title = 'confirmation',
}: ConfirmModalProps) => {
  return (
    <MuiModal
      open={open}
      title={title}
      handleClose={handleClose}
      allowCloseAction
      action={
        <>
          <Button
            variant={'contained'}
            onClick={handleConfirm}
          >
            <Term>confirm</Term>
          </Button>
        </>
      }
    >
      <Typography variant='h6'>{children}</Typography>
    </MuiModal>
  );
};
