import React from 'react';
import { Dropdown, Form } from 'antd';
import VariablePicker from './VariabelPicker';
import TextArea from 'antd/es/input/TextArea';

const PromptFormFields = () => {
  const textareaRef = React.useRef(null);
  const form = Form.useFormInstance();

  const [cursor, setCursor] = React.useState(0);
  const [open, setOpen] = React.useState(false);

  const value = Form.useWatch('prompt', form) ?? '';

  const insertVariable = (variable) => {
    const before = value.slice(0, cursor);
    const after = value.slice(cursor);
    const next = `${before}${variable}${after}`;

    form.setFieldValue('prompt', next);

    requestAnimationFrame(() => {
      textareaRef.current?.focus();
      const nextPos = cursor + variable.length;
      textareaRef.current?.setSelectionRange(nextPos, nextPos);
      setCursor(nextPos);
    });
  };

  return (
    <div className="flex h-56 flex-col gap-y-2">
      <span className="text-sm text-gray-600">Text prompt</span>

      <Dropdown
        open={open}
        onOpenChange={setOpen}
        trigger={['click']}
        dropdownRender={() => (
          <div className="rounded border bg-white p-2 shadow" onMouseDown={(e) => e.preventDefault()}>
            <VariablePicker onSelect={insertVariable} />
          </div>
        )}
      >
        {/* ⬇️ WRAPPER DIV, BUKAN Form.Item */}
        <div>
          <Form.Item name="prompt" rules={[{ required: true, message: 'Prompt wajib diisi' }]} style={{ marginBottom: 0 }}>
            <TextArea
              ref={textareaRef}
              rows={6}
              placeholder="Masukan text prompt"
              onClick={(e) => {
                setCursor(e.target.selectionStart);
                setOpen(true);
              }}
              onKeyUp={(e) => setCursor(e.target.selectionStart)}
              onBlur={() => setTimeout(() => setOpen(false), 150)}
            />
          </Form.Item>
        </div>
      </Dropdown>
    </div>
  );
};

export default PromptFormFields;
