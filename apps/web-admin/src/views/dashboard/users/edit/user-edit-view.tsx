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
import { UserSchema } from 'src/models';
import { dateTimeHelper } from 'src/utils/date-time-helper';
import { UserPermissionSelector } from 'src/sections/user/user-permission-selector';
import { useUserEditView } from './use-user-edit-view';

export const UserEditView = () => {
  const { editUserForm } = useUserEditView();
  const { fieldError, fieldHasError } = createFormFieldErrorHelpers(editUserForm);

  return (
    <FormPageSimpleFormLayout
      title={<Term transform='capitalize'>edit user</Term>}
      subtitle={<Term>Update account name and email; role and timestamps are read-only.</Term>}
      info={
        <Term>
          Change display name or email as needed. Role cannot be edited here; created and updated
          timestamps are shown for reference only.
        </Term>
      }
    >
      <Grid
        container
        spacing={4}
        component='form'
        onSubmit={editUserForm.handleSubmit}
      >
        <Grid
          item
          xs={12}
        >
          <FormPageFormActionsBar>
            <FormPageSubmitButton>
              <Term>update</Term>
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
              name='id'
              disabled
              label={<Term>id</Term>}
              type='text'
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              value={editUserForm.values.id}
              onChange={editUserForm.handleChange}
              onBlur={editUserForm.handleBlur}
              error={fieldHasError('id')}
              helperText={
                fieldError('id') ? <FormFieldHelper message={fieldError('id')!} /> : undefined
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
              name='firstName'
              label={<Term>name</Term>}
              type='text'
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              value={editUserForm.values.firstName}
              onChange={editUserForm.handleChange}
              onBlur={editUserForm.handleBlur}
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
              type='text'
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              value={editUserForm.values.email}
              onChange={editUserForm.handleChange}
              onBlur={editUserForm.handleBlur}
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
          <FormControl
            fullWidth
            sx={formPageBasicFieldSx}
            error={fieldHasError('role')}
          >
            <InputLabel shrink>
              <Term>role</Term>
            </InputLabel>
            <Select
              onChange={editUserForm.handleChange}
              onBlur={editUserForm.handleBlur}
              error={fieldHasError('role')}
              label={<Term>role</Term>}
              name='role'
              disabled
              value={editUserForm.values.role}
            >
              {Object.values(UserSchema.shape.role.enum).map((role) => {
                return (
                  <MenuItem
                    value={role}
                    key={role}
                  >
                    <Term>{role}</Term>
                  </MenuItem>
                );
              })}
            </Select>
            <FormFieldMessage message={fieldError('role')} />
          </FormControl>
        </Grid>

        <Grid
          item
          xs={12}
          md={6}
        >
          <FormControl fullWidth>
            <TextField
              name='createdAt'
              label={<Term>created at</Term>}
              type='text'
              disabled
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              value={dateTimeHelper().format(editUserForm.values.createdAt)}
              onChange={editUserForm.handleChange}
              onBlur={editUserForm.handleBlur}
              error={fieldHasError('createdAt')}
              helperText={
                fieldError('createdAt') ? (
                  <FormFieldHelper message={fieldError('createdAt')!} />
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
              name='updatedAt'
              label={<Term>updated at</Term>}
              type='text'
              disabled
              InputLabelProps={{ shrink: true }}
              sx={formPageBasicFieldSx}
              value={editUserForm.values.updatedAt}
              onChange={editUserForm.handleChange}
              onBlur={editUserForm.handleBlur}
              error={fieldHasError('updatedAt')}
              helperText={
                fieldError('updatedAt') ? (
                  <FormFieldHelper message={fieldError('updatedAt')!} />
                ) : undefined
              }
              FormHelperTextProps={{ component: 'div', sx: formPageFieldMessageSx }}
            />
          </FormControl>
        </Grid>

        <Grid
          item
          xs={12}
        >
          <UserPermissionSelector
            role={editUserForm.values.role ?? 'user'}
            selectedPermissions={editUserForm.values.permissions ?? []}
            onChange={(newPerms) => editUserForm.setFieldValue('permissions', newPerms)}
          />
        </Grid>
      </Grid>
    </FormPageSimpleFormLayout>
  );
};
