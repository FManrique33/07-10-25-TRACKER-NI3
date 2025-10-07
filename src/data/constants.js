export const BUILDINGS = [
  { id: "1HDAB", name: "1HDAB" },
  { id: "1HDCD", name: "1HDCD" },
  { id: "1HNX", name: "1HNX" },
  { id: "1HQA", name: "1HQA" },
  { id: "1HQB", name: "1HQB" },
  { id: "1HXA", name: "1HXA" },
  { id: "1HVL", name: "1HVL" },
  { id: "1HVD", name: "1HVD" },
  { id: "2HDAB", name: "2HDAB" },
  { id: "2HDCD", name: "2HDCD" },
  { id: "2HNX", name: "2HNX" },
  { id: "2HQC", name: "2HQC" }
];

export const TASK_TYPES = [
  { id: "Pre Pour", name: "Pre Pour" },
  { id: "Post Pour", name: "Post Pour" },
  { id: "Missing Items", name: "Missing Items" },
  { id: "Control Points", name: "Control Points" },
  { id: "Concrete Geometry", name: "Concrete Geometry" },
  { id: "Others", name: "Others" },
  { id: "Review Previous Work", name: "Review of Previous Work" }
];

export const TEAM_MEMBERS = [
  { id: "External Engineering Team", name: "External Engineering Team", role: "" },
  { id: "Mohammed Tharwat", name: "Mohammed Tharwat", role: "Project Surveyor" },
  { id: "Mert Guzel", name: "Mert Guzel", role: "Senior Surveyor" },
  { id: "Felipe Manrique", name: "Felipe Manrique", role: "Senior Surveyor" },
  { id: "Mikel Escudero", name: "Mikel Escudero", role: "Senior Surveyor" },
  { id: "Olaniyi Ogunmola", name: "Olaniyi Ogunmola", role: "Surveyor" },
  { id: "Emmanuel Mohammed", name: "Emmanuel Mohammed", role: "Surveyor" },
  { id: "Faisal Salaam", name: "Faisal Salaam", role: "Surveyor" },
  { id: "Lawrence Olagunju", name: "Lawrence Olagunju", role: "Surveyor" },
  { id: "Mateusz Romaniewicz", name: "Mateusz Romaniewicz", role: "Surveyor" },
  { id: "Chris Hourihane", name: "Chris Hourihane", role: "Assistant" },
  { id: "Jack Lloyd", name: "Jack Lloyd", role: "Assistant" },
  { id: "Emeurude Ufuoma", name: "Emeurude Ufuoma", role: "Assistant" },
  { id: "Nicolas Silveira", name: "Nicolas Silveira", role: "Assistant" }
];

// Default color settings that can be overridden by user preferences
export const DEFAULT_STATUS_COLORS = {
  "Not Started": {
    bg: "bg-gray-100",
    border: "border-gray-300",
    text: "text-gray-800"
  },
  "In Progress": {
    bg: "bg-blue-100",
    border: "border-blue-300",
    text: "text-blue-800"
  },
  "Completed": {
    bg: "bg-green-100",
    border: "border-green-300",
    text: "text-green-800"
  }
};

// Function to get status colors from user settings or defaults
export const getStatusColors = (status, colorSettings) => {
  if (colorSettings && colorSettings[status]) {
    return colorSettings[status];
  }
  return DEFAULT_STATUS_COLORS[status] || DEFAULT_STATUS_COLORS["Not Started"];
};

export const getColorByStatus = (status, colorSettings) => {
  const colors = getStatusColors(status, colorSettings);
  return `${colors.bg} ${colors.border} ${colors.text}`;
};

export const getBackgroundByStatus = (status, colorSettings) => {
  const colors = getStatusColors(status, colorSettings);
  // Lighter version for backgrounds
  const bgLighter = colors.bg.replace('100', '50');
  const borderLighter = colors.border.replace('300', '200');
  return `${bgLighter} ${borderLighter}`;
};

export const getBuildingById = (buildingId) => {
  return BUILDINGS.find(building => building.id === buildingId) || { name: "Unknown" };
};

export const getTaskTypeById = (typeId) => {
  return TASK_TYPES.find(type => type.id === typeId) || { name: "Unknown" };
};

export const getTeamMemberById = (id) => {
  return TEAM_MEMBERS.find(member => member.id === id) || { name: "Unassigned", role: "" };
};

// Color options for the color picker
export const COLOR_OPTIONS = [
  { label: "Gray", bg: "bg-gray-100", border: "border-gray-300", text: "text-gray-800" },
  { label: "Red", bg: "bg-red-100", border: "border-red-300", text: "text-red-800" },
  { label: "Orange", bg: "bg-orange-100", border: "border-orange-300", text: "text-orange-800" },
  { label: "Amber", bg: "bg-amber-100", border: "border-amber-300", text: "text-amber-800" },
  { label: "Yellow", bg: "bg-yellow-100", border: "border-yellow-300", text: "text-yellow-800" },
  { label: "Lime", bg: "bg-lime-100", border: "border-lime-300", text: "text-lime-800" },
  { label: "Green", bg: "bg-green-100", border: "border-green-300", text: "text-green-800" },
  { label: "Emerald", bg: "bg-emerald-100", border: "border-emerald-300", text: "text-emerald-800" },
  { label: "Teal", bg: "bg-teal-100", border: "border-teal-300", text: "text-teal-800" },
  { label: "Cyan", bg: "bg-cyan-100", border: "border-cyan-300", text: "text-cyan-800" },
  { label: "Sky", bg: "bg-sky-100", border: "border-sky-300", text: "text-sky-800" },
  { label: "Blue", bg: "bg-blue-100", border: "border-blue-300", text: "text-blue-800" },
  { label: "Indigo", bg: "bg-indigo-100", border: "border-indigo-300", text: "text-indigo-800" },
  { label: "Violet", bg: "bg-violet-100", border: "border-violet-300", text: "text-violet-800" },
  { label: "Purple", bg: "bg-purple-100", border: "border-purple-300", text: "text-purple-800" },
  { label: "Fuchsia", bg: "bg-fuchsia-100", border: "border-fuchsia-300", text: "text-fuchsia-800" },
  { label: "Pink", bg: "bg-pink-100", border: "border-pink-300", text: "text-pink-800" },
  { label: "Rose", bg: "bg-rose-100", border: "border-rose-300", text: "text-rose-800" }
];