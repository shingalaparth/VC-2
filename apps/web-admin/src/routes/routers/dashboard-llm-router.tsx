import { lazy } from 'react';
import { paths } from 'src/routes/paths';

const LLMListPage = lazy(
  () => import('src/pages/dashboard/large-language-model/list/large-language-model-list-page')
);
const LLMCreateNewPage = lazy(
  () => import('src/pages/dashboard/large-language-model/create/large-language-model-create-page')
);
const LLMEditPage = lazy(
  () => import('src/pages/dashboard/large-language-model/edit/large-language-model-edit-page')
);

export const dashboardLlmRouter = {
  children: [
    {
      path: paths.dashboard.llm.list,
      element: <LLMListPage />,
    },
    {
      path: paths.dashboard.llm.new,
      element: <LLMCreateNewPage />,
    },
    {
      path: paths.dashboard.llm.edit(':id'),
      element: <LLMEditPage />,
    },
  ],
};
