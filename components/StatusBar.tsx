
import React from 'react';

interface StatusBarProps {
  label: string;
  value: number;
  color: string;
  icon: string;
}

const StatusBar: React.FC<StatusBarProps> = ({ label, value, color, icon }) => {
  return (
    <div className="flex-1 flex flex-col gap-1">
      <div className="flex justify-between items-center px-1">
        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter flex items-center gap-1">
          {icon} {label}
        </span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden shadow-inner border border-gray-50/50">
        <div
          className={`h-full transition-all duration-700 ease-out ${color} rounded-full`}
          style={{ width: `${Math.max(5, value)}%` }}
        />
      </div>
    </div>
  );
};

export default StatusBar;
