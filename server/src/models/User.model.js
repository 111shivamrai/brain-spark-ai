import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    profession: {
      type: String,
      default: 'Professional / Learner',
    },
    goals: {
      type: String,
      default: 'Master AI tools and boost productivity',
    },
    interests: {
      type: String,
      default: 'Artificial Intelligence, Science, Productivity',
    },
    chatHistory: [
      {
        id: String,
        role: { type: String, enum: ['user', 'assistant'] },
        content: String,
        timestamp: String,
        sentiment: mongoose.Schema.Types.Mixed,
      },
    ],
    savedContent: [
      {
        id: String,
        type: String,
        topic: String,
        tone: String,
        audience: String,
        length: String,
        output: String,
        createdAt: String,
      },
    ],
    uploadedPapers: [
      {
        id: String,
        fileName: String,
        storageUrl: String,
        filePath: String,
        extractedText: String,
        sections: mongoose.Schema.Types.Mixed,
        summary: mongoose.Schema.Types.Mixed,
        createdAt: String,
      },
    ],
    studySessions: [
      {
        id: String,
        topic: String,
        quizScore: Number,
        quiz: Array,
        flashcards: Array,
        mindmap: mongoose.Schema.Types.Mixed,
        createdAt: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

export const User = mongoose.model('User', UserSchema);
