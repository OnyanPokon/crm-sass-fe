import { dummyChartconfig } from '@/data/dummyData';
import { Pie } from '@ant-design/charts';
import { ArrowRightOutlined, BranchesOutlined, MessageOutlined, PaperClipOutlined, PlusOutlined, UsergroupAddOutlined } from '@ant-design/icons';
import { Button, Calendar, Card, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const navigate = useNavigate();
  return (
    <div className="grid grid-cols-12 gap-4">
      <div className="col-span-12 flex items-end justify-between px-2 py-2">
        <div className="flex flex-col gap-y-2">
          <Typography.Title level={3} style={{ margin: 0 }}>
            Dashboard
          </Typography.Title>
          <p className="text-sm text-gray-500">Lorem Ipsum Dolor Sit Amet</p>
        </div>
        <div className="flex items-center gap-x-2">
          <Button shape="round" icon={<PlusOutlined />} variant="solid" color="primary" onClick={() => navigate('/dashboard/broadcast')}>
            Broadcast
          </Button>
          <Button shape="round" icon={<PlusOutlined />} variant="outlined" color="primary" onClick={() => navigate('/dashboard/phones')}>
            Phone Agent
          </Button>
        </div>
      </div>
      <Card title="Phone Agent" className="col-span-12 h-fit md:col-span-6 lg:col-span-3" extra={<Button size="small" icon={<ArrowRightOutlined />} type="link" onClick={() => navigate('/dashboard/phones')} />}>
        <div className="flex items-center justify-between px-2">
          <div className="flex flex-col gap-y-1">
            <span className="text-5xl font-semibold text-blue-500">15</span>
          </div>
          <div className="flex items-center justify-center rounded-lg bg-blue-100 p-5 text-3xl text-blue-500">
            <UsergroupAddOutlined />
          </div>
        </div>
      </Card>
      <Card title="Total Recipan" className="col-span-12 h-fit md:col-span-6 lg:col-span-3" extra={<Button size="small" icon={<ArrowRightOutlined />} type="link" onClick={() => navigate('/dashboard/recipients')} />}>
        <div className="flex items-center justify-between px-2">
          <div className="flex flex-col gap-y-1">
            <span className="text-5xl font-semibold text-blue-500">12</span>
          </div>
          <div className="flex items-center justify-center rounded-lg bg-blue-100 p-5 text-3xl text-blue-500">
            <MessageOutlined />
          </div>
        </div>
      </Card>
      <Card title="Flows" className="col-span-12 h-fit md:col-span-6 lg:col-span-3" extra={<Button size="small" icon={<ArrowRightOutlined />} type="link" onClick={() => navigate('/dashboard/flows')} />}>
        <div className="flex items-center justify-between px-2">
          <div className="flex flex-col gap-y-1">
            <span className="text-5xl font-semibold text-blue-500">15</span>
          </div>
          <div className="flex items-center justify-center rounded-lg bg-blue-100 p-5 text-3xl text-blue-500">
            <BranchesOutlined />
          </div>
        </div>
      </Card>
      <Card title="Template Broadcast" className="col-span-12 h-fit md:col-span-6 lg:col-span-3" extra={<Button size="small" icon={<ArrowRightOutlined />} type="link" onClick={() => navigate('/dashboard/templates')} />}>
        <div className="flex items-center justify-between px-2">
          <div className="flex flex-col gap-y-1">
            <span className="text-5xl font-semibold text-blue-500">15</span>
          </div>
          <div className="flex items-center justify-center rounded-lg bg-blue-100 p-5 text-3xl text-blue-500">
            <PaperClipOutlined />
          </div>
        </div>
      </Card>
      <Card title="Kalender" className="col-span-4 h-fit">
        <Calendar fullscreen={false} />
      </Card>
      <Card title="Chart" className="col-span-8">
        <div>
          <Pie {...dummyChartconfig} className="w-full" />
        </div>
      </Card>
    </div>
  );
};

export default Dashboard;
