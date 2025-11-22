import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAllEnrolledStudents, getStudentById,deleteStudentById } from "@/Store/admin/enrol";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import { X } from "lucide-react";
import StudentDetails from "@/components/admin-view/StudentDetails";

function EnrolledStudents() {
  const [openStudentDetailsDialog, setOpenStudentDetailsDialog] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [deletingId, setDeletingId] = useState(null);


  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    enrolStudentList = [],
    enrolStudentDetails,
    isLoading,
    isDetailsLoading,
  } = useSelector((state) => state.enrolStudents || {});

  useEffect(() => {
    dispatch(fetchAllEnrolledStudents());
  }, [dispatch]);

  // Fetch details when dialog opens for a selected student
  useEffect(() => {
    if (openStudentDetailsDialog && selectedStudent?._id) {
      dispatch(getStudentById(selectedStudent._id));
    }
  }, [dispatch, openStudentDetailsDialog, selectedStudent?._id]);

  function handleAdminStudentDetails(student) {
    setSelectedStudent(student);
    setOpenStudentDetailsDialog(true);
  }

  // Choose which student details to show in dialog
  const dialogStudent =
    enrolStudentDetails && enrolStudentDetails._id === selectedStudent?._id
      ? enrolStudentDetails
      : selectedStudent;

  if (isLoading) {
    return <p className="text-center py-6">Loading enrolled students...</p>;
  }
  const handleDeleteStudent = async (id) => {
  const confirmDelete = window.confirm("Are you sure you want to remove this student?");
  if (!confirmDelete) return;

  try {
    setDeletingId(id);
    const result = await dispatch(deleteStudentById(id));

    if (result.meta.requestStatus === "fulfilled") {
      alert("Student removed successfully.");
      dispatch(fetchAllEnrolledStudents());
    } else {
      alert("Failed to remove student. Please try again.");
    }
  } catch (error) {
    console.error("Error deleting student:", error);
    alert("Something went wrong.");
  } finally {
    setDeletingId(null);
  }
};


  return (
    <div className="max-w-8xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Enrolled Students</h1>

      <div className="overflow-x-auto bg-white shadow-md rounded-lg">
        <table className="min-w-full text-sm text-left text-gray-700 border">
          <thead className="bg-gray-100 text-xs uppercase">
            <tr>
              <th className="px-6 py-3 border">Avatar</th>
              <th className="px-6 py-3 border">Reg No</th>
              <th className="px-6 py-3 border">Email</th>
              <th className="px-6 py-3 border">Course</th>
              <th className="px-6 py-3 border">Department</th>
              <th className="px-6 py-3 border">Year</th>
              <th className="px-6 py-3 border">Status</th>
              <th className="px-6 py-3 border">Balance</th>
              <th className="px-6 py-3 border text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {enrolStudentList.length > 0 ? (
              enrolStudentList.map((student) => (
                <tr key={student._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 border">
                    <img
                      src={student.image}
                      alt="student avatar"
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  </td>
                  <td className="px-6 py-4 border">{student.regNo}</td>
                  <td className="px-6 py-4 border">{student.schoolEmail}</td>
                  <td className="px-6 py-4 border">{student.department?.faculty || "N/A"}</td>
                  <td className="px-6 py-4 border">{student.department?.name || "N/A"}</td>
                  <td className="px-6 py-4 border">{student.yearOfStudy}</td>
                  <td className="px-6 py-4 border">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        student.studyStatus === "continuing"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {student.studyStatus}
                    </span>
                  </td>
                  <td className="px-6 py-4 border">{student.department?.totalFee || "0"}</td>
                  <td className="px-6 py-4 border text-center space-x-2">
                    <Button size="sm" onClick={() => handleAdminStudentDetails(student)}>
                      View
                    </Button>
                   <Button
                      size="sm"
                      variant="destructive"
                      disabled={deletingId === student._id}
                      onClick={() => handleDeleteStudent(student._id)}
                    >
                      {deletingId === student._id ? "Removing..." : "Remove"}
                  </Button>

                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="9" className="text-center py-6 text-gray-500 border">
                  No students enrolled yet
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Dialog
        open={openStudentDetailsDialog}
        onOpenChange={(open) => {
          setOpenStudentDetailsDialog(open);
          if (!open) setSelectedStudent(null);
        }}
      >
        <DialogContent className="max-w-4xl w-[90vw] max-h-[85vh] overflow-auto p-10 rounded-2xl shadow-lg border border-gray-200 bg-white">
          <DialogHeader className="border-b pb-3 mb-4 flex justify-between items-center">
            <div>
              <DialogTitle className="text-xl font-bold text-gray-800">
                {/* Student Details */}
              </DialogTitle>
              <DialogDescription className="text-gray-500 text-sm">
                Detailed information about the selected enrolled student.
              </DialogDescription>
            </div>
            <DialogClose asChild>
              <Button variant="ghost" size="icon" className="text-gray-500 m-8 hover:text-red-500">
                <X className="h-10 w-10 " />
              </Button>
            </DialogClose>
          </DialogHeader>
          {isDetailsLoading ? (
            <div className="flex items-center justify-center py-10">
              <p className="text-gray-600 text-sm">Loading student details...</p>
            </div>
          ) : (
            <div className="space-y-4">
              <StudentDetails studentDetails={dialogStudent} />
            </div>
          )}
          <div className="flex justify-end pt-6 border-t mt-6">
            <Button variant="outline" onClick={() => setOpenStudentDetailsDialog(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default EnrolledStudents;
