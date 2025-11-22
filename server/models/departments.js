const mongoose = require("mongoose");

const departmentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  faculty: {
    type: String,
    required: true
  },
  bills: [
    {
      item: { type: String, required: true },  // e.g. Tuition, Library, Exam Fee
      amount: { type: Number, required: true }
    }
  ],
  totalFee: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

// auto calculate total fee when saving
departmentSchema.pre("save", function (next) {
  this.totalFee = this.bills.reduce((acc, b) => acc + b.amount, 0);
  next();
});

module.exports = mongoose.model("Department", departmentSchema);

