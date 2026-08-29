import { Button, Stack } from '@mui/material';
import { createBrowserRouter, redirect } from 'react-router-dom';
import { RootLayout } from 'src/layouts';
import { langLoader } from 'src/routes/loaders/lang-loader';
import { routeSelectorLoader } from 'src/routes/loaders/route-selector-loader';
import { paths } from 'src/routes/paths';
import { dashboardRouter } from 'src/routes/routers/dashboard-router';
import { jwtAuthRouter } from 'src/routes/routers/jwt-auth-router';

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        path: paths.root,
        loader: async ({ params, request }) => {
          return langLoader({ params, request }) || routeSelectorLoader({ params, request });
        },
        children: [jwtAuthRouter, dashboardRouter],
      },
      {
        path: paths.notFound,
        element: (
          <Stack
            width={'100%'}
            height={'100vh'}
            gap={2}
            alignItems={'center'}
            justifyContent={'center'}
          >
            <h1>404: Not Found</h1>
            <Button
              variant='soft'
              onClick={() => {
                const route = new URL(window.location.href).searchParams.get('route');

                if (route) {
                  window.location.href = route;
                }
              }}
            >
              Try again
            </Button>
            <Button
              variant='soft'
              onClick={() => {
                window.history.back();
              }}
            >
              Go back
            </Button>
          </Stack>
        ),
      },
      {
        path: '*',
        loader: ({ params, request }) => {
          console.log('route * matched');

          return (
            langLoader({ params, request }) ||
            // as we are in * path and above branches didn't match, it means we are in 404 case
            redirect(`${paths.notFound}?route=${new URL(request.url).pathname}`)
          );
        },
      },
    ],
  },
]);
