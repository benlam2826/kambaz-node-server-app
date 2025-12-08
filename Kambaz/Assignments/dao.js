import model from "./model.js";

export function findAssignmentsForCourse(courseId) {
  return model.find({ course: courseId });
}

export function findAssignmentById(assignmentId) {
  return model.findById(assignmentId);
}

export function createAssignment(assignment) {
  return model.create(assignment);
}

export function updateAssignment(assignmentId, updates) {
  return model.findByIdAndUpdate(assignmentId, updates, { new: true });
}

export function deleteAssignment(assignmentId) {
  return model.findByIdAndDelete(assignmentId);
}