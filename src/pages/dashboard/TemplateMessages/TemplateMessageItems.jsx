import { PageExplanation, PageSkeleton } from '@/components';
import Modul from '@/constants/Modul';
import { DeleteOutlined, FileAddOutlined, FileImageOutlined, FileTextOutlined, FilterOutlined, InboxOutlined, PrinterOutlined, SettingOutlined, VideoCameraAddOutlined } from '@ant-design/icons';
import { Badge, Button, Card, Empty, Image, Popover, Tabs, Typography } from 'antd';
import useCreateModal from './Modals/UseCreateModal';
import { SubTemplatesService } from '@/services';
import { useCrudModal, useNotification, useService } from '@/hooks';
import React from 'react';
import { useParams } from 'react-router-dom';
import { itemTemplateMessageFormFields } from './FormFields';

const TemplateMessageItems = () => {
  const { templateMessageId } = useParams();
  const modal = useCrudModal();
  const { success, error } = useNotification();
  const { imageModal, textModal, videoModal, fileModal } = useCreateModal();
  const { execute: fetchTemplateMessageItems, ...getAllTemplateMessageItems } = useService(SubTemplatesService.getAll);
  const deleteTemplateItemAttachment = useService(SubTemplatesService.deleteAttachment);
  const storeItemTemplateMessage = useService(SubTemplatesService.store);

  const templateMessageItems = getAllTemplateMessageItems.data ?? [];

  const fetchTemplateMessageItemCallBack = React.useCallback(() => {
    fetchTemplateMessageItems({
      templateId: templateMessageId
    });
  }, [fetchTemplateMessageItems, templateMessageId]);

  React.useEffect(() => {
    fetchTemplateMessageItemCallBack();
  }, [fetchTemplateMessageItemCallBack]);

  if (getAllTemplateMessageItems.isLoading) {
    return <PageSkeleton />;
  }

  return (
    <>
      <PageExplanation title={Modul.TEMPLATE_MESSAGE} subTitle="Kelola tipe penerima pesan untuk mengelompokkan recipient seperti customer, lead, reseller, atau partner." />
      {!templateMessageItems.length ? (
        <Empty />
      ) : (
        <Card>
          <Tabs
            type="editable-card"
            onEdit={() => {
              modal.create({
                title: `Tambah ${Modul.RECIPIENTTYPES}`,
                formFields: itemTemplateMessageFormFields(),
                onSubmit: async (values) => {
                  const { message, isSuccess } = await storeItemTemplateMessage.execute({ ...values, id_template: templateMessageId });
                  if (isSuccess) {
                    success('Berhasil', message);
                    fetchTemplateMessageItemCallBack();
                  } else {
                    error('Gagal', message);
                  }
                  return isSuccess;
                }
              });
            }}
          >
            {templateMessageItems.map((item, index) => (
              <Tabs.TabPane
                key={item.id}
                tab={
                  <Popover
                    content={<span className="text-xs">{item.deskripsi}</span>}
                    overlayInnerStyle={{
                      fontSize: '12px',
                      maxWidth: 200
                    }}
                  >
                    <span>Item Template {index + 1}</span>
                  </Popover>
                }
              >
                <div className="grid grid-cols-12 gap-4">
                  <div className="col-span-4 flex flex-col gap-y-2">
                    <Card
                      className="bg-slate-50"
                      title={
                        <Typography.Title level={5} style={{ margin: 0 }}>
                          Tambah
                        </Typography.Title>
                      }
                    >
                      <div className="grid grid-cols-12 gap-4">
                        <Card
                          hoverable
                          className="col-span-3"
                          onClick={() =>
                            textModal.open({
                              fetchTemplateMessageItemCallBack: fetchTemplateMessageItemCallBack,
                              itemTemplateMessageId: item.id
                            })
                          }
                        >
                          <div className="flex w-full flex-col items-center justify-center gap-y-2">
                            <FileAddOutlined className="text-2xl text-blue-500" />
                            <b className="text-xs">Teks</b>
                          </div>
                        </Card>
                        <Card
                          hoverable
                          className="col-span-3"
                          onClick={() =>
                            videoModal.open({
                              fetchTemplateMessageItemCallBack: fetchTemplateMessageItemCallBack,
                              itemTemplateMessageId: item.id
                            })
                          }
                        >
                          <div className="flex w-full flex-col items-center justify-center gap-y-2">
                            <VideoCameraAddOutlined className="text-2xl text-blue-500" />
                            <b className="text-xs">Video</b>
                          </div>
                        </Card>
                        <Card
                          hoverable
                          className="col-span-3"
                          onClick={() =>
                            imageModal.open({
                              fetchTemplateMessageItemCallBack: fetchTemplateMessageItemCallBack,
                              itemTemplateMessageId: item.id
                            })
                          }
                        >
                          <div className="flex w-full flex-col items-center justify-center gap-y-2">
                            <FileImageOutlined className="text-2xl text-blue-500" />
                            <b className="text-xs">Gambar</b>
                          </div>
                        </Card>
                        <Card
                          hoverable
                          className="col-span-3"
                          onClick={() =>
                            fileModal.open({
                              fetchTemplateMessageItemCallBack: fetchTemplateMessageItemCallBack,
                              itemTemplateMessageId: item.id
                            })
                          }
                        >
                          <div className="flex w-full flex-col items-center justify-center gap-y-2">
                            <PrinterOutlined className="text-2xl text-blue-500" />
                            <b className="text-xs">File</b>
                          </div>
                        </Card>
                      </div>
                    </Card>
                    <Card
                      className="col-span-4 h-fit bg-slate-50"
                      title={
                        <div className="flex w-full items-center justify-between">
                          <Typography.Title level={5} style={{ margin: 0 }}>
                            Data Item
                          </Typography.Title>
                        </div>
                      }
                    >
                      {!item.items_attach?.length ? (
                        <Empty />
                      ) : (
                        <>
                          {item?.items_attach?.map((itemAttach) => (
                            <div key={item.id} className="flex flex-col divide-y">
                              <div className="inline-flex items-center justify-between py-4">
                                <div className="inline-flex w-full items-center gap-x-4">
                                  <div className="flex items-center justify-center rounded-md bg-blue-50 p-2 text-blue-500">
                                    <InboxOutlined className="text-xl" />
                                  </div>
                                  <div className="flex flex-col">
                                    <Badge color="#f50" text={<b className="text-xs">{itemAttach.tipe}</b>} />
                                    <small className="text-xs lowercase text-gray-500">{itemAttach.nama}</small>
                                  </div>
                                </div>
                                <div className="flex items-center gap-x-2">
                                  <span className="font-thin text-gray-300">|</span>
                                  <Button
                                    color="danger"
                                    type="text"
                                    icon={<DeleteOutlined />}
                                    danger
                                    onClick={() => {
                                      modal.delete.default({
                                        title: `Delete Attachment`,
                                        onSubmit: async () => {
                                          const { message, isSuccess } = await deleteTemplateItemAttachment.execute(item.id, itemAttach.id);
                                          if (isSuccess) {
                                            success('Berhasil', message);
                                            fetchTemplateMessageItemCallBack();
                                          } else {
                                            error('Gagal', message);
                                          }
                                          return isSuccess;
                                        }
                                      });
                                    }}
                                  />
                                </div>
                              </div>
                            </div>
                          ))}
                        </>
                      )}
                    </Card>
                  </div>
                  <Card
                    className="col-span-8 h-fit w-full bg-slate-50"
                    title={
                      <div className="flex w-full items-center justify-between">
                        <Typography.Title level={5} style={{ margin: 0 }}>
                          Draft Template Message
                        </Typography.Title>
                        <div className="inline-flex items-center gap-x-2">
                          <Button icon={<FilterOutlined />} color="primary" variant="filled" shape="circle" />
                          <Button icon={<SettingOutlined />} color="primary" variant="filled" shape="circle" />
                        </div>
                      </div>
                    }
                  >
                    {!item.items_attach?.length ? (
                      <Empty />
                    ) : (
                      <div className="flex flex-col divide-y">
                        {item?.items_attach?.map((itemAttach) => (
                          <div key={itemAttach.id} className="grid w-full grid-cols-12 py-4">
                            <div className="col-span-2 flex w-full items-start justify-start px-2">
                              <b className="text-xs text-blue-500">{itemAttach.tipe}</b>
                            </div>
                            <div className="col-span-10 px-4">
                              <div className="flex flex-col gap-y-2 border-l-4 border-blue-500 pl-4">
                                <div className="w-fit rounded-md bg-blue-500 p-2 text-xs text-white">{itemAttach.nama}</div>
                                {itemAttach.tipe === 'IMAGE' && (
                                  <div className="w-fit rounded-md border border-blue-500 p-2 text-xs text-white">
                                    <Image width={100} src={itemAttach.file} />
                                  </div>
                                )}
                                {itemAttach.tipe === 'DOCUMENT' && (
                                  <div className="max-w-xs rounded-lg border border-blue-500 text-white">
                                    <div className="flex flex-col gap-2 rounded-md bg-white p-3">
                                      <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-blue-100">
                                          <FileTextOutlined className="text-lg text-blue-500" />
                                        </div>

                                        <div className="flex flex-col overflow-hidden">
                                          <span className="truncate text-sm font-semibold text-gray-700">{decodeURIComponent(itemAttach.file.split('/').pop())}</span>
                                        </div>
                                      </div>

                                      <div className="h-px w-full bg-gray-200" />

                                      <div className="flex items-center justify-between">
                                        <span className="text-xs text-gray-500">{itemAttach.tipe}</span>

                                        <button className="text-xs font-semibold text-blue-500 hover:underline" onClick={() => window.open(itemAttach.file, '_blank')}>
                                          Download
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                </div>
              </Tabs.TabPane>
            ))}
          </Tabs>
        </Card>
      )}
    </>
  );
};

export default TemplateMessageItems;
