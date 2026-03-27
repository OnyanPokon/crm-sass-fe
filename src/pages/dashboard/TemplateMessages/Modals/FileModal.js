import { InputType } from '@/constants';
import Modul from '@/constants/Modul';
import { useCrudModal, useNotification, useService } from '@/hooks';
import { SubTemplatesService } from '@/services';

const useFileModal = () => {
  const { success, error } = useNotification();
  const storeAttachment = useService(SubTemplatesService.storeAttachment);
  const modal = useCrudModal();

  const open = ({ fetchTemplateMessageItemCallBack, itemTemplateMessageId }) => {
    modal.create({
      title: `Attachment ${Modul.SUB_TEMPLATE} Tipe File`,
      formFields: [
        {
          label: `Nama attachment ${Modul.SUB_TEMPLATE}`,
          name: 'name',
          type: InputType.TEXT,
          rules: [{ required: true, message: `Nama attachment ${Modul.SUB_TEMPLATE} harus diisi` }]
        },
        {
          label: 'Upload File',
          name: 'file',
          type: InputType.UPLOAD,
          max: 1,
          beforeUpload: () => false,
          getFileList: (data) => [
            {
              url: data?.file,
              name: data?.name
            }
          ],
          accept: ['.pdf']
        }
      ],
      onSubmit: async (values) => {
        const { message, isSuccess } = await storeAttachment.execute(itemTemplateMessageId, { ...values, types: 'DOCUMENT' }, values.file.file);

        if (isSuccess) {
          success('Berhasil', message);
          fetchTemplateMessageItemCallBack();
        } else {
          error('Gagal', message);
        }

        return isSuccess;
      }
    });
  };

  return { open };
};

export default useFileModal;
