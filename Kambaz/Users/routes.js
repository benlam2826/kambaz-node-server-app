import UsersDao from "./dao.js";
export default function UserRoutes(app, db) {
    const dao = UsersDao(db);

    const createUser = (req, res) => {
        const newUser = dao.createUser(req.body);
        res.json(newUser);
    };

    const findAllUsers = (req, res) => {
        const users = dao.findAllUsers();
        res.json(users);
    };

    const findUserById = (req, res) => {
        const { userId } = req.params;
        const user = dao.findUserById(userId);
        if (!user) {
            res.status(404).json({ message: `User ${userId} not found` });
            return;
        }
        res.json(user);
    };

    const updateUser = (req, res) => {
        const { userId } = req.params;
        const userUpdates = req.body;
        dao.updateUser(userId, userUpdates);
        const currentUser = dao.findUserById(userId);
        req.session["currentUser"] = currentUser;
        res.json(currentUser);
    };

    const deleteUser = (req, res) => {
        const { userId } = req.params;
        dao.deleteUser(userId);
        res.sendStatus(200);
    };

    const signup = (req, res) => {
        const { username } = req.body || {};
        if (!username) {
            res.status(400).json({ message: "Username is required" });
            return;
        }
        const existing = dao.findUserByUsername(username);
        if (existing) {
            res.status(400).json({ message: "Username already taken" });
            return;
        }
        const currentUser = dao.createUser(req.body);
        req.session["currentUser"] = currentUser;
        res.json(currentUser);
    };

    const signin = (req, res) => {
        const { username, password } = req.body || {};
        if (!username || !password) {
            res.status(400).json({ message: "Missing credentials" });
            return;
        }
        const currentUser = dao.findUserByCredentials(username, password);
        if (!currentUser) {
            res
                .status(401)
                .json({ message: "Unable to login. Try again later." });
            return;
        }
        req.session["currentUser"] = currentUser;
        res.json(currentUser);
    };

    const profile = (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
            return;
        }
        res.json(currentUser);
    };

    const signout = (req, res) => {
        req.session.destroy(() => {
            res.sendStatus(200);
        });
    };

    app.post("/api/users", createUser);
    app.get("/api/users", findAllUsers);
    app.get("/api/users/:userId", findUserById);
    app.put("/api/users/:userId", updateUser);
    app.delete("/api/users/:userId", deleteUser);
    app.post("/api/users/signup", signup);
    app.post("/api/users/signin", signin);
    app.post("/api/users/signout", signout);
    app.post("/api/users/profile", profile);
}
