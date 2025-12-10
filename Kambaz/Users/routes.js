import UsersDao from "./dao.js";

export default function UserRoutes(app) {
    const dao = UsersDao();
    const allowedRoles = ["STUDENT", "FACULTY", "ADMIN", "USER"];

    const normalizeRole = (roleFromRequest) => {
        const upper = typeof roleFromRequest === "string" ? roleFromRequest.toUpperCase() : "";
        return allowedRoles.includes(upper) ? upper : "STUDENT";
    };

    const createUser = async (req, res) => {
        const user = await dao.createUser({
            ...req.body,
            role: normalizeRole(req.body.role),
        });
        res.json(user);
    };

    const getCurrentUser = (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    res.json(currentUser);
  };

    const findAllUsers = async (req, res) => {
        const { role, name } = req.query;
        if (role) {
            const users = await dao.findUsersByRole(role);
            res.json(users);
            return;
        }
        if (name) {
            const users = await dao.findUsersByPartialName(name);
            res.json(users);
            return;
        }

        const users = await dao.findAllUsers();
        res.json(users);
    };

    const findUserById = async (req, res) => {
        const user = await dao.findUserById(req.params.userId);
        if (!user) {
            res.status(404).json({ message: `User ${req.params.userId} not found` });
            return;
        }
        res.json(user);
    };

    const updateUser = async (req, res) => {
        const { userId } = req.params;
        const userUpdates = req.body;

        await dao.updateUser(userId, userUpdates);

        const currentUser = req.session["currentUser"];
        if (currentUser && currentUser._id === userId) {
            req.session["currentUser"] = { ...currentUser, ...userUpdates };
            res.json(req.session["currentUser"]);
        } else {
            res.json(null);
        }
    };

    const deleteUser = async (req, res) => {
        const status = await dao.deleteUser(req.params.userId);
        res.json(status);
    };

    const signup = async (req, res) => {
        const { username, password, firstName, lastName, dob, email, role } = req.body || {};
        if (!username || !password || !firstName || !lastName || !dob || !email) {
            res.status(400).json({ message: "Username, password, first name, last name, dob, and email are required" });
            return;
        }
        try {
            const existing = await dao.findUserByUsername(username);
            if (existing) {
                res.status(400).json({ message: "Username already taken" });
                return;
            }
            const currentUser = await dao.createUser({
                ...req.body,
                role: normalizeRole(role),
            });
            req.session["currentUser"] = currentUser;
            res.json(currentUser);
        } catch (err) {
            console.error("Signup error:", err);
            res.status(500).json({ message: "Signup failed. Please try again." });
        }
    };

    const signin = async (req, res) => {
        const { username, password } = req.body;
        const currentUser = await dao.findUserByCredentials(username, password);
        if (currentUser) {
            req.session["currentUser"] = currentUser;
            res.json(currentUser);
        } else {
            res
                .status(401)
                .json({ message: "Unable to login. Try again later." });
        }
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
    app.get("/api/users/current", getCurrentUser);
    app.get("/api/users", findAllUsers);
    app.get("/api/users/:userId", findUserById);
    app.put("/api/users/:userId", updateUser);
    app.delete("/api/users/:userId", deleteUser);
    app.post("/api/users/signup", signup);
    app.post("/api/users/signin", signin);
    app.post("/api/users/signout", signout);
    app.post("/api/users/profile", profile);
}
