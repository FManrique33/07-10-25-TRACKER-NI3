import React from 'react';
import { FileSpreadsheet, PenTool, FileCheck, Ruler, Mail, HardHat, Building2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { getColorByStatus } from '../data/constants';

const IconLegend = ({ iconSize = "w-4 h-4", colorSettings = null }) => {
  const statusItems = [
    { status: "Not Started", color: getColorByStatus("Not Started", colorSettings) },
    { status: "In Progress", color: getColorByStatus("In Progress", colorSettings) },
    { status: "Completed", color: getColorByStatus("Completed", colorSettings) }
  ];
  
  const iconItems = [
    { icon: FileSpreadsheet, label: "Spreadsheet Prepared", color: "text-blue-500" },
    { icon: PenTool, label: "CAD Drawing Prepared", color: "text-green-500" },
    { icon: FileCheck, label: "SIR Opened", color: "text-amber-500" },
    { icon: Ruler, label: "Measurement Completed", color: "text-purple-500" },
    { icon: Mail, label: "Formal Email Received", color: "text-indigo-500" },
    { icon: HardHat, label: "On Site Responsible", color: "text-orange-500" },
    { icon: Building2, label: "Office Responsible", color: "text-blue-500" }
  ];

  return (
    <motion.div 
      className="flex flex-wrap items-center gap-3 p-3 bg-white rounded-lg shadow-sm border border-gray-100"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center gap-2 mr-2">
        {statusItems.map((item) => {
          // Extract the background color class for the dot
          const bgClass = item.color.split(' ').find(cls => cls.startsWith('bg-'));
          
          return (
            <div key={item.status} className="flex items-center gap-1">
              <div className={`w-3 h-3 rounded-full ${bgClass}`}></div>
              <span className="text-xs text-gray-600">{item.status}</span>
            </div>
          );
        })}
      </div>
      
      <div className="w-px h-4 bg-gray-300 mx-2"></div>
      
      <div className="flex flex-wrap items-center gap-3">
        {iconItems.map((item) => (
          <div key={item.label} className="flex items-center gap-1">
            <item.icon className={`${iconSize} ${item.color}`} />
            <span className="text-xs text-gray-600">{item.label}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export default IconLegend;