import VariableTagSelect from '@/components/dashboard/input/VariabelTagSelect';

const FilterNodeFormFields = () => {
  return (
    <div className="flex h-56 flex-col gap-y-3 overflow-y-auto">
      <VariableTagSelect label="Starts With" name={['filters', 'startsWith']} placeholder="Ends with text" />
      <VariableTagSelect label="Ends With" name={['filters', 'endsWith']} placeholder="Ends with text" />
      <VariableTagSelect label="Include" name={['filters', 'include']} placeholder="Ends with text" />
      <VariableTagSelect label="Exclude" name={['filters', 'exclude']} placeholder="Ends with text" />
    </div>
  );
};

export default FilterNodeFormFields;
