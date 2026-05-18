// import mongoose, { Schema, Document } from "mongoose";

// // TypeScript interface
// export interface IResume extends Document {
//   name: string;
//   email: string;
//   skills: string;
//   experience: string;
//   education: string;
//   projects: string;
//   generatedResume: string;
//   createdAt: Date;
// }

// // Schema
// const ResumeSchema: Schema<IResume> = new Schema({
//   name: { type: String, required: true },
//   email: { type: String, required: true },
//   skills: { type: String },
//   experience: { type: String },
//   education: { type: String },
//   projects: { type: String },
//   generatedResume: { type: String },
//   createdAt: { type: Date, default: Date.now }
// });

// export default mongoose.model<IResume>("Resume", ResumeSchema);






















import mongoose, { Schema, Document } from "mongoose";

export interface IResume extends Document {
  name: string;
  email: string;
  skills?: string;
  experience?: string;
  education?: string;
  projects?: string;
  generatedResume?: string;
  createdAt: Date;
}

const ResumeSchema: Schema<IResume> = new Schema(
  {
    name: {
      type: String,
      required: true
    },

    email: {
      type: String,
      required: true
    },

    skills: {
      type: String,
      default: ""
    },

    experience: {
      type: String,
      default: ""
    },

    education: {
      type: String,
      default: ""
    },

    projects: {
      type: String,
      default: ""
    },

    generatedResume: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model<IResume>("Resume", ResumeSchema);