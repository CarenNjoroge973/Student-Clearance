

const Department = require("../models/departments");

// Create department
const createDepartment = async (req, res) => {
  try {
    const { name, faculty, bills } = req.body;
    const newDept = new Department({ name, faculty, bills  });
    await newDept.save();

    res.status(201).json({
      success: true,
      message: "Department created successfully",
      department: newDept
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Error creating department" });
  }
};

// Get all departments
const getDepartments = async (req, res) => {
  try {
    const depts = await Department.find();
    res.status(200).json({ success: true, departments: depts });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching departments" });
  }
};

// Get single department
const getDepartmentById = async (req, res) => {
  try {
    const dept = await Department.findById(req.params.id);
    if (!dept) {
      return res.status(404).json({ success: false, message: "Department not found" });
    }
    res.status(200).json({ success: true, department: dept });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching department" });
  }
};

// Update department
const updateDepartment = async (req, res) => {
  try {
    const dept = await Department.findByIdAndUpdate( req.params.id,  req.body,
      { new: true, runValidators: false }
    );

    if (!dept) {
      return res.status(404).json({ success: false, message: "Department not found" });
    }

    res.status(200).json({ success: true, message: "Department updated", department: dept });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error updating department" });
  }
};

// Delete department
const deleteDepartment = async (req, res) => {
  try {
    const dept = await Department.findByIdAndDelete(req.params.id);
    if (!dept) {
      return res.status(404).json({ success: false, message: "Department not found" });
    }
    res.status(200).json({ success: true, message: "Department deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error deleting department" });
  }
};

module.exports = {
  createDepartment,
  getDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment
};
