import { PageExplanation } from '@/components';
import { Result } from 'antd';
import { ToolOutlined } from '@ant-design/icons';
import strings from '@/utils/strings';
import { useLocation } from 'react-router-dom';

export default function Maintenance() {
  const location = useLocation();
  const titleMap = {
    '/dashboard/knowledges': strings('knowledge_base'),
    '/dashboard/products': strings('products'),
    '/dashboard/flows': strings('automation_flows')
  };
  const title = titleMap[location.pathname] || strings('maintenance');
  return (
    <>
      <PageExplanation title={title} subTitle={strings('maintenance_message')} />
      <div className="flex h-[60vh] w-full items-center justify-center">
        <Result icon={<ToolOutlined style={{ fontSize: 64 }} />} title={strings('maintenance')} subTitle={strings('maintenance_message')} />
      </div>
    </>
  );
}
