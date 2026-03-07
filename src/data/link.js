import * as Auth from '@/pages/auth';
import * as Dashboard from '@/pages/dashboard';
import * as Landing from '@/pages/landing';
import { DashboardOutlined, PhoneOutlined, UserOutlined } from '@ant-design/icons';

export const landingLink = [
  {
    label: 'Beranda',
    key: '/',
    element: Landing.Home
  }
];

/**
 * @type {{
 *  label: string;
 *  permissions: [Action, import('@/models/Model').ModelChildren][];
 *  roles: Role[];
 *  children: {
 *   path: string;
 *   label: string;
 *   icon: import('react').ReactNode;
 *   element: import('react').ReactNode;
 *   roles?: Role[];
 *   permissions?: [Action, import('@/models/Model').ModelChildren][];
 *  }[];
 * }[]}
 */
export const dashboardLink = [
  {
    label: 'Overview',
    icon: DashboardOutlined,
    children: [{ path: '/dashboard', label: 'Dashboard', element: Dashboard.TenantDashboard }]
  },
  {
    label: 'Campaign',
    icon: UserOutlined,
    children: [
      { path: '/dashboard/knowledges', label: 'Knowledges', element: Dashboard.Knowledges },
      { path: '/dashboard/products', label: 'Products', element: Dashboard.Products },
      { path: '/dashboard/recipient_types', label: 'Recipient Types', element: Dashboard.RecipientTypes },
      { path: '/dashboard/recipients', label: 'Recipient', element: Dashboard.Recipients },
      { path: '/dashboard/statuses', label: 'Status', element: Dashboard.Statuses },
      { path: '/dashboard/template_messages', label: 'Template', element: Dashboard.TemplateMessages }
    ]
  },
  {
    label: 'Phones',
    icon: PhoneOutlined,
    children: [
      { path: '/dashboard/broadcast', label: 'BroadCast', element: Dashboard.Messages },
      { path: '/dashboard/phones', label: 'Phones', element: Dashboard.Phones },
      { path: '/dashboard/flows', label: 'Flow', element: Dashboard.Flows }
    ]
  }
].map((item) => ({
  ...item,
  permissions: item.children.flatMap((child) => child.permissions).filter((permission) => permission),
  roles: item.children.flatMap((child) => child.roles).filter((role) => role)
}));

export const authLink = [
  {
    path: '/auth/login',
    element: Auth.Login
  }
];
