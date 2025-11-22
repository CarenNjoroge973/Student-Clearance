const mongoose = require("mongoose")
const studentSchema = new mongoose.Schema({
    image: String,
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    name: String,
    phone:Number,
    regNo: {
      type: String,
     
    },
    schoolEmail: {
      type: String,
      
    },
    balance: {
      type: Number,
      default: 0
    },
    department: [{ type: mongoose.Schema.Types.ObjectId, ref: "Department" }],
    course: {
      type: String,
      
    },
    yearOfStudy: {
      type: String,
   
    },
    enrolledStatus: {
      type: String,
      enum: ["enrolled", "not_enrolled"],
      default: "enrolled", // By default, when creating student
    },
    graduationStatus: {
      type: String,
      enum: ["pending", "graduated"],
      default: "pending"
    },
    studyStatus: {
      type: String,
      enum: ["continuing", "completed"],
      default: "continuing"
    }
  }, { timestamps: true });
  
  module.exports = mongoose.model("Student", studentSchema);
  
