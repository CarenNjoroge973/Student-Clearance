import DepartmentCard from "@/components/admin-view/departmentCard";
import ProductImageUpload from "@/components/admin-view/uploadImage";
import CommonForm from "@/components/common/form";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { departmentFormControls } from "@/config";
import {
  addNewDepartment,
  deleteDepartment,
  editDepartment,
  fetchAllDepartments,
} from "@/Store/admin/departmentSlice";
import React, { Fragment, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";

function Department() {
  const initialFormData = {
    name: "",
    faculty: "",
    bills: [
      { item: "Tuition Fee", amount: "0" },
      { item: "Library Fee", amount: "0" },
      { item: "Exam Fee", amount: "0" },
    ],
  };

  const { departmentList } = useSelector((state) => state.departments);
  const [formData, setFormData] = useState(initialFormData);
  const [imageFile, setImageFile] = useState(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");
  const [imageLoadingState, setImageLoadingState] = useState(false);
  const [openCreateDepartmentDialog, setOpenCreateDepartmentDialog] =
    useState(false);
  const [currentEditedId, setCurrentEditedId] = useState(null);
  const dispatch = useDispatch();

  function onSubmit(e) {
    e.preventDefault();
  }
  function handleDelete(getCurrentDepartmentId) {
    console.log(getCurrentDepartmentId);
    dispatch(deleteDepartment(getCurrentDepartmentId)).then((data) => {
      console.log(data?.payload);
      if (data?.payload?.success) {
        dispatch(fetchAllDepartments());
      }
    });
  }

  function onSubmit(e) {
    e.preventDefault();
    //console.log(" Form data", formData)
    currentEditedId !== null
      ? dispatch(
          editDepartment({
            id: currentEditedId,
            formData,
          })
        ).then((data) => {
          console.log("Edited Product", data);

          if (data?.payload?.success) {
            setOpenCreateDepartmentDialog(false);
            setCurrentEditedId(null);
            dispatch(fetchAllDepartments);
            toast("Department Edited success");
          }
        })
      : dispatch(
          addNewDepartment({
            ...formData,
            image: uploadedImageUrl,
          })
        ).then((data) => {
          console.log(data, "data after submit");
          if (data?.payload?.success) {
            dispatch(fetchAllDepartments());
            setOpenCreateDepartmentDialog(false);
            setFormData(initialFormData);
            toast("Department added success");
          }
        });
  }

  function isFormValid() {
    // Check top-level fields (name, faculty)
    if (!formData.name.trim() || !formData.faculty.trim()) {
      return false;
    }

    // Check bills array
    if (!formData.bills || formData.bills.length === 0) {
      return false;
    }

    for (const bill of formData.bills) {
      if (!bill.item.trim() || bill.amount === "" || isNaN(bill.amount)) {
        return false;
      }
    }

    return true;
  }
  console.log(isFormValid(), "valid form");

  useEffect(() => {
    dispatch(fetchAllDepartments());
  }, [dispatch]);

  console.log("data in dept", departmentList);

  return (
    <Fragment>
      <div
        onClick={() => setOpenCreateDepartmentDialog(true)}
        className="flex justify-end mb-5 w-full"
      >
        <Button className="bg-green-500 py-8 px-4 font-bold text-2xl">
          Add Department{" "}
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
        {departmentList && departmentList.length > 0
          ? departmentList.map((Item) => (
              <DepartmentCard
                key={Item._id}
                department={Item}
                setFormData={setFormData}
                setOpenCreateDepartmentDialog={setOpenCreateDepartmentDialog}
                setCurrentEditedId={setCurrentEditedId}
                handleDelete={handleDelete}
                mode="admin"
              />
            ))
          : null}
      </div>
      <Sheet
        open={openCreateDepartmentDialog}
        onOpenChange={() => {
          setOpenCreateDepartmentDialog(false);
          setCurrentEditedId(null);
          setFormData(initialFormData);
        }}
      >
        <SheetContent side="right" className="overflow-auto">
          <SheetHeader>
            <SheetTitle>
              {currentEditedId === null
                ? "Add new Department"
                : "Edit Department "}
            </SheetTitle>
          </SheetHeader>

          <div className="py-6">
            <CommonForm
              buttonText={
                currentEditedId !== null ? "Edit Department" : "Add Department"
              }
              formData={formData}
              setFormData={setFormData}
              onSubmit={onSubmit}
              formcontrols={departmentFormControls}
              isBtnDisabled={!isFormValid()}
            />
          </div>
        </SheetContent>
      </Sheet>
    </Fragment>
  );
}

export default Department;
