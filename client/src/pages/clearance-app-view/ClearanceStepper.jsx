import React, { useEffect } from "react";
// import { useDispatch, useSelector } from "react-redux";

import { Button } from "@/components/ui/button";
import { resetApprovalURL,fetchNextDepartment,createDeptPayment, approveDept } from "@/Store/clearanceSlice";
import { useDispatch, useSelector } from "react-redux";

function ClearanceStepper({ studentIdentifier }) {
  const dispatch = useDispatch();
  const { loading, currentStep, message, approvalURL, error } = useSelector(
    (state) => state.clearance
  );

  // fetch the next department on mount
  useEffect(() => {
    if (studentIdentifier) {
      dispatch(fetchNextDepartment(studentIdentifier));
    }
  }, [dispatch, studentIdentifier]);

  // redirect on PayPal approval link
  useEffect(() => {
    if (approvalURL) {
      window.location.href = approvalURL;
      dispatch(resetApprovalURL());
    }
  }, [approvalURL, dispatch]);

  if (loading) return <div>Loading...</div>;
  if (!currentStep) return <div className="p-4">{message || error || "All cleared."}</div>;

  const { dept, clearanceId, studentId } = currentStep;
  const department = dept.departmentId; // should be populated
  const unpaid = dept.bills.filter((b) => !b.isPaid);

  const handlePayDepartment = () => {
    dispatch(createDeptPayment({ studentId, departmentId: department._id }));
  };

  const handleApprove = () => {
    dispatch(approveDept({ clearanceId, departmentId: department._id }))
      .unwrap()
      .then(() => dispatch(fetchNextDepartment(studentIdentifier)));
  };

  return (
    <div className="p-6 space-y-4 border rounded-lg shadow-md bg-white">
      <h2 className="text-xl font-bold">
        Department: {department?.name} ({department?.faculty})
      </h2>

      <p>Status: {dept.status}</p>

      <h4 className="font-semibold">Bills</h4>
      {dept.bills.length === 0 ? (
        <p>No bills</p>
      ) : (
        <ul className="list-disc pl-6">
          {dept.bills.map((bill) => (
            <li key={bill._id}>
              {bill.item} - Ksh {bill.amount}{" "}
              {bill.isPaid ? "(Paid)" : "(Unpaid)"}
            </li>
          ))}
        </ul>
      )}

      {/* Actions */}
      <div className="flex gap-3 mt-4">
        {unpaid.length > 0 ? (
          <Button onClick={handlePayDepartment}>Pay Department Bills</Button>
        ) : (
          <Button onClick={handleApprove} disabled={dept.status === "approved"}>
            {dept.status === "approved" ? "Cleared" : "Request Clearance"}
          </Button>
        )}
      </div>
    </div>
  );
}

export default ClearanceStepper;
