import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://mxvabinikpztcagzvfyh.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im14dmFiaW5pa3B6dGNhZ3p2ZnloIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkzOTg0NDQsImV4cCI6MjA3NDk3NDQ0NH0.h6D_82x2oi0FVxZDg3FuxXsvMQGfUklA6qmI74jmN1g';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const fetchTasks = async () => {
  try {
    const { data, error } = await supabase
      .from('survey_tasks')
      .select('*');
    
    if (error) throw error;
    
    return data.map(task => ({
      ...task,
      dueDate: new Date(task.due_date),
      createdAt: new Date(task.created_at)
    }));
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return [];
  }
};

export const createTask = async (taskData) => {
  try {
    // Convert JavaScript camelCase to snake_case for database
    const { data, error } = await supabase
      .from('survey_tasks')
      .insert({
        building: taskData.building,
        task_type: taskData.taskType,
        status: taskData.status,
        pour_id: taskData.pourId,
        description: taskData.description,
        sir_reference: taskData.sirReference,
        sir_link: taskData.sirLink,
        documentation_folder: taskData.documentationFolder,
        spreadsheet_prepared: taskData.spreadsheetPrepared,
        cad_drawing_prepared: taskData.cadDrawingPrepared,
        sir_opened: taskData.sirOpened,
        measurement_completed: taskData.measurementCompleted,
        formal_email_received: taskData.formalEmailReceived,
        on_site_responsible: taskData.onSiteResponsible,
        office_responsible: taskData.officeResponsible,
        due_date: taskData.dueDate.toISOString()
      })
      .select();
    
    if (error) throw error;
    
    return {
      ...data[0],
      dueDate: new Date(data[0].due_date),
      createdAt: new Date(data[0].created_at),
      // Convert snake_case back to camelCase
      taskType: data[0].task_type,
      pourId: data[0].pour_id,
      sirReference: data[0].sir_reference,
      sirLink: data[0].sir_link,
      documentationFolder: data[0].documentation_folder,
      spreadsheetPrepared: data[0].spreadsheet_prepared,
      cadDrawingPrepared: data[0].cad_drawing_prepared,
      sirOpened: data[0].sir_opened,
      measurementCompleted: data[0].measurement_completed,
      formalEmailReceived: data[0].formal_email_received,
      onSiteResponsible: data[0].on_site_responsible,
      officeResponsible: data[0].office_responsible
    };
  } catch (error) {
    console.error('Error creating task:', error);
    throw error;
  }
};

export const updateTask = async (taskData) => {
  try {
    const { data, error } = await supabase
      .from('survey_tasks')
      .update({
        building: taskData.building,
        task_type: taskData.taskType,
        status: taskData.status,
        pour_id: taskData.pourId,
        description: taskData.description,
        sir_reference: taskData.sirReference,
        sir_link: taskData.sirLink,
        documentation_folder: taskData.documentationFolder,
        spreadsheet_prepared: taskData.spreadsheetPrepared,
        cad_drawing_prepared: taskData.cadDrawingPrepared,
        sir_opened: taskData.sirOpened,
        measurement_completed: taskData.measurementCompleted,
        formal_email_received: taskData.formalEmailReceived,
        on_site_responsible: taskData.onSiteResponsible,
        office_responsible: taskData.officeResponsible,
        due_date: taskData.dueDate.toISOString()
      })
      .eq('id', taskData.id)
      .select();
    
    if (error) throw error;
    
    return {
      ...data[0],
      dueDate: new Date(data[0].due_date),
      createdAt: new Date(data[0].created_at),
      taskType: data[0].task_type,
      pourId: data[0].pour_id,
      sirReference: data[0].sir_reference,
      sirLink: data[0].sir_link,
      documentationFolder: data[0].documentation_folder,
      spreadsheetPrepared: data[0].spreadsheet_prepared,
      cadDrawingPrepared: data[0].cad_drawing_prepared,
      sirOpened: data[0].sir_opened,
      measurementCompleted: data[0].measurement_completed,
      formalEmailReceived: data[0].formal_email_received,
      onSiteResponsible: data[0].on_site_responsible,
      officeResponsible: data[0].office_responsible
    };
  } catch (error) {
    console.error('Error updating task:', error);
    throw error;
  }
};

export const deleteTask = async (taskId) => {
  try {
    const { error } = await supabase
      .from('survey_tasks')
      .delete()
      .eq('id', taskId);
    
    if (error) throw error;
    
    return true;
  } catch (error) {
    console.error('Error deleting task:', error);
    throw error;
  }
};