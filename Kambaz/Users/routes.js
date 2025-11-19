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
        const userId = req.params.userId;
        const userUpdates = req.body;
        dao.updateUser(userId, userUpdates);
        currentUser = dao.findUserById(userId);
        res.json(currentUser);
    };

    const deleteUser = (req, res) => {
        const { userId } = req.params;
        dao.deleteUser(userId);
        res.sendStatus(200);
    };

    const signup = (req, res) => {
        const user = dao.findUserByUsername(req.body.username);
        if (user) {
            res.status(400).json({ message: "Username already in use" });
            return;
        }
        currentUser = dao.createUser(req.body);
        res.json(currentUser);
    };

    const signin = (req, res) => {
        const { username, password } = req.body;
        currentUser = dao.findUserByCredentials(username, password);
        res.json(currentUser);
    };

    const profile = (req, res) => {
        res.json(currentUser);
    };

    const signout = (req, res) => {
        currentUser = null;
        res.sendStatus(200);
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
