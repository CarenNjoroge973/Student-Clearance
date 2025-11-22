import React from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BookOpen, GraduationCap, Trash2, Pencil, CheckCircle2 } from "lucide-react";

export function DepartmentCard({
  department,
  // Admin props
  setFormData,
  setOpenCreateDepartmentDialog,
  setCurrentEditedId,
  handleDelete,
  // Enrollment props
  onSelect,
  isSelected,
  mode = "admin", // "admin" | "enroll"
}) {
  return (
    <Card
      className={`w-full max-w-sm rounded-2xl shadow-lg border transition duration-200 
        ${mode === "enroll" ? "cursor-pointer" : ""}
        ${isSelected ? "border-blue-600 bg-blue-50 shadow-xl" : "border-gray-100 hover:shadow-xl"}
      `}
      onClick={mode === "enroll" ? onSelect : undefined}
    >
      {/* Header */}
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-6 h-6 text-blue-600" />
          <div>
            <CardTitle className="text-lg font-bold text-gray-800">
              {department?.name}
            </CardTitle>
            <CardDescription className="text-sm text-gray-500">
              Faculty of {department.faculty}
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      {/* Content */}
       <CardContent className="space-y-3">
  <h4 className="flex items-center font-semibold text-gray-700">
    <BookOpen className="w-4 h-4 mr-2 text-blue-500" /> Bills
  </h4>

  <ul className="list-disc list-inside text-sm text-gray-600 space-y-1 pl-2">
    {department.name === "Finance" ? (
      // ✅ Show only Tuition Fee for Finance
      department.bills
        ?.filter((bill) => bill.item === "Tuition Fee")
        .map((bill, index) => (
          <li key={index} className="flex justify-between">
            <span>{bill.item}</span>
            <span className="font-medium text-gray-800">
              Ksh {bill.amount}
            </span>
          </li>
        ))
    ) : department.name === "Library" ? (
      // ✅ Show only Library Fee for Library
      department.bills
        ?.filter((bill) => bill.item === "Library Fee")
        .map((bill, index) => (
          <li key={index} className="flex justify-between">
            <span>{bill.item}</span>
            <span className="font-medium text-gray-800">
              Ksh {bill.amount}
            </span>
          </li>
        ))
    ) : (
      // ❌ For all other departments, show "No bills"
      <li className="text-gray-500 italic">No bills for this department</li>
    )}
  </ul>

  {/* Total Fee Section */}
  <p className="mt-3 text-sm text-gray-700 bg-blue-50 px-3 py-2 rounded-md border border-blue-100 flex justify-between">
    <span>
      <strong>Total Fee:</strong>
    </span>
    <span className="ml-2 font-semibold text-blue-700">
      Ksh{" "}
      {department.name === "Finance"
        ? department.bills?.find((bill) => bill.item === "Tuition Fee")?.amount || 0
        : department.name === "Library"
        ? department.bills?.find((bill) => bill.item === "Library Fee")?.amount || 0
        : 0}
    </span>
  </p>
</CardContent>

      {/* Footer */}
      {mode === "admin" ? (
        <CardFooter className="flex justify-end gap-5 pt-2">
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-1 rounded-lg"
            onClick={() => {
              setFormData(department);
              setCurrentEditedId(department._id);
              setOpenCreateDepartmentDialog(true);
            }}
          >
            <Pencil className="w-4 h-4" /> Edit
          </Button>
          <Button
            variant="destructive"
            size="sm"
            className="flex items-center gap-1 rounded-lg"
            onClick={() => handleDelete(department._id)}
          >
            <Trash2 className="w-4 h-4" /> Delete
          </Button>
        </CardFooter>
      ) : (
        <CardFooter className="flex justify-center pt-2">
          {isSelected && (
            <div className="flex items-center text-blue-600 font-semibold">
              <CheckCircle2 className="w-4 h-4 mr-1" /> Selected
            </div>
          )}
        </CardFooter>
      )}
    </Card>
  );
}

export default DepartmentCard;
