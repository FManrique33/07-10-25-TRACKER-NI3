import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  Calendar, 
  CheckCircle, 
  Clock, 
  FileText, 
  TrendingUp,
  Building2,
  Users
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { Bar, Pie } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  ChartDataLabels
);

import { 
  getBuildingById,
  getTaskTypeById,
  BUILDINGS,
  TASK_TYPES,
  TEAM_MEMBERS
} from '../data/constants';

const Dashboard = ({ tasks = [], isLoading = false }) => {
  // Filter to tasks from today onward (dueDate >= today, including Completed Today)
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const taskDueDate = task.dueDate instanceof Date 
        ? task.dueDate 
        : new Date(task.dueDate);
      
      const isDueTodayOrFuture = taskDueDate >= todayStart;
      
      return (
        (task.status === 'Not Started' || task.status === 'In Progress') && isDueTodayOrFuture ||
        (task.status === 'Completed' && taskDueDate.toDateString() === today.toDateString())
      );
    });
  }, [tasks]);

  // Tasks by Building (stacked by status, from today onward)
  const tasksByBuilding = useMemo(() => {
    // Initialize counts for all buildings
    const buildingCounts = {};
    BUILDINGS.forEach(building => {
      buildingCounts[building.id] = {
        notStarted: 0,
        inProgress: 0,
        completedToday: 0
      };
    });

    // Count filtered tasks
    filteredTasks.forEach(task => {
      if (buildingCounts[task.building] !== undefined) {
        if (task.status === 'Not Started') {
          buildingCounts[task.building].notStarted += 1;
        } else if (task.status === 'In Progress') {
          buildingCounts[task.building].inProgress += 1;
        } else if (task.status === 'Completed') {
          buildingCounts[task.building].completedToday += 1;
        }
      }
    });

    // Priority building names in order
    const priorityNames = ['1HNX', '2HNX', '1HQA', '1HQB', '2HQC', '2HDCD'];

    // Sort buildings: priority first (in order), then others alphabetically
    const sortedBuildings = [...BUILDINGS].sort((a, b) => {
      const aPriorityIndex = priorityNames.indexOf(a.name);
      const bPriorityIndex = priorityNames.indexOf(b.name);

      if (aPriorityIndex !== -1 && bPriorityIndex !== -1) {
        return aPriorityIndex - bPriorityIndex;
      }
      if (aPriorityIndex !== -1) {
        return -1;
      }
      if (bPriorityIndex !== -1) {
        return 1;
      }
      return a.name.localeCompare(b.name);
    });

    return sortedBuildings.map(building => ({
      name: building.name,
      id: building.id,
      notStarted: buildingCounts[building.id]?.notStarted || 0,
      inProgress: buildingCounts[building.id]?.inProgress || 0,
      completedToday: buildingCounts[building.id]?.completedToday || 0,
      total: (buildingCounts[building.id]?.notStarted || 0) + 
             (buildingCounts[building.id]?.inProgress || 0) + 
             (buildingCounts[building.id]?.completedToday || 0),
      isPriority: priorityNames.includes(building.name)
    }));
  }, [filteredTasks]);

  // Tasks by Status (filtered to today onward)
  const tasksByStatus = useMemo(() => {
    const statusCounts = { 'Not Started': 0, 'In Progress': 0, 'Completed': 0 };
    filteredTasks.forEach(task => {
      if (task.status === 'Completed') {
        statusCounts['Completed'] += 1;  // Only today's completed
      } else {
        statusCounts[task.status] += 1;
      }
    });
    return statusCounts;
  }, [filteredTasks]);

  // Tasks by Type (using filtered tasks from today onward)
  const tasksByType = useMemo(() => {
    const typeCounts = {};
    TASK_TYPES.forEach(type => {
      typeCounts[type.id] = 0;  // Use id for precise mapping
    });
    filteredTasks.forEach(task => {
      if (typeCounts[task.taskType] !== undefined) {
        typeCounts[task.taskType] += 1;
      } else {
        typeCounts['Other'] = (typeCounts['Other'] || 0) + 1;
      }
    });
    return typeCounts;
  }, [filteredTasks]);

  // Color mapping for task types (matching user-specified colors, case-insensitive)
  const getTaskTypeColor = (taskTypeId) => {
    const taskType = TASK_TYPES.find(t => t.id === taskTypeId) || { name: 'Other' };
    const typeName = taskType.name.toLowerCase();
    
    if (typeName.includes('concrete geometry')) return '#3B82F6';  // Blue
    if (typeName.includes('missing items')) return '#F59E0B';       // Yellow/Amber
    if (typeName.includes('post pour')) return '#10B981';           // Green
    if (typeName.includes('control points')) return '#8B5CF6';      // Purple
    if (typeName.includes('prepours') || typeName.includes('pre pour')) return '#06B6D4';  // Light blue
    if (typeName.includes('other')) return '#6B7280';               // Gray
    if (typeName.includes('review')) return '#4B5563';              // Dark gray
    return '#EC4899';  // Fallback pink for unmatched
  };

  // Team Summary Table data (using filtered tasks, excluding External)
  const teamSummary = useMemo(() => {
    const summary = [];
    let teamTotals = {
      onSite: { total: 0, completed: 0, completedToday: 0, pending: 0 },
      office: { total: 0, completed: 0, completedToday: 0, pending: 0 }
    };
    
    TEAM_MEMBERS.forEach(member => {
      if (member.id === 'External Engineering Team') return;  // Skip external entirely

      // On Site statistics
      const onSiteTasks = filteredTasks.filter(task => task.onSiteResponsible === member.id);
      const onSiteCompleted = onSiteTasks.filter(task => task.status === 'Completed').length;
      const onSiteCompletedToday = onSiteTasks.filter(task => 
        task.status === 'Completed' && 
        new Date(task.dueDate).toDateString() === today.toDateString()
      ).length;
      const onSitePending = onSiteTasks.filter(task => 
        task.status === 'Not Started' || task.status === 'In Progress'
      ).length;

      // Office statistics
      const officeTasks = filteredTasks.filter(task => task.officeResponsible === member.id);
      const officeCompleted = officeTasks.filter(task => task.status === 'Completed').length;
      const officeCompletedToday = officeTasks.filter(task => 
        task.status === 'Completed' && 
        new Date(task.dueDate).toDateString() === today.toDateString()
      ).length;
      const officePending = officeTasks.filter(task => 
        task.status === 'Not Started' || task.status === 'In Progress'
      ).length;

      // Add to team totals
      teamTotals.onSite.total += onSiteTasks.length;
      teamTotals.onSite.completed += onSiteCompleted;
      teamTotals.onSite.completedToday += onSiteCompletedToday;
      teamTotals.onSite.pending += onSitePending;
      
      teamTotals.office.total += officeTasks.length;
      teamTotals.office.completed += officeCompleted;
      teamTotals.office.completedToday += officeCompletedToday;
      teamTotals.office.pending += officePending;

      summary.push({
        name: `${member.name} ${member.role ? `(${member.role})` : ''}`,
        onSite: { 
          total: onSiteTasks.length,
          completed: onSiteCompleted,
          completedToday: onSiteCompletedToday,
          pending: onSitePending
        },
        office: { 
          total: officeTasks.length,
          completed: officeCompleted,
          completedToday: officeCompletedToday,
          pending: officePending
        }
      });
    });

    // Add totals row
    summary.push({
      name: 'Team Total',
      onSite: teamTotals.onSite,
      office: teamTotals.office,
      isTotal: true
    });

    return summary;
  }, [filteredTasks, today]);

  // Overall stats (using all tasks for totals - unchanged)
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(task => task.status === 'Completed').length;
  const overdueTasks = tasks.filter(task => 
    task.status !== 'Completed' && 
    new Date(task.dueDate) < new Date()
  ).length;
  const upcomingTasks = tasks.filter(task => 
    task.status === 'Not Started' && 
    new Date(task.dueDate) > new Date()
  ).length;

  // Building chart data (stacked: Not Started (gray) + In Progress + Completed Today)
  const buildingChartData = {
    labels: tasksByBuilding.map(b => b.name),
    datasets: [
      {
        label: 'Not Started',
        data: tasksByBuilding.map(b => b.notStarted),
        backgroundColor: '#6B7280',  // Gray for Not Started
        borderColor: '#4B5563',  // Darker gray border
        borderWidth: 1,
      },
      {
        label: 'In Progress',
        data: tasksByBuilding.map(b => b.inProgress),
        backgroundColor: '#3B82F6',
        borderColor: '#2563EB',
        borderWidth: 1,
      },
      {
        label: 'Completed Today',
        data: tasksByBuilding.map(b => b.completedToday),
        backgroundColor: '#10B981',
        borderColor: '#059669',
        borderWidth: 1,
      },
    ],
  };

  const statusChartData = {
    labels: ['Not Started', 'In Progress', 'Completed'],
    datasets: [{
      data: [tasksByStatus['Not Started'], tasksByStatus['In Progress'], tasksByStatus['Completed']],
      backgroundColor: ['#6B7280', '#3B82F6', '#10B981'],  // Gray for Not Started
      borderWidth: 0,
    }],
  };

  // Type chart data (colors matching specified task types)
  const typeChartData = {
    labels: Object.keys(tasksByType).map(key => {
      // Map IDs to names for display
      const type = TASK_TYPES.find(t => t.id === key);
      return type ? type.name : key;
    }),
    datasets: [{
      data: Object.values(tasksByType),
      backgroundColor: Object.keys(tasksByType).map(key => getTaskTypeColor(key)),
      borderWidth: 0,
    }],
  };

  // Building chart options (stacked bars)
  const buildingChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          usePointStyle: true,
          padding: 20,
        },
      },
      tooltip: {
        callbacks: {
          title: (context) => context[0].label, // Building name
          label: (context) => {
            const building = tasksByBuilding.find(b => b.name === context.label);
            if (building) {
              return `${context.dataset.label}: ${context.parsed.y} tasks`;
            }
            return `${context.dataset.label}: ${context.parsed.y}`;
          },
          afterLabel: (context) => {
            const building = tasksByBuilding.find(b => b.name === context.label);
            if (building && building.total > 0) {
              return `Total: ${building.total} tasks`;
            }
            return '';
          },
        },
      },
    },
    scales: {
      x: {
        stacked: true,
      },
      y: {
        stacked: true,
        beginAtZero: true,
        ticks: {
          stepSize: 1,
        },
      },
    },
  };

  const statusChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
      },
      datalabels: {
        formatter: (value, ctx) => {
          const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
          const percentage = total > 0 ? Math.round((value / total) * 100) + '%' : '';
          return percentage;
        },
        color: '#fff',
        font: {
          weight: 'bold',
          size: 12
        },
        anchor: 'center',
        align: 'center',
      },
    },
  };

  const typeChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
      },
    },
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600 text-lg">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="p-6 bg-gray-50 min-h-screen"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600">Overview of your tasks and progress</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Tasks</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{totalTasks}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-green-600 mt-1">{completedTasks}</p>
                <p className="text-sm text-green-600 mt-1">
                  {totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}%
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Overdue</p>
                <p className="text-2xl font-bold text-amber-600 mt-1">{overdueTasks}</p>
              </div>
              <div className="p-3 bg-amber-100 rounded-lg">
                <Clock className="w-6 h-6 text-amber-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Upcoming</p>
                <p className="text-2xl font-bold text-blue-600 mt-1">{upcomingTasks}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Tasks by Building - Stacked Bar Chart (from today onward) */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 lg:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <Building2 className="w-5 h-5 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-900">Tasks by Building (Active & Completed Today)</h2>
            </div>
            <div className="h-80">
              <Bar data={buildingChartData} options={buildingChartOptions} />
            </div>
          </div>

          {/* Tasks by Status - Pie Chart (from today onward) */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp className="w-5 h-5 text-green-600" />
              <h2 className="text-xl font-semibold text-gray-900">Tasks by Status (Today Onward)</h2>
            </div>
            <div className="h-64 flex items-center justify-center">
              <Pie data={statusChartData} options={statusChartOptions} />
            </div>
          </div>
        </div>

        {/* Tasks by Type - Bar Chart (specified colors, from today onward) */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center gap-3 mb-4">
            <BarChart3 className="w-5 h-5 text-purple-600" />
            <h2 className="text-xl font-semibold text-gray-900">Tasks by Type (Today Onward)</h2>
          </div>
          <div className="h-80">
            <Bar data={typeChartData} options={{
              ...buildingChartOptions,
              indexAxis: 'y', // Horizontal bar
            }} />
          </div>
        </div>

        {/* Team Summary Table (compressed, no External) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
        >
          <div className="px-6 py-3 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-gray-600" />
              <h2 className="text-lg font-semibold text-gray-900">Team Summary (Today Onward)</h2>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Engineer
                  </th>
                  <th colSpan="4" className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider bg-blue-50 border-l border-gray-200">
                    On Site Responsibilities
                  </th>
                  <th colSpan="4" className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider bg-purple-50 border-l border-gray-200">
                    Office Responsibilities
                  </th>
                </tr>
                <tr>
                  <th className="px-4 py-1 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    &nbsp;
                  </th>
                  <th className="px-4 py-1 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total
                  </th>
                  <th className="px-4 py-1 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Completed
                  </th>
                  <th className="px-4 py-1 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Today
                  </th>
                  <th className="px-4 py-1 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Pending
                  </th>
                  <th className="px-4 py-1 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-l border-gray-200">
                    Total
                  </th>
                  <th className="px-4 py-1 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Completed
                  </th>
                  <th className="px-4 py-1 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Today
                  </th>
                  <th className="px-4 py-1 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Pending
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {teamSummary.map((member, index) => {
                  const isTotalRow = member.isTotal;
                  return (
                    <tr key={index} className={isTotalRow 
                      ? 'bg-amber-50'  // Eye-catching amber background for total row
                      : (index % 2 === 0 ? 'bg-white' : 'bg-gray-50')
                    }>
                      <td className={`px-4 py-2 whitespace-nowrap ${
                        isTotalRow 
                          ? 'text-sm font-semibold text-amber-800'  // Larger, bold, amber text
                          : 'text-xs font-medium text-gray-900'
                      }`}>
                        {member.name}
                      </td>
                      {/* On Site */}
                      <td className={`px-4 py-2 whitespace-nowrap text-center ${
                        isTotalRow ? 'text-sm font-bold text-gray-900' : 'text-xs text-gray-900'
                      }`}>
                        {member.onSite.total}
                      </td>
                      <td className={`px-4 py-2 whitespace-nowrap text-center font-medium ${
                        isTotalRow ? 'text-sm font-bold text-green-600' : 'text-xs text-green-600'
                      }`}>
                        {member.onSite.completed}
                      </td>
                      <td className={`px-4 py-2 whitespace-nowrap text-center font-medium ${
                        isTotalRow ? 'text-sm font-bold text-green-600' : 'text-xs text-green-600'
                      }`}>
                        {member.onSite.completedToday}
                      </td>
                      <td className={`px-4 py-2 whitespace-nowrap text-center font-medium ${
                        isTotalRow ? 'text-sm font-bold text-blue-600' : 'text-xs text-blue-600'
                      }`}>
                        {member.onSite.pending}
                      </td>
                      {/* Office */}
                      <td className={`px-4 py-2 whitespace-nowrap text-center border-l border-gray-200 ${
                        isTotalRow ? 'text-sm font-bold text-gray-900' : 'text-xs text-gray-900'
                      }`}>
                        {member.office.total}
                      </td>
                      <td className={`px-4 py-2 whitespace-nowrap text-center font-medium ${
                        isTotalRow ? 'text-sm font-bold text-green-600' : 'text-xs text-green-600'
                      }`}>
                        {member.office.completed}
                      </td>
                      <td className={`px-4 py-2 whitespace-nowrap text-center font-medium ${
                        isTotalRow ? 'text-sm font-bold text-green-600' : 'text-xs text-green-600'
                      }`}>
                        {member.office.completedToday}
                      </td>
                      <td className={`px-4 py-2 whitespace-nowrap text-center font-medium ${
                        isTotalRow ? 'text-sm font-bold text-blue-600' : 'text-xs text-blue-600'
                      }`}>
                        {member.office.pending}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-6 py-2 bg-gray-50 text-xs text-gray-600 border-t border-gray-200">
            <p className="text-center">Data based on tasks from today onward. External tasks not assigned to individuals.</p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Dashboard;