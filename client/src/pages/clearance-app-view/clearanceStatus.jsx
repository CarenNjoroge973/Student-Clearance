import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

function ClearanceStatus() {
  const dispatch = useDispatch();
  const { departmentClearanceSet, isLoading } = useSelector(
    (state) => state.clearanceProcess
  );
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user?.userId) {
      dispatch(getStudentClearanceProgress(user.userId));
    }
  }, [dispatch, user]);

  return (
    <div className="min-h-screen bg-gray-50 p-6 flex flex-col items-center justify-center">
      <h1 className="text-2xl font-bold mb-4">My Clearance Status</h1>
      {isLoading ? (
        <p>Checking status...</p>
      ) : (
        <div className="bg-white shadow rounded-lg p-6 max-w-md w-full text-center">
          <h2 className="text-lg font-semibold mb-2">Overall Status</h2>
          <p
            className={`text-xl font-bold ${
              departmentClearanceSet?.overallStatus === "completed"
                ? "text-green-600"
                : "text-yellow-600"
            }`}
          >
            {departmentClearanceSet?.overallStatus || "Not started"}
          </p>
        </div>
      )}
    </div>
  );
}

export default ClearanceStatus;
