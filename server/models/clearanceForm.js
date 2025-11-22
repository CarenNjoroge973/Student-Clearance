const mongoose = require("mongoose");
const clearanceFormSchema = mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    requests: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "ClearanceRequest",
      },
    ],
    overallStatus: {
      type: String,
      enum: ["in-progress", "completed", "rejected"],
      default: "in-progress",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ClearanceForm", clearanceFormSchema);
