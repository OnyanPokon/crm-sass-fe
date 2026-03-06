/* eslint-disable react/prop-types */
import { CloseOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { EdgeLabelRenderer, getBezierPath } from 'reactflow';

export default function DeletableEdge({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, data, selected }) {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition
  });

  return (
    <>
      <path
        id={id}
        d={edgePath}
        className="react-flow__edge-path"
        style={{
          strokeWidth: selected ? 4 : 3,
          pointerEvents: 'stroke'
        }}
      />

      {selected && (
        <EdgeLabelRenderer>
          <Button
            className="edge-delete-btn"
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              pointerEvents: 'all'
            }}
            icon={<CloseOutlined className="text-xs" />}
            size="small"
            shape="circle"
            danger
            onClick={(e) => {
              e.stopPropagation();
              data.onDelete({ edgeId: id, target: data.target });
            }}
          />
        </EdgeLabelRenderer>
      )}
    </>
  );
}
