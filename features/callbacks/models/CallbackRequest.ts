import mongoose, { Schema } from "mongoose";

export interface ICallbackRequest {
  _id?: string;
  name: string;
  number: string;
  status: "pending" | "called" | "not_reachable" | "closed";
  notes?: string;
  calledBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const CallbackRequestSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    number: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "called", "not_reachable", "closed"],
      default: "pending",
      index: true,
    },
    notes: {
      type: String,
      default: "",
    },
    calledBy: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

export const CallbackRequest =
  mongoose.models.CallbackRequest ||
  mongoose.model("CallbackRequest", CallbackRequestSchema);
