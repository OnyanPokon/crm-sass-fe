/* eslint-disable react/prop-types */
import { CloseOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { EdgeLabelRenderer, getBezierPath } from 'reactflow';

export default function DeletableEdge({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, data }) {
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
      <path id={id} d={edgePath} className="react-flow__edge-path" style={{ strokeWidth: 3 }} />

      {/* overlay button */}
      <EdgeLabelRenderer>
        <Button
          className="edge-delete-btn"
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
            pointerEvents: 'all',
            animation: '!none'
          }}
          icon={<CloseOutlined className="text-xs" />}
          variant="outlined"
          color="danger"
          size="small"
          shape="circle"
          onClick={() =>
            data.onDelete({
              edgeId: id,
              target: data.target
            })
          }
        ></Button>
      </EdgeLabelRenderer>
    </>
  );
}
