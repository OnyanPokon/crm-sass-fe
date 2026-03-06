import VariablePicker from '@/pages/dashboard/Flows/NodeFormFields/VariabelPicker';
import { Form, Select, Tag } from 'antd';
import React from 'react';
import { useVariableMapper } from '@/hooks';

/* eslint-disable react/prop-types */
const VariableTagSelect = ({ name, label, placeholder }) => {
  const form = Form.useFormInstance();

  const [inputValue, setInputValue] = React.useState('');
  const selectRef = React.useRef(null);

  const value = form.getFieldValue(name) || [];

  const { translateToName, translateToId } = useVariableMapper();

  const insertVariable = (variable) => {
    setInputValue((prev) => (prev ? `${prev} ${variable.name}` : variable.name));

    requestAnimationFrame(() => {
      selectRef.current?.focus();
    });
  };

  const tagRender = (props) => {
    const { value, closable, onClose } = props;
    const onPreventMouseDown = (event) => {
      event.preventDefault();
      event.stopPropagation();
    };

    return (
      <Tag onMouseDown={onPreventMouseDown} closable={closable} onClose={onClose} style={{ marginRight: 3 }}>
        {translateToName(value)}
      </Tag>
    );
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
            const mappedVal = val.map((v) => translateToId(v));
            form.setFieldValue(name, mappedVal);
            setInputValue('');
          }}
          tokenSeparators={[]}
          tagRender={tagRender}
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
