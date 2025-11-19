import AssignmentsDao from "./dao.js";

export default function AssignmentsRoutes(app, db) {
    const dao = AssignmentsDao(db);

    const findAssignmentsForCourse = (req, res) => {
        const { courseId } = req.params;
        const assignments = dao.findAssignmentsForCourse(courseId);
        res.json(assignments);
    };

    const createAssignmentForCourse = (req, res) => {
        const { courseId } = req.params;
        const assignment = req.body;
        const newAssignment = dao.createAssignment(courseId, assignment);
        res.json(newAssignment);
    };

    const updateAssignment = (req, res) => {
        const { assignmentId } = req.params;
        const updates = req.body;
        const updated = dao.updateAssignment(assignmentId, updates);
        if (!updated) {
            res.status(404).json({ message: `Assignment ${assignmentId} not found` });
            return;
        }
        res.json(updated);
    };

    const deleteAssignment = (req, res) => {
        const { assignmentId } = req.params;
        const status = dao.deleteAssignment(assignmentId);
        if (status.deletedCount === 0) {
            res.status(404).json({ message: `Assignment ${assignmentId} not found` });
            return;
        }
        res.json(status);
    };

    app.get("/api/courses/:courseId/assignments", findAssignmentsForCourse);
    app.post("/api/courses/:courseId/assignments", createAssignmentForCourse);
    app.put("/api/assignments/:assignmentId", updateAssignment);
    app.delete("/api/assignments/:assignmentId", deleteAssignment);
}