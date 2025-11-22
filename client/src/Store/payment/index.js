
const baseURL = import.meta.env.VITE_API_BASE_URL;
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";



const initialState = {
  isLoading: false,
  approvalURL: null,
  payments:[],
  clearance: null,
  error: null,
};

// 1. Request payment (creates PayPal session)
export const createClearancePayment = createAsyncThunk(
  "payment/createClearancePayment",
  async (studentId, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${baseURL}/api/payment/create`, { studentId });
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

//get payments
export const getAllPayments = createAsyncThunk(
  "auth/getAllPayments",
  async ()=> {
    const response = await axios.get(`${baseURL}/api/payment/get`,
    );
    console.log(response, "response logout")
    return response.data
  } 
)


export const createDepartmentPayment = createAsyncThunk(
  "payment/createDepartmentPayment",
  async ({ studentId, departmentId }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${baseURL}/api/create/dept/payment`, {
        studentId,
        departmentId,
      });
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);
export const captureDepartmentPayment = createAsyncThunk(
  "payment/captureDepartmentPayment",
  async ({ paymentId, payerId }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${baseURL}/api/capture-dept-payment`, {
        paymentId,
        payerId,
        studentId,
        departmentId,
        email,
      });
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

// Capture after PayPal redirect
export const captureClearancePayment = createAsyncThunk(
  "payment/captureClearancePayment",
  async ({ paymentId, payerId, studentId }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${baseURL}/api/payment/capture`, {
        paymentId,
        payerId,
        studentId,
      });
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

const paymentSlice = createSlice({
  name: "payment",
  initialState,
  reducers: {
    resetPayment: (state) => {
      state.approvalURL = null;
      state.clearance = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createClearancePayment.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createClearancePayment.fulfilled, (state, action) => {
        state.isLoading = false;
        state.approvalURL = action.payload.approvalURL;
      })
      .addCase(createClearancePayment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(captureClearancePayment.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(captureClearancePayment.fulfilled, (state, action) => {
        state.isLoading = false;
        state.clearance = action.payload.clearance;
      })
      .addCase(captureClearancePayment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(createDepartmentPayment.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createDepartmentPayment.fulfilled, (state, action) => {
        state.isLoading = false;
        state.approvalURL = action.payload.approvalURL;
      })
      .addCase(createDepartmentPayment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      //payments
      .addCase(getAllPayments.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getAllPayments.fulfilled, (state, action) => {
        state.isLoading = false;
        state.payments = action.payload.data;
      })
      .addCase(getAllPayments.rejected, (state, action) => {
        state.isLoading = false;
        console.log("payments get all", state.action)
        //state.error = action.payload;
        state.payments = []
      })

      // --- Capture Dept Payment
      .addCase(captureDepartmentPayment.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(captureDepartmentPayment.fulfilled, (state, action) => {
        state.isLoading = false;
        state.clearance = action.payload.clearance;
      })
      .addCase(captureDepartmentPayment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { resetPayment } = paymentSlice.actions;
export default paymentSlice.reducer;
