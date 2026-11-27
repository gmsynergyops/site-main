import mongoose, { Schema } from "mongoose"

const AppointmentSchema = new Schema(
  {
    patientName: {
      type: String,
      required: true,
      minlength: 3,
    },

    phoneNumber: {
      type: String,
      required: true,
    },

    email: {
      type: String,
    },

    message: {
      type: String,
    },

    department: {
      type: String,
    },

    selectedDoctor: {
      type: String,
    },

    appointmentDate: {
      type: Date,
    },

    timeSlot: {
      type: String,
    },

    insurance: {
      type: String,
    },

    emergency: {
      type: Boolean,
      default: false,
    },

    emergencyReviewed: {
      type: Boolean,
      default: false,
    },

    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled"],
      default: "pending",
    },

    cancellationReason: {
      type: String,
      default: "",
    },

    cancelledBy: {
      type: String,
      default: "",
    },

    cancelledAt: {
      type: Date,
    },
  },
  {
    timestamps: true, // createdAt & updatedAt
  }
)

export const Appointment =
  mongoose.models.Appointment || mongoose.model("Appointment", AppointmentSchema)
