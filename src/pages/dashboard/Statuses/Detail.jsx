import { PageExplanation, StatusBadge } from '@/components';
import strings from '@/utils/strings';
import { ArrowLeftOutlined, DeleteOutlined, InboxOutlined, SaveOutlined, SendOutlined, CalendarOutlined, TeamOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { Button, Card, DatePicker, Form, Input, Select, Tabs, TimePicker, Typography, Descriptions, Space, Modal } from 'antd';
import Dragger from 'antd/es/upload/Dragger';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const MOCK_STATUS = {
  title: 'Promo Akhir Tahun 🎉',
  caption: 'Halo sobat! 🎊 Yuk manfaatkan promo akhir tahun kami. Diskon hingga 50% untuk semua produk. Jangan sampai kehabisan!',
  type: 'scheduled',
  createdAt: '12 Des 2025',
  scheduledAt: '31 Des 2025 · 08:00 WIB',
  recipients: 12
};

const Detail = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [caption, setCaption] = useState(MOCK_STATUS.caption);
  const [sendModalOpen, setSendModalOpen] = useState(false);

  const handleSend = () => setSendModalOpen(true);
  const handleConfirmSend = () => {
    setSendModalOpen(false);
  };

  return (
    <>
      <PageExplanation title={strings('statuses')} subTitle={strings('broadcasts_page_subtitle') || 'Manage statuses and promote updates.'} />

      <Card
        title={
          <div className="inline-flex w-full items-center justify-between">
            <div className="inline-flex items-center gap-x-2">
              <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/dashboard/statuses')} />
              <Typography.Title level={5} style={{ margin: 0 }}>
                {strings('detail')} {strings('statuses')} — {MOCK_STATUS.title}
              </Typography.Title>
            </div>
            <StatusBadge color="blue" text={strings('scheduled')} />
          </div>
        }
      >
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-8">
            <Card>
              <Form
                form={form}
                layout="vertical"
                initialValues={{
                  title: MOCK_STATUS.title,
                  caption: MOCK_STATUS.caption
                }}
              >
                <Tabs size="small">
                  <Tabs.TabPane tab={strings('edit') + ' ' + strings('content')} key="edit">
                    <div className="h-[32rem] overflow-y-auto pr-1">
                      <Form.Item className="mb-4" label="Judul Internal (tidak tampil di WA)" name="title" rules={[{ required: true, message: 'Judul harus diisi' }]}>
                        <Input size="large" placeholder="Judul status" />
                      </Form.Item>

                      <Form.Item className="mb-4" label="Caption / teks status" name="caption" rules={[{ required: true, message: 'Caption harus diisi' }]} extra={<span className="text-xs text-gray-400">{caption.length} / 700 karakter</span>}>
                        <Input.TextArea size="large" rows={5} placeholder="Caption / teks status" onChange={(e) => setCaption(e.target.value)} />
                      </Form.Item>

                      <Form.Item className="mb-4" label="Media (gambar / video)" name="image" rules={[{ required: true, message: 'Gambar wajib diisi!' }]}>
                        <Dragger accept={['.png', '.jpg', '.jpeg', '.webp'].join(', ')} name="image" maxCount={1} beforeUpload={() => false} listType="picture">
                          <p className="ant-upload-drag-icon">
                            <InboxOutlined />
                          </p>
                          <p className="ant-upload-text">{strings('click_or_drag_file_to_this_area_to_upload')}</p>
                          <p className="ant-upload-hint">{strings('accepted_file_types_s', ['.png', '.jpg', '.jpeg', '.webp'].join(', '))}</p>
                        </Dragger>
                      </Form.Item>
                    </div>

                    <div className="bg-white pt-3">
                      <Button icon={<SaveOutlined />} color="primary" variant="solid">
                        Simpan
                      </Button>
                    </div>
                  </Tabs.TabPane>

                  {/* TAB 2 — Jadwal kirim */}
                  <Tabs.TabPane tab={strings('sent_schedule')} key="schedule">
                    <div className="h-[32rem] overflow-y-auto pr-1">
                      <Form.Item className="mb-4" label={strings('start_date')} name="recurringStart">
                        <DatePicker size="large" style={{ width: '100%' }} />
                      </Form.Item>

                      <Form.Item className="mb-4" label={strings('end_date')} name="recurringEnd">
                        <DatePicker size="large" style={{ width: '100%' }} />
                      </Form.Item>

                      <Form.Item
                        className="mb-4"
                        label={strings('repeat_frequency') || 'Repeat'}
                        name="repeat_frequency"
                        rules={[
                          {
                            required: true,
                            message: strings('s_is_required', strings('repeat_frequency') || 'Repeat')
                          }
                        ]}
                      >
                        <Select
                          size="large"
                          options={[
                            {
                              label: strings('daily') || 'Daily',
                              value: 'DAILY'
                            },
                            {
                              label: strings('weekly') || 'Weekly',
                              value: 'WEEKLY'
                            },
                            {
                              label: strings('monthly') || 'Monthly',
                              value: 'MONTHLY'
                            }
                          ]}
                        />
                      </Form.Item>

                      <Form.Item className="mb-4" shouldUpdate={(prev, curr) => prev.repeat_frequency !== curr.repeat_frequency}>
                        {({ getFieldValue }) =>
                          getFieldValue('repeat_frequency') === 'WEEKLY' && (
                            <Form.Item label={strings('repeat_weekday') || 'Weekday'} name="repeat_weekday">
                              <Select
                                size="large"
                                options={[
                                  { label: strings('sun') || 'Sun', value: 'SUN' },
                                  { label: strings('mon') || 'Mon', value: 'MON' },
                                  { label: strings('tue') || 'Tue', value: 'TUE' },
                                  { label: strings('wed') || 'Wed', value: 'WED' },
                                  { label: strings('thu') || 'Thu', value: 'THU' },
                                  { label: strings('fri') || 'Fri', value: 'FRI' },
                                  { label: strings('sat') || 'Sat', value: 'SAT' }
                                ]}
                              />
                            </Form.Item>
                          )
                        }
                      </Form.Item>

                      <Form.Item
                        className="mb-4"
                        label={strings('repeat_time') || 'Time'}
                        name="repeat_time"
                        rules={[
                          {
                            required: true,
                            message: strings('s_is_required', strings('repeat_time') || 'Time')
                          }
                        ]}
                      >
                        <TimePicker size="large" style={{ width: '100%' }} />
                      </Form.Item>

                      <Form.Item className="mb-4" shouldUpdate={(prev, curr) => prev.repeat_frequency !== curr.repeat_frequency}>
                        {({ getFieldValue }) =>
                          getFieldValue('repeat_frequency') === 'MONTHLY' && (
                            <Form.Item label={strings('monthly_day') || 'Month Day'} name="repeat_month_day">
                              <DatePicker size="large" style={{ width: '100%' }} />
                            </Form.Item>
                          )
                        }
                      </Form.Item>
                    </div>

                    <div className="bg-white pt-3">
                      <Button icon={<SaveOutlined />} color="primary" variant="solid">
                        Simpan
                      </Button>
                    </div>
                  </Tabs.TabPane>
                </Tabs>
              </Form>
            </Card>
          </div>
          <div className="col-span-4 flex flex-col gap-4">
            <Card className="" size="small" title={<Typography.Text className="text-sm font-medium">Preview di WhatsApp</Typography.Text>}>
              <div className="h-[32rem] rounded-[18px] bg-[#111] p-[12px_10px]">
                <div className="mb-2 flex justify-between px-1">
                  <span className="text-[10px] text-[#aaa]">9:41</span>
                  <span className="text-[10px] text-[#aaa]">● ● ●</span>
                </div>

                <div className="flex h-full flex-col rounded-[12px]">
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1D9E75] to-[#0F6E56] text-[32px]">🖼️</div>

                  <div className="whitespace-pre-wrap break-words px-3 pb-1 pt-[10px] text-[12px] leading-[1.5] text-[#eee]">{caption || <span className="italic text-[#555]">Caption akan muncul di sini...</span>}</div>

                  <div className="px-3 pb-[10px] pt-1 text-right text-[10px] text-[#555]">31 Des · 08:00</div>
                </div>
              </div>
            </Card>

            <Card size="small">
              <Descriptions column={1} size="small">
                <Descriptions.Item
                  label={
                    <span className="inline-flex items-center gap-1 text-gray-500">
                      <CalendarOutlined style={{ fontSize: 12 }} /> Dibuat
                    </span>
                  }
                >
                  {MOCK_STATUS.createdAt}
                </Descriptions.Item>
                <Descriptions.Item
                  label={
                    <span className="inline-flex items-center gap-1 text-gray-500">
                      <ClockCircleOutlined style={{ fontSize: 12 }} /> Jadwal kirim
                    </span>
                  }
                >
                  {MOCK_STATUS.scheduledAt}
                </Descriptions.Item>
                <Descriptions.Item
                  label={
                    <span className="inline-flex items-center gap-1 text-gray-500">
                      <TeamOutlined style={{ fontSize: 12 }} /> Penerima
                    </span>
                  }
                >
                  {MOCK_STATUS.recipients} kontak
                </Descriptions.Item>
              </Descriptions>
            </Card>
          </div>
          <div className="col-span-12">
            <Card>
              <div className="inline-flex w-full items-center justify-between">
                <Button icon={<DeleteOutlined />} color="danger" variant="filled">
                  Hapus
                </Button>

                <Button icon={<SendOutlined />} color="primary" variant="solid" onClick={handleSend}>
                  Kirim Sekarang
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </Card>
      <Modal
        title="Kirim Status Sekarang?"
        open={sendModalOpen}
        onCancel={() => setSendModalOpen(false)}
        footer={
          <Space>
            <Button onClick={() => setSendModalOpen(false)}>Batal</Button>
            <Button type="primary" icon={<SendOutlined />} onClick={handleConfirmSend}>
              Ya, Kirim Sekarang
            </Button>
          </Space>
        }
      >
        <p>
          Status <strong>{MOCK_STATUS.title}</strong> akan dikirim ke <strong>{MOCK_STATUS.recipients} kontak</strong> sekarang. Tindakan ini tidak dapat dibatalkan.
        </p>
      </Modal>
    </>
  );
};

export default Detail;
