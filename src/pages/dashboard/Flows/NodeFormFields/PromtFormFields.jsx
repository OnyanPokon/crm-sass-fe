import React from 'react';
import { Dropdown, Form } from 'antd';
import VariablePicker from './VariabelPicker';
import TextArea from 'antd/es/input/TextArea';
import { useVariableMapper } from '@/hooks';

const PromptFormFields = () => {
  const textareaRef = React.useRef(null);
  const form = Form.useFormInstance();

  const [cursor, setCursor] = React.useState(0);
  const [open, setOpen] = React.useState(false);

  // We read the actual form value which uses IDs
  const value = Form.useWatch('prompt', form) ?? '';
  const { translateToName, translateToId } = useVariableMapper();

  // The text area should display the translated names
  const [displayValue, setDisplayValue] = React.useState('');

  React.useEffect(() => {
    setDisplayValue(translateToName(value));
  }, [value, translateToName]);

  const insertVariable = (variable) => {
    // We insert the variable NAME into the display value
    const before = displayValue.slice(0, cursor);
    const after = displayValue.slice(cursor);
    const nextDisplay = `${before}${variable.name}${after}`;

    // Convert back to ID to save in form
    const nextFormValue = translateToId(nextDisplay);

    form.setFieldValue('prompt', nextFormValue);
    setDisplayValue(nextDisplay);

    requestAnimationFrame(() => {
      textareaRef.current?.focus();
      const nextPos = cursor + variable.name.length;
      textareaRef.current?.setSelectionRange(nextPos, nextPos);
      setCursor(nextPos);
    });
  };

  const handleTextAreaChange = (e) => {
    const newDisplayValue = e.target.value;
    setDisplayValue(newDisplayValue);
    form.setFieldValue('prompt', translateToId(newDisplayValue));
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
            {/* We override the value and onChange provided by Form.Item to handle our displayValue translation */}
            <TextArea
              ref={textareaRef}
              rows={6}
              placeholder="Masukan text prompt"
              value={displayValue}
              onChange={handleTextAreaChange}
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
