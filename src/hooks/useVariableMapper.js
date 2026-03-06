import { useFlowStore } from '@/store/flow.store';
import React from 'react';

export const useVariableMapper = () => {
  const nodeTypes = useFlowStore((s) => s.nodeTypes);

  // Use useMemo to cache the maps
  const { idToNameMap, nameToIdMap } = React.useMemo(() => {
    const idToName = {};
    const nameToId = {};

    nodeTypes.forEach((nodeType) => {
      const typeId = nodeType.id;
      const typeName = nodeType.nama;

      if (Array.isArray(nodeType.fields)) {
        nodeType.fields.forEach((field) => {
          const idStr = `{${typeId}.${field}}`;
          const nameStr = `{${typeName}.${field}}`;
          idToName[idStr] = nameStr;
          nameToId[nameStr] = idStr;
        });
      }
    });

    return { idToNameMap: idToName, nameToIdMap: nameToId };
  }, [nodeTypes]);

  // Translate a string containing {TypeID.fieldName} to {TypeName.fieldName}
  const translateToName = React.useCallback(
    (text) => {
      if (!text || typeof text !== 'string') return text;

      // We will replace all occurrences of {ID.field} with {Name.field}
      let result = text;
      Object.keys(idToNameMap).forEach((idStr) => {
        result = result.split(idStr).join(idToNameMap[idStr]);
      });
      return result;
    },
    [idToNameMap]
  );

  // Translate a string containing {TypeName.fieldName} to {TypeID.fieldName}
  const translateToId = React.useCallback(
    (text) => {
      if (!text || typeof text !== 'string') return text;

      // We will replace all occurrences of {Name.field} with {ID.field}
      let result = text;
      Object.keys(nameToIdMap).forEach((nameStr) => {
        result = result.split(nameStr).join(nameToIdMap[nameStr]);
      });
      return result;
    },
    [nameToIdMap]
  );

  return { translateToName, translateToId };
};
