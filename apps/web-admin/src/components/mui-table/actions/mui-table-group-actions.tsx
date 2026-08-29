import { KeyboardArrowDown as KeyboardArrowDownIcon } from '@mui/icons-material';
import { Button, Divider, Menu, MenuItem } from '@mui/material';
import { Fragment, useState } from 'react';
import { Term } from 'src/components/term/term';
import { MuiTableGroupActionsSchema } from '../interface';

interface MuiTableGroupActionsProps {
  options: MuiTableGroupActionsSchema;
  record: any;
}

export const MuiTableGroupActions = ({ options, record }: MuiTableGroupActionsProps) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <div>
      <Button
        id='demo-customized-button'
        aria-controls={open ? 'demo-customized-menu' : undefined}
        aria-haspopup='true'
        aria-expanded={open ? 'true' : undefined}
        variant='contained'
        disableElevation
        onClick={handleClick}
        endIcon={<KeyboardArrowDownIcon />}
      >
        <Term>options</Term>
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
      >
        {options.map((option: any) => {
          const { isDisabled = () => false, sx } = option;

          if (option.divider) {
            return (
              <Fragment key={option.key}>
                <MenuItem
                  onClick={() => option.handler({ record })}
                  disableRipple
                >
                  <Term>{option.label()}</Term>
                </MenuItem>
                <Divider sx={{ my: 0.5 }} />
              </Fragment>
            );
          }

          return (
            <MenuItem
              sx={sx}
              onClick={() => {
                option.handler({ record });
                handleClose();
              }}
              disabled={isDisabled({ record })}
              disableRipple
            >
              <Term>{option.label()}</Term>
            </MenuItem>
          );
        })}
      </Menu>
    </div>
  );
};
