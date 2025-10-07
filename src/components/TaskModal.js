import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, FileSpreadsheet, PenTool, FileCheck, Ruler, Mail, Trash } from 'lucide-react';
import { BUILDINGS, TASK_TYPES, TEAM_MEMBERS, getBackgroundByStatus } from '../data/constants';

const TaskModal = ({ 
  isOpen, 
  onClose, 
  onSave, 
  onDelete, 
  task = null,
  colorSettings = {}
}) => {
  const initialTaskState = {
    id: '',
    building: '',
    taskType: '',
    status: 'Not Started',
    pourId: '',
    sirReference: '',
    sirLink: '',
    documentationFolder: '',
    description: '',
    formalEmailReceived: false,
    spreadsheetPrepared: false,
    cadDrawingPrepared: false,
    sirOpened: false,
    measurementCompleted: false,
    onSiteResponsible: '',
    officeResponsible: '',
    dueDate: new Date().toISOString().split('T')[0],
    onSiteStartTime: '', // Changed from estimatedTime to onSiteStartTime, type time
    createdAt: new Date()
  };

  const [formData, setFormData] = useState(initialTaskState);
  const [originalDueDate, setOriginalDueDate] = useState(null); // Track original dueDate for preservation
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (task) {
      const formattedDueDate = task.dueDate instanceof Date 
        ? task.dueDate.toISOString().split('T')[0] 
        : new Date(task.dueDate).toISOString().split('T')[0];
      
      setFormData({
        ...task,
        dueDate: formattedDueDate,
        onSiteStartTime: task.onSiteStartTime || '' // Set onSiteStartTime, default to empty string
      });
      // Preserve the original dueDate object if editing
      setOriginalDueDate(task.dueDate);
    } else {
      setFormData(initialTaskState);
      setOriginalDueDate(null); // New task, no original
    }
  }, [task, isOpen]);

  if (!isOpen) return null;

  const validateForm = () => {
    const newErrors = {};
    if (!formData.building) newErrors.building = "Building is required";
    if (!formData.taskType) newErrors.taskType = "Task Type is required";
    if (!formData.status) newErrors.status = "Status is required";
    if (!formData.description) newErrors.description = "Description is required";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
    
    // Clear error for this field if it exists
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validateForm()) {
      setIsSubmitting(true);
      try {
        // Preserve original dueDate if not changed (editing existing task)
        const updatedFormData = { ...formData };
        if (task && originalDueDate && formData.dueDate === new Date(originalDueDate).toISOString().split('T')[0]) {
          // DueDate wasn't modified - preserve exact original object
          updatedFormData.dueDate = originalDueDate;
        } else {
          // DueDate was changed or new task - create new Date from form
          updatedFormData.dueDate = new Date(formData.dueDate);
        }

        await onSave(updatedFormData);
        onClose();
      } catch (error) {
        console.error('Error saving task:', error);
        // Show error to user
        setErrors({
          ...errors,
          form: "There was an error saving the task. Please try again."
        });
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      setIsSubmitting(true);
      try {
        await onDelete(formData.id);
        onClose();
      } catch (error) {
        console.error('Error deleting task:', error);
        setErrors({
          ...errors,
          form: "There was an error deleting the task. Please try again."
        });
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const overlayAnimation = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 }
  };

  const modalAnimation = {
    hidden: { opacity: 0, scale: 0.9, y: 20 },
    visible: { opacity: 1, scale: 1, y: 0 }
  };

  const getInputClasses = (fieldName) => {
    const baseClasses = "w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500";
    return errors[fieldName] || isRequired(fieldName)
      ? `${baseClasses} bg-yellow-50 border-yellow-200`
      : `${baseClasses} border-gray-300`;
  };

  const isRequired = (fieldName) => {
    return ["building", "taskType", "description"].includes(fieldName);
  };

  // Filtrar miembros del equipo para Office Responsible (excluir External Engineering Team)
  const officeMembers = TEAM_MEMBERS.filter(member => member.id !== "External Engineering Team");

  return (
    <motion.div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4"
      initial="hidden"
      animate="visible"
      exit="hidden"
      variants={overlayAnimation}
      onClick={onClose}
    >
      <motion.div 
        className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-auto"
        variants={modalAnimation}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="text-xl font-semibold text-gray-800">
            {task ? 'Edit Task' : 'Create New Task'}
          </h2>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 focus:outline-none"
            disabled={isSubmitting}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {errors.form && (
            <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 text-yellow-700 rounded-md">
              {errors.form}
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Required fields group with highlight - now in blue */}
            <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6 p-4 bg-blue-50 border border-blue-200 rounded-lg mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Building <span className="text-blue-600">*</span>
                </label>
                <select
                  name="building"
                  value={formData.building}
                  onChange={handleChange}
                  className={getInputClasses("building")}
                  required={isRequired("building")}
                  disabled={isSubmitting}
                >
                  <option value="">Select Building</option>
                  {BUILDINGS.map(building => (
                    <option key={building.id} value={building.id}>
                      {building.name}
                    </option>
                  ))}
                </select>
                {errors.building && <p className="mt-1 text-sm text-yellow-700">{errors.building}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Task Type <span className="text-blue-600">*</span>
                </label>
                <select
                  name="taskType"
                  value={formData.taskType}
                  onChange={handleChange}
                  className={getInputClasses("taskType")}
                  required={isRequired("taskType")}
                  disabled={isSubmitting}
                >
                  <option value="">Select Task Type</option>
                  {TASK_TYPES.map(type => (
                    <option key={type.id} value={type.id}>
                      {type.name}
                    </option>
                  ))}
                </select>
                {errors.taskType && <p className="mt-1 text-sm text-yellow-700">{errors.taskType}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description <span className="text-blue-600">*</span>
                </label>
                <textarea
                  name="description"
                  value={formData.description || ''}
                  onChange={handleChange}
                  rows="2"
                  className={getInputClasses("description")}
                  placeholder="Task description..."
                  required={isRequired("description")}
                  disabled={isSubmitting}
                ></textarea>
                {errors.description && <p className="mt-1 text-sm text-yellow-700">{errors.description}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className={`${getInputClasses("status")} ${getBackgroundByStatus(formData.status, colorSettings) || ''}`}
                disabled={isSubmitting}
              >
                <option value="Not Started">Not Started</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
              {errors.status && <p className="mt-1 text-sm text-yellow-700">{errors.status}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Pour ID
              </label>
              <input
                type="text"
                name="pourId"
                value={formData.pourId || ''}
                onChange={handleChange}
                className={getInputClasses("pourId")}
                placeholder="e.g. P42"
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                SIR Reference
              </label>
              <input
                type="text"
                name="sirReference"
                value={formData.sirReference || ''}
                onChange={handleChange}
                className={getInputClasses("sirReference")}
                placeholder="e.g. SIR-1234"
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Due Date
              </label>
              <input
                type="date"
                name="dueDate"
                value={formData.dueDate || ''}
                onChange={handleChange}
                className={getInputClasses("dueDate")}
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                SIR Link
              </label>
              <input
                type="url"
                name="sirLink"
                value={formData.sirLink || ''}
                onChange={handleChange}
                className={getInputClasses("sirLink")}
                placeholder="https://"
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Documentation Folder
              </label>
              <input
                type="url"
                name="documentationFolder"
                value={formData.documentationFolder || ''}
                onChange={handleChange}
                className={getInputClasses("documentationFolder")}
                placeholder="https://"
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                On Site Responsible
              </label>
              <select
                name="onSiteResponsible"
                value={formData.onSiteResponsible || ''}
                onChange={handleChange}
                className={getInputClasses("onSiteResponsible")}
                disabled={isSubmitting}
              >
                <option value="">Select Team Member</option>
                {TEAM_MEMBERS.map(member => (
                  <option key={member.id} value={member.id}>
                    {member.name} {member.role ? `(${member.role})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Office Responsible
              </label>
              <select
                name="officeResponsible"
                value={formData.officeResponsible || ''}
                onChange={handleChange}
                className={getInputClasses("officeResponsible")}
                disabled={isSubmitting}
              >
                <option value="">Select Team Member</option>
                {officeMembers.map(member => (
                  <option key={member.id} value={member.id}>
                    {member.name} {member.role ? `(${member.role})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                On-site Start Time
              </label>
              <input
                type="time" // Changed to type="time"
                name="onSiteStartTime"
                value={formData.onSiteStartTime || ''}
                onChange={handleChange}
                className={getInputClasses("onSiteStartTime")}
                placeholder="HH:MM"
                disabled={isSubmitting}
              />
            </div>

            <div className="md:col-span-3">
              <h3 className="text-sm font-medium text-gray-700 mb-3">Task Checkboxes</h3>
              <div className="grid grid-cols-3 md:grid-cols-5 gap-4">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="spreadsheetPrepared"
                    name="spreadsheetPrepared"
                    checked={formData.spreadsheetPrepared || false}
                    onChange={handleChange}
                    className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                    disabled={isSubmitting}
                  />
                  <label htmlFor="spreadsheetPrepared" className="ml-2 flex items-center text-sm text-gray-700">
                    <FileSpreadsheet className="w-4 h-4 text-blue-500 mr-1" /> Spreadsheet Prepared
                  </label>
                </div>
                
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="cadDrawingPrepared"
                    name="cadDrawingPrepared"
                    checked={formData.cadDrawingPrepared || false}
                    onChange={handleChange}
                    className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                    disabled={isSubmitting}
                  />
                  <label htmlFor="cadDrawingPrepared" className="ml-2 flex items-center text-sm text-gray-700">
                    <PenTool className="w-4 h-4 text-green-500 mr-1" /> CAD Drawing Prepared
                  </label>
                </div>
                
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="sirOpened"
                    name="sirOpened"
                    checked={formData.sirOpened || false}
                    onChange={handleChange}
                    className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                    disabled={isSubmitting}
                  />
                  <label htmlFor="sirOpened" className="ml-2 flex items-center text-sm text-gray-700">
                    <FileCheck className="w-4 h-4 text-amber-500 mr-1" /> SIR Opened
                  </label>
                </div>
                
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="measurementCompleted"
                    name="measurementCompleted"
                    checked={formData.measurementCompleted || false}
                    onChange={handleChange}
                    className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                    disabled={isSubmitting}
                  />
                  <label htmlFor="measurementCompleted" className="ml-2 flex items-center text-sm text-gray-700">
                    <Ruler className="w-4 h-4 text-purple-500 mr-1" /> Survey Completed
                  </label>
                </div>
                
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="formalEmailReceived"
                    name="formalEmailReceived"
                    checked={formData.formalEmailReceived || false}
                    onChange={handleChange}
                    className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                    disabled={isSubmitting}
                  />
                  <label htmlFor="formalEmailReceived" className="ml-2 flex items-center text-sm text-gray-700">
                    <Mail className="w-4 h-4 text-indigo-500 mr-1" /> Formal Email Received
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 flex justify-end gap-3">
            {task && (
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-2 border border-purple-500 text-purple-600 rounded-md hover:bg-purple-50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 flex items-center gap-2"
                disabled={isSubmitting}
              >
                <Trash className="w-4 h-4" />
                {isSubmitting ? 'Deleting...' : 'Delete'}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:bg-purple-300 flex items-center gap-2"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : (task ? 'Update Task' : 'Create Task')}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default TaskModal;