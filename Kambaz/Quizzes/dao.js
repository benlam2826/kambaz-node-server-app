import QuizModel from "./model.js";
import AttemptModel from "./attemptModel.js";
import { v4 as uuidv4 } from "uuid";

export default function QuizzesDao() {
  const createQuiz = (courseId, quiz = {}) => {
    const _id = uuidv4();
    const quizToCreate = {
      ...quiz,
      _id,
      courseId,
      published: false,
    };
    if (quizToCreate.questions) {
      quizToCreate.points = quizToCreate.questions.reduce(
        (sum, q) => sum + (q.points || 0),
        0
      );
    } else {
      quizToCreate.points = quiz.points ?? 0;
    }
    return QuizModel.create(quizToCreate);
  };

  const findQuizzesByCourse = (courseId) =>
    QuizModel.find({ courseId }).sort({ availableFrom: 1, title: 1 });

  const findPublishedQuizzesByCourse = (courseId) =>
    QuizModel.find({ courseId, published: true }).sort({
      availableFrom: 1,
      title: 1,
    });

  const findQuizById = (quizId) => QuizModel.findById(quizId);

  const updateQuiz = (quizId, updates) =>
    QuizModel.updateOne({ _id: quizId }, { $set: updates });

  const deleteQuiz = (quizId) =>
    QuizModel.deleteOne({ _id: quizId });

  const togglePublish = async (quizId, published) => {
    const quiz = await QuizModel.findById(quizId);
    if (!quiz) return null;
    quiz.published = published;
    await quiz.save();
    return quiz;
  };

  const createAttempt = (attempt) =>
    AttemptModel.create({ ...attempt, _id: uuidv4() });

  const findLatestAttempt = (quizId, userId) =>
    AttemptModel.findOne({ quizId, userId }).sort({ attemptNumber: -1 });

  const countAttempts = (quizId, userId) =>
    AttemptModel.countDocuments({ quizId, userId });

  const findAttemptsForUserQuiz = (quizId, userId) =>
    AttemptModel.find({ quizId, userId }).sort({ attemptNumber: -1 });

  return {
    createQuiz,
    findQuizzesByCourse,
    findPublishedQuizzesByCourse,
    findQuizById,
    updateQuiz,
    deleteQuiz,
    togglePublish,
    createAttempt,
    findLatestAttempt,
    countAttempts,
    findAttemptsForUserQuiz,
  };
}
