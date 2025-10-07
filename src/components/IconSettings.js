import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, FileSpreadsheet, PenTool, FileCheck, Ruler, Mail, Check, Palette } from 'lucide-react';
import IconLegend from './IconLegend';
import { DEFAULT_STATUS_COLORS, COLOR_OPTIONS } from '../data/constants';

const IconSettings = ({ onBack, initialSettings = {} }) => {
  const defaultSettings = {
    icons: {
      spreadsheet: { enabled: true, size: "medium", color: "text-blue-500" },
      cad: { enabled: true, size: "medium", color: "text-green-500" },
      sir: { enabled: true, size: "medium", color: "text-amber-500" },
      measurement: { enabled: true, size: "medium", color: "text-purple-500" },
      email: { enabled: true, size: "medium", color: "text-indigo-500" }
    },
    statusColors: initialSettings.statusColors || { ...DEFAULT_STATUS_COLORS }
  };
  
  const [settings, setSettings] = useState({ ...defaultSettings, ...initialSettings });
  const [showSavedToast, setShowSavedToast] = useState(false);
  
  const iconComponents = {
    spreadsheet: FileSpreadsheet,
    cad: PenTool,
    sir: FileCheck,
    measurement: Ruler,
    email: Mail
  };
  
  const iconLabels = {
    spreadsheet: "Spreadsheet Prepared",
    cad: "CAD Drawing Prepared",
    sir: "SIR Opened",
    measurement: "Measurement Completed",
    email: "Formal Email Received"
  };
  
  const colorOptions = [
    { id: "blue", label: "Blue", value: "text-blue-500" },
    { id: "green", label: "Green", value: "text-green-500" },
    { id: "purple", label: "Purple", value: "text-purple-500" },
    { id: "amber", label: "Amber", value: "text-amber-500" },
    { id: "indigo", label: "Indigo", value: "text-indigo-500" },
    { id: "orange", label: "Orange", value: "text-orange-500" },
    { id: "gray", label: "Gray", value: "text-gray-500" }
  ];
  
  const sizeOptions = [
    { id: "small", label: "Small", value: "w-3 h-3" },
    { id: "medium", label: "Medium", value: "w-5 h-5" },
    { id: "large", label: "Large", value: "w-6 h-6" }
  ];
  
  const getSizeClass = (size) => {
    switch(size) {
      case "small": return "w-3 h-3";
      case "large": return "w-6 h-6";
      default: return "w-5 h-5";
    }
  };
  
  const handleToggleIcon = (iconKey) => {
    setSettings({
      ...settings,
      icons: {
        ...settings.icons,
        [iconKey]: {
          ...settings.icons[iconKey],
          enabled: !settings.icons[iconKey].enabled
        }
      }
    });
  };
  
  const handleChangeSize = (iconKey, size) => {
    setSettings({
      ...settings,
      icons: {
        ...settings.icons,
        [iconKey]: {
          ...settings.icons[iconKey],
          size
        }
      }
    });
  };
  
  const handleChangeColor = (iconKey, color) => {
    setSettings({
      ...settings,
      icons: {
        ...settings.icons,
        [iconKey]: {
          ...settings.icons[iconKey],
          color
        }
      }
    });
  };
  
  const handleStatusColorChange = (status, colorOption) => {
    setSettings({
      ...settings,
      statusColors: {
        ...settings.statusColors,
        [status]: {
          bg: colorOption.bg,
          border: colorOption.border,
          text: colorOption.text
        }
      }
    });
  };
  
  const handleResetStatusColors = () => {
    setSettings({
      ...settings,
      statusColors: { ...DEFAULT_STATUS_COLORS }
    });
  };
  
  const handleSaveSettings = () => {
    onBack(settings);
    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 3000);
  };

  return (
    <motion.div 
      className="h-full bg-gray-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="w-full px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => onBack(null)}
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-5 h-5 mr-1" />
            <span>Back to Calendar</span>
          </button>
          <h1 className="text-2xl font-bold text-gray-800">Icon & Color Settings</h1>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Icon Settings Section */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Icon Settings</h2>
            
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 mb-6">
              <div className="flex flex-wrap items-center gap-4 justify-center">
                {Object.keys(settings.icons).map(iconKey => {
                  if (!settings.icons[iconKey].enabled) return null;
                  
                  const IconComponent = iconComponents[iconKey];
                  return (
                    <div key={iconKey} className="flex flex-col items-center p-3">
                      <IconComponent className={`${getSizeClass(settings.icons[iconKey].size)} ${settings.icons[iconKey].color}`} />
                      <span className="text-xs text-gray-500 mt-1">{iconLabels[iconKey]}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="space-y-6">
              {Object.keys(settings.icons).map(iconKey => {
                const IconComponent = iconComponents[iconKey];
                
                return (
                  <div 
                    key={iconKey}
                    className="p-4 border border-gray-200 rounded-lg"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <IconComponent className={`${getSizeClass(settings.icons[iconKey].size)} ${settings.icons[iconKey].color}`} />
                        <h3 className="font-medium text-gray-800">{iconLabels[iconKey]}</h3>
                      </div>
                      
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={settings.icons[iconKey].enabled}
                          onChange={() => handleToggleIcon(iconKey)}
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                        <span className="ml-2 text-sm font-medium text-gray-700">{settings.icons[iconKey].enabled ? 'Enabled' : 'Disabled'}</span>
                      </label>
                    </div>
                    
                    {settings.icons[iconKey].enabled && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Icon Size
                          </label>
                          <div className="flex gap-3">
                            {sizeOptions.map(option => (
                              <button
                                key={option.id}
                                type="button"
                                onClick={() => handleChangeSize(iconKey, option.id)}
                                className={`px-3 py-1.5 text-sm rounded-md flex items-center gap-1 ${
                                  settings.icons[iconKey].size === option.id
                                    ? 'bg-purple-100 text-purple-700 border border-purple-300'
                                    : 'bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200'
                                }`}
                              >
                                {settings.icons[iconKey].size === option.id && (
                                  <Check className="w-3.5 h-3.5" />
                                )}
                                {option.label}
                              </button>
                            ))}
                          </div>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Icon Color
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {colorOptions.map(option => (
                              <button
                                key={option.id}
                                type="button"
                                onClick={() => handleChangeColor(iconKey, option.value)}
                                className={`p-1 rounded-full w-8 h-8 flex items-center justify-center ${
                                  settings.icons[iconKey].color === option.value
                                    ? 'ring-2 ring-offset-2 ring-purple-600'
                                    : ''
                                }`}
                                title={option.label}
                              >
                                <IconComponent className={`w-5 h-5 ${option.value}`} />
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          
          {/* Status Color Settings Section */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-800">Status Color Settings</h2>
              <button
                onClick={handleResetStatusColors}
                className="px-3 py-1 text-sm border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Reset to Defaults
              </button>
            </div>
            
            <div className="mb-6">
              <h3 className="text-sm font-medium text-gray-700 mb-2">Current Status Colors:</h3>
              <IconLegend colorSettings={settings.statusColors} />
            </div>
            
            <div className="space-y-6">
              {Object.keys(settings.statusColors || {}).map((status) => (
                <div key={status} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center gap-3 mb-4">
                    <Palette className="w-5 h-5 text-gray-500" />
                    <h3 className="font-medium text-gray-800">{status}</h3>
                  </div>
                  
                  <div>
                    <div 
                      className={`p-3 mb-4 rounded-md ${settings.statusColors[status].bg} ${settings.statusColors[status].border}`}
                    >
                      <span className={`font-medium ${settings.statusColors[status].text}`}>
                        Preview: {status}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                      {COLOR_OPTIONS.map((colorOption) => (
                        <button
                          key={colorOption.label}
                          type="button"
                          onClick={() => handleStatusColorChange(status, colorOption)}
                          className={`p-2 rounded-md ${colorOption.bg} ${colorOption.border} flex items-center justify-between transition-all duration-200 ${
                            settings.statusColors[status].bg === colorOption.bg
                              ? 'ring-2 ring-purple-500 ring-offset-2'
                              : 'hover:ring-1 hover:ring-gray-300'
                          }`}
                        >
                          <span className={`text-xs font-medium ${colorOption.text}`}>
                            {colorOption.label}
                          </span>
                          {settings.statusColors[status].bg === colorOption.bg && (
                            <Check className={`w-3 h-3 ${colorOption.text}`} />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="mt-6 flex justify-end">
          <button
            onClick={handleSaveSettings}
            className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
          >
            Save Settings
          </button>
        </div>
      </div>
      
      {showSavedToast && (
        <motion.div
          className="fixed bottom-4 right-4 bg-green-100 border border-green-300 text-green-700 px-4 py-3 rounded-lg shadow-lg flex items-center gap-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
        >
          <Check className="w-5 h-5" />
          <span>Settings saved successfully!</span>
        </motion.div>
      )}
    </motion.div>
  );
};

export default IconSettings;