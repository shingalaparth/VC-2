import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Unstable_Grid2';

import { appConfig } from 'src/provider/app-config/app-config-provider';

import { EmptyContent } from 'src/components/empty-content';

import { CheckoutCartProductList } from './checkout-cart-product-list';
import { CheckoutSummary } from './checkout-summary';
import { useCheckoutContext } from './context';

// ----------------------------------------------------------------------

export function CheckoutCart() {
  const checkout = useCheckoutContext();

  const empty = !checkout.items.length;

  return (
    <Grid
      container
      spacing={3}
    >
      <Grid
        xs={12}
        md={8}
      >
        <Card sx={{ mb: 3 }}>
          <CardHeader
            title={
              <Typography variant='h6'>
                Cart
                <Typography
                  component='span'
                  sx={{ color: 'text.secondary' }}
                >
                  &nbsp;(
                  {checkout.totalItems} item)
                </Typography>
              </Typography>
            }
            sx={{ mb: 3 }}
          />

          {empty ? (
            <EmptyContent
              title='Cart is empty!'
              description='Look like you have no items in your shopping cart.'
              imgUrl={`${appConfig.assetsDir}/assets/icons/empty/ic-cart.svg`}
              sx={{ pt: 5, pb: 10 }}
            />
          ) : (
            <CheckoutCartProductList
              products={checkout.items}
              onDelete={checkout.onDeleteCart}
              onIncreaseQuantity={checkout.onIncreaseQuantity}
              onDecreaseQuantity={checkout.onDecreaseQuantity}
            />
          )}
        </Card>
      </Grid>

      <Grid
        xs={12}
        md={4}
      >
        <CheckoutSummary
          total={checkout.total}
          discount={checkout.discount}
          subtotal={checkout.subtotal}
          onApplyDiscount={checkout.onApplyDiscount}
        />

        <Button
          fullWidth
          size='large'
          type='submit'
          variant='contained'
          disabled={empty}
          onClick={checkout.onNextStep}
        >
          Check out
        </Button>
      </Grid>
    </Grid>
  );
}
