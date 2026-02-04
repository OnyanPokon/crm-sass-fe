import VariablePicker from '@/pages/dashboard/tenants/Flows/NodeFormFields/VariabelPicker';
import { Form, Select } from 'antd';
import React from 'react';

/* eslint-disable react/prop-types */
const VariableTagSelect = ({ name, label, placeholder }) => {
  const form = Form.useFormInstance();

  const [inputValue, setInputValue] = React.useState('');
  const selectRef = React.useRef(null);

  const value = form.getFieldValue(name) || [];

  const insertVariable = (variable) => {
    setInputValue((prev) => (prev ? `${prev} ${variable}` : variable));

    requestAnimationFrame(() => {
      selectRef.current?.focus();
    });
  };

  return (
    <Form.Item label={label} className="m-0">
      <Form.Item name={name} noStyle>
        <Select
          ref={selectRef}
          mode="tags"
          size="large"
          placeholder={placeholder}
          value={value}
          searchValue={inputValue}
          onSearch={setInputValue}
          onChange={(val) => {
            form.setFieldValue(name, val);
            setInputValue('');
          }}
          tokenSeparators={[]}
          dropdownRender={() => (
            <div className="px-2 py-2">
              <VariablePicker onSelect={insertVariable} />
            </div>
          )}
        />
      </Form.Item>
    </Form.Item>
  );
};

export default VariableTagSelect;
