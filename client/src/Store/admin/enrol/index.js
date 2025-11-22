const baseURL = import.meta.env.VITE_API_BASE_URL;
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const initialState = {
  enrolStudentList: [],
  isLoading: false,
  usersList: [],
  enrolStudentDetails: null,
};

export const getAllUsers = createAsyncThunk("enrol/getAllUsers", async () => {
  const response = await axios.get(`${baseURL}/api/users`);
  return response.data;
});

export const fetchAllEnrolledStudents = createAsyncThunk(
  "enrol/getAllEnrolledStudents",
  async () => {
    const response = await axios.get(`${baseURL}/api/students/get-all`);
    console.log("fetch students", response.data);
    return response.data;
  }
);

export const enrolNewStudent = createAsyncThunk(
  "enrol/enrolNewStudent",
  async (formData) => {
    const response = await axios.post(`${baseURL}/api/students/enrol`, formData);
    console.log(response, "fetch students response");
    return response.data;
  }
);

export const updateStudentStatuses = createAsyncThunk(
  "student/updateStudentStatus",
  async ({ id, formData }) => {
    console.log("data", formData);
    const response = await axios.put(`${baseURL}/api/student/update/${id}`, formData);
    return response.data;
  }
);

export const getStudentById = createAsyncThunk("order/getStudentById", async (id) => {
  const response = await axios.get(`${baseURL}/api/student/${id}`);
  return response.data;
});

export const deleteStudentById = createAsyncThunk(
  "students/deleteStudentById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.delete(`${baseURL}/api/student/delete/${id}`);
      return { id, message: response.data.message };
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to delete student");
    }
  }
);


const EnrolStudentSlice = createSlice({
  name: "EnrolStudentSlice",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Enrol student
      .addCase(enrolNewStudent.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(enrolNewStudent.fulfilled, (state, action) => {
        state.isLoading = false;
        state.enrolStudentList.push(action.payload.data);
        console.log(action.payload, "Enrol payload");
      })
      .addCase(enrolNewStudent.rejected, (state, action) => {
        state.isLoading = false;
        console.log(action.payload, "Enrol rejected");
      })

      // Fetch all students
      .addCase(fetchAllEnrolledStudents.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchAllEnrolledStudents.fulfilled, (state, action) => {
        state.isLoading = false;
        state.enrolStudentList = action.payload.data || [];
        console.log("Fetched students", action.payload);
      })
      .addCase(fetchAllEnrolledStudents.rejected, (state, action) => {
        state.isLoading = false;
        state.enrolStudentList = [];
        console.log("Fetch students failed", action.payload);
      })

      // Get student by ID
      .addCase(getStudentById.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getStudentById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.enrolStudentDetails = action.payload.data;
        console.log("payload getById", action.payload);
      })
      .addCase(getStudentById.rejected, (state) => {
        state.isLoading = false;
        state.enrolStudentDetails = null;
      })

      // Delete student
      .addCase(deleteStudentById.pending, (state) => {
        state.isLoading = true;
      })
     .addCase(deleteStudentById.fulfilled, (state, action) => {
        state.enrolStudentList = state.enrolStudentList.filter(
        (student) => student._id !== action.payload.id
        );
      })

      .addCase(deleteStudentById.rejected, (state, action) => {
        state.isLoading = false;
        console.log("Delete failed", action.payload);
      })

      // Get all users
      .addCase(getAllUsers.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getAllUsers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.usersList = action.payload.data;
        console.log(action.payload, "users get payload");
      })
      .addCase(getAllUsers.rejected, (state, action) => {
        state.isLoading = false;
        state.usersList = [];
        console.log(action.payload, "Users rejected");
      });
  },
});

export default EnrolStudentSlice.reducer;
