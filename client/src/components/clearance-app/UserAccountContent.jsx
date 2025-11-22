import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Button } from "../ui/button";
import { editStudent, getStudentsById } from "@/Store/student";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "../ui/sheet";
import CommonForm from "../common/form";
import { StudentUpdateDetails } from "@/config";
import StudentImageUpload from "../admin-view/uploadImage";
import { toast } from "sonner";

function UserAccountContent() {
  
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  

  const [imageFile, setImageFile] = useState(null)
  const [uploadedImageUrl, setUploadedImageUrl] = useState('')
  const [imageLoadingState, setImageLoadingState] = useState(false)
  const [departmentsData, setDepartmentsData] = useState([]);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [currentEditedId, setCurrentEditedId] = useState(null)
  const [totalBills, setTotalBills] = useState(0);
  const { student, studentEditDet } = useSelector((state) => state.clearanceProcess);
  useEffect(() => {
    if (user?.userId) {
      dispatch(getStudentsById(user.userId)); 
    }
  }, [dispatch, user?.userId]);
  console.log("Student det",student )
  const initialFormData ={
    image: student?.image || null,
    name:student?.name || "",
    phone:student?.phone || ""
  }
  const [formData, setFormData] = useState(initialFormData)
  useEffect(() => {
    if (student?.department?.length) {
      // Set table data
      setDepartmentsData(student.department);
  
      // Calculate grand total
      const grandTotal = student.department.reduce(
        (sum, dept) => sum + (dept.totalFee || 0),
        0
      );
      setTotalBills(grandTotal);
    }
  }, [student]);
  function isFormValid(){

  }
  const updateData = {
    ...formData,
    image: uploadedImageUrl
  }
  console.log("image", uploadedImageUrl)
  function onSubmit(e){
    e.preventDefault()
    dispatch(editStudent({studentId: student?._id, formData: updateData})).then((data)=>{
      console.log("data edit", data)
      if(data?.payload?.success){
        initialFormData.image = null
        // setImageFile= null
        setIsEditOpen(false)
        dispatch(getStudentsById(user.userId))
        toast("Details edited success")
      }
    })
    
  }
  
  return (
    <div className="p-6 bg-white rounded-lg shadow-md space-y-8">
      {/* BASIC INFO */}
      <div className="flex items-center space-x-6 border-b pb-6">
        <img
          src={student?.image || "https://imgs.search.brave.com/WOHfwjXH4H5PHanyGzx_ZVTQ2YOErEfgba9g2EIFG-g/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9tZWRp/YS5nZXR0eWltYWdl/cy5jb20vaWQvMTM2/NjYyNDMzMy9waG90/by90aHJlZS1ncmFk/dWF0aW5nLWZyaWVu/ZHMtc21pbGUtaGFw/cGlseS1mb3ItY2Ft/ZXJhLmpwZz9zPTYx/Mng2MTImdz0wJms9/MjAmYz1tb1c4Z1F1/NUwwZHluRTZzZmJX/M1lxeXprNlY1X2x4/WFhleGY5blJDV3lN/PQ"}
          alt={student?.schoolEmail}
          className="w-24 h-24 rounded-full object-cover border"
        />
        <div className="flex-1">
          <h3 className="text-xl font-bold">{student?.name || "No Name"}</h3>
          <p className="text-gray-600">Reg No: {student?.regNo}</p>
          <p className="text-gray-600">Email: {student?.schoolEmail}</p>
          <p className="text-gray-600">Year of Study: {student?.yearOfStudy}</p>
          <p className="text-gray-600">Status: {student?.studyStatus}</p>
        </div>
      </div>

      {/* DEPARTMENT BILLS */}
      <div>
        <h2 className="text-lg font-bold mb-4">Department Bills</h2>
        <table className="w-full text-left border">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-2 border">Department</th>
              <th className="p-2 border">Faculty</th>
              <th className="p-2 border">Total Fee</th>
            </tr>
          </thead>
          <tbody>
            {departmentsData.map((dept) => (
              <tr key={dept._id}>
                <td className="p-2 border">{dept.name}</td>
                <td className="p-2 border">{dept.faculty}</td>
                <td className="p-2 border">{dept.totalFee?.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* GRAND TOTAL */}
        <div className="text-right mt-4">
          <span className="text-xl font-bold">
            Total Bills: Ksh {totalBills.toLocaleString()}
          </span>
        </div>
      </div>

      {/* ACTIONS (Optional) */}
      <div className="flex justify-end">
      <Sheet
      open={isEditOpen}
      onOpenChange={setIsEditOpen}>

      <Button
        onClick={()=> setIsEditOpen(true)}
        >Edit  Account</Button>
        
        
    <SheetContent side='right' className='overflow-auto' >
    <SheetDescription>User edit details</SheetDescription>
    <SheetHeader>
    <SheetTitle> 
      Edit your Account
    </SheetTitle>
    
    </SheetHeader>
    <StudentImageUpload
    imageFile={imageFile} 
    uploadedImageUrl = {uploadedImageUrl}
    setImageFile={setImageFile}
    imageLoadingState={imageLoadingState}
    setImageLoadingState = {setImageLoadingState}
    isEditMode = {currentEditedId !== null }
    setUploadedImageUrl={setUploadedImageUrl}  />
    <div className='py-6'>

      <CommonForm buttonText={ "Edit Your Details" }
      formData={formData} 
      setFormData={setFormData}
       onSubmit={onSubmit} 
        formcontrols={StudentUpdateDetails} 
        isBtnDisabled = {isFormValid()}
      />
    </div>
    </SheetContent>

      </Sheet>
        
      </div>
    </div>
  );
}

export default UserAccountContent;
