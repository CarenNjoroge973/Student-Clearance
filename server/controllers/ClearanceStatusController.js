const Clearance = require("../models/clearance");
const Department = require("../models/departments");
const User = require("../models/users"); // adjust path if needed
const mongoose = require("mongoose");
const Student = require("../models/studentsSchema")
// Start clearance for student (seeds with all departments)const Student = require("../models/Student");

const startClearanceProgress = async (req, res) => {
  try {
    const { studentId } = req.params;
    console.log(studentId)

    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({ success: false, message: "Invalid studentId" });
    }

    // ensure student profile exists
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: "Student profile not found" });
    }

    // check if student has departments assigned
    if (!student.department || student.department.length === 0) {
      return res.status(403).json({ success: false, message: "Student is not enrolled in any department" });
    }

    // don’t duplicate
    const existing = await Clearance.findOne({ studentId })
      .populate("departmentStatuses.departmentId", "name faculty");
    if (existing) {
      return res.status(200).json({
        success: true,
        data: existing,
        message: "Clearance already exists",
      });
    }

    // fetch all student’s departments
    const departments = await Department.find({ _id: { $in: student.department } });
    if (!departments.length) {
      return res.status(404).json({ success: false, message: "Departments not found" });
    }

    // build statuses for each department
    const departmentStatuses = departments.map((dept) => ({
      departmentId: dept._id,
      status: "pending",
      remarks: "",
      bills: (dept.bills || []).map((b) => ({
        item: b.item,
        amount: b.amount,
        isPaid: false,
      })),
    }));

    const clearance = new Clearance({
      studentId,
      departmentStatuses,
    });

    await clearance.save();

    const populated = await Clearance.findById(clearance._id)
      .populate("departmentStatuses.departmentId", "name faculty");

    return res.status(201).json({ success: true, data: populated });
  } catch (err) {
    console.error("startClearanceProgress:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};


const listAllClearances = async (req, res) => {
  try {
    const { page = 1, limit = 50, status } = req.query;
    const q = {};
    if (status) q.overallStatus = status; // e.g. completed

    const items = await Clearance.find(q)
      .skip((page - 1) * limit)
      .limit(parseInt(limit, 10))
      .populate("studentId", "name email RegNo")
      .populate("departmentStatuses.departmentId", "name faculty");

    const total = await Clearance.countDocuments(q);
    return res.json({ success: true, data: items, total });
  } catch (err) {
    console.error("listAllClearances:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

// Optionally: generate a completion summary for download (basic JSON for now)
const getCompletionForm = async (req, res) => {
  try {
    const { studentId } = req.params;
    const clearance = await Clearance.findOne({ studentId })
      .populate("studentId", "name email RegNo")
      .populate("departmentStatuses.departmentId", "name faculty");

    if (!clearance) return res.status(404).json({ success: false, message: "Clearance not found" });
    if (clearance.overallStatus !== "completed") {
      return res.status(400).json({ success: false, message: "Clearance not completed" });
    }

    // return a simple JSON; you can generate PDF in future
    return res.json({ success: true, data: clearance });
  } catch (err) {
    console.error("getCompletionForm:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
  startClearanceProgress,
  listAllClearances,
  getCompletionForm,
};
