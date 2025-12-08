import EnrollmentsDao from "./dao.js";

export default function EnrollmentsRoutes(app, db) {
    const dao = EnrollmentsDao(db);

    const requireCurrentUser = (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
            return null;
        }
        return currentUser;
    };

    const findMyEnrollments = async (req, res) => {
        const currentUser = requireCurrentUser(req, res);
        if (!currentUser) return;
        const enrollments = await dao.findEnrollmentsForUser(currentUser._id);
        res.json(enrollments);
    };

    const enrollInCourse = async (req, res) => {
        const currentUser = requireCurrentUser(req, res);
        if (!currentUser) return;
        const { courseId } = req.params;
        await dao.enrollUserInCourse(currentUser._id, courseId);
        res.sendStatus(200);
    };

    const unenrollFromCourse = async (req, res) => {
        const currentUser = requireCurrentUser(req, res);
        if (!currentUser) return;
        const { courseId } = req.params;
        await dao.unenrollUserFromCourse(currentUser._id, courseId);
        res.sendStatus(200);
    };

    app.get("/api/users/current/enrollments", findMyEnrollments);
    app.post("/api/courses/:courseId/enroll", enrollInCourse);
    app.delete("/api/courses/:courseId/enroll", unenrollFromCourse);
}