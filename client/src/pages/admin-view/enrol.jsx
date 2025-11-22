import EnrolledStudentDetails from "@/pages/admin-view/EnrolledStudentsTable";
import EnrolledStudentsTable from "@/pages/admin-view/EnrolledStudentsTable";
import ProductImageUpload from "@/components/admin-view/uploadImage";
import CommonForm from "@/components/common/form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { studentEnrolFormControls } from "@/config";
import { fetchAllDepartments } from "@/Store/admin/departmentSlice";
import {
  enrolNewStudent,
  fetchAllEnrolledStudents,
  getAllUsers,
} from "@/Store/admin/enrol";
import { Badge } from "lucide-react";
import React, { Fragment, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getAllStudentUSers } from "@/Store/student";

function EnroledStudent() {
  const initialFormData = {
    image: null,
    regNo: "",
    schoolEmail: "",
    departmentId: "",
    course: "",
    yearOfStudy: "",
  };
  const [formData, setFormData] = useState(initialFormData);
  const [imageFile, setImageFile] = useState(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");
  const [imageLoadingState, setImageLoadingState] = useState(false);
  const [openEnrolStudentDialog, setEnrolStudentDialogue] = useState(false);
  const [currentEditedId, setCurrentEditedId] = useState(null);
  const [openstudentDialogue, setOpenStudentDialogue] = useState(false);
  const { enrolStudentList } = useSelector((state) => state.enrolStudents);
  const { studentList } = useSelector((state) => state.clearanceProcess);
  const { departmentList = [] } = useSelector(
    (state) => state.departments || {}
  );
  const navigate = useNavigate();

  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchAllDepartments());
  }, [dispatch]);

  console.log("data in dept", departmentList);

  // pass departments to studentFormControls
  // const formControls = studentEnrolFormControls(departmentList);
  console.log("departmens", departmentList);

  function onSubmit(e) {
    e.preventDefault();
    //console.log(" Form data", formData)
    currentEditedId !== null
      ? console.log("Id is null")
      : dispatch(
          enrolNewStudent({
            ...formData,
            image: uploadedImageUrl,
          })
        ).then((data) => {
          console.log(data, "data after submit");
          if (data?.payload?.success) {
            dispatch(fetchAllEnrolledStudents());
            setEnrolStudentDialogue(false);
            setImageFile(null);
            setFormData(initialFormData);
            toast("Student saved successfully");
          }
        });
  }
  function handleDelete() {}
  useEffect(() => {
    dispatch(fetchAllEnrolledStudents());
  }, [dispatch]);
  function isFormValid() {
    return Object.keys(formData)
      .map((key) => formData[key] !== "")
      .every((item) => item);
  }

  useEffect(() => {
    dispatch(getAllStudentUSers());
  }, [dispatch]);
  console.log(studentList, "student list");
  return (
    <Fragment>
      <div
        onClick={() => setEnrolStudentDialogue(true)}
        className="flex justify-end mb-5 w-full"
      ></div>
      <div>
        <Card>
          <CardHeader>
            <CardTitle>All Students</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableCaption>
                A list of enrolled and non-enrolled students.
              </TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Reg No</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Study Status</TableHead>
                  <TableHead>Graduation Status</TableHead>

                  <TableHead>
                    <span className="sr-only">Action</span>
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {studentList?.length > 0 ? (
                  studentList.map((item) => (
                    <TableRow key={item._id}>
                      {/* RegNo from User */}
                      <TableCell>{item.regNo}</TableCell>

                      {/* Email from User */}
                      <TableCell>{item.email}</TableCell>

                      {/* Study Status */}
                      <TableCell>
                        <Badge
                          className={`py-1 px-3 ${
                            item?.studentDetails?.studyStatus === "continuing"
                              ? "bg-green-500"
                              : "bg-gray-500"
                          }`}
                        >
                          {item?.studentDetails?.studyStatus || "N/A"}
                        </Badge>
                      </TableCell>

                      {/* Graduation Status */}
                      <TableCell>
                        <Badge
                          className={`py-1 px-3 ${
                            item?.studentDetails?.graduationStatus ===
                            "graduated"
                              ? "bg-blue-500"
                              : "bg-yellow-500"
                          }`}
                        >
                          {item?.studentDetails?.graduationStatus}
                        </Badge>
                      </TableCell>

                      {/* Action */}
                      <TableCell>
                        <Button
                          disabled={item?.enroled}
                          onClick={() => navigate(`/admin/enroll/${item._id}`)}
                          className="bg-blue-500 text-white"
                        >
                          {item?.enroled ? "Enrolled" : "Enroll"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center">
                      No students found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
      <Sheet
        open={openEnrolStudentDialog}
        onOpenChange={() => {
          setEnrolStudentDialogue(false);
          setCurrentEditedId(null);
          setFormData(initialFormData);
        }}
      >
        <SheetContent side="right" className="overflow-auto">
          <SheetHeader>
            <SheetTitle>
              {currentEditedId === null
                ? "Enrol new Student"
                : "Edit Student details"}
            </SheetTitle>
          </SheetHeader>
          <ProductImageUpload
            imageFile={imageFile}
            uploadedImageUrl={uploadedImageUrl}
            setImageFile={setImageFile}
            imageLoadingState={imageLoadingState}
            setImageLoadingState={setImageLoadingState}
            isEditMode={currentEditedId !== null}
            setUploadedImageUrl={setUploadedImageUrl}
          />
          <div className="py-10 px-4">
            <CommonForm
              buttonText={
                currentEditedId !== null ? "Edit Student" : "Enrol Student"
              }
              formData={formData}
              setFormData={setFormData}
              onSubmit={onSubmit}
              formcontrols={studentEnrolFormControls(departmentList || [])}
              isBtnDisabled={currentEditedId === null ? !isFormValid() : null}
            />
          </div>
        </SheetContent>
      </Sheet>
    </Fragment>
  );
}

export default EnroledStudent;
