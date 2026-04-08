/* eslint-disable no-unused-vars */
import { Result, Skeleton } from 'antd';
import { authLink, dashboardLink, landingLink } from './data/link';
import { useAuth } from './hooks';
import { AuthLayout, DashboardLayout, LandingLayout } from './layouts';
import { createBrowserRouter } from 'react-router-dom';
import { RouterProvider } from 'react-router';
import './index.css';
import { flattenLandingLinks } from './utils/landingLink';
import { Notfound } from './pages/result';
import { FlowRecipients, Inbox, ManageBroadcast, RecipientMessages, StatusesDetail, SubTemplates, TemplateMessageItems, TemplateMessages } from './pages/dashboard';
import FlowCanvas from './pages/dashboard/Flows/FlowCanvas';

function App() {
  // const { isLoading, user } = useAuth();
  const flatLandingLinks = flattenLandingLinks(landingLink);

  return (
    <RouterProvider
      router={createBrowserRouter([
        {
          element: <LandingLayout />,
          children: [
            // Tambahkan route dari landingLink
            ...flatLandingLinks.map(({ path, element: Element }) => ({
              path,
              element: <Element />
            })),

            { path: '*', element: <Notfound /> }
          ]
        },
        {
          element: <DashboardLayout />,
          children: [
            ...dashboardLink.flatMap(({ children }) =>
              children.map(({ permissions, roles, path, element: Element }) => {
                // if (isLoading) {
                //   return {
                //     path,
                //     // TODO: Sekeleton 💀
                //     element: <Skeleton active />
                //   };
                // }

                // const hasPermissions = permissions && permissions.length > 0;
                // const hasRoles = roles && roles.length > 0;
                // const userCantDoAnyOfThat = hasPermissions && (!user || user.cantDoAny(...permissions));
                // const userIsNotInAnyOfThatRole = hasRoles && (!user || !roles.some((role) => user.is(role)));

                // if (userCantDoAnyOfThat && userIsNotInAnyOfThatRole) {
                //   return {
                //     path,
                //     element: <Result status="403" subTitle="Anda tidak memiliki akses ke halaman ini" title="Forbidden" />
                //   };
                // }
                return {
                  path,
                  element: <Element />
                };
              })
            ),
            { path: '/dashboard/broadcast/:id', element: <ManageBroadcast /> },
            { path: '/dashboard/inbox/:phoneId', element: <Inbox /> },
            { path: '/dashboard/template_messages/:templateMessageId', element: <TemplateMessageItems /> },
            { path: '/dashboard/flows/:flowId', element: <FlowCanvas /> },
            { path: '/dashboard/flows/:flowId/recipients', element: <FlowRecipients /> },
            { path: '/dashboard/broadcast/:messageId/recipients', element: <RecipientMessages /> },
            { path: '/dashboard/statuses/:statusId/detail', element: <StatusesDetail /> }
          ]
        },
        {
          element: <AuthLayout />,
          children: authLink.map(({ path, element: Element }) => ({
            path,
            element: <Element />
          }))
        }
      ])}
    />
  );
}

export default App;
