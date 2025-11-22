import { getStudentsById } from "@/Store/student";
import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

function ClearanceSuccess() {
  const { user } = useSelector((state) => state.auth);
  const [message, setMessage] = useState("Processing payment...");
  const navigate = useNavigate();
  const dispatch = useDispatch()
  const { student } = useSelector((state) => state.clearanceProcess);
  useEffect(() => {
    if (user?.userId) {
      dispatch(getStudentsById(user.userId)); 
    }
  }, [dispatch, user?.userId]);
  console.log("user id in success",student?._id)
  

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paymentId = params.get("paymentId");
    const payerId =
      params.get("PayerID") || params.get("PayerId") || params.get("PayerID"); // PayPal returns PayerID
    if (!paymentId || !payerId) {
      setMessage("Missing payment info in the URL");
      return;
    }
    const capture = async () => {
        try {
          const res = await fetch("http://localhost:3000/api/capture-dept-payment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              paymentId,
              payerId,
              studentId: student?._id, // or from context
              departmentId: sessionStorage.getItem("departmentId"), // or pass via query
              email: sessionStorage.getItem("email"), // or user state
            }),
          });
      
          const json = await res.json();
          if (!json.success) {
            setMessage(json.message || "Capture failed");
            return;
          }
      
          setMessage("Payment successful. Advancing to next department...");
          setTimeout(() => navigate("/clearance"), 1200);
        } catch (err) {
          console.error(err);
          setMessage("Error capturing payment");
        }
      };
      

    capture();
  }, [navigate]);

  return (
    <div className="p-6">
      <h2 className="text-xl">{message}</h2>
    </div>
  );
}

export default ClearanceSuccess;

