import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Unstable_Grid2';
import { _addressBooks } from 'src/_mock';
import { Iconify } from 'src/components/iconify';
import { useBoolean } from 'src/hooks/use-boolean';
import { AddressItem, AddressNewForm } from '../address';
import { CheckoutSummary } from './checkout-summary';
import { useCheckoutContext } from './context';

export function CheckoutBillingAddress() {
  const checkout = useCheckoutContext();
  const addressForm = useBoolean();

  return (
    <>
      <Grid
        container
        spacing={3}
      >
        <Grid
          xs={12}
          md={8}
        >
          {_addressBooks.slice(0, 4).map((address) => (
            <AddressItem
              key={address.id}
              address={address as any}
              action={
                <Stack
                  flexDirection='row'
                  flexWrap='wrap'
                  flexShrink={0}
                >
                  {!address.primary && (
                    <Button
                      size='small'
                      color='error'
                      sx={{ mr: 1 }}
                    >
                      Delete
                    </Button>
                  )}
                  <Button
                    variant='outlined'
                    size='small'
                    onClick={() => checkout.onCreateBilling(address as any)}
                  >
                    Deliver to this address
                  </Button>
                </Stack>
              }
              sx={{
                p: 3,
                mb: 3,
                borderRadius: 2,
                boxShadow: (theme) => theme.customShadows.card,
              }}
            />
          ))}

          <Stack
            direction='row'
            justifyContent='space-between'
          >
            <Button
              size='small'
              color='inherit'
              onClick={checkout.onBackStep}
              startIcon={<Iconify icon='eva:arrow-ios-back-fill' />}
            >
              Back
            </Button>

            <Button
              size='small'
              color='primary'
              onClick={addressForm.onTrue}
              startIcon={<Iconify icon='mingcute:add-line' />}
            >
              New address
            </Button>
          </Stack>
        </Grid>

        <Grid
          xs={12}
          md={4}
        >
          <CheckoutSummary
            total={checkout.total}
            subtotal={checkout.subtotal}
            discount={checkout.discount}
          />
        </Grid>
      </Grid>

      <AddressNewForm
        open={addressForm.value}
        onClose={addressForm.onFalse}
        onCreate={checkout.onCreateBilling}
      />
    </>
  );
}
