import mongoose from "mongoose";

const choiceSchema = new mongoose.Schema({
  _id: String,
  text: String,
  isCorrect: { type: Boolean, default: false },
});

const questionSchema = new mongoose.Schema({
  _id: String,
  type: {
    type: String,
    enum: ["MULTIPLE_CHOICE", "TRUE_FALSE", "FILL_BLANK"],
    default: "MULTIPLE_CHOICE",
  },
  title: String,
  prompt: String,
  points: { type: Number, default: 1 },
  choices: [choiceSchema],
  correctAnswer: String,
  correctAnswers: [String],
});

const quizSchema = new mongoose.Schema(
  {
    _id: String,
    courseId: { type: String, required: true },
    title: { type: String, default: "New Quiz" },
    description: { type: String, default: "" },
    published: { type: Boolean, default: false },
    quizType: {
      type: String,
      enum: ["GRADED_QUIZ", "PRACTICE_QUIZ", "GRADED_SURVEY", "UNGRADED_SURVEY"],
      default: "GRADED_QUIZ",
    },
    assignmentGroup: {
      type: String,
      enum: ["QUIZZES", "EXAMS", "ASSIGNMENTS", "PROJECT"],
      default: "QUIZZES",
    },
    shuffleAnswers: { type: Boolean, default: true },
    timeLimit: { type: Number, default: 20 },
    multipleAttempts: { type: Boolean, default: false },
    maxAttempts: { type: Number, default: 1 },
    showCorrectAnswers: {
      type: String,
      enum: ["NEVER", "AFTER_DUE", "ALWAYS"],
      default: "NEVER",
    },
    accessCode: { type: String, default: "" },
    oneQuestionAtATime: { type: Boolean, default: true },
    webcamRequired: { type: Boolean, default: false },
    lockAfterAnswer: { type: Boolean, default: false },
    dueDate: Date,
    availableFrom: Date,
    availableUntil: Date,
    points: { type: Number, default: 0 },
    questions: [questionSchema],
  },
  { collection: "quizzes" }
);

export default quizSchema;
