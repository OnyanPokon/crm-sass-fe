/* eslint-disable react/prop-types */

import { useService } from '@/hooks';
import { FlowNodeTypesService } from '@/services';
import { useFlowStore } from '@/store/flow.store';
import { Button, Tabs } from 'antd';
import React from 'react';

const VariablePicker = ({ onSelect }) => {
  const { nodes } = useFlowStore();
  const { execute, ...getAllFlowNodeTypes } = useService(FlowNodeTypesService.getAll);

  const fetchNodeTypes = React.useCallback(() => {
    execute();
  }, [execute]);

  React.useEffect(() => {
    fetchNodeTypes();
  }, [fetchNodeTypes]);

  const usedNodeTypes = React.useMemo(() => {
    const usedTypes = new Set(nodes.map((node) => node.data?.nodeType).filter(Boolean));

    return (getAllFlowNodeTypes.data ?? []).filter((item) => usedTypes.has(item.tipe));
  }, [nodes, getAllFlowNodeTypes.data]);

  const handleMouseDown = (e, variableId, variableName) => {
    e.preventDefault();
    e.stopPropagation();

    onSelect({ id: variableId, name: variableName });
  };

  return (
    <div className="flex flex-col gap-y-2">
      <b>Pilih Variabel</b>
      <Tabs size="small">
        {usedNodeTypes.map((item) => {
          const fields = Array.isArray(item.fields) ? item.fields : [];

          return (
            <Tabs.TabPane key={item.id} tab={item.nama}>
              {fields.length > 0 ? (
                <div className="flex w-full flex-wrap gap-2">
                  {fields.map((field, index) => (
                    <Button key={index} onMouseDown={(e) => handleMouseDown(e, `{${item.id}.${field}}`, `{${item.nama}.${field}}`)}>
                      {item.nama}.{field}
                    </Button>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-gray-400">Tidak ada variabel tersedia</div>
              )}
            </Tabs.TabPane>
          );
        })}
      </Tabs>
    </div>
  );
};

export default VariablePicker;
