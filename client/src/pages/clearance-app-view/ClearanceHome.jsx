import React, { useEffect } from "react";
import { useNavigate, useSubmit } from "react-router-dom";
import {
  GraduationCap,
  FileText,
  ClipboardList,
  CheckCircle2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useDispatch, useSelector } from "react-redux";
import { getStudentsById, startClearanceProgress } from "@/Store/student";

function ClearanceHome() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  const { student } = useSelector((state) => state.clearanceProcess);
  useEffect(() => {
    if (user?.userId) {
      dispatch(getStudentsById(user.userId)); 
    }
  }, [dispatch, user?.userId]);

  console.log(student?._id, " student user");
  console.log(user?.userId, " student user, id");
  function onSubmit() {
    sessionStorage.setItem("studentId", student?._id);
    sessionStorage.setItem("userId", user?.userId)
    sessionStorage.setItem("userEmail", user?.email);
    navigate("/clearance/start");
  }
  const features = [
    {
      id: "start",
      label: "Start Clearance",
      description:
        "Begin your clearance process with all required departments.",
      icon: GraduationCap,
      path: "/clearance/start",
      useSubmit: true,
    },
    {
      id: "progress",
      label: "Track Progress",
      description: "Check your clearance progress department by department.",
      icon: ClipboardList,
      path: "/clearance/progress",
    },
    {
      id: "form",
      label: "Completion Form",
      description: "Download or view your clearance form after approval.",
      icon: FileText,
      path: "/clearance/form",
    },
    // {
    //   id: "status",
    //   label: "My Status",
    //   description: "See your current clearance status in real-time.",
    //   icon: CheckCircle2,
    //   path: "/clearance/status",
    // },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-primary text-white py-12">
        <div className="container mx-auto px-6 text-center">
          <h1 className="text-3xl md:text-5xl font-bold mb-4">
            Student Clearance System
          </h1>
          <p className="text-lg md:text-xl opacity-90">
            Manage and track your clearance process easily and efficiently
          </p>
        </div>
      </section>

      {/* Features */}
      <section className="py-12">
        <div className="container mx-auto px-6">
          <h2 className="text-center text-2xl md:text-3xl font-bold mb-10">
            What would you like to do?
          </h2>

          <div className="grid grid-cols-1  sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((item) => (
              <Card
                key={item.id}
                onClick={() => {
                  if (item.useSubmit) {
                    onSubmit();
                  } else {
                    navigate(item.path);
                  }
                }}
                className="cursor-pointer hover:shadow-lg transition-shadow"
              >
                <CardContent className="flex flex-col items-center justify-center p-6 text-center">
                  <item.icon className="w-12 h-12 mb-4 text-primary" />
                  <h3 className="font-semibold text-lg">{item.label}</h3>
                  <p className="text-sm text-gray-500 mt-2">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-12 bg-gray-100">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-xl md:text-2xl font-semibold mb-4">
            Ready to complete your clearance?
          </h2>
          <Button
            size="lg"
            onClick={() => {
              onSubmit();
            }}
          >
            Start Now
          </Button>
        </div>
      </section>
    </div>
  );
}

export default ClearanceHome;
