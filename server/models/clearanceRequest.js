const mongoose = require("mongoose");

// const clearanceSchema = new mongoose.Schema({
//   studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
//   departmentStatuses: [
//     {
//       departmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Department" },
//       status: { type: String, enum: ["pending", "cleared"], default: "pending" },
//       remarks: { type: String },
//       bills: [
//         {
//           item: String,
//           amount: Number,
//           isPaid: { type: Boolean, default: false }
//         }
//       ]
//     }
//   ],
//   overallStatus: { type: String, enum: ["in-progress", "completed"], default: "in-progress" },
// }, { timestamps: true });

// module.exports = mongoose.model("Clearance", clearanceSchema);


const billSchema = new mongoose.Schema({
  item: String,
  amount: Number, // amount in Ksh (or whatever your local currency)
  isPaid: { type: Boolean, default: false },
});

const deptStatusSchema = new mongoose.Schema({
  departmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Department", required: true },
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
  remarks: { type: String, default: "" },
  bills: [billSchema],
  paymentStatus: { type: String, enum: ["none", "pending", "paid"], default: "none" },
  paymentId: { type: String, default: null }, // PayPal payment id for this dept
  payerId: { type: String, default: null },   // Payer id from PayPal
}, { _id: true });

const clearanceSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
  departmentStatuses: [deptStatusSchema],
  overallStatus: { type: String, enum: ["in-progress", "cleared"], default: "in-progress" },
}, { timestamps: true });

module.exports = mongoose.model("Clearance", clearanceSchema);


