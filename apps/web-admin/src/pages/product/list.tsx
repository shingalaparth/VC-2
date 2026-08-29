import { Helmet } from 'react-helmet-async';

import { useGetProducts } from 'src/actions/product';
import { appConfig } from 'src/provider/app-config/app-config-provider';

import { ProductShopView } from 'src/sections/product/view';

// ----------------------------------------------------------------------

const metadata = { title: `Product shop - ${appConfig.appName}` };

export default function Page() {
  const { products, productsLoading } = useGetProducts();

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <ProductShopView
        products={products}
        loading={productsLoading}
      />
    </>
  );
}
