const baseURL = import.meta.env.VITE_API_BASE_URL;
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const initialState = {
  isAuthenticated: false,
  isLoading: true,
  user: null,
  dataInfo:null

};

export const loginUser = createAsyncThunk("auth/sign-in", async (FormData) => {
  const response = await axios.post(`${baseURL}/api/sign-in`, FormData, {
    withCredentials: true,
  });
  console.log("response data", response.data);
  return response.data;
});

export const registerUser = createAsyncThunk(
  "auth/register",
  async (FormData) => {
    const response = await axios.post(`${baseURL}/api/sign-up`, FormData, {
      withCredentials: true,
    });
    console.log("response",response)
    return response;
  }
);
export const signOut = createAsyncThunk(
  "auth/signOut",
  async ()=> {
    const response = await axios.post(`${baseURL}/api/sign-out`, {},
      {withCredentials:true}
    );
    console.log(response, "response logout")
    return response.data
  } 
)
export const verifyOtpAndResetPassword = createAsyncThunk(
  "auth/verifyOtpResetPassword",
  async ({email, providedCode, newPassword})=> {
    const response = await axios.patch(`${baseURL}/api/verify-fpassword-code`, {email,providedCode, newPassword},
      {withCredentials:true}
    );
    console.log(response, "response logout")
    return response.data
  } 
)

export const resetPasswordsendOTP = createAsyncThunk(
  "auth/resetPasswordsendOTP",
  async (email)=> {
    const response = await axios.patch(`${baseURL}/api/forgot-fpassword-code`, email,
    );
    console.log(response, "response logout")
    return response.data
  } 
)


export const checkAuth = createAsyncThunk("auth/check-auth", async (_, thunkAPI) => {
  try {
    const response = await axios.get(`${baseURL}/api/check-auth`, {
      withCredentials: true,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        Expires: "0",
      },
    });
    return response.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data || { message: "Auth check failed" });
  }
});


const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (action, state) => {},
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        console.log("action in Login", action);
        state.isAuthenticated = action.payload.success;
        state.user = action.payload.success ?  action.payload.data : null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        console.log("Login rejected", action);
        state.user = null;
        state.isAuthenticated = false;
      })

      .addCase(checkAuth.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = action.payload.success;
        state.user = action.payload.success ?  action.payload.data : null;
      })
      .addCase(checkAuth.rejected, (state, action) => {
        console.log("action rejected", action);
        state.isLoading = false;
        state.user = null;
        state.isAuthenticated = false;
      })

      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        console.log("action", action);
        state.isLoading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.dataInfo = action.payload.message
      })
      .addCase(registerUser.rejected, (state, action) => {
        console.log("reg payload", action);
        state.isLoading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.dataInfo = action?.payload?.message || "Registration failed";
      })
      .addCase(signOut.pending, (state)=>{
        state.isLoading = true
      })
      .addCase(signOut.fulfilled, (state, action) => {
        console.log("message sign Out", action.payload)
        state.isLoading = false;
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(signOut.rejected, (state, action)=>{
        console.log("signout rejected", action.payload)
        state.isLoading = false;
        state.user = null
      })
      
      .addCase(resetPasswordsendOTP.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(resetPasswordsendOTP.fulfilled, (state, action) => {
        console.log("action", action.payload);
        state.isLoading = false;
        state.isAuthenticated = false;
        state.user = null;
      })
      .addCase(resetPasswordsendOTP.rejected, (state, action) => {
        console.log("reg payload", action.payload);
        state.isLoading = false;
        state.user = null;
        state.isAuthenticated = false;
      })
  },
});

export const { setUser } = authSlice.actions;
export default authSlice.reducer;
