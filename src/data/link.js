import * as Auth from '@/pages/auth';
import * as Dashboard from '@/pages/dashboard';
import * as Landing from '@/pages/landing';
import * as Maintenance from '@/pages/maintenance';
import { DashboardOutlined, PhoneOutlined, UserOutlined, SettingOutlined } from '@ant-design/icons';
import strings from '@/utils/strings';

export const landingLink = [
  {
    labelKey: 'home',
    label: strings('home'),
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
    labelKey: 'overview',
    label: strings('overview'),
    icon: DashboardOutlined,
    children: [{ path: '/dashboard', labelKey: 'dashboard', label: strings('dashboard'), element: Dashboard.TenantDashboard }]
  },
  {
    labelKey: 'audience',
    label: strings('audience'),
    icon: UserOutlined,
    children: [
      { path: '/dashboard/recipient_types', labelKey: 'recipient_types', label: strings('recipient_types'), element: Dashboard.RecipientTypes },
      { path: '/dashboard/recipients', labelKey: 'recipients', label: strings('recipients'), element: Dashboard.Recipients }
    ]
  },
  {
    labelKey: 'content',
    label: strings('content'),
    icon: DashboardOutlined,
    children: [
      { path: '/dashboard/knowledges', labelKey: 'knowledge_base', label: strings('knowledge_base'), element: Maintenance.Maintenance },
      { path: '/dashboard/products', labelKey: 'products', label: strings('products'), element: Maintenance.Maintenance },
      { path: '/dashboard/template_messages', labelKey: 'message_templates', label: strings('message_templates'), element: Dashboard.TemplateMessages }
    ]
  },
  {
    labelKey: 'messaging',
    label: strings('messaging'),
    icon: PhoneOutlined,
    children: [
      { path: '/dashboard/broadcast', labelKey: 'broadcast', label: strings('broadcast'), element: Dashboard.Messages },
      { path: '/dashboard/flows', labelKey: 'automation_flows', label: strings('automation_flows'), element: Maintenance.Maintenance },
      { path: '/dashboard/statuses', labelKey: 'statuses', label: strings('statuses'), element: Dashboard.Statuses },
      { path: '/dashboard/phones', labelKey: 'phones', label: strings('phones'), element: Dashboard.Phones }
    ]
  },
  {
    labelKey: 'settings',
    label: strings('settings'),
    icon: SettingOutlined,
    children: []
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
