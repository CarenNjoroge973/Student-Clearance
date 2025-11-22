import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL;

const initialState = {
  loading: false,
  currentStep: null,   // { index, dept, clearanceId, studentId }
  message: "",
  approvalURL: null,
  error: null,
};

// ✅ fetch next department
export const fetchNextDepartment = createAsyncThunk(
  "clearance/fetchNextDepartment",
  async (studentIdentifier, thunkAPI) => {
    try {
      const response = await axios.get(
        `${baseURL}/api/${encodeURIComponent(studentIdentifier)}/next`
      );
      return response.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(err.response?.data || { message: "Error fetching next department" });
    }
  }
);

// ✅ start payment for current department
export const createDeptPayment = createAsyncThunk(
  "clearance/createDeptPayment",
  async ({ studentId, departmentId }, thunkAPI) => {
    try {
      const response = await axios.post(`${baseURL}/api/create-dept-payment`, {
        studentId,
        departmentId,
      });
      return response.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(err.response?.data || { message: "Error creating department payment" });
    }
  }
);

// ✅ mark department as approved
export const approveDept = createAsyncThunk(
  "clearance/approveDept",
  async ({ clearanceId, departmentId }, thunkAPI) => {
    try {
      const response = await axios.post(`${baseURL}/api/update-dept-status`, {
        clearanceId,
        departmentId,
        status: "approved",
      });
      return response.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(err.response?.data || { message: "Error approving department" });
    }
  }
);

const clearanceSlice = createSlice({
  name: "clearance",
  initialState,
  reducers: {
    resetApprovalURL: (state) => {
      state.approvalURL = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Next Department
      .addCase(fetchNextDepartment.pending, (state) => {
        state.loading = true;
        state.message = "";
        state.error = null;
      })
      .addCase(fetchNextDepartment.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload.success) {
          state.currentStep = action.payload.data;
          state.message = "";
        } else {
          state.currentStep = null;
          state.message = action.payload.message || "No departments left.";
        }
      })
      .addCase(fetchNextDepartment.rejected, (state, action) => {
        state.loading = false;
        state.currentStep = null;
        state.error = action.payload.message;
      })

      // Create Department Payment
      .addCase(createDeptPayment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createDeptPayment.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload.success) {
          state.approvalURL = action.payload.approvalURL;
        } else {
          state.error = action.payload.message;
        }
      })
      .addCase(createDeptPayment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload.message;
      })

      // Approve Department
      .addCase(approveDept.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(approveDept.fulfilled, (state, action) => {
        state.loading = false;
        console.log("action payload", action.payload)
        if (action.payload.success) {
          state.currentStep = null; // move to next after UI triggers fetchNext
        } else {
          state.error = action.payload.message;
        }
      })
      .addCase(approveDept.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload.message;
      });
  },
});

export const { resetApprovalURL } = clearanceSlice.actions;
export default clearanceSlice.reducer;
