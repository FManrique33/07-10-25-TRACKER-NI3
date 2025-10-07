import { addDays, subDays } from 'date-fns';

export const BUILDINGS = [
  { id: "1HN", name: "1HN" },
  { id: "2HN", name: "2HN" },
  { id: "1HQA", name: "1HQA" },
  { id: "1HQB", name: "1HQB" },
  { id: "2HQC", name: "2HQC" },
  { id: "2HDCD", name: "2HDCD" }
];

export const TASK_TYPES = [
  { id: "pre-pour", name: "Pre Pour" },
  { id: "post-pour", name: "Post Pour" },
  { id: "missing-items", name: "Missing Items" },
  { id: "control-points", name: "Control Points" },
  { id: "concrete-geometry", name: "Concrete Geometry" },
  { id: "others", name: "Others" }
];

export const TEAM_MEMBERS = [
  { id: "js1", name: "John Smith", role: "Project Surveyor" },
  { id: "mj1", name: "Mary Johnson", role: "Senior Surveyor" },
  { id: "ad1", name: "Alex Davis", role: "Surveyor" },
  { id: "ek1", name: "Emily Kim", role: "Surveyor" },
  { id: "rb1", name: "Robert Brown", role: "Assistant" },
  { id: "lp1", name: "Lisa Park", role: "Senior Surveyor" },
  { id: "tg1", name: "Tom Garcia", role: "Surveyor" },
  { id: "sc1", name: "Sarah Chen", role: "Project Surveyor" },
  { id: "mp1", name: "Mike Patel", role: "Surveyor" },
  { id: "an1", name: "Anna Nguyen", role: "Assistant" },
  { id: "jl1", name: "James Lee", role: "Senior Surveyor" },
  { id: "kw1", name: "Karen Wilson", role: "Surveyor" },
  { id: "dm1", name: "David Martinez", role: "Assistant" }
];

const getRandomElement = (array) => {
  return array[Math.floor(Math.random() * array.length)];
};

const getRandomBoolean = () => {
  return Math.random() > 0.5;
};

const getRandomStatus = () => {
  const statuses = ["Not Started", "In Progress", "Completed"];
  return getRandomElement(statuses);
};

const getPourId = () => {
  return `P${Math.floor(Math.random() * 90 + 10)}`;
};

const getRandomDateInNext14Days = () => {
  // Only Mon-Sat, no Sunday
  const today = new Date();
  let randomDays = Math.floor(Math.random() * 14);
  let futureDate = addDays(today, randomDays);
  
  // If it's Sunday, move to Monday
  if (futureDate.getDay() === 0) {
    futureDate = addDays(futureDate, 1);
  }
  
  return futureDate;
};

export const getColorByBuilding = (buildingId) => {
  const colorMap = {
    "1HN": "bg-blue-100 border-blue-300",
    "2HN": "bg-purple-100 border-purple-300",
    "1HQA": "bg-green-100 border-green-300",
    "1HQB": "bg-amber-100 border-amber-300",
    "2HQC": "bg-indigo-100 border-indigo-300",
    "2HDCD": "bg-orange-100 border-orange-300"
  };
  
  return colorMap[buildingId] || "bg-gray-100 border-gray-300";
};

export const getColorByTaskType = (typeId) => {
  const colorMap = {
    "pre-pour": "bg-blue-100 border-blue-300 text-blue-800",
    "post-pour": "bg-purple-100 border-purple-300 text-purple-800",
    "missing-items": "bg-amber-100 border-amber-300 text-amber-800",
    "control-points": "bg-green-100 border-green-300 text-green-800",
    "concrete-geometry": "bg-indigo-100 border-indigo-300 text-indigo-800",
    "others": "bg-gray-100 border-gray-300 text-gray-800"
  };
  
  return colorMap[typeId] || "bg-gray-100 border-gray-300 text-gray-800";
};

export const getColorByStatus = (status) => {
  const colorMap = {
    "Not Started": "bg-purple-100 border-purple-300 text-purple-800",
    "In Progress": "bg-amber-100 border-amber-300 text-amber-800",
    "Completed": "bg-green-100 border-green-300 text-green-800"
  };
  
  return colorMap[status] || "bg-gray-100 border-gray-300 text-gray-800";
};

export const getBackgroundByStatus = (status) => {
  const colorMap = {
    "Not Started": "bg-purple-50 border-purple-200",
    "In Progress": "bg-amber-50 border-amber-200",
    "Completed": "bg-green-50 border-green-200"
  };
  
  return colorMap[status] || "bg-gray-50 border-gray-200";
};

export const generateMockTasks = () => {
  const tasks = [];
  
  for (let i = 1; i <= 35; i++) {
    const building = getRandomElement(BUILDINGS);
    const taskType = getRandomElement(TASK_TYPES);
    const pourId = getPourId();
    const status = getRandomStatus();
    const dueDate = getRandomDateInNext14Days();
    const onSiteResponsible = getRandomElement(TEAM_MEMBERS);
    const officeResponsible = getRandomElement(TEAM_MEMBERS);
    
    tasks.push({
      id: `task-${i}`,
      building: building.id,
      taskType: taskType.id,
      status: status,
      pourId: pourId,
      sirReference: `SIR-${Math.floor(Math.random() * 9000) + 1000}`,
      sirLink: "https://example.com/sir",
      documentationFolder: "https://example.com/docs",
      description: `${taskType.name} for ${pourId} in ${building.name}`,
      formalEmailReceived: getRandomBoolean(),
      spreadsheetPrepared: getRandomBoolean(),
      cadDrawingPrepared: getRandomBoolean(),
      sirOpened: getRandomBoolean(),
      measurementCompleted: getRandomBoolean(),
      onSiteResponsible: onSiteResponsible.id,
      officeResponsible: officeResponsible.id,
      dueDate: dueDate,
      createdAt: subDays(new Date(), Math.floor(Math.random() * 30))
    });
  }
  
  return tasks;
};

export const getTeamMemberById = (id) => {
  return TEAM_MEMBERS.find(member => member.id === id) || { name: "Unassigned", role: "" };
};

export const getBuildingById = (id) => {
  return BUILDINGS.find(building => building.id === id) || { name: "Unknown" };
};

export const getTaskTypeById = (id) => {
  return TASK_TYPES.find(type => type.id === id) || { name: "Unknown" };
};