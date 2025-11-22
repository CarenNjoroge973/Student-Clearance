import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import departmentReducer from "./admin/departmentSlice"
import EnrolStudentReducer from "../Store/admin/enrol/index"
import clearanceReducer from "../Store/student/index"
import paymentSlice from "../Store/payment/index"
import clearanceSliceReducer from "../Store/clearanceSlice"

const store = configureStore({
  reducer: {
    auth: authReducer,
    departments: departmentReducer,
    enrolStudents:EnrolStudentReducer,
    clearanceProcess:clearanceReducer,
    payment: paymentSlice,
    clearance:clearanceSliceReducer
    
  },
});

export default store;
