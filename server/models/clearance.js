// models/clearance.js
const mongoose = require("mongoose");

const billSchema = new mongoose.Schema({
  item: { type: String, required: true },
  amount: { type: Number, required: true },
  isPaid: { type: Boolean, default: false },
  paidAt: { type: Date },
});

const departmentStatusSchema = new mongoose.Schema({
  departmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Department",
    required: true,
  },
  status: { type: String, enum: ["pending", "cleared"], default: "pending" },
  remarks: { type: String, default: "" },
  bills: [billSchema],
});

const clearanceSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    departmentStatuses: [departmentStatusSchema],
    overallStatus: {
      type: String,
      enum: ["in-progress", "completed"],
      default: "in-progress",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Clearance", clearanceSchema);
