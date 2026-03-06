import { dashboardLink } from '@/data/link';
import { getBreadcrumbItems } from '@/utils/getBreadcrumbItems';
import { Breadcrumb, Card, Typography } from 'antd';
import PropTypes from 'prop-types';
import { Link, useLocation } from 'react-router-dom';

const PageExplanation = ({ title, subTitle }) => {
  const location = useLocation();
  const breadcrumbItems = getBreadcrumbItems(dashboardLink, location.pathname);
  return (
    <Card
      className="mb-4 w-full"
      style={{
        backgroundImage: "url('/image_asset/card_bg.png')",
        backgroundPosition: 'center',
        backgroundSize: 'cover'
      }}
    >
      <div className="flex flex-col gap-y-2 px-2">
        <Typography.Title style={{ color: '#fff', margin: 0 }} level={3}>
          {title}
        </Typography.Title>
        <small className="max-w-sm text-white">{subTitle}</small>
        <Breadcrumb
          className="mt-6 text-xs text-white [&_.ant-breadcrumb-separator]:text-white [&_a]:text-white"
          items={breadcrumbItems.map((item) => ({
            title: <Link to={item.path}>{item.title}</Link>
          }))}
        />
      </div>
    </Card>
  );
};

PageExplanation.propTypes = {
  title: PropTypes.string.isRequired,
  subTitle: PropTypes.string
};

export default PageExplanation;
