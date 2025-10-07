import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { Check, X, Search, Filter, X as CloseIcon, Plus, FileText, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { 
  getBuildingById,
  getTaskTypeById,
  getTeamMemberById,
  BUILDINGS,
  TASK_TYPES,
  TEAM_MEMBERS
} from '../data/constants';
import { Loader2 } from 'lucide-react';

const Tracker = ({ tasks = [], isLoading = false, onTaskDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    building: [], // Multi-select for buildings
    taskType: 'all',
    status: 'all',
    processedBy: 'all' // Office Responsible
  });
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  // Filter tasks based on search and filters (called always, returns empty during loading)
  const filteredTasks = useMemo(() => {
    if (isLoading || !tasks.length) return [];
    return tasks.filter(task => {
      // Search filter
      if (searchTerm) {
        const taskText = [
          getBuildingById(task.building)?.name || '',
          task.pourId || '',
          task.sirReference || '',
          task.description || '',
          getTaskTypeById(task.taskType)?.name || '',
          getTeamMemberById(task.officeResponsible)?.name || ''
        ].join(' ').toLowerCase();
        if (!taskText.includes(searchTerm.toLowerCase())) {
          return false;
        }
      }

      // Building filter (multi-select)
      if (filters.building.length > 0 && !filters.building.includes(task.building)) {
        return false;
      }

      // Task Type filter
      if (filters.taskType !== 'all' && task.taskType !== filters.taskType) {
        return false;
      }

      // Status filter
      if (filters.status !== 'all' && task.status !== filters.status) {
        return false;
      }

      // Processed By filter (Office Responsible)
      if (filters.processedBy !== 'all' && task.officeResponsible !== filters.processedBy) {
        return false;
      }

      return true;
    });
  }, [tasks, searchTerm, filters, isLoading]);

  // Handle sorting
  const handleSort = (key) => {
    setSortConfig(config => {
      let direction = 'asc';
      if (config.key === key && config.direction === 'asc') {
        direction = 'desc';
      }
      return { key, direction };
    });
  };

  // Sort function for column sorting
  const compareByKey = (a, b, key, direction) => {
    let aVal = a[key];
    let bVal = b[key];

    // Handle date fields
    if (key === 'createdAt' || key === 'dueDate') {
      aVal = aVal instanceof Date ? aVal : new Date(aVal);
      bVal = bVal instanceof Date ? bVal : new Date(bVal);
    }

    // Handle boolean checkboxes
    if (typeof aVal === 'boolean') {
      return direction === 'asc' ? (aVal === bVal ? 0 : aVal ? -1 : 1) : (aVal === bVal ? 0 : aVal ? 1 : -1);
    }

    // Default string/number comparison
    if (aVal < bVal) return direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return direction === 'asc' ? 1 : -1;
    return 0;
  };

  // Apply column sorting after initial future/status sort (called always, returns empty during loading)
  const sortedTasks = useMemo(() => {
    if (isLoading || !filteredTasks.length) return [];
    let result = [...filteredTasks];

    // Initial sort: Future/Not Started first, then by status
    const today = new Date();
    result.sort((a, b) => {
      const aDate = a.dueDate instanceof Date ? a.dueDate : new Date(a.dueDate);
      const bDate = b.dueDate instanceof Date ? b.dueDate : new Date(b.dueDate);
      const aIsFuture = a.status === 'Not Started' && aDate > today;
      const bIsFuture = b.status === 'Not Started' && bDate > today;
      
      if (aIsFuture && !bIsFuture) return -1;
      if (!aIsFuture && bIsFuture) return 1;
      
      const statusOrder = { 'Completed': 2, 'In Progress': 1, 'Not Started': 0 };
      return statusOrder[a.status] - statusOrder[b.status];
    });

    // Apply column sort if specified
    if (sortConfig.key) {
      result.sort((a, b) => compareByKey(a, b, sortConfig.key, sortConfig.direction));
    }

    return result;
  }, [filteredTasks, sortConfig, isLoading]);

  // Handle building checkbox change (multi-select)
  const handleBuildingChange = (buildingId) => {
    setFilters(prev => {
      const updatedBuildings = prev.building.includes(buildingId)
        ? prev.building.filter(id => id !== buildingId)
        : [...prev.building, buildingId];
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

  // Reset all filters
  const handleResetFilters = () => {
    setFilters({
      building: [],
      taskType: 'all',
      status: 'all',
      processedBy: 'all'
    });
    setSearchTerm('');
    setSortConfig({ key: null, direction: 'asc' });
  };

  // Delete task handler
  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task? This action cannot be undone.')) {
      try {
        await onTaskDelete(taskId);
      } catch (error) {
        console.error('Error deleting task:', error);
        alert('Failed to delete task. Please try again.');
      }
    }
  };

  // Helper to get checkbox icon (X in orange/bold for unchecked)
  const getCheckboxIcon = (checked) => 
    checked ? 
    <Check className="w-4 h-4 text-green-500" /> : 
    <X className="w-5 h-5 text-orange-500 font-bold" />;  // Orange and larger for unchecked X

  // Sort direction indicator
  const getSortIndicator = (key) => {
    if (sortConfig.key !== key) return null;
    return sortConfig.direction === 'asc' ? <ArrowUp className="w-3 h-3 ml-1" /> : <ArrowDown className="w-3 h-3 ml-1" />;
  };

  // Early return for loading
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="flex flex-col items-center">
          <Loader2 className="w-12 h-12 text-purple-600 animate-spin mb-4" />
          <p className="text-gray-600 text-lg">Loading tracker data...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="p-4 bg-gray-50 min-h-screen"
    >
      <div className="w-full">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Task Tracker</h1>
        
        {/* Header with search and filters button */}
        <div className="mb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex-grow relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search by building, pour ID, description, or responsible..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 text-sm"
            />
          </div>
          
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="px-3 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 flex items-center gap-1 self-start sm:self-auto"
          >
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">{showFilters ? 'Hide Filters' : 'Filters'}</span>
          </button>
        </div>
        
        {/* Filters panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="mb-4 bg-white p-4 rounded-lg shadow-md border border-gray-200"
            >
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-medium text-gray-800">Filter Tasks</h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleResetFilters}
                    className="text-xs px-2 py-1 text-purple-600 hover:text-purple-800"
                  >
                    Reset All
                  </button>
                  <button
                    onClick={() => setShowFilters(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <CloseIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Building multi-select */}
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
                          id={`tracker-building-${building.id}`}
                          checked={filters.building.includes(building.id)}
                          onChange={(e) => handleBuildingChange(building.id)}
                          className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                        />
                        <label htmlFor={`tracker-building-${building.id}`} className="ml-2 text-sm text-gray-700 cursor-pointer">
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
                    Processed By (Office)
                  </label>
                  <select
                    value={filters.processedBy}
                    onChange={(e) => setFilters({...filters, processedBy: e.target.value})}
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
        
        {filteredTasks.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <div className="w-24 h-24 bg-purple-100 rounded-full mx-auto flex items-center justify-center mb-4">
              <FileText className="w-12 h-12 text-purple-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">No Tasks Match</h2>
            <p className="text-gray-600 mb-6">Try adjusting your search or filters.</p>
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th 
                      className="px-3 py-1.5 text-left cursor-pointer hover:bg-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider"
                      onClick={() => handleSort('building')}
                    >
                      Building {getSortIndicator('building')}
                    </th>
                    <th 
                      className="px-3 py-1.5 text-left cursor-pointer hover:bg-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider"
                      onClick={() => handleSort('pourId')}
                    >
                      Pour ID {getSortIndicator('pourId')}
                    </th>
                    <th 
                      className="px-3 py-1.5 text-left cursor-pointer hover:bg-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider"
                      onClick={() => handleSort('sirReference')}
                    >
                      SIR Reference {getSortIndicator('sirReference')}
                    </th>
                    <th 
                      className="px-3 py-1.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                    >
                      SIR Link
                    </th>
                    <th 
                      className="px-3 py-1.5 text-left cursor-pointer hover:bg-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider"
                      onClick={() => handleSort('taskType')}
                    >
                      Task Type {getSortIndicator('taskType')}
                    </th>
                    <th 
                      className="px-3 py-1.5 text-left cursor-pointer hover:bg-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider"
                      onClick={() => handleSort('description')}
                    >
                      Description {getSortIndicator('description')}
                    </th>
                    <th 
                      className="px-3 py-1.5 text-left cursor-pointer hover:bg-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider"
                      onClick={() => handleSort('status')}
                    >
                      Status {getSortIndicator('status')}
                    </th>
                    <th 
                      className="px-3 py-1.5 text-left cursor-pointer hover:bg-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider"
                      onClick={() => handleSort('dueDate')}
                    >
                      Completed At {getSortIndicator('dueDate')}
                    </th>
                    <th 
                      className="px-3 py-1.5 text-left cursor-pointer hover:bg-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider"
                      onClick={() => handleSort('officeResponsible')}
                    >
                      Processed By {getSortIndicator('officeResponsible')}
                    </th>
                    {/* Checkbox columns */}
                    <th 
                      className="px-3 py-1.5 text-center cursor-pointer hover:bg-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider"
                      onClick={() => handleSort('spreadsheetPrepared')}
                    >
                      SS {getSortIndicator('spreadsheetPrepared')}
                    </th>
                    <th 
                      className="px-3 py-1.5 text-center cursor-pointer hover:bg-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider"
                      onClick={() => handleSort('cadDrawingPrepared')}
                    >
                      CAD {getSortIndicator('cadDrawingPrepared')}
                    </th>
                    <th 
                      className="px-3 py-1.5 text-center cursor-pointer hover:bg-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider"
                      onClick={() => handleSort('sirOpened')}
                    >
                      SIR {getSortIndicator('sirOpened')}
                    </th>
                    <th 
                      className="px-3 py-1.5 text-center cursor-pointer hover:bg-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider"
                      onClick={() => handleSort('measurementCompleted')}
                    >
                      Survey {getSortIndicator('measurementCompleted')}
                    </th>
                    <th 
                      className="px-3 py-1.5 text-center cursor-pointer hover:bg-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider"
                      onClick={() => handleSort('formalEmailReceived')}
                    >
                      Email {getSortIndicator('formalEmailReceived')}
                    </th>
                    <th 
                      className="px-3 py-1.5 text-center text-xs font-bold text-gray-500 uppercase tracking-wider"
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {sortedTasks.map((task, index) => {
                    const building = getBuildingById(task.building)?.name || 'Unknown';
                    const taskType = getTaskTypeById(task.taskType)?.name || 'Unknown';
                    const officeResponsible = getTeamMemberById(task.officeResponsible)?.name || 'Unassigned';
                    const dueDate = task.dueDate instanceof Date ? format(task.dueDate, 'MMM dd, yyyy') : format(new Date(task.dueDate), 'MMM dd, yyyy');
                    const completedAt = task.status === 'Completed' ? dueDate : '-';

                    return (
                      <tr key={task.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="px-3 py-1.5 whitespace-nowrap text-sm font-medium text-gray-900">
                          {building}
                        </td>
                        <td className="px-3 py-1.5 whitespace-nowrap text-sm text-gray-900">
                          {task.pourId || '-'}
                        </td>
                        <td className="px-3 py-1.5 whitespace-nowrap text-sm text-gray-900">
                          {task.sirReference || '-'}
                        </td>
                        <td className="px-3 py-1.5 whitespace-nowrap">
                          {task.sirLink ? (
                            <a 
                              href={task.sirLink} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-sm text-blue-600 hover:text-blue-900 underline"
                            >
                              Link
                            </a>
                          ) : (
                            <span className="text-sm text-gray-500">-</span>
                          )}
                        </td>
                        <td className="px-3 py-1.5 whitespace-nowrap text-sm text-gray-900">
                          {taskType}
                        </td>
                        <td className="px-3 py-1.5 text-sm max-w-xs truncate text-gray-900">
                          {task.description}
                        </td>
                        <td className="px-3 py-1.5 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                            task.status === 'Completed' 
                              ? 'bg-green-100 text-green-800' 
                              : task.status === 'In Progress' 
                              ? 'bg-blue-100 text-blue-800' 
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {task.status}
                          </span>
                        </td>
                        <td className="px-3 py-1.5 whitespace-nowrap text-sm text-gray-900">
                          {completedAt}
                        </td>
                        <td className="px-3 py-1.5 whitespace-nowrap text-sm font-medium text-gray-900">
                          {officeResponsible}
                        </td>
                        {/* Separate checkbox columns */}
                        <td className="px-3 py-1.5 whitespace-nowrap text-center">
                          {getCheckboxIcon(task.spreadsheetPrepared)}
                        </td>
                        <td className="px-3 py-1.5 whitespace-nowrap text-center">
                          {getCheckboxIcon(task.cadDrawingPrepared)}
                        </td>
                        <td className="px-3 py-1.5 whitespace-nowrap text-center">
                          {getCheckboxIcon(task.sirOpened)}
                        </td>
                        <td className="px-3 py-1.5 whitespace-nowrap text-center">
                          {getCheckboxIcon(task.measurementCompleted)}
                        </td>
                        <td className="px-3 py-1.5 whitespace-nowrap text-center">
                          {getCheckboxIcon(task.formalEmailReceived)}
                        </td>
                        <td className="px-3 py-1.5 whitespace-nowrap text-center">
                          <button
                            onClick={() => handleDeleteTask(task.id)}
                            className="p-1 text-purple-600 hover:text-purple-800 hover:bg-purple-100 rounded"
                            title="Delete Task"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
              <p className="text-sm text-gray-700">
                Showing {sortedTasks.length} of {tasks.length} tasks
                {sortConfig.key && (
                  <span className="ml-2"> • Sorted by {sortConfig.key.replace(/([A-Z])/g, ' $1').trim()} {sortConfig.direction === 'asc' ? '(A-Z)' : '(Z-A)'}</span>
                )}
              </p>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default Tracker;