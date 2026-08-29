import { Helmet } from 'react-helmet-async';
import { _orders } from 'src/_mock/_order';
import { appConfig } from 'src/provider/app-config/app-config-provider';
import { useParams } from 'src/routes/hooks';
import { OrderDetailsView } from 'src/sections/order/view';

const metadata = { title: `Order details | Dashboard - ${appConfig.appName}` };

export default function Page() {
  const { id = '' } = useParams();

  const currentOrder = _orders.find((order) => order.id === id);

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <OrderDetailsView order={currentOrder as any} />
    </>
  );
}
