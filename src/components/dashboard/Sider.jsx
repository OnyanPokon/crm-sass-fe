import { dashboardLink } from '@/data/link';
import { useAuth } from '@/hooks';
import { Drawer, Grid, Image, Menu, Tooltip, Typography } from 'antd';
import Sider from 'antd/es/layout/Sider';
import PropTypes from 'prop-types';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import strings from '@/utils/strings';

const DashboardSider = ({ collapsed, onCloseMenu }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user } = useAuth();
  const breakpoints = Grid.useBreakpoint();

  const isDesktop = breakpoints.lg || breakpoints.xl || breakpoints.xxl;

  const menuItems = dashboardLink
    // .filter(({ permissions, roles }) => {
    //   if (!user) return false;

    //   const hasPermission = permissions && permissions.length > 0;
    //   const hasRole = roles && roles.length > 0;

    //   const isPublicPage = !hasPermission && !hasRole;
    //   if (isPublicPage) return true;

    //   const roleSpecific = hasRole && !hasPermission;
    //   if (roleSpecific) return user.eitherIs(...roles);

    //   const permissionSpecific = hasPermission && !hasRole;
    //   if (permissionSpecific) return user.eitherCan(...permissions);

    //   return user.eitherCan(...permissions) || user.eitherIs(...roles);
    // })
    .map(({ labelKey, children, icon: Icon }) => ({
      key: labelKey,
      label: (
        <Tooltip title={strings(labelKey)} placement="right" color="blue">
          <span>{strings(labelKey)}</span>
        </Tooltip>
      ),
      icon: (
        <Tooltip title={strings(labelKey)} placement="right" color="blue">
          <Icon />
        </Tooltip>
      ),
      children: children
        .filter(({ permissions, roles }) => {
          const hasPermission = !permissions || user?.eitherCan(...permissions);
          const hasRole = !roles || user?.eitherIs(...roles);
          return hasPermission && hasRole;
        })
        .map(({ path, labelKey }) => ({
          key: path,
          label: (
            <Tooltip title={strings(labelKey)} placement="right" color="blue">
              <span>{strings(labelKey)}</span>
            </Tooltip>
          ),
          onClick: () => navigate(path)
        }))
    }));

  return isDesktop ? (
    <Sider theme="light" className="p-4" width={230} collapsed={collapsed}>
      <Link to="/">
        <div className="flex items-center gap-x-2">
          {/* {collapsed && <Image src="/image_asset/google_logo.png" width={40} preview={false} />} */}
          {!collapsed && (
            <>
              {/* <Image src="/image_asset/google_logo.png" width={40} preview={false} /> */}
              <div
                className="w-full rounded-md p-4"
                style={{
                  backgroundImage: "url('/image_asset/card_bg.png')",
                  backgroundPosition: 'center',
                  backgroundSize: 'cover'
                }}
              >
                <Typography.Title level={5} style={{ margin: 0, color: '#fff' }}>
                  {user?.company?.[user.company.length - 1]?.name || 'Company Name'}
                </Typography.Title>
              </div>
            </>
          )}
        </div>
      </Link>
      <hr className="my-4" />
      <span className="px-2 text-xs text-gray-500">Menu</span>
      <Menu className="w-full !border-none font-semibold" theme="light" mode="inline" defaultSelectedKeys={[pathname]} items={menuItems} />
    </Sider>
  ) : (
    <Drawer
      styles={{ body: { padding: 10 } }}
      placement="left"
      width={250}
      open={!collapsed}
      onClose={onCloseMenu}
      title={
        <Link to="/">
          <div className="flex w-full items-center justify-center">
            <Image width={40} preview={false} src={''} />
          </div>
        </Link>
      }
    >
      <Menu className="w-full !border-none font-semibold" theme="light" mode="inline" defaultSelectedKeys={[pathname]} items={menuItems} />
    </Drawer>
  );
};

export default DashboardSider;

DashboardSider.propTypes = {
  collapsed: PropTypes.bool.isRequired,
  onCloseMenu: PropTypes.func.isRequired
};
