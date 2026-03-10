/* eslint-disable react/prop-types */
import { Card } from 'antd';

function Shimmer({ className }) {
  return (
    <div className={`relative overflow-hidden rounded-md bg-gray-200 ${className}`}>
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.6s_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
    </div>
  );
}

export default function PageSkeleton() {
  return (
    <div className="space-y-6">
      {/* Page Explanation */}
      <Card>
        <div className="space-y-3">
          <Shimmer className="h-7 w-64" />
          <Shimmer className="h-4 w-full" />
          <Shimmer className="h-4 w-3/4" />
        </div>
      </Card>

      {/* DataTable */}
      <Card>
        {/* header */}
        <div className="mb-6 flex justify-between">
          <Shimmer className="h-9 w-40" />
          <Shimmer className="h-9 w-60" />
        </div>

        {/* table header */}
        <div className="mb-4 grid grid-cols-6 gap-4">
          <Shimmer className="h-4 w-full" />
          <Shimmer className="h-4 w-full" />
          <Shimmer className="h-4 w-full" />
          <Shimmer className="h-4 w-full" />
          <Shimmer className="h-4 w-full" />
          <Shimmer className="h-4 w-full" />
        </div>

        {/* rows */}
        <div className="space-y-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="grid grid-cols-6 gap-4">
              <Shimmer className="h-4 w-3/4" />
              <Shimmer className="h-4 w-full" />
              <Shimmer className="h-4 w-2/3" />
              <Shimmer className="h-4 w-1/2" />
              <Shimmer className="h-4 w-3/4" />
              <Shimmer className="h-4 w-full" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
