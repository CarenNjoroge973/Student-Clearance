const baseURL = import.meta.env.VITE_API_BASE_URL;
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { act } from "react";

const initialState = {
  isLoading: false,
  departmentClearanceSet: null,
  departmentList: [],
  studentList: [],
  student: null,
  studentEditDet:null,
  currentStep: null,
};

// Start Clearance
export const startClearanceProgress = createAsyncThunk(
  "clear/startClearanceProcess",
  async (id) => {
    const response = await axios.post(`${baseURL}/api/start/${id}`);
    return response.data;
  }
);

export const getAllStudentUSers = createAsyncThunk(
  "student/getallStudents",
  async () => {
    const response = await axios.get(`${baseURL}/api/students/populateAll`);
    return response.data;
  }
);

// Get Student Clearance
export const getStudentClearanceProgress = createAsyncThunk(
  "clearance/getStudentClearanceProgress",
  async (studentId) => {
    const response = await axios.get(`${baseURL}/api/get/${studentId}`);
    return response.data;
  }
);
export const getStudentsById = createAsyncThunk(
  "clearance/getStudentsById",
  async (studentId) => {
    const response = await axios.get(`${baseURL}/api/student/${studentId}`);
    console.log("response get by ID", response)
    return response.data;
  }
);
export const editStudent = createAsyncThunk(
  "clearance/editStudent",
  async ({studentId, formData}) =>{
    const response = await axios.patch(`${baseURL}/api/student/edit/${studentId}`, formData);
    return response.data
  }
)
// Get Next Department 
export const fetchNextDepartment = createAsyncThunk(
  "clearance/fetchNextDepartment",
  async (studentId) => {
    const response = await axios.get(
      `${baseURL}/api/clearance/${studentId}/next`
    );
    return response.data;
  }
);

//  Update Department Status
export const updateDepartmentStatus = createAsyncThunk(
  "clear/updateDepartmentStatus",
  async ({ clearanceId, departmentId, status, remarks }) => {
    const response = await axios.patch(
      `${baseURL}/api/clearance/${clearanceId}/department/${departmentId}`,
      { status, remarks }
    );
    return response.data;
  }
);


//  List All Clearances
export const listAllClearances = createAsyncThunk(
  "clearance/listAllClearances",
  async (studentId) => {
    const response = await axios.get(`${baseURL}/api/all/${studentId}`);
    return response.data;
  }
);

// Get Completion Form
export const getCompletionForm = createAsyncThunk(
  "clearance/getCompletionForm",
  async (studentId) => {
    const response = await axios.get(`${baseURL}/api/completion/${studentId}`);
    return response.data;
  }
);

const ClearanceProcessSlice = createSlice({
  name: "clearanceProgress",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Get Clearance
      .addCase(getStudentClearanceProgress.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getStudentClearanceProgress.fulfilled, (state, action) => {
        state.isLoading = false;
        state.departmentClearanceSet = action.payload.data;
      })
      .addCase(getStudentClearanceProgress.rejected, (state) => {
        state.isLoading = false;
        state.departmentClearanceSet = null;
      })
      //getStudent By Id
      .addCase(getStudentsById.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getStudentsById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.student = action.payload.data;
        console.log("action get STudent by ID", action.payload);
      })
      .addCase(getStudentsById.rejected, (state, action) => {
        state.isLoading = false;
        state.student = null;
        console.log("action reject get STudent by ID", action.payload);
      })

      //get students
      .addCase(getAllStudentUSers.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getAllStudentUSers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.studentList = action.payload.data;
        console.log("list in getStudents", action.payload);
      })
      .addCase(getAllStudentUSers.rejected, (state, action) => {
        state.isLoading = false;
        state.studentList = [];
        console.log("reject in getStudent", action.payload);
      })

      // Start Clearance
      .addCase(startClearanceProgress.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(startClearanceProgress.fulfilled, (state, action) => {
        state.isLoading = false;
        state.departmentClearanceSet = action.payload.data;
      })
      .addCase(startClearanceProgress.rejected, (state, action) => {
        state.isLoading = false;
        state.departmentClearanceSet = null;
        console.error("Error in startClearanceProgress:", action.error);
      })
      //add case Student edit details
      .addCase(editStudent.pending, (state)=>{
        state.isLoading = true;
      })
      .addCase(editStudent.fulfilled, (state, action)=>{
        state.isLoading = false;
        state.studentEditDet = action.payload.data;
        console.log(action.payload, "edit student Details")
      })
      .addCase(editStudent.rejected, (state, action)=>{
        state.isLoading = false;
        console.log(action.payload);
      })

      // Update Department Status
      .addCase(updateDepartmentStatus.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(updateDepartmentStatus.fulfilled, (state, action) => {
        state.isLoading = false;

        // ✅ Update only the changed department in state
        const updatedDept = action.payload.data;
        if (state.departmentClearanceSet) {
          state.departmentClearanceSet.departmentStatuses =
            state.departmentClearanceSet.departmentStatuses.map((dept) =>
              dept.departmentId?._id === updatedDept.departmentId?._id
                ? updatedDept
                : dept
            );
        }
      })
      .addCase(updateDepartmentStatus.rejected, (state, action) => {
        state.isLoading = false;
        console.error("Error in updateDepartmentStatus:", action.error);
      })

      .addCase(fetchNextDepartment.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchNextDepartment.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload.success) {
          state.currentStep = action.payload.data;
          state.message = "";
        } else {
          state.currentStep = null;
          state.message = action.payload.message;
        }
      })
      .addCase(fetchNextDepartment.rejected, (state) => {
        state.isLoading = false;
        state.currentStep = null;
        state.message = "Error fetching next department";
      });
  },
});

export default ClearanceProcessSlice.reducer;
