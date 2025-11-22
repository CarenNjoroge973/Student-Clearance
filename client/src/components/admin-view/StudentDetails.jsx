import React, { useState } from "react";
import { useDispatch } from "react-redux";
import {
  fetchAllEnrolledStudents,
  updateStudentStatuses,
} from "@/Store/admin/enrol";
import { getStudentById } from "@/Store/admin/enrol";
import CommonForm from "../common/form";
import { DialogContent } from "../ui/dialog";
import { DialogTitle } from "@radix-ui/react-dialog";
import { studentUpdateFormControl } from "@/config";

const initialFormData = {
  graduationStatus: "",
  studyStatus: "",
};

function StudentDetails({ studentDetails }) {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState(initialFormData);

  function handleUpdateStatus(e) {
    e.preventDefault();

    dispatch(updateStudentStatuses({ id: studentDetails?._id, formData })).then(
      (data) => {
        if (data?.payload?.success) {
          dispatch(fetchAllEnrolledStudents());
          dispatch(getStudentById(studentDetails?._id));
          setFormData(initialFormData);
        }
      }
    );
  }
  console.log("id in ", studentDetails?._id);
  return (
    <DialogContent className=" w-[800px] sm:max-w-[900px]">
      <DialogTitle>Student Details</DialogTitle>

      {/* Avatar */}
      <div className="flex flex-col items-center space-y-2">
        <img
          src={studentDetails?.image}
          alt={studentDetails.regNo}
          className="w-54 h-54 rounded-2xl object-cover shadow-md"
        />
        <h2 className="text-lg font-semibold">{studentDetails.regNo}</h2>
        <p className="text-gray-600">{studentDetails.schoolEmail}</p>
      </div>

      {/* Info */}
      <div className="grid grid-cols-2 gap-4 text-sm">
        {studentDetails.department &&
          studentDetails.department.map((item) => (
            <div className="flex - flex-col">
              <div className="flex justify-baseline gap-10 ">
                {" "}
                <p className="font-medium text-gray-700">Department</p>
                <p>{item.name || "N/A"}</p>
              </div>

              <div className="flex justify-baseline gap-18">
                <p className="font-medium text-gray-700">Faculty</p>
                <p>{item.faculty || "N/A"}</p>
              </div>
            </div>
          ))}

        <div>
          <p className="font-medium text-gray-700">Year of Study</p>
          <p>{studentDetails.yearOfStudy}</p>
        </div>
        <div>
          <p className="font-medium text-gray-700">Balance</p>
          <p>Ksh {studentDetails.balance}</p>
        </div>
        <div>
          <p className="font-medium text-gray-700">Graduation Status</p>
          <p className="capitalize">{studentDetails.graduationStatus}</p>
        </div>
        <div>
          <p className="font-medium text-gray-700">Study Status</p>
          <p className="capitalize">{studentDetails.studyStatus}</p>
        </div>
      </div>

      {/* Update form */}
      <div className="pt-4 border-t">
        <h3 className="text-md font-semibold mb-2">Update Status</h3>
        <CommonForm
          formcontrols={studentUpdateFormControl}
          formData={formData}
          setFormData={setFormData}
          onSubmit={handleUpdateStatus}
          buttonText="Update"
        />
      </div>
    </DialogContent>
  );
}

export default StudentDetails;
