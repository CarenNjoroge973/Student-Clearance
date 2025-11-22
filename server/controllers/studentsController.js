const studentsSchema = require("../models/studentsSchema");
const Department = require("../models/departments");
const User = require("../models/users");
const { ImageUploadUtils } = require("../helpers/cloudinary");


const handleImageUpload = async (req, res) => {
  try {
    const b64 = Buffer.from(req.file.buffer).toString("base64");
    const url = "data:" + req.file.mimetype + ";base64," + b64;
    let result;
    let attempts = 0;
    const maxAttempts = 3;
    while (attempts < maxAttempts) {
      try {
        result = await ImageUploadUtils(url);
        console.log("image saved success");
        break;
      } catch (e) {
        console.log(e);
        attempts++;
        if (attempts === maxAttempts) {
          throw new Error("Failed to appload Image after 3 attemptts");
        }
        console.log(`Retrying upload attempt ${attempts}...`);
      }
    }
    res.status(201).json({
      success: true,
      message: "Image uploaded sucess",
      result,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "error Apploading image",
    });
  }
};

const enrollStudent = async (req, res) => {
  try {
    const {
      image,
      studentId,
      // regNo,
      schoolEmail,
      departmentIds,
      course,
      yearOfStudy,
    } = req.body;

    console.log(image, schoolEmail, departmentIds, course, yearOfStudy);

    const user = await User.findById(studentId)
    if(!user){
      res.status(404).json({
        success: false,
        message: "student not Found"
     })   
    }
    

    // ✅ Fix schema field names
    const student = await studentsSchema.create({
      userId: studentId,
      regNo:user.RegNo,
      schoolEmail,
      department: departmentIds,
      enrolledStatus:"enrolled",
      yearOfStudy,
      image,
    });

    user.enroled = true 

    await user.save()
   

    // ✅ Populate department correctly
    const populatedStudent = await studentsSchema
      .findById(student._id)
      .populate("department", "name faculty");

    res.status(201).json({ success: true, data: populatedStudent });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const addAllStudentsDet = async (req, res) => {
  try {
    const {
      image,
      userId,
      regNo,
      faculty,
      schoolEmail,
      balance,
      department,
      course,
      yearOfStudy,
      graduationStatus,
    } = req.body;
    
    const newstudent = new studentsSchema({
      image,
      userId,
      regNo,
      faculty,
      schoolEmail,
      balance,
      department,
      course,
      yearOfStudy,
      graduationStatus,
    });
    await newstudent.save();
    res.status(201).json({
      success: true,
      message: "Student saved Successfuly",
    });
  } catch (err) {
    console.log(err);
    res.json({
      success: false,
      message: "Error Occured,adding student ",
    });
  }
};

const getStudentDetailsById = async (req, res) => {
  try {
    const { id } = req.params;

    const student = await studentsSchema   //.findById(id)
      .findOne({ userId: id })   // 👈 match by userId, not _id
      .populate("department", "name faculty bills totalFee");

    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    res.status(200).json({ success: true, data: student });
  } catch (e) {
    console.error("getStudentDetailsById error:", e);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const editStudent = async (req, res) => {
  try {
    const { id } = req.params; // studentId
    const { image, name, phone } = req.body;
    console.log(image, name, phone )

    // find the student by ID
    const student = await studentsSchema.findById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

 
    // update fields
    student.image = image ?? student.image;
    student.name = name ?? student.name;
    student.phone = phone ?? student.phone;
  //student.schoolEmail = schoolEmail ?? student.schoolEmail;

    await student.save();

    res.status(200).json({
      success: true,
      message: "Student updated successfully",
      data: student,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Error occurred while editing student",
    });
  }
};

const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const student = await studentsSchema.findByIdAndDelete(id);

    if (!student) {
      res.status(404).json({
        success: false,
        message: "Student not found",
      });
    } else {
      res.status(200).json({
        success: true,
        message: "Student deleted successfully",
      });
    }
  } catch (e) {
    console.log(e);
    res.json({
      success: false,
      message: "Error Deleting Product",
    });
  }
};
const updateStudentStatuses = async (req,res)=>{
  try{
    const {id} = req.params;
    const {graduationStatus,studyStatus} = req.body;
    console.log(graduationStatus, studyStatus)
    const student = await studentsSchema.findById(id);
    if(!student){
      return res.status(400).json({ success:false, message: "not found"})
    }
    await studentsSchema.findByIdAndUpdate(id, {graduationStatus, studyStatus})

    res.status(200).json({
      success: true,
      message: "Order status is updated successfully!",
    });

  }catch(e){
    console.log(e)
    res.status(500).json({success:false, message:"error"})
  }
}
// controllers/studentController.js


const getAllStudentsWithDetails = async (req, res) => {
  try {
    // fetch all users with role = student
    const users = await User.find({ role: "student" });

    // join with Student collection
    const studentDetails = await Promise.all(
      users.map(async (u) => {
        const student = await studentsSchema.findOne({ userId: u._id })
          .populate("department", "name faculty"); // populate departments

        return {
          _id: u._id,
          name: u.name,
          regNo: u.RegNo,
          email: u.email,
          enroled: u.enroled,
          role: u.role,
          // merge with Student fields if enrolled
          studentDetails: student || null,
        };
      })
    );

    res.status(200).json({ success: true, data: studentDetails });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};



const fetchAllStudents = async (req, res) => {
  try {
    const students = await studentsSchema
      .find()
      .populate("department", "name faculty bills totalFee") // only bring department name + faculty
     
      res.status(200).json({
      success: true,
      message: "Students fetched succees",
      data: students,
    });
  } catch (e) {
    console.log("error  fetching all students", e);
    res.status(401).json({
      success: false,
      message: "Error fetching all students",
    });
  }
};

module.exports = {
  fetchAllStudents,
  deleteStudent,
  addAllStudentsDet,
  handleImageUpload,
  enrollStudent,
  editStudent,
  getStudentDetailsById,updateStudentStatuses,getAllStudentsWithDetails
};
