const baseURL = import.meta.env.VITE_API_BASE_URL;
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const initialState ={
    isLoading: false,
    departmentList: []
}
export const addNewDepartment = createAsyncThunk('/products/addNewProduct',
    async (formData) =>{
        const result = await axios.post(`${baseURL}/api/department/add`, formData,{
            headers:{
                'Content-Type': "application/json"
            }
        })
        return result?.data

    }
)

export const fetchAllDepartments = createAsyncThunk('/products/fetchAllDepartments',
    async () =>{
        const result = await axios.get(`${baseURL}/api/departments/get-all`, {
        })
        return result?.data

    }
)
export const getDepartmentById= createAsyncThunk('/products/getDepartmentById',
    async ({id, formData}) =>{
        const result = await axios.get(`${baseURL}/api/departments/get-by-id/${id}`, formData, {
        })
        return result?.data

    }
)

export const editDepartment = createAsyncThunk('/products/editDepartment',
    async ({id, formData}) =>{
        const result = await axios.put(`${baseURL}/api/department/update/${id}`, formData,{
            headers:{
                'Content-Type': "application/json"
            }
        })
        return result?.data
    }
)

export const deleteDepartment = createAsyncThunk('/products/deleteDepartment',
    async (id) =>{
        const result = await axios.delete(`${baseURL}/api/department/${id}` , {
            headers:{
                'Content-Type': "application/json"
            }
        })
        return result?.data

    }
)

const departmentSlice = createSlice({
    name:"departmentsSlice",
    initialState,
    reducers:{

    },
    extraReducers: (builder) =>{
        builder
        .addCase(addNewDepartment.pending,(state)=>{
            state.isLoading = true
        })
        .addCase(addNewDepartment.fulfilled, (state, action)=>{
            state.isLoading = false
            console.log(action.payload,"add Department payload")
        })
        .addCase(fetchAllDepartments.pending, (state)=>{
            state.isLoading = true;
        })
        .addCase(fetchAllDepartments.fulfilled, (state, action)=>{
            state.isLoading = false;
            console.log("action fetching departents",action.payload);
            state.departmentList = action.payload.departments
        })
        .addCase(fetchAllDepartments.rejected, (action, state) =>{
            state.isLoading = false
            state.departmentList = []
        })
        .addCase(deleteDepartment.pending,(state)=>{
            state.isLoading = true
        })
        
    }

})



export default departmentSlice.reducer