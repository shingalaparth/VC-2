import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Checkbox,
  Chip,
  Divider,
  FormControlLabel,
  FormGroup,
  Grid,
  Stack,
  Typography,
} from '@mui/material';
import React from 'react';
import { Term } from 'src/components/term/term';
import {
  ALL_USER_PERMISSIONS,
  DEFAULT_USER_PERMISSIONS,
  USER_PERMISSION_LABELS,
  UserPermission,
} from 'src/utils/role-permissions';

interface UserPermissionSelectorProps {
  selectedPermissions: string[];
  onChange: (permissions: string[]) => void;
  role: string;
  disabled?: boolean;
}

export const UserPermissionSelector: React.FC<UserPermissionSelectorProps> = ({
  selectedPermissions = [],
  onChange,
  role,
  disabled = false,
}) => {
  const isElevated = role === 'admin' || role === 'superAdmin';

  const handleToggle = (permission: string) => {
    if (disabled || isElevated) return;

    if (selectedPermissions.includes(permission)) {
      onChange(selectedPermissions.filter((p) => p !== permission));
    } else {
      onChange([...selectedPermissions, permission]);
    }
  };

  const handleSelectAll = () => {
    if (disabled || isElevated) return;
    onChange([...ALL_USER_PERMISSIONS]);
  };

  const handleDeselectAll = () => {
    if (disabled || isElevated) return;
    onChange([]);
  };

  const handleResetDefault = () => {
    if (disabled || isElevated) return;
    onChange([...DEFAULT_USER_PERMISSIONS]);
  };

  const allSelected =
    !isElevated && ALL_USER_PERMISSIONS.every((p) => selectedPermissions.includes(p));

  if (isElevated) {
    return (
      <Card
        variant='outlined'
        sx={{ bgcolor: 'background.neutral', borderColor: 'divider' }}
      >
        <CardContent sx={{ 'py': 2, '&:last-child': { pb: 2 } }}>
          <Stack
            direction='row'
            alignItems='center'
            spacing={1.5}
          >
            <Chip
              label='Full Access'
              color='primary'
              size='small'
              variant='soft'
            />
            <Typography
              variant='body2'
              color='text.secondary'
            >
              <Term>
                Admins and SuperAdmins have unrestricted access to all modules and settings.
              </Term>
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      variant='outlined'
      sx={{
        borderColor: 'divider',
        borderRadius: 2,
      }}
    >
      <CardHeader
        title={
          <Stack
            direction='row'
            alignItems='center'
            justifyContent='space-between'
            flexWrap='wrap'
            gap={1}
          >
            <Typography
              variant='subtitle1'
              fontWeight={600}
            >
              <Term>Module Permissions</Term>
            </Typography>
            <Stack
              direction='row'
              spacing={1}
            >
              <Button
                size='small'
                variant='outlined'
                onClick={allSelected ? handleDeselectAll : handleSelectAll}
                disabled={disabled}
                sx={{ textTransform: 'none', py: 0.5 }}
              >
                <Term>{allSelected ? 'Deselect All' : 'Select All'}</Term>
              </Button>
              <Button
                size='small'
                variant='text'
                onClick={handleResetDefault}
                disabled={disabled}
                sx={{ textTransform: 'none', py: 0.5 }}
              >
                <Term>Default Permissions</Term>
              </Button>
            </Stack>
          </Stack>
        }
        subheader={
          <Typography
            variant='caption'
            color='text.secondary'
          >
            <Term>Select which dashboard modules and features this user can access.</Term>
          </Typography>
        }
        sx={{ pb: 1.5 }}
      />
      <Divider />
      <CardContent sx={{ pt: 2 }}>
        <FormGroup>
          <Grid
            container
            spacing={1.5}
          >
            {ALL_USER_PERMISSIONS.map((permissionKey) => {
              const label =
                USER_PERMISSION_LABELS[permissionKey as UserPermission] || permissionKey;
              const isChecked = selectedPermissions.includes(permissionKey);

              return (
                <Grid
                  item
                  xs={12}
                  sm={6}
                  md={6}
                  key={permissionKey}
                >
                  <Box
                    onClick={() => handleToggle(permissionKey)}
                    sx={{
                      'display': 'flex',
                      'alignItems': 'center',
                      'p': 1,
                      'px': 1.5,
                      'borderRadius': 1.5,
                      'border': '1px solid',
                      'borderColor': isChecked ? 'primary.main' : 'divider',
                      'bgcolor': isChecked ? 'action.selected' : 'background.paper',
                      'cursor': disabled ? 'default' : 'pointer',
                      'transition': (theme) =>
                        theme.transitions.create(['background-color', 'border-color']),
                      '&:hover': {
                        bgcolor: isChecked ? 'action.selected' : 'action.hover',
                      },
                    }}
                  >
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={isChecked}
                          onChange={() => handleToggle(permissionKey)}
                          disabled={disabled}
                          size='small'
                          sx={{ p: 0.5, mr: 0.5 }}
                        />
                      }
                      label={
                        <Typography
                          variant='body2'
                          fontWeight={isChecked ? 600 : 400}
                        >
                          <Term>{label}</Term>
                        </Typography>
                      }
                      sx={{ m: 0, width: '100%', userSelect: 'none' }}
                    />
                  </Box>
                </Grid>
              );
            })}
          </Grid>
        </FormGroup>
      </CardContent>
    </Card>
  );
};
