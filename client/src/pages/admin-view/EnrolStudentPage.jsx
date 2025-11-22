import DepartmentCard from "@/components/admin-view/departmentCard";
import StudentImageUpload from "@/components/admin-view/uploadImage";
import CommonForm from "@/components/common/form";
import { studentEnrolFormControls } from "@/config";
import { fetchAllDepartments } from "@/Store/admin/departmentSlice";
import { enrolNewStudent, getAllUsers } from "@/Store/admin/enrol";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

function EnrollStudentPage() {
  const { id } = useParams(); // student _id from URL
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const initialFormData = {
    image: null,
    userId:"",
  //  regNo: "",
    schoolEmail: "",
    departmentIds: [],
    course: "",
    yearOfStudy: "",
  };

  const [formData, setFormData] = useState(initialFormData);
  const [imageFile, setImageFile] = useState(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");
  const [imageLoadingState, setImageLoadingState] = useState(false);

  const { departmentList = [] } = useSelector((state) => state.departments);
  const { usersList = [] } = useSelector((state) => state.enrolStudents);

  //   useEffect(() => {
  //     dispatch(fetchAllDepartments());
  //   }, [dispatch]);
  useEffect(() => {
    dispatch(fetchAllDepartments());
    dispatch(getAllUsers());
  }, [dispatch]);
  console.log("form data", formData);
  useEffect(() => {
    if (usersList.length > 0) {
      const user = usersList.find((u) => u._id === id);
      if (user) {
        setFormData((prev) => ({
          ...prev,
         studentId: id,
          // regNo: user.RegNo,
          schoolEmail: user.email,
        }));
      }
    }
  }, [usersList, id]);
  function onSubmit(e) {
    e.preventDefault();

    if (formData.departmentIds.length === 0) {
      toast("Please select at least one department before enrolling");
      return;
    }

    dispatch(
      enrolNewStudent({
        ...formData,
        userId: id,
        image: uploadedImageUrl,
      })
    ).then((data) => {
      if (data?.payload?.success) {
        toast("Student enrolled successfully");
        navigate("/admin/students");
      } else {
        toast(data?.payload?.message || "Failed to enroll student");
      }
    });
  }

  return (
    <div className="max-w-5xl mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6">Enroll Student</h1>
      {/* Department selection */}
      <h2 className="text-xl font-semibold mt-8 mb-4">Choose Department</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {departmentList.map((dept) => {
          const deptId = String(dept._id);

          return (
            <DepartmentCard
              key={deptId}
              department={dept}
              mode="enroll"
              onSelect={() =>
                setFormData((prev) => {
                  const alreadySelected = prev.departmentIds.includes(deptId);
                  return {
                    ...prev,
                    departmentIds: alreadySelected
                      ? prev.departmentIds.filter((id) => id !== deptId) // remove
                      : [...prev.departmentIds, deptId], // add
                  };
                })
              }
              isSelected={formData.departmentIds.includes(deptId)}
            />
          );
        })}
      </div>

      {/* Upload photo */}
      <StudentImageUpload
        imageFile={imageFile}
        uploadedImageUrl={uploadedImageUrl}
        setImageFile={setImageFile}
        imageLoadingState={imageLoadingState}
        setImageLoadingState={setImageLoadingState}
        setUploadedImageUrl={setUploadedImageUrl}
      />

      {/* Student form */}
      <div className="my-6">
        <CommonForm
          formcontrols={studentEnrolFormControls(departmentList || [])}
          buttonText="Enroll Student"
          formData={formData}
          setFormData={setFormData}
          onSubmit={onSubmit}
        />
      </div>
    </div>
  );
}

export default EnrollStudentPage;
