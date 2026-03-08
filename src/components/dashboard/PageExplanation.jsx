import { dashboardLink } from '@/data/link';
import { getBreadcrumbItems } from '@/utils/getBreadcrumbItems';
import { Breadcrumb, Card, Typography } from 'antd';
import PropTypes from 'prop-types';
import { Link, useLocation } from 'react-router-dom';

const PageExplanation = ({ title, subTitle, pageSummaryData }) => {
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
      {pageSummaryData && (
        <>
          <div className="mt-4 flex items-center gap-4">
            {pageSummaryData.map((item) => (
              <Card key={item.key} className="w-full">
                <div className="flex w-full flex-col gap-y-2">
                  <small className="text-gray-500">{item?.label}</small>
                  <Typography.Title level={5} style={{ margin: 0 }}>
                    {item?.value}
                  </Typography.Title>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </Card>
  );
};

PageExplanation.propTypes = {
  title: PropTypes.string.isRequired,
  subTitle: PropTypes.string,
  pageSummaryData: PropTypes.array
};

export default PageExplanation;
