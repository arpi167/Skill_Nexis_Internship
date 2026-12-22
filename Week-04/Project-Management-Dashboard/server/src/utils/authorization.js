import { HttpError } from "../errors/HttpError.js";
export function canAccessProject(user, project) {
  const owner = project.owner?._id?.toString() || project.owner?.toString();
  const members = (project.members || []).map((item) => item._id?.toString() || item.toString());
  if (user.role === "Admin") return owner === user.id || members.includes(user.id);
  return owner === user.id || members.includes(user.id);
}
