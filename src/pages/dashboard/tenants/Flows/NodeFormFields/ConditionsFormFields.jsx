/* eslint-disable react/prop-types */
import VariableTagSelect from '@/components/dashboard/input/VariabelTagSelect';
import { Form, Select } from 'antd';

const ConditionsFormFields = ({ data }) => {
  return (
    <div className="flex h-56 flex-col gap-y-3 overflow-y-auto">
      <Form.Item label="Node true" name={['true_flow_node_id']} className="m-0">
        <Select placeholder="Tambahkan node pada kondisi true" size="large">
          {data.map((item) => (
            <Select.Option key={item.id} value={item.id}>
              {item.nama}
            </Select.Option>
          ))}
        </Select>
      </Form.Item>
      <Form.Item label="Node false" name={['false_flow_node_id']} className="m-0">
        <Select placeholder="Tambahkan node pada kondisi false" size="large">
          {data.map((item) => (
            <Select.Option key={item.id} value={item.id}>
              {item.nama}
            </Select.Option>
          ))}
        </Select>
      </Form.Item>
      <VariableTagSelect label="Start With" name={['conditions', 'startsWith']} placeholder="Ends with text" />
      <VariableTagSelect label="Ends With" name={['conditions', 'endsWith']} placeholder="Ends with text" />
      <VariableTagSelect label="Include" name={['conditions', 'include']} placeholder="Ends with text" />
      <VariableTagSelect label="Exclude" name={['conditions', 'exclude']} placeholder="Ends with text" />
    </div>
  );
};

export default ConditionsFormFields;
