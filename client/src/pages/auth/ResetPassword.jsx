import CommonForm from "@/components/common/form";
import { resetPasswordFormControl } from "@/config";
import { resetPasswordsendOTP } from "@/Store/authSlice";
import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

const initialState = {
  email: "",
};


function ResetPassword() {
  const [formData, setFormData] = useState(initialState);
  const dispatch = useDispatch();
  const navigate = useNavigate()

  function onSubmit(e) {
    e.preventDefault();
    console.log("data sent", formData.email);
    dispatch(resetPasswordsendOTP(formData)).then((data) => {
      console.log(data, "data");
      if (data?.payload?.success) {
        // sessionStorage.setItem("userOtpCode", data?.payload?.data)
        sessionStorage.setItem("userOtpEmail", formData.email)
        console.log("otp", data?.payload?.data)
        navigate("/auth/enterOtp")
        toast(data?.payload?.message);
        navi
      } else {
        toast("Error sending OTP to your email");
      }
    } );
  }
  return (
    <div className="mx-auto w-full max-w-md space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Enter Your email to receive otp
        </h1>
      </div>
      <CommonForm
        formcontrols={resetPasswordFormControl}
        buttonText={"Get OTP"}
        onSubmit={onSubmit}
        formData={formData}
        setFormData={setFormData}
      />
     
      <p className="mt-2">
        Have OTP ?
        <Link
          to="/auth/enterOtp"
          className="ml-2 text-primary font-medium hover: underline"
        >
          proceed
        </Link>
      </p>
    </div>
  );
}

export default ResetPassword;
