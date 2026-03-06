import { useService } from '@/hooks';
import { FlowRecipientTypesService } from '@/services';
import { Form, Select } from 'antd';
import React from 'react';

const RecipientTypeNodeFormFields = () => {
  const { execute, ...getAllFlowRecipientTypes } = useService(FlowRecipientTypesService.getAll);

  const fetchFlowRecipientTypes = React.useCallback(() => {
    execute({ page: 1, perPage: 99999 });
  }, [execute]);

  React.useEffect(() => {
    fetchFlowRecipientTypes();
  }, [fetchFlowRecipientTypes]);

  const recipientTypes = getAllFlowRecipientTypes.data ?? [];
  return (
    <div className="flex h-56 flex-col gap-y-3 overflow-y-auto">
      <Form.Item label="Tipe Recipan" name="flow_node_recipent_type_ids" className="m-0">
        <Select mode="multiple" placeholder="Tambahkan id tipe recipient" size="large">
          {recipientTypes.map((item) => (
            <Select.Option key={item.id} value={item.id}>
              {item.nama}
            </Select.Option>
          ))}
        </Select>
      </Form.Item>
    </div>
  );
};

export default RecipientTypeNodeFormFields;
