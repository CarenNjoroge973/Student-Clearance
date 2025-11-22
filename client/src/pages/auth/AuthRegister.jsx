import CommonForm from '@/components/common/form'
import { registerFormControls } from '@/config'
import { registerUser } from '@/Store/authSlice'
import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from "sonner"



const initialState = {
  name: '',
  RegNo:'',
  email: '',
  password: '',
  confirmPassword: ''
}
function AuthRegister() {
  const [formData, setFormData] = useState(initialState)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const {dataInfo} = useSelector((state=> state.auth))

  function validateForm(data) {
    if (!data.name.trim()) return "Name is required";
    if (!data.RegNo.trim()) return "Registration number is required";
    if (!data.email.trim()) return "Email is required";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) return "Invalid email format";
    if (!data.password.trim()) return "Password is required";
    if (data.password.length < 6) return "Password must be at least 6 characters";
    if (data.password !== data.confirmPassword) return "Passwords must match";
    return null;
  }

  function onSubmit(e) {
    e.preventDefault();

    const errorMsg = validateForm(formData);
    if (errorMsg) {
      toast(errorMsg);
      return;
    }
    dispatch(registerUser(formData)).then((data) => {
      console.log(data?.payload?.data?.message, "data.payload")
      if (data?.payload?.data?.success) {
        toast(data?.payload?.message);
        navigate('/auth/login');
      } else {
        console.log(data?.payload?.message)
        toast(data?.payload?.message || "Error Registering, check your email or password");
      }
    });
  }

  return (
    <div className='mx-auto w-full max-w-md space-y-6'>
      <div className='text-center'>
        <h1 className='text-3xl font-bold tracking-tight text-foreground'>
          Create New Account
        </h1>
      </div>
      <CommonForm
        formcontrols={registerFormControls}
        buttonText={'Create Account'}
        onSubmit={onSubmit}
        formData={formData}
        setFormData={setFormData}
      />
      <p className='mt-2'>
        Already have an account?
        <Link to='/auth/login' className='ml-2 text-primary font-medium hover:underline'>
          Login
        </Link>
      </p>
    </div>
  )
}

export default AuthRegister