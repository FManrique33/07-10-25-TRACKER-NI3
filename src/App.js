import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Rocket, Calendar as CalendarIcon, LayoutDashboard, AlertCircle, FileText } from 'lucide-react';
import Calendar from './components/Calendar';
import Dashboard from './components/Dashboard';
import Tracker from './components/Tracker';
import IconSettings from './components/IconSettings';
import { supabase, fetchTasks, createTask, updateTask, deleteTask } from './utils/supabase';

function App() {
  const [activeTab, setActiveTab] = useState('calendar');
  const [showIconSettings, setShowIconSettings] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [iconSettings, setIconSettings] = useState({
    icons: {
      spreadsheet: { enabled: true, size: "medium", color: "text-blue-500" },
      cad: { enabled: true, size: "medium", color: "text-green-500" },
      sir: { enabled: true, size: "medium", color: "text-amber-500" },
      measurement: { enabled: true, size: "medium", color: "text-purple-500" },
      email: { enabled: true, size: "medium", color: "text-indigo-500" }
    },
    statusColors: {}
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  // Add a state to track when tasks have been updated
  const [tasksUpdated, setTasksUpdated] = useState(0);

  useEffect(() => {
    // Load saved settings from localStorage on app init
    const savedSettings = localStorage.getItem('iconSettings');
    if (savedSettings) {
      try {
        const parsedSettings = JSON.parse(savedSettings);
        setIconSettings(parsedSettings);
      } catch (e) {
        console.error('Error loading saved settings:', e);
      }
    }
  }, []);

  useEffect(() => {
    const loadTasks = async () => {
      try {
        setIsLoading(true);
        const data = await fetchTasks();
        
        // Transform DB tasks to have consistent property names
        const formattedTasks = data.map(task => ({
          id: task.id,
          building: task.building,
          taskType: task.task_type,
          status: task.status,
          pourId: task.pour_id,
          description: task.description,
          sirReference: task.sir_reference,
          sirLink: task.sir_link,
          documentationFolder: task.documentation_folder,
          spreadsheetPrepared: task.spreadsheet_prepared,
          cadDrawingPrepared: task.cad_drawing_prepared,
          sirOpened: task.sir_opened,
          measurementCompleted: task.measurement_completed,
          formalEmailReceived: task.formal_email_received,
          onSiteResponsible: task.on_site_responsible,
          officeResponsible: task.office_responsible,
          dueDate: new Date(task.due_date),
          createdAt: new Date(task.created_at)
        }));
        
        setTasks(formattedTasks);
        setError(null);
      } catch (error) {
        console.error("Error loading tasks:", error);
        setError("Failed to load tasks. Please try refreshing the page.");
      } finally {
        setIsLoading(false);
      }
    };

    loadTasks();

    // Set up real-time subscription for tasks
    const tasksSubscription = supabase
      .channel('survey_tasks_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'survey_tasks'
      }, () => {
        // Reload tasks when changes occur
        loadTasks();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(tasksSubscription);
    };
  }, [tasksUpdated]);  // Add tasksUpdated as a dependency to re-fetch when it changes

  const handleTaskCreate = async (newTask) => {
    try {
      setIsLoading(true);
      const createdTask = await createTask(newTask);
      
      // Force re-fetch by incrementing the update counter
      setTasksUpdated(prev => prev + 1);
      
      return createdTask;
    } catch (error) {
      console.error("Error creating task:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleTaskUpdate = async (updatedTask) => {
    try {
      setIsLoading(true);
      const result = await updateTask(updatedTask);
      
      // Force re-fetch by incrementing the update counter
      setTasksUpdated(prev => prev + 1);
      
      return result;
    } catch (error) {
      console.error("Error updating task:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleTaskDelete = async (taskId) => {
    try {
      setIsLoading(true);
      await deleteTask(taskId);
      
      // Force re-fetch by incrementing the update counter
      setTasksUpdated(prev => prev + 1);
      
      return true;
    } catch (error) {
      console.error("Error deleting task:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleNavigateToIconSettings = () => {
    setShowIconSettings(true);
  };

  const handleIconSettingsClose = (settings) => {
    if (settings) {
      setIconSettings(settings);
      // Persist settings to localStorage for stability across sessions
      localStorage.setItem('iconSettings', JSON.stringify(settings));
    }
    setShowIconSettings(false);
  };

  const renderError = () => {
    if (!error) return null;
    
    return (
      <div className="fixed top-16 left-0 right-0 mx-auto w-full max-w-md bg-yellow-100 border border-yellow-300 text-yellow-700 px-4 py-3 rounded-lg shadow-md flex items-center gap-2 z-50">
        <AlertCircle className="w-5 h-5" />
        <span>{error}</span>
        <button 
          onClick={() => setError(null)}
          className="ml-auto text-yellow-700 hover:text-yellow-900"
        >
          &times;
        </button>
      </div>
    );
  };

  const renderContent = () => {
    if (showIconSettings) {
      return (
        <IconSettings 
          onBack={handleIconSettingsClose} 
          initialSettings={iconSettings}
        />
      );
    }

    switch (activeTab) {
      case 'calendar':
        return (
          <Calendar 
            tasks={tasks}
            onTaskCreate={handleTaskCreate}
            onTaskUpdate={handleTaskUpdate}
            onTaskDelete={handleTaskDelete}
            onNavigateToIconSettings={handleNavigateToIconSettings}
            iconSettings={iconSettings}
            isLoading={isLoading}
          />
        );
      case 'dashboard':
        return <Dashboard tasks={tasks} isLoading={isLoading} />;
      case 'tracker':
        return <Tracker tasks={tasks} isLoading={isLoading} onTaskDelete={handleTaskDelete} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {!showIconSettings && (
        <header className="bg-white border-b shadow-sm">
          <div className="w-full px-4 sm:px-6">
            <div className="flex items-center justify-between h-16">
              {/* Left: Rocket + Title + Trophy Image (left-aligned) */}
              <div className="flex items-center space-x-2">
                <Rocket className="w-6 h-6 text-purple-600" />
                <h1 className="text-lg font-bold text-gray-900">NI3 Task Flow Pro V.</h1>
                <img 
                  src="https://utfs.io/f/5BN0V4mlt4NUQFcBMBYMCW8TKGporVmUFIyi2Otbua9dAxf4" 
                  alt="Achievement Trophy" 
                  className="h-14 w-auto flex-shrink-0"
                />
              </div>
              
              {/* Center: Created by + Name + Spain Flag (centered, larger & purple bold) */}
              <div className="flex-1 flex justify-center items-center">
                <div className="flex items-center gap-2 text-base">
                  <span className="font-bold text-purple-600">Created by</span>
                  <span className="font-bold text-purple-800">Felipe Manrique</span>
                  <img 
                    src="https://utfs.io/f/5BN0V4mlt4NUKWe625HqZFol4OfivBHV1aDg9REweYS6JnTk" 
                    alt="Spain Flag" 
                    className="h-14 w-auto flex-shrink-0"
                  />
                </div>
              </div>
              
              {/* Right: Navigation */}
              <nav className="flex space-x-4">
                <button
                  onClick={() => setActiveTab('calendar')}
                  className={`px-3 py-2 rounded-md flex items-center gap-2 ${
                    activeTab === 'calendar'
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <CalendarIcon className="w-5 h-5" />
                  <span>Calendar</span>
                </button>
                
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`px-3 py-2 rounded-md flex items-center gap-2 ${
                    activeTab === 'dashboard'
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <LayoutDashboard className="w-5 h-5" />
                  <span>Dashboard</span>
                </button>

                <button
                  onClick={() => setActiveTab('tracker')}
                  className={`px-3 py-2 rounded-md flex items-center gap-2 ${
                    activeTab === 'tracker'
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <FileText className="w-5 h-5" />
                  <span>Tracker</span>
                </button>
              </nav>
            </div>
          </div>
        </header>
      )}
      
      {renderError()}
      
      <main>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab + (showIconSettings ? '-settings' : '')}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;