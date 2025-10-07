import React, { useState, useCallback, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  format, 
  addDays, 
  startOfWeek, 
  isSameDay, 
  isToday,
  isSaturday
} from 'date-fns';
import { enUS } from 'date-fns/locale';
import { 
  Plus,
  Filter,
  Search,
  Settings,
  HardHat,
  Building2,
  FileSpreadsheet,
  PenTool,
  FileCheck,
  Ruler,
  Mail,
  X,
  Loader2,
  MoveVertical
} from 'lucide-react';
import { 
  getBuildingById,
  getTaskTypeById,
  BUILDINGS,
  TASK_TYPES,
  TEAM_MEMBERS,
  getStatusColors,
  getColorByStatus
} from '../data/constants';

import TaskModal from './TaskModal';
import IconLegend from './IconLegend';

const Calendar = ({ 
  tasks, 
  onTaskCreate, 
  onTaskUpdate, 
  onTaskDelete, 
  onNavigateToIconSettings,
  isLoading,
  iconSettings = {}
}) => {
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [currentTask, setCurrentTask] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [weekOffset, setWeekOffset] = useState(0);
  const [filters, setFilters] = useState({
    building: [], // Array for multi-select buildings
    taskType: 'all',
    status: 'all',
    responsible: 'all'
  });
  const [draggedTask, setDraggedTask] = useState(null);
  const [dropTarget, setDropTarget] = useState(null);
  const [taskWasUpdated, setTaskWasUpdated] = useState(false);
  const dayRefs = useRef({});
  
  const today = new Date();
  
  // Get all dates for the calendar view (two weeks, Monday-Saturday)
  const weekDates = useMemo(() => {
    const dates = [];
    
    // First week
    let weekStart = startOfWeek(addDays(today, weekOffset * 7), { weekStartsOn: 1 });
    for (let i = 0; i < 6; i++) {
      dates.push(addDays(weekStart, i));
    }
    
    // Second week
    weekStart = startOfWeek(addDays(today, (weekOffset + 1) * 7), { weekStartsOn: 1 });
    for (let i = 0; i < 6; i++) {
      dates.push(addDays(weekStart, i));
    }
    
    return dates;
  }, [today, weekOffset]);
  
  // Filter tasks based on search and filters
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      // Apply search term
      if (searchTerm) {
        const taskText = [
          getBuildingById(task.building).name,
          getTaskTypeById(task.taskType).name,
          task.pourId,
          task.description,
          task.sirReference,
          task.onSiteResponsible,
          task.officeResponsible
        ].join(' ').toLowerCase();
        
        if (!taskText.includes(searchTerm.toLowerCase())) {
          return false;
        }
      }
      
      // Apply building filter (multi-select)
      if (filters.building.length > 0 && !filters.building.includes(task.building)) {
        return false;
      }
      
      // Apply other filters (single-select)
      if (filters.taskType !== 'all' && task.taskType !== filters.taskType) {
        return false;
      }
      
      if (filters.status !== 'all' && task.status !== filters.status) {
        return false;
      }
      
      if (filters.responsible !== 'all') {
        if (task.onSiteResponsible !== filters.responsible && task.officeResponsible !== filters.responsible) {
          return false;
        }
      }
      
      return true;
    });
  }, [tasks, searchTerm, filters, taskWasUpdated, iconSettings]);
  
  // Get tasks for a specific day
  const getTasksForDay = useCallback((date) => {
    return filteredTasks.filter(task => {
      const taskDate = task.dueDate instanceof Date ? task.dueDate : new Date(task.dueDate);
      return isSameDay(taskDate, date);
    }).sort((a, b) => {
      // Sort by status: Not Started, In Progress, Completed
      const statusOrder = { 'Not Started': 0, 'In Progress': 1, 'Completed': 2 };
      return statusOrder[a.status] - statusOrder[b.status];
    });
  }, [filteredTasks]);
  
  // Handle building checkbox change (multi-select)
  const handleBuildingChange = (buildingId) => {
    setFilters(prev => {
      const updatedBuildings = prev.building.includes(buildingId)
        ? prev.building.filter(id => id !== buildingId) // Uncheck
        : [...prev.building, buildingId]; // Check
      
      // If no buildings selected, treat as "all"
      return { ...prev, building: updatedBuildings };
    });
  };

  // Check if all buildings are selected
  const areAllBuildingsSelected = useMemo(() => {
    return filters.building.length === BUILDINGS.length;
  }, [filters.building]);

  // Select/deselect all buildings
  const handleSelectAllBuildings = () => {
    setFilters(prev => ({
      ...prev,
      building: areAllBuildingsSelected ? [] : BUILDINGS.map(b => b.id)
    }));
  };

  const handleShowTaskModal = (task = null) => {
    setCurrentTask(task);
    setShowTaskModal(true);
  };
  
  const handleSaveTask = async (taskData) => {
    try {
      if (taskData.id) {
        await onTaskUpdate(taskData);
      } else {
        await onTaskCreate(taskData);
      }
      // Force re-render calendar with updated data
      setTaskWasUpdated(prev => !prev);
    } catch (error) {
      console.error("Error saving task:", error);
      throw error;
    }
  };
  
  const handleResetFilters = () => {
    setFilters({
      building: [],
      taskType: 'all',
      status: 'all',
      responsible: 'all'
    });
    setSearchTerm('');
  };
  
  // Handle drag start - store the task being dragged
  const handleDragStart = (e, task) => {
    e.dataTransfer.setData('application/json', JSON.stringify({ taskId: task.id }));
    e.dataTransfer.effectAllowed = 'move';
    
    // Add a slight delay to allow the browser to process the drag image
    setTimeout(() => {
      setDraggedTask(task);
    }, 0);
  };
  
  // Handle drag over to indicate drop is allowed
  const handleDragOver = (e, date) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    
    const dateKey = format(date, 'yyyy-MM-dd');
    setDropTarget(dateKey);
  };
  
  // Handle drag leave to remove drop target highlight
  const handleDragLeave = () => {
    setDropTarget(null);
  };
  
  // Handle drop to update the task's due date
  const handleDrop = async (e, date) => {
    e.preventDefault();
    setDropTarget(null);
    
    try {
      const data = e.dataTransfer.getData('application/json');
      const { taskId } = JSON.parse(data);
      
      if (!taskId || !draggedTask) return;
      
      // Check if the task was dropped on a different day
      const taskDate = draggedTask.dueDate instanceof Date 
        ? draggedTask.dueDate 
        : new Date(draggedTask.dueDate);
      
      if (!isSameDay(taskDate, date)) {
        const updatedTask = {
          ...draggedTask,
          dueDate: date
        };
        
        await onTaskUpdate(updatedTask);
        // Force re-render calendar with updated data
        setTaskWasUpdated(prev => !prev);
      }
    } catch (error) {
      console.error("Error updating task during drag and drop:", error);
    } finally {
      setDraggedTask(null);
    }
  };
  
  // End drag operation
  const handleDragEnd = () => {
    setDraggedTask(null);
    setDropTarget(null);
  };
  
  const getStatusBackgroundColor = (status) => {
    const colors = getStatusColors(status, iconSettings.statusColors);
    return `${colors.bg} ${colors.border}`;
  };
  
  const getDayHeaderClasses = (day) => {
    if (isToday(day)) {
      return 'bg-amber-100 border-amber-200';
    }
    if (isSaturday(day)) {
      return 'bg-gray-200 border-gray-300';
    }
    return 'bg-gray-50 border-gray-200';
  };
  
  // Function to get color for task type
  const getTaskTypeColor = (taskType) => {
    const colorMap = {
      "Pre Pour": "bg-blue-200 text-blue-900",
      "Post Pour": "bg-green-200 text-green-900",
      "Missing Items": "bg-amber-200 text-amber-900",
      "Control Points": "bg-purple-200 text-purple-900",
      "Concrete Geometry": "bg-indigo-200 text-indigo-900",
      "Others": "bg-gray-200 text-gray-900",
      "Review Previous Work": "bg-pink-200 text-pink-900"
    };
    
    return colorMap[taskType] || "bg-gray-200 text-gray-900";
  };
  
  const TaskCard = ({ task }) => {
    const building = getBuildingById(task.building).name;
    const taskType = getTaskTypeById(task.taskType).name;
    const pourId = task.pourId || ''; // Show blank if no pourId
    const statusBg = getStatusBackgroundColor(task.status);
    const statusColor = getColorByStatus(task.status, iconSettings.statusColors);
    const isDragging = draggedTask && draggedTask.id === task.id;
    const taskTypeColor = getTaskTypeColor(taskType);
    
    return (
      <motion.div
        draggable="true"
        onDragStart={(e) => handleDragStart(e, task)}
        onDragEnd={handleDragEnd}
        className={`mb-3 p-3 rounded-lg border ${statusBg} cursor-move relative ${
          isDragging ? 'opacity-50 border-dashed border-blue-500' : ''
        }`}
        onClick={(e) => {
          // Prevent opening modal when starting a drag
          if (e.target.closest('.drag-handle')) return;
          handleShowTaskModal(task);
        }}
        whileHover={{ scale: 1.01 }}
        transition={{ duration: 0.2 }}
      >
        <div className="absolute top-2 right-2 drag-handle cursor-move p-1 hover:bg-gray-100 rounded">
          <MoveVertical className="w-4 h-4 text-gray-400" />
        </div>
        
        <div className="text-gray-700 mb-2">
          <div className="flex items-center justify-between mb-1">
            <div className="text-sm font-bold flex-1 text-left">
              {building}
            </div>
            <div className="text-xs font-medium text-center flex-1 px-2">
              {pourId}
            </div>
            <div className={`text-xs font-bold px-2 py-1 rounded-md ${taskTypeColor} flex-1 text-right`}>
              {taskType}
            </div>
          </div>
        </div>
        
        <div className="text-sm font-bold text-center mb-2">
          {task.description}
        </div>
        
        <div className={`flex justify-between items-center mb-2 ${statusColor.replace('bg-', 'text-')}`}>
          <div className="flex items-center">
            <HardHat className="w-4 h-4 text-orange-500 mr-1" />
            <span className="font-bold text-blue-800 text-xs">{task.onSiteResponsible}</span>
          </div>
          
          <div className="flex items-center">
            <Building2 className="w-4 h-4 text-blue-500 mr-1" />
            <span className="font-bold text-blue-800 text-xs">{task.officeResponsible}</span>
          </div>
        </div>
        
        <div className="flex justify-center items-center gap-3">
          {task.spreadsheetPrepared && (
            <FileSpreadsheet className="w-5 h-5 text-blue-500" />
          )}
          {task.cadDrawingPrepared && (
            <PenTool className="w-5 h-5 text-green-500" />
          )}
          {task.sirOpened && (
            <FileCheck className="w-5 h-5 text-amber-500" />
          )}
          {task.measurementCompleted && (
            <Ruler className="w-5 h-5 text-purple-500" />
          )}
          {task.formalEmailReceived && (
            <Mail className="w-5 h-5 text-indigo-500" />
          )}
        </div>
      </motion.div>
    );
  };
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex flex-col items-center">
          <Loader2 className="w-12 h-12 text-purple-600 animate-spin mb-4" />
          <p className="text-gray-600 text-lg">Loading tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 bg-gray-50 min-h-screen">
      <div className="w-full px-2">
        {/* Header with search and buttons */}
        <div className="mb-6 flex flex-col sm:flex-row justify-between gap-4">
          <div className="flex-grow">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search tasks by building, type, pour ID or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
              />
            </div>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-3 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 flex items-center gap-1"
            >
              <Filter className="w-4 h-4" />
              <span>{showFilters ? 'Hide Filters' : 'Show Filters'}</span>
            </button>
            
            <button
              onClick={() => onNavigateToIconSettings()}
              className="px-3 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 flex items-center gap-1"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Icon Settings</span>
            </button>
            
            <button
              onClick={() => handleShowTaskModal()}
              className="px-3 py-2 bg-purple-600 rounded-md text-white hover:bg-purple-700 flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New Task</span>
            </button>
          </div>
        </div>
        
        {/* Filters panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              className="mb-4 bg-white p-4 rounded-lg shadow-md border border-gray-200"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-medium text-gray-800">Filter Tasks</h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleResetFilters}
                    className="text-xs px-2 py-1 text-purple-600 hover:text-purple-800"
                  >
                    Reset
                  </button>
                  <button
                    onClick={() => setShowFilters(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Building multi-select with checkboxes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Buildings (Multi-select)
                  </label>
                  <div className="max-h-32 overflow-y-auto space-y-2 p-2 border border-gray-200 rounded">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="select-all-buildings"
                        checked={areAllBuildingsSelected}
                        onChange={handleSelectAllBuildings}
                        className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                      />
                      <label htmlFor="select-all-buildings" className="ml-2 text-sm font-medium text-gray-700">
                        Select All
                      </label>
                    </div>
                    {BUILDINGS.map(building => (
                      <div key={building.id} className="flex items-center">
                        <input
                          type="checkbox"
                          id={`building-${building.id}`}
                          checked={filters.building.includes(building.id)}
                          onChange={(e) => handleBuildingChange(building.id)}
                          className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                        />
                        <label htmlFor={`building-${building.id}`} className="ml-2 text-sm text-gray-700 cursor-pointer">
                          {building.name}
                        </label>
                      </div>
                    ))}
                  </div>
                  {filters.building.length > 0 && (
                    <p className="mt-1 text-xs text-gray-500">
                      Selected: {filters.building.length} buildings
                    </p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Task Type
                  </label>
                  <select
                    value={filters.taskType}
                    onChange={(e) => setFilters({...filters, taskType: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 text-sm"
                  >
                    <option value="all">All Task Types</option>
                    {TASK_TYPES.map(type => (
                      <option key={type.id} value={type.id}>
                        {type.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    value={filters.status}
                    onChange={(e) => setFilters({...filters, status: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 text-sm"
                  >
                    <option value="all">All Statuses</option>
                    <option value="Not Started">Not Started</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Responsible
                  </label>
                  <select
                    value={filters.responsible}
                    onChange={(e) => setFilters({...filters, responsible: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 text-sm"
                  >
                    <option value="all">All Team Members</option>
                    {TEAM_MEMBERS.filter(member => member.id !== "External Engineering Team").map(member => (
                      <option key={member.id} value={member.id}>
                        {member.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Legend */}
        <div className="mb-4">
          <IconLegend colorSettings={iconSettings.statusColors} />
        </div>
        
        {/* Week navigation */}
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={() => setWeekOffset(weekOffset - 1)}
            className="px-3 py-1.5 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 flex items-center gap-1"
          >
            Previous
          </button>
          <span className="text-gray-700 font-medium">
            {format(weekDates[0], 'MMMM d')} - {format(weekDates[11], 'MMMM d, yyyy')}
          </span>
          <button
            onClick={() => setWeekOffset(weekOffset + 1)}
            className="px-3 py-1.5 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 flex items-center gap-1"
          >
            Next
          </button>
        </div>
        
        {/* Calendar grid with custom drag and drop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2 sm:gap-3">
          {weekDates.map((day) => {
            const dayTasks = getTasksForDay(day);
            const headerClasses = getDayHeaderClasses(day);
            const dayClasses = isToday(day) ? 'border-amber-300' : isSaturday(day) ? 'border-gray-400' : 'border-gray-200';
            
            const dateKey = format(day, 'yyyy-MM-dd');
            const isDropTarget = dropTarget === dateKey;
            
            return (
              <div 
                key={dateKey}
                ref={(el) => dayRefs.current[dateKey] = el}
                className={`bg-white rounded-lg shadow border ${dayClasses} 
                  ${isDropTarget ? 'ring-2 ring-blue-500 ring-offset-2' : ''}`}
                onDragOver={(e) => handleDragOver(e, day)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, day)}
              >
                {/* Day header */}
                <div className={`p-2 rounded-t-lg ${headerClasses} border-b`}>
                  <div className="text-center text-sm whitespace-nowrap overflow-hidden">
                    <span className="font-semibold">{format(day, 'EEEE', { locale: enUS })}</span>
                    {' '}
                    <span className="text-gray-500">{format(day, 'd MMM', { locale: enUS })}</span>
                  </div>
                </div>
                
                {/* Task list area */}
                <div className="p-2 min-h-[150px]">
                  {dayTasks.length === 0 ? (
                    <div className="text-center py-4 text-gray-400 text-sm">
                      No tasks
                    </div>
                  ) : (
                    dayTasks.map((task) => (
                      <TaskCard 
                        key={task.id} 
                        task={task}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Task modal - Pass iconSettings to ensure interactive colors */}
      {showTaskModal && (
        <TaskModal
          isOpen={showTaskModal}
          onClose={() => {
            setShowTaskModal(false);
            // Force refresh after modal closes to ensure we show updated data
            setTaskWasUpdated(prev => !prev);
          }}
          onSave={handleSaveTask}
          onDelete={onTaskDelete}
          task={currentTask}
          colorSettings={iconSettings.statusColors}
        />
      )}
    </div>
  );
};

export default Calendar;