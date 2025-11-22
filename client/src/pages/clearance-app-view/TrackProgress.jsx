import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getStudentsById, startClearanceProgress } from "@/Store/student";
import { Card, CardContent } from "@/components/ui/card";

function TrackProgress() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { student, departmentClearanceSet, isLoading } = useSelector(
    (state) => state.clearanceProcess
  );

  // Load student
  useEffect(() => {
    if (user?.userId) {
      dispatch(getStudentsById(user.userId));
    }
  }, [dispatch, user?.userId]);

  // Load clearance progress
  useEffect(() => {
    if (student?._id) {
      dispatch(startClearanceProgress(student._id.toString()));
    }
  }, [dispatch, student?._id]);

  if (isLoading || !departmentClearanceSet) {
    return <p className="p-4">Loading progress...</p>;
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Clearance Progress</h1>

      {/* Overall Status */}
      <h2 className="text-lg font-semibold">
        Overall Status:{" "}
        <span className={`px-2 py-1 rounded ${
          departmentClearanceSet.overallStatus === "completed"
            ? "bg-green-200 text-green-800"
            : departmentClearanceSet.overallStatus === "pending"
            ? "bg-gray-200 text-gray-800"
            : "bg-yellow-200 text-yellow-800"
        }`}>
          {departmentClearanceSet.overallStatus}
        </span>
      </h2>

      {/* Loop through departments */}
      {departmentClearanceSet.departmentStatuses.map((dept, idx) => (
        <Card key={dept._id} className="shadow-sm">
          <CardContent className="p-4">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-lg font-bold">
                {idx + 1}. {dept.departmentId?.name}
              </h3>
              <span className={`px-2 py-1 rounded text-sm ${
                dept.status === "cleared" || dept.status === "approved"
                  ? "bg-green-200 text-green-800"
                  : dept.status === "pending"
                  ? "bg-gray-200 text-gray-800"
                  : dept.status === "rejected"
                  ? "bg-red-200 text-red-800"
                  : "bg-yellow-200 text-yellow-800"
              }`}>
                {dept.status}
              </span>
            </div>

            <p className="text-sm text-gray-600">
              Faculty: {dept.departmentId?.faculty}
            </p>

            {/* Bills */}
            <div className="mt-4">
              <h4 className="font-semibold">Bills</h4>
              {dept.bills.length === 0 ? (
                <p className="text-gray-500 text-sm">No bills</p>
              ) : (
                <ul className="list-disc pl-6 mt-2 space-y-1">
                  {dept.bills.map((bill) => (
                    <li key={bill._id} className="flex justify-between text-sm">
                      <span>{bill.item}</span>
                      <span>
                        Ksh {bill.amount}{" "}
                        {bill.isPaid ? (
                          <span className="text-green-600">(Paid)</span>
                        ) : (
                          <span className="text-red-600">(Unpaid)</span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Remarks */}
            {dept.remarks && dept.remarks.trim() !== "" && (
              <p className="mt-4 text-sm text-gray-700">
                <span className="font-semibold">Remarks:</span> {dept.remarks}
              </p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default TrackProgress;

