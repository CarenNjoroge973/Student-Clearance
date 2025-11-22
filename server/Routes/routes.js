const express = require("express");
const { upload } = require('../helpers/cloudinary');
const {
  signUp,
  SignIn,
  signOut,
  sendVerificationCode,
  verifyVerificationCode,
  changePassword,
  sendForgotPasswordCode,
  verifyForgotPasswordCode,
  getAllUsers,
  checkAuth,
} = require("../controllers/authController");
const identifier = require("../middlewares/identification");
const {
  enrollStudent,
  handleImageUpload,
  deleteStudent,
  addAllStudentsDet,
  fetchAllStudents,
  getStudentDetailsById,
  updateStudentStatuses,
  getAllStudentsWithDetails,
  editStudent,
} = require("../controllers/studentsController");
const { getDepartmentById, createDepartment, updateDepartment, deleteDepartment, getDepartments } = require("../controllers/departmentController");
const { startClearanceProgress, getCompletionForm, listAllClearances } = require("../controllers/ClearanceStatusController");
const {  createDepartmentPayment, captureDepartmentPayment, getNextPendingDepartment, getAllPayments } = require("../controllers/paypalPayment");

const router = express.Router();
//auth Routes

router.post("/sign-up", signUp);
router.post("/sign-in", SignIn);
router.get("/check-auth", identifier, checkAuth);

router.get("/users", getAllUsers)
router.post("/sign-out",identifier, signOut);

router.patch("/verification-code", identifier, sendVerificationCode);

router.patch("/verify-code", identifier, verifyVerificationCode);

router.patch("/change-password", changePassword);
router.patch("/forgot-fpassword-code", sendForgotPasswordCode);
router.patch("/verify-fpassword-code", verifyForgotPasswordCode);
//students + enrol
router.post("/students/enrol", enrollStudent);
router.post('/upload-image',upload.single('my_file') ,handleImageUpload)
router.delete("/student/delete/:id", deleteStudent);
router.post("/students/add", addAllStudentsDet);
router.get("/students/get-all", fetchAllStudents);
router.get("/student/:id", getStudentDetailsById)
router.patch("/student/edit/:id",editStudent)
router.put("/student/update/:id", updateStudentStatuses)
router.get("/students/populateAll", getAllStudentsWithDetails)

//departments
router.post("/department/add", createDepartment);
router.get("/department/get-by-id/:id", getDepartmentById);
router.put("/department/update/:id", updateDepartment);
router.delete("/department/:id", deleteDepartment);
router.get("/departments/get-all", getDepartments)

//clearcance

// Start clearance (student or admin can trigger) - studentId param in URL
router.post("/start/:studentId",startClearanceProgress);



// Admin list clearances
router.get("/all", listAllClearances);

// Get completion form (downloadable JSON/PDF)
router.get("/completion/:studentId",  getCompletionForm);
//payment routes
router.post("/create/dept/payment", createDepartmentPayment);
router.post("/capture-dept-payment", captureDepartmentPayment);
router.get("/:studentId/next", getNextPendingDepartment);
router.get("/payment/get", getAllPayments)





module.exports = router;
