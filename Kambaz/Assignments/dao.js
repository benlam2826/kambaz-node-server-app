import { v4 as uuidv4 } from "uuid";

export default function AssignmentsDao(db) {
    function findAssignmentsForCourse(courseId) {
        const { assignments } = db;
        return assignments.filter((a) => a.course === courseId);
    }

    function createAssignment(courseId, assignment) {
        const newAssignment = {
            ...assignment,
            _id: uuidv4(),
            course: courseId,
        };
        db.assignments = [...db.assignments, newAssignment];
        return newAssignment;
    }

    function updateAssignment(assignmentId, assignmentUpdates) {
        const { assignments } = db;
        const assignment = assignments.find((a) => a._id === assignmentId);
        if (!assignment) return null;
        Object.assign(assignment, assignmentUpdates);
        return assignment;
    }

    function deleteAssignment(assignmentId) {
        const { assignments } = db;
        const before = assignments.length;
        db.assignments = assignments.filter((a) => a._id !== assignmentId);
        return { deletedCount: before - db.assignments.length };
    }

    function findAssignmentById(assignmentId) {
        const { assignments } = db;
        return assignments.find((a) => a._id === assignmentId);
    }

    return {
        findAssignmentsForCourse,
        createAssignment,
        updateAssignment,
        deleteAssignment,
        findAssignmentById,
    };
}