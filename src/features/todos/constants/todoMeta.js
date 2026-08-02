export const PROJECTS = [
  { id: "internship", name: "Internship", color: "#4f46e5" },
  { id: "study", name: "Study", color: "#0891b2" },
  { id: "personal", name: "Personal", color: "#db2777" },
];

export const PRIORITIES = [
  { value: 1, label: "P1", name: "Urgent" },
  { value: 2, label: "P2", name: "High" },
  { value: 3, label: "P3", name: "Medium" },
  { value: 4, label: "P4", name: "Low" },
];

export function getProject(projectId) {
  return PROJECTS.find((project) => project.id === projectId);
}
