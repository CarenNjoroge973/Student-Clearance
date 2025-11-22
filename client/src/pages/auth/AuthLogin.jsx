import CommonForm from "@/components/common/form";
import { LoginFormControls } from "@/config";
import { loginUser } from "@/Store/authSlice";
import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "sonner";

const initialState = {
  email: "",
  password: "",
};

function AuthLogin() {
  const [formData, setFormData] = useState(initialState);
  const dispatch = useDispatch();

  function onSubmit(e) {
    e.preventDefault();
    console.log("data sent", formData);
    dispatch(loginUser(formData)).then((data) => {
      console.log(data, "data");
      if (data?.payload?.success) {
        toast(data?.payload?.message);
      } else {
        toast("Error: Check your email or password");
      }
    });
  }
  return (
    <div className="mx-auto w-full max-w-md space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          {" "}
          LogIn to Your Account
        </h1>
      </div>
      <CommonForm
        formcontrols={LoginFormControls}
        buttonText={"Log In"}
        onSubmit={onSubmit}
        formData={formData}
        setFormData={setFormData}
      />
      <div className="flex space between gap-5">
      <p className="mt-2">
        Dont Have an account ?
        <Link
          to="/auth/register"
          className="ml-2 text-primary font-medium hover: underline"
        >
          Register
        </Link>
      </p>
      <p className="mt-2">
        Forgot password?
        <Link
          to="/auth/reset-password"
          className="ml-2 text-primary font-medium hover: underline"
        >
          Reset
        </Link>
      </p>
      </div>
    </div>
  );
}

export default AuthLogin;
