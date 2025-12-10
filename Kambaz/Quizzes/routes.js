import QuizzesDao from "./dao.js";

const isFaculty = (user) => user && user.role === "FACULTY";
const isStudent = (user) => user && user.role === "STUDENT";

const withinAvailability = (quiz) => {
  const now = new Date();
  if (quiz.availableFrom && now < new Date(quiz.availableFrom)) return false;
  if (quiz.availableUntil && now > new Date(quiz.availableUntil)) return false;
  return true;
};

const computeQuizPoints = (quiz) =>
  (quiz.questions || []).reduce((sum, q) => sum + (q.points || 0), 0);

const gradeAttempt = (quiz, answers = []) => {
  let score = 0;
  const answerMap = new Map(
    answers.map((a) => [a.questionId, a.answer])
  );
  (quiz.questions || []).forEach((q) => {
    const answer = answerMap.get(q._id);
    if (answer === undefined || answer === null) return;
    if (q.type === "MULTIPLE_CHOICE") {
      if (answer === q.correctAnswer) {
        score += q.points || 0;
      }
    } else if (q.type === "TRUE_FALSE") {
      const correct =
        q.correctAnswer === "true" ? true : q.correctAnswer === "false" ? false : null;
      if (correct !== null && answer === correct) {
        score += q.points || 0;
      }
    } else if (q.type === "FILL_BLANK") {
      const acceptable = (q.correctAnswers || []).map((a) =>
        (a || "").trim().toLowerCase()
      );
      const normalizedAnswer = `${answer || ""}`.trim().toLowerCase();
      if (acceptable.includes(normalizedAnswer)) {
        score += q.points || 0;
      }
    }
  });
  return score;
};

export default function QuizRoutes(app) {
  const dao = QuizzesDao();

  // List quizzes for a course
  app.get("/api/courses/:cid/quizzes", async (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    const { cid } = req.params;
    if (isFaculty(currentUser)) {
      const quizzes = await dao.findQuizzesByCourse(cid);
      res.json(quizzes);
      return;
    }
    // Student or other roles: only published and available
    const quizzes = await dao.findPublishedQuizzesByCourse(cid);
    res.json(quizzes.filter((q) => withinAvailability(q)));
  });

  // Create quiz (faculty)
  app.post("/api/courses/:cid/quizzes", async (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!isFaculty(currentUser)) {
      res.sendStatus(403);
      return;
    }
    const { cid } = req.params;
    const quiz = await dao.createQuiz(cid, req.body || {});
    res.json(quiz);
  });

  // Get quiz details
  app.get("/api/quizzes/:qid", async (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    const quiz = await dao.findQuizById(req.params.qid);
    if (!quiz) {
      res.sendStatus(404);
      return;
    }
    if (isFaculty(currentUser)) {
      res.json(quiz);
      return;
    }
    // Student: must be published and within availability
    if (quiz.published && withinAvailability(quiz)) {
      res.json(quiz);
    } else {
      res.sendStatus(403);
    }
  });

  // Update quiz (faculty)
  app.put("/api/quizzes/:qid", async (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!isFaculty(currentUser)) {
      res.sendStatus(403);
      return;
    }
    const { qid } = req.params;
    const updates = {
      ...req.body,
    };
    if (updates.questions) {
      updates.points = computeQuizPoints(updates);
    }
    await dao.updateQuiz(qid, updates);
    const updated = await dao.findQuizById(qid);
    res.json(updated);
  });

  // Delete quiz (faculty)
  app.delete("/api/quizzes/:qid", async (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!isFaculty(currentUser)) {
      res.sendStatus(403);
      return;
    }
    const status = await dao.deleteQuiz(req.params.qid);
    res.json(status);
  });

  // Publish/unpublish
  app.post("/api/quizzes/:qid/publish", async (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!isFaculty(currentUser)) {
      res.sendStatus(403);
      return;
    }
    const { published } = req.body || {};
    const quiz = await dao.togglePublish(req.params.qid, !!published);
    if (!quiz) {
      res.sendStatus(404);
      return;
    }
    res.json(quiz);
  });

  // Latest attempt for current user
  app.get("/api/quizzes/:qid/attempts/latest", async (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    const attempt = await dao.findLatestAttempt(req.params.qid, currentUser._id);
    res.json(attempt);
  });

  // Attempts status (count + latest) for current user
  app.get("/api/quizzes/:qid/attempts/status", async (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    const quiz = await dao.findQuizById(req.params.qid);
    if (!quiz) {
      res.sendStatus(404);
      return;
    }
    const attemptsUsed = await dao.countAttempts(quiz._id, currentUser._id);
    const maxAttempts = quiz.multipleAttempts ? quiz.maxAttempts || 1 : 1;
    const latest = await dao.findLatestAttempt(quiz._id, currentUser._id);
    res.json({
      attemptsUsed,
      maxAttempts,
      canAttempt: attemptsUsed < maxAttempts,
      latestAttempt: latest,
    });
  });

  // Submit attempt (students)
  app.post("/api/quizzes/:qid/attempts", async (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!isStudent(currentUser)) {
      res.sendStatus(403);
      return;
    }
    const quiz = await dao.findQuizById(req.params.qid);
    if (!quiz) {
      res.sendStatus(404);
      return;
    }
    if (!quiz.published || !withinAvailability(quiz)) {
      res.status(403).json({ message: "Quiz not available" });
      return;
    }
    const attemptCount = await dao.countAttempts(quiz._id, currentUser._id);
    const maxAttempts = quiz.multipleAttempts ? quiz.maxAttempts || 1 : 1;
    if (attemptCount >= maxAttempts) {
      res.status(403).json({ message: "No attempts remaining" });
      return;
    }
    const answers = req.body?.answers || [];
    const providedAccessCode = req.body?.accessCode || "";
    if (quiz.accessCode && quiz.accessCode.trim().length > 0) {
      if (providedAccessCode !== quiz.accessCode) {
        res.status(403).json({ message: "Access code required or incorrect" });
        return;
      }
    }
    const score = gradeAttempt(quiz, answers);
    const attempt = await dao.createAttempt({
      quizId: quiz._id,
      userId: currentUser._id,
      attemptNumber: attemptCount + 1,
      answers,
      score,
    });
    res.json(attempt);
  });
}
