import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  getStudentsById,
  startClearanceProgress,
  updateDepartmentStatus,
} from "@/Store/student";
import { createDepartmentPayment } from "@/Store/payment";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";




function ClearanceStart() {
  const dispatch = useDispatch();
  const { departmentClearanceSet, student } = useSelector(
    (state) => state.clearanceProcess
  );
  const { approvalURL, isLoading } = useSelector((state) => state.payment);
  const { user } = useSelector((state) => state.auth);

  const [activeStep, setActiveStep] = useState(0);
  const navigate = useNavigate();

  // Load student
  useEffect(() => {
    if (user?.userId) {
      dispatch(getStudentsById(user.userId.toString()));
    }
  }, [dispatch, user?.userId]);

  // Redirect when payment approval link comes back
  useEffect(() => {
    if (approvalURL) {
      window.location.href = approvalURL;
    }
  }, [approvalURL]);

  // Only start clearance progress if not started
  useEffect(() => {
    if (student?._id && !departmentClearanceSet) {
      dispatch(startClearanceProgress(student._id.toString()));
      sessionStorage.setItem("studentId", student?._id);
    }
  }, [dispatch, student?._id, departmentClearanceSet]);

  // Handle step advancement after clearance
  useEffect(() => {
    if (departmentClearanceSet && departmentClearanceSet.departmentStatuses) {
      const dept = departmentClearanceSet.departmentStatuses[activeStep];
      if (dept && (dept.status === "approved" || dept.status === "cleared")) {
        // Advance to next department if there are more steps
        if (activeStep < departmentClearanceSet.departmentStatuses.length - 1) {
          setActiveStep((prev) => prev + 1);
        }
      }
    }
  }, [departmentClearanceSet, activeStep]);

  // Check if all departments are cleared
  const allCleared =
    departmentClearanceSet &&
    departmentClearanceSet.departmentStatuses.every(
      (dept) => dept.status === "approved" || dept.status === "cleared"
    );

  if (!departmentClearanceSet)
    return <p className="p-4">No clearance data yet.</p>;

  // Only show 'All departments cleared!' when truly all cleared
  if (allCleared)
    return (
      <div className="p-6 flex flex-col items-center">
        <p className="mt-6 text-green-700 font-semibold text-xl">
          🎉 All departments cleared!
        </p>
      </div>
    );

  const currentDept =
    departmentClearanceSet.departmentStatuses[activeStep] || null;

  // Handle Clearance Action
  const handleDepartmentAction = (dept) => {
    const unpaidBills = dept.bills.filter((b) => !b.isPaid);
    if (unpaidBills.length > 0) {
      alert(
        `You must pay all bills before clearance in ${dept.departmentId?.name}`
      );
      return;
    }

    dispatch(
      updateDepartmentStatus({
        clearanceId: departmentClearanceSet._id,
        departmentId: dept.departmentId?._id,
        status: "cleared",
      })
    );
    // The step will advance via useEffect above
  };
  const requestClearanceForm = () => {
    // Logic to request clearance form
    navigate("/clearance/form");
  }

  // Handle Bill Payment
  const handlePayBills = () => {
    if (!currentDept) {
      alert("No active department to pay for.");
      return;
    }
    const deptId =
      typeof currentDept.departmentId === "object"
        ? currentDept.departmentId._id
        : currentDept.departmentId;
    sessionStorage.setItem("departmentId", deptId);
    dispatch(
      createDepartmentPayment({
        studentId: student._id,
        departmentId: deptId,
      })
    );
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold mb-4">Student Clearance App</h1>
      <h2 className="text-lg font-semibold">
        Overall Status:{" "}
        <span className="ml-2 px-2 py-1 rounded bg-yellow-200 text-yellow-800">
          {departmentClearanceSet.overallStatus}
        </span>
      </h2>

      {/* Stepper Header */}
      <div className="flex items-center mb-6">
        {departmentClearanceSet.departmentStatuses.map((dept, idx) => (
          <div key={dept._id} className="flex items-center">
            <div
              className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-bold ${
                idx === activeStep
                  ? "bg-blue-500 text-white"
                  : dept.status === "approved" || dept.status === "cleared"
                  ? "bg-green-500 text-white"
                  : "bg-gray-300 text-gray-700"
              }`}
            >
              {idx + 1}
            </div>
            {idx <
              departmentClearanceSet.departmentStatuses.length - 1 && (
              <div className="w-12 h-1 bg-gray-300"></div>
            )}
          </div>
        ))}
      </div>

      {/* Active Department */}
      {currentDept ? (
        <div className="border rounded-lg p-4 shadow-sm bg-white">
          <h3 className="text-lg font-bold">
            {currentDept.departmentId?.name || "Unknown Department"}
          </h3>
          <p className="text-sm text-gray-600">
            Faculty: {currentDept.departmentId?.faculty}
          </p>
          <p className="mt-2">
            Status:{" "}
            <span
              className={`px-2 py-1 rounded ${
                currentDept.status === "pending"
                  ? "bg-gray-200 text-gray-700"
                  : currentDept.status === "approved" ||
                    currentDept.status === "cleared"
                  ? "bg-green-200 text-green-800"
                  : "bg-red-200 text-red-800"
              }`}
            >
              {currentDept.status}
            </span>
          </p>

          {/* Bills */}
          <div className="mt-3">
            <h4 className="font-semibold">Bills</h4>
            {currentDept.bills.length === 0 ? (
              <p className="text-gray-500 text-sm">No bills</p>
            ) : (
              <ul className="list-disc pl-6">
                {currentDept.bills.map((bill) => (
                  <li key={bill._id} className="flex justify-between">
                    <span>{bill.item}</span>
                    <span>
                      Ksh {bill.amount}{" "}
                      {bill.isPaid }
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex flex-row justify-between items-center mt-8">
            {/* Pay Bills Button */}
            {currentDept.bills.some((b) => !b.isPaid) && (
              <Button
                className="mt-6"
                onClick={handlePayBills}
                disabled={isLoading}
              >
                {isLoading ? "Processing Payment..." : "Pay Outstanding Bills"}
              </Button>
            )}

            {/* Request Clearance Button */}
            <Button
              disabled={
                currentDept.status === "approved" ||
                currentDept.status === "cleared"
              }
              onClick={() => handleDepartmentAction(currentDept)}
            >
              {currentDept.status === "approved" ||
              currentDept.status === "cleared"
                ? "Cleared"
                : "Request Clearance"}
            </Button>
          </div>

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-6">
            {/* Previous */}
            <Button
              variant="outline"
              disabled={activeStep === 0}
              onClick={() => setActiveStep((prev) => prev - 1)}
            >
              Previous
            </Button>

            {/* Next */}
            <Button
              // disabled={
              //   activeStep >=
              //   departmentClearanceSet.departmentStatuses.length - 1
              // }
              onClick={() => setActiveStep((prev) => prev + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      ) : (
        <>
         <p className="mt-6 text-green-700 font-semibold">
          🎉 All departments cleared!
        </p>

        <Button onClick={() => requestClearanceForm()}>Request Clearance Form</Button>
        </>
       
        // <Button>Request Clearance Form</Button>
      )}
    </div>
  );
}

export default ClearanceStart;
