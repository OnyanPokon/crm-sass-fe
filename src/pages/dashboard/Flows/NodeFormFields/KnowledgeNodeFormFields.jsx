import { useService } from '@/hooks';
import { KnowledgesService } from '@/services';
import { Form, Select } from 'antd';
import React from 'react';

const KnowledgeNodeFormFields = () => {
  const { execute, ...getAllKnowledges } = useService(KnowledgesService.getAll);

  const fetchKnowledges = React.useCallback(() => {
    execute({ page: 1, perPage: 99999 });
  }, [execute]);

  React.useEffect(() => {
    fetchKnowledges();
  }, [fetchKnowledges]);

  const knowledges = getAllKnowledges.data ?? [];

  return (
    <div className="flex h-56 flex-col gap-y-3 overflow-y-auto">
      <Form.Item label="Knowledge" name="knowledge_id" className="m-0" rules={[{ required: true, message: 'Knowledge wajib diisi' }]}>
        <Select placeholder="Pilih Knowledge" size="large" loading={getAllKnowledges.isLoading} showSearch optionFilterProp="label">
          {knowledges.map((item) => (
            <Select.Option key={item.id} value={item.id} label={item.title}>
              {item.title}
            </Select.Option>
          ))}
        </Select>
      </Form.Item>
    </div>
  );
};

export default KnowledgeNodeFormFields;
