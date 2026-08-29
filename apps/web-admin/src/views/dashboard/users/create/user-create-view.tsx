import { FormControl, Grid, InputLabel, MenuItem, Select, TextField } from '@mui/material';
import {
  FormFieldHelper,
  FormFieldMessage,
  FormPageFormActionsBar,
  FormPageSimpleFormLayout,
  FormPageSubmitButton,
  createFormFieldErrorHelpers,
  formPageBasicFieldSx,
  formPageFieldMessageSx,
} from 'src/components/form-page';
import { Term } from 'src/components/term/term';
import { ADMIN_CREATABLE_USER_ROLES } from 'src/models/admin-create-user-model';
import { UserPermissionSelector } from 'src/sections/user/user-permission-selector';
import { useUserCreateView } from './use-user-create-view';

export const UserCreateView = () => {
  const { createUserForm } = useUserCreateView();
  const { fieldError, fieldHasError } = createFormFieldErrorHelpers(createUserForm);

  return (
    <FormPageSimpleFormLayout
      title={<Term transform='capitalize'>create user</Term>}
      subtitle={<Term>Add a new user account with email, password, and role.</Term>}
      info={<Term>Fields marked with validation errors appear after submit or when touched.</Term>}
    >
      <Grid
        container
        spacing={4}
        component='form'
        onSubmit={createUserForm.handleSubmit}
      >
        <Grid
          item
          xs={12}
        >
          <FormPageFormActionsBar>
            <FormPageSubmitButton>
              <Term>create</Term>
            </FormPageSubmitButton>
          </FormPageFormActionsBar>
        </Grid>

        <Grid
          item
          xs={12}
          md={6}
        >
          <FormControl fullWidth>
            <TextField
              name='firstName'
              label={<Term>name</Term>}
              placeholder='Display name'
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              value={createUserForm.values.firstName ?? ''}
              onChange={createUserForm.handleChange}
              onBlur={createUserForm.handleBlur}
              error={fieldHasError('firstName')}
              helperText={
                fieldError('firstName') ? (
                  <FormFieldHelper message={fieldError('firstName')!} />
                ) : undefined
              }
              FormHelperTextProps={{ component: 'div', sx: formPageFieldMessageSx }}
            />
          </FormControl>
        </Grid>

        <Grid
          item
          xs={12}
          md={6}
        >
          <FormControl fullWidth>
            <TextField
              name='email'
              label={<Term>email</Term>}
              placeholder='user@example.com'
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              value={createUserForm.values.email ?? ''}
              onChange={createUserForm.handleChange}
              onBlur={createUserForm.handleBlur}
              error={fieldHasError('email')}
              helperText={
                fieldError('email') ? <FormFieldHelper message={fieldError('email')!} /> : undefined
              }
              FormHelperTextProps={{ component: 'div', sx: formPageFieldMessageSx }}
            />
          </FormControl>
        </Grid>

        <Grid
          item
          xs={12}
          md={6}
        >
          <FormControl fullWidth>
            <TextField
              name='password'
              label={<Term>password</Term>}
              type='password'
              placeholder='8+ characters'
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              value={createUserForm.values.password ?? ''}
              onChange={createUserForm.handleChange}
              onBlur={createUserForm.handleBlur}
              error={fieldHasError('password')}
              helperText={
                fieldError('password') ? (
                  <FormFieldHelper message={fieldError('password')!} />
                ) : undefined
              }
              FormHelperTextProps={{ component: 'div', sx: formPageFieldMessageSx }}
            />
          </FormControl>
        </Grid>

        <Grid
          item
          xs={12}
          md={6}
        >
          <FormControl
            fullWidth
            sx={formPageBasicFieldSx}
            error={fieldHasError('role')}
          >
            <InputLabel shrink>
              <Term>role</Term>
            </InputLabel>
            <Select
              onChange={createUserForm.handleChange}
              onBlur={createUserForm.handleBlur}
              label={<Term>role</Term>}
              name='role'
              value={createUserForm.values.role ?? ''}
            >
              {ADMIN_CREATABLE_USER_ROLES.map((role) => (
                <MenuItem
                  value={role}
                  key={role}
                >
                  <Term>{role}</Term>
                </MenuItem>
              ))}
            </Select>
            <FormFieldMessage message={fieldError('role')} />
          </FormControl>
        </Grid>

        <Grid
          item
          xs={12}
        >
          <UserPermissionSelector
            role={createUserForm.values.role ?? 'user'}
            selectedPermissions={createUserForm.values.permissions ?? []}
            onChange={(newPerms) => createUserForm.setFieldValue('permissions', newPerms)}
          />
        </Grid>
      </Grid>
    </FormPageSimpleFormLayout>
  );
};
