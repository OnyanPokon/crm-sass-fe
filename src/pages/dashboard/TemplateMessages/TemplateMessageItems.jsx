import { PageExplanation, PageSkeleton } from '@/components';
import { DragOutlined, FileAddOutlined, FileTextOutlined, FilterOutlined, SettingOutlined, DeleteOutlined } from '@ant-design/icons';
import { Button, Card, Empty, Image, Typography } from 'antd';
import { TemplateMessagesService, SubTemplatesService } from '@/services';
import { useCrudModal, useNotification, useService } from '@/hooks';
import React from 'react';
import { useParams } from 'react-router-dom';
import strings from '@/utils/strings';
import AttachmentTypes from '@/consts/AttachmentTypes';
import { getLanguage } from '@/utils/strings';
import { InputType } from '@/constants';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import PropTypes from 'prop-types';

const TemplateMessageItems = () => {
  const { templateMessageId } = useParams();
  const modal = useCrudModal();
  const { success, error } = useNotification();
  const { execute: fetchTemplateMessageDetail, ...templateMessageDetail } = useService(TemplateMessagesService.getDetailTemplateMessage);
  const storeItemTemplateMessage = useService(SubTemplatesService.store);
  const storeAttachment = useService(SubTemplatesService.storeAttachment);
  const updateTemplateMessage = useService(TemplateMessagesService.update);
  const deleteItem = useService(SubTemplatesService.deleteItem);

  const templateMessage = templateMessageDetail.data ?? null;
  const templateMessageItems = templateMessage?.item_template_message ?? [];
  const [items, setItems] = React.useState(templateMessageItems);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const originalOrder = React.useMemo(() => templateMessageItems.map((i) => i.id), [templateMessageItems]);
  const currentOrder = React.useMemo(() => items.map((i) => i.id), [items]);
  const isDirty = React.useMemo(() => originalOrder.join(',') !== currentOrder.join(','), [originalOrder, currentOrder]);

  const fetchTemplateMessageItemCallBack = React.useCallback(() => {
    fetchTemplateMessageDetail(templateMessageId);
  }, [fetchTemplateMessageDetail, templateMessageId]);

  React.useEffect(() => {
    fetchTemplateMessageItemCallBack();
  }, [fetchTemplateMessageItemCallBack]);
  React.useEffect(() => {
    setItems(templateMessageItems ?? []);
  }, [templateMessageItems]);

  if (templateMessageDetail.isLoading) {
    return <PageSkeleton />;
  }

  const SortableItem = ({ item }) => {
    const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: item.id });
    const style = {
      transform: CSS.Transform.toString(transform),
      transition
    };
    const att = item.items_attach?.[0];
    return (
      <div key={item.id} ref={setNodeRef} style={style} className="grid w-full grid-cols-12 py-3">
        <div className="col-span-2 flex w-full items-start justify-start px-2">
          <Button {...attributes} {...listeners} type="text" icon={<DragOutlined />} />
        </div>
        <div className="col-span-10 px-4">
          <div className="flex flex-col gap-y-2 border-l-4 border-blue-500 pl-4">
            <div className="flex w-full items-center justify-end">
              <Button
                icon={<DeleteOutlined />}
                color="danger"
                variant="outlined"
                onClick={() => {
                  modal.delete.default({
                    title: `${strings('delete')} ${'Template Item'}`,
                    onSubmit: async () => {
                      const { isSuccess, message } = await deleteItem.execute(item.id, getLanguage());
                      if (isSuccess) {
                        success(strings('success'), message);
                        fetchTemplateMessageItemCallBack();
                      } else {
                        error(strings('failed'), message);
                      }
                      return isSuccess;
                    }
                  });
                }}
              />
            </div>
            {att ? (
              <>
                {att.tipe === AttachmentTypes.IMAGE && (
                  <div className="w-fit rounded-md border border-blue-500 p-2">
                    {console.log(att)}
                    <Image width={160} src={att.file} />
                  </div>
                )}
                {att.tipe === AttachmentTypes.DOCUMENT && (
                  <div className="max-w-xs rounded-lg border border-blue-500">
                    <div className="flex flex-col gap-2 rounded-md bg-white p-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-blue-100">
                          <FileTextOutlined className="text-lg text-blue-500" />
                        </div>
                        <div className="flex flex-col overflow-hidden">
                          <span className="truncate text-sm font-semibold text-gray-700">{decodeURIComponent(att.file.split('/').pop())}</span>
                        </div>
                      </div>
                      <div className="h-px w-full bg-gray-200" />
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">{att.tipe}</span>
                        <button className="text-xs font-semibold text-blue-500 hover:underline" onClick={() => window.open(att.file, '_blank')}>
                          {strings('download')}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                {att.tipe === AttachmentTypes.VIDEO && (
                  <div className="w-fit rounded-md border border-blue-500 p-2">
                    <span className="text-xs text-gray-700">{att.nama}</span>
                  </div>
                )}
                {att.tipe === AttachmentTypes.AUDIO && (
                  <div className="w-fit rounded-md border border-blue-500 p-2">
                    <audio controls src={att.file} />
                  </div>
                )}
                {item.deskripsi && <div className="max-w-[75%] whitespace-pre-line rounded-2xl bg-blue-500 px-3 py-2 text-xs text-white">{item.deskripsi}</div>}
              </>
            ) : (
              <div className="w-fit max-w-[75%] whitespace-pre-line rounded-2xl bg-blue-500 px-3 py-2 text-xs text-white">{item.deskripsi}</div>
            )}
          </div>
        </div>
      </div>
    );
  };
  SortableItem.propTypes = {
    item: PropTypes.object.isRequired
  };

  const onCreateItem = () => {
    modal.create({
      title: strings('add_s', 'Template Item'),
      formFields: [
        {
          label: strings('description'),
          name: 'deskripsi',
          type: InputType.LONGTEXT,
          rules: [{ required: true, message: strings('s_is_required', strings('description')) }]
        },
        {
          label: strings('attachment_type') || 'Attachment Type',
          name: 'types',
          type: InputType.SELECT,
          options: [
            { label: 'Image', value: AttachmentTypes.IMAGE },
            { label: 'Video', value: AttachmentTypes.VIDEO },
            { label: 'Audio', value: AttachmentTypes.AUDIO },
            { label: 'Document', value: AttachmentTypes.DOCUMENT }
          ],
          rules: []
        },
        {
          label: strings('name'),
          name: 'name',
          type: InputType.TEXT,
          rules: []
        },
        {
          label: strings('file'),
          name: 'file',
          type: InputType.UPLOAD,
          max: 1,
          beforeUpload: () => false,
          accept: ['.png', '.jpg', '.jpeg', '.mp4', '.mov', '.mkv', '.mp3', '.wav', '.ogg', '.pdf'],
          rules: []
        }
      ],
      onSubmit: async (values) => {
        const { message, isSuccess, data } = await storeItemTemplateMessage.execute({ id_template: templateMessageId, deskripsi: values.deskripsi }, undefined, getLanguage());
        if (!isSuccess) {
          error(strings('failed'), message);
          return false;
        }
        const itemId = data?.id;
        const file = values.file?.file;
        const hasAttachment = !!file;
        if (hasAttachment) {
          if (!values.types || !values.name) {
            error(strings('failed'), strings('s_is_required', strings('attachment_type')));
            return false;
          }
          const { message: attMsg, isSuccess: attSuccess } = await storeAttachment.execute(itemId, { name: values.name, types: values.types }, file);
          if (!attSuccess) {
            error(strings('failed'), attMsg);
            return false;
          }
        }
        success(strings('success'), message);
        fetchTemplateMessageItemCallBack();
        return true;
      }
    });
  };

  return (
    <>
      <PageExplanation title={strings('message_templates')} subTitle={strings('template_message_items_page_subtitle')} />
      <Card>
        <div className="flex w-full items-center justify-between py-2">
          <Typography.Title level={5} style={{ margin: 0 }}>
            {strings('draft_template_message')}
          </Typography.Title>
          <div className="inline-flex items-center gap-x-2">
            <Button icon={<FilterOutlined />} color="primary" variant="filled" shape="circle" />
            <Button icon={<SettingOutlined />} color="primary" variant="filled" shape="circle" />
            {isDirty && (
              <Button
                variant="outlined"
                color="primary"
                onClick={async () => {
                  const payload = {
                    nama: templateMessage?.nama || '',
                    deskripsi: templateMessage?.deskripsi || ''
                  };
                  const { isSuccess, message } = await updateTemplateMessage.execute(templateMessageId, payload, getLanguage());
                  if (isSuccess) {
                    success(strings('success'), message);
                    fetchTemplateMessageItemCallBack();
                  } else {
                    error(strings('failed'), message);
                  }
                }}
              >
                Update Order
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-12 gap-4">
          <Card
            className="col-span-12 bg-slate-50"
            title={
              <Typography.Title level={5} style={{ margin: 0 }}>
                {strings('add')}
              </Typography.Title>
            }
          >
            <Button icon={<FileAddOutlined />} variant="outlined" color="primary" onClick={onCreateItem}>
              {strings('add_s', 'Template Item')}
            </Button>
          </Card>
          <Card
            className="col-span-12 h-fit w-full bg-slate-50"
            title={
              <Typography.Title level={5} style={{ margin: 0 }}>
                {strings('template_message_items_page_subtitle')}
              </Typography.Title>
            }
          >
            {!items?.length ? (
              <Empty />
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={({ active, over }) => {
                  if (!over || active.id === over.id) return;
                  setItems((prev) => {
                    const oldIndex = prev.findIndex((i) => i.id === active.id);
                    const newIndex = prev.findIndex((i) => i.id === over.id);
                    if (oldIndex === -1 || newIndex === -1) return prev;
                    return arrayMove(prev, oldIndex, newIndex);
                  });
                }}
              >
                <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
                  <div className="flex flex-col gap-y-2">
                    {items.map((itm) => (
                      <SortableItem key={itm.id} item={itm} />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            )}
          </Card>
        </div>
      </Card>
    </>
  );
};

export default TemplateMessageItems;
