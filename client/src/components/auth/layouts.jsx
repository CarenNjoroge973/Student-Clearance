import React from "react";
import { Outlet } from "react-router-dom";
import { motion } from "framer-motion";
import gradImg from "../../assets/grad-img.jpg"
import avator2 from "../../assets/graduation_ava.webp"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

function ClearanceAuthLayout() {
  return (
    <div className="flex min-h-screen w-full">
      {/* Left Side - Illustration / Branding */}
      <div className="hidden lg:flex items-center justify-center bg-blue-900 w-1/2 relative overflow-hidden">
        {/* Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-40"
          style={{
            backgroundImage:gradImg,
          }}
        ></div>

        {/* Animated Text */}
        <div className="relative z-10 max-w-md space-y-6 text-center text-white">
          <motion.h1
            className="text-4xl font-extrabold tracking-tight"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
          >
            Student Clearance System
          </motion.h1>

          <motion.p
            className="text-lg font-medium text-gray-200"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 1 }}
          >
            Hassle-free clearance for your graduation
          </motion.p>

          {/* Animated Caption */}
          <motion.div
            className="text-xl font-semibold text-yellow-300"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 1 }}
          >
            🎓 Verify • Pay • Graduate
          </motion.div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex flex-1 items-center justify-center bg-background px-4 py-4 sm:px-6 lg:px-8 w-full">
        <div className="w-full max-w-md space-y-8">
          {/* Student Avatar */}
          <div className="flex justify-center">
            <Avatar className="h-50 w-50">
              <AvatarImage src={avator2}/>
              <AvatarFallback>ST</AvatarFallback>
            </Avatar>
          </div>

          {/* Title */}
          <div className="text-center space-y-2">
            <h2 className="mt-4 text-2xl font-bold tracking-tight">
              Student's Authentication
            </h2>
          </div>

          {/* Outlet for login form */}
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default ClearanceAuthLayout;
