import { Box, Button, Grid, Modal, Typography } from '@mui/material';
import { ReactBasicProps } from '@repo/ui';
import { AnimatePresence, m } from 'framer-motion';
import { ReactNode } from 'react';
import { Term } from 'src/components/term/term';
import { useMobile } from 'src/hooks/use-mobile';

type MuiModalProps = ReactBasicProps & {
  open: boolean;
  handleClose: () => void;

  title?: string | ReactNode;

  action?: ReactNode;
  allowCloseAction?: boolean;

  maxWidth?: string;
};

export const MuiModal = ({
  children = <></>,
  open,
  handleClose,
  title = '',
  allowCloseAction = false,
  maxWidth = '500px',

  action,
}: MuiModalProps) => {
  const { isMobile } = useMobile();

  return (
    <Modal
      open={open}
      onClose={handleClose}
    >
      <AnimatePresence initial={open}>
        <m.div
          data-framer-appear-id='new'
          {...(!isMobile && {
            initial: { translateY: '100vh' },
            animate: { translateY: '50vh' },
            exit: { translateY: '100vh' },
          })}
        >
          <Box
            sx={{
              position: 'absolute' as const,
              ...(!isMobile && { top: '50%' }),
              ...(isMobile && { bottom: '0' }),
              left: isMobile ? 0 : '50%',
              transform: isMobile ? 'unset' : 'translate(-50%, -50%)',
              width: isMobile ? '100%' : maxWidth,
              bgcolor: 'background.default',
              boxShadow: 24,
            }}
          >
            <Grid
              container
              flexDirection={'column'}
            >
              <Grid
                item
                xs={12}
                sx={{
                  backgroundColor: 'background.paper',
                  px: 2,
                  py: 1,
                }}
              >
                <Typography variant='h6'>{title}</Typography>
              </Grid>
              <Grid
                item
                xs={12}
                sx={{
                  px: 2,
                  pt: 2,
                  pb: 4,
                }}
              >
                {children}
              </Grid>
              <Grid
                item
                xs={12}
                container
                flexDirection={'row'}
                justifyContent={'flex-end'}
                gap={1}
                sx={{
                  p: 1,
                  borderTop: (theme) => `solid 1px ${theme.palette.divider}`,
                }}
              >
                <>
                  {action && allowCloseAction && (
                    <Button
                      variant={'outlined'}
                      onClick={handleClose}
                    >
                      <Term>close</Term>
                    </Button>
                  )}
                </>

                {action || (
                  <Button
                    variant={'outlined'}
                    onClick={handleClose}
                  >
                    <Term>close</Term>
                  </Button>
                )}
              </Grid>
            </Grid>
          </Box>
        </m.div>
      </AnimatePresence>
    </Modal>
  );
};
