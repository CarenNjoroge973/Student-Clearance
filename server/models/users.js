const { required } = require('joi');
const mongoose = require('mongoose')
const userSchema = mongoose.Schema({
    name:{
        type:String,
        trim:true,
        select:false
    },
    RegNo:{
        type:String,
        required:true,
        unique:true
    },
    email:{
        type:String,
        required:true,
        unique:true

    },
    password:{
        type:String,
        required:true,
    },
    enroled:{
        type:Boolean,
        default:false
    },
    role:{
        type:String,
        default:"student"
    },
 
    verified:{
        type:Boolean,
        default:false
    },
    verificationCode:{
        type:String,
        select:false
    },
    verificationCodeValidation:{
        type:String,
        select:false
    },
    forgotPasswordCode:{
        type:String,
        select:false
    },
    forgotPasswordCodeValidation:{
        type:String,
        select:false
    }
},{timestamps:true});

module.exports = mongoose.model('User', userSchema)

