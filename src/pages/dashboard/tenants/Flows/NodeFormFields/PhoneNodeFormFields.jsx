import { useService } from '@/hooks';
import { PhonesService } from '@/services';
import { Form, Select } from 'antd';
import React from 'react';

const PhoneNodeFormFields = () => {
  const { execute, ...getAllPhones } = useService(PhonesService.getAll);

  const fetchPhones = React.useCallback(() => {
    execute();
  }, [execute]);

  React.useEffect(() => {
    fetchPhones();
  }, [fetchPhones]);

  const phones = getAllPhones.data ?? [];

  return (
    <div className="flex h-56 flex-col gap-y-3 overflow-y-auto">
      <Form.Item label="Phone" name="phone_ids" className="m-0" rules={[{ required: true, message: 'Prompt wajib diisi' }]}>
        <Select mode="multiple" placeholder="Tambahkan id phone" size="large">
          {phones.map((item) => (
            <Select.Option key={item.id} value={item.id}>
              {item.name}
            </Select.Option>
          ))}
        </Select>
      </Form.Item>
    </div>
  );
};

export default PhoneNodeFormFields;
