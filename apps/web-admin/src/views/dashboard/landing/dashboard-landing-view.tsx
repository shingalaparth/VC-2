import { FormPage, FormPageHeading } from 'src/components/form-page';
import { Term } from 'src/components/term/term';

export const DashboardLandingView = () => {
  return (
    <FormPage>
      <FormPageHeading
        title={<Term>dashboard will come soon</Term>}
        subtitle={<Term>select a menu from left panel</Term>}
      />
    </FormPage>
  );
};
