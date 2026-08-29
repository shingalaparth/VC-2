import { Helmet } from 'react-helmet-async';
import { _invoices } from 'src/_mock/_invoice';
import { appConfig } from 'src/provider/app-config/app-config-provider';
import { useParams } from 'src/routes/hooks';
import { InvoiceDetailsView } from 'src/sections/invoice/view';

const metadata = { title: `Invoice details | Dashboard - ${appConfig.appName}` };

export default function Page() {
  const { id = '' } = useParams();

  const currentInvoice = _invoices.find((invoice) => invoice.id === id);

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <InvoiceDetailsView invoice={currentInvoice as any} />
    </>
  );
}
