import mongoose from "mongoose";

const answerSchema = new mongoose.Schema(
  {
    questionId: String,
    answer: mongoose.Schema.Types.Mixed, // choice id, boolean, or string
  },
  { _id: false }
);

const attemptSchema = new mongoose.Schema(
  {
    _id: String,
    quizId: { type: String, required: true },
    userId: { type: String, required: true },
    attemptNumber: { type: Number, default: 1 },
    answers: [answerSchema],
    score: { type: Number, default: 0 },
    submittedAt: { type: Date, default: Date.now },
  },
  { collection: "quiz_attempts" }
);

export default attemptSchema;
