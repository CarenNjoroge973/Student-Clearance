// controllers/_helpers.js
const mongoose = require("mongoose");
const Student = require("../models/studentsSchema");

async function resolveStudentIdentifier(id) {
  // Try as Student._id first
  if (mongoose.Types.ObjectId.isValid(id)) {
    const studentById = await Student.findById(id);
    if (studentById) return studentById;
  }
  // Otherwise treat it as userId field
  return await Student.findOne({ userId: id });
}

module.exports = { resolveStudentIdentifier };
