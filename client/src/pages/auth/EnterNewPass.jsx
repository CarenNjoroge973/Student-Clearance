import { verifyOtpAndResetPassword } from "@/Store/authSlice";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

export default function EnterNewPassword() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const otp = sessionStorage.getItem("userOtpCode")
  const otpUserEmail = sessionStorage.getItem("userOtpEmail")
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(verifyOtpAndResetPassword({
      email:otpUserEmail,
      providedCode:otp,
      newPassword:password
    })).then((data)=>{
      console.log(data)
      if (data?.payload?.success) {
        navigate("/auth/login")
        toast(data?.payload?.message);
      } else {
        toast("Error reseting your Password");
      }
    })
  };
  const isValid =
    password.length >= 6 && confirm.length >= 6 && password === confirm;

  return (
    <div className="flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-6">
        <h1 className="text-2xl font-bold text-center mb-2">Reset Password</h1>
        <p className="text-gray-600 text-center mb-6">
          Enter your new password below
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block mb-1 font-medium">New Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter new password"
              className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">Confirm Password</label>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Confirm password"
              className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring focus:ring-blue-500"
            />
          </div>

          {password !== confirm && confirm.length > 0 && (
            <p className="text-red-500 text-sm">Passwords do not match.</p>
          )}

          <button
            type="submit"
            disabled={!isValid}
            className={`w-full py-3 rounded-lg text-white font-semibold transition ${
              isValid
                ? "bg-green-600 hover:bg-green-700"
                : "bg-gray-400 cursor-not-allowed"
            }`}
          >
            Reset Password
          </button>
        </form>
      </div>
    </div>
  );
}
