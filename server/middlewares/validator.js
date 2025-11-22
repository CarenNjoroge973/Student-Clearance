const Joi = require('joi')
const strongPasswordRegex = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)[A-Za-z\\d]{6,}$";


const signUPSchema = Joi.object({
    name: Joi.string()
      .min(3)
      .max(30)
      .required()
      .messages({
        "string.base": "Name must be text",
        "string.empty": "Name is required",
        "string.min": "Name must be at least 3 characters long",
        "string.max": "Name cannot exceed 30 characters",
        "any.required": "Name is required"
      }),
  
    email: Joi.string()
      .min(4)
      .max(60)
      .required()
      .messages({
        "string.base": "Email must be text",
        "string.email": "Please enter a valid email address",
        "string.min": "Email must be at least 4 characters long",
        "string.max": "Email cannot exceed 60 characters",
        "any.required": "Email is required"
      }),
  
    password: Joi.string()
     .min(6)
      .required()
      .messages({
        "string.pattern.base":
          "Password must be at least 6 characters long, contain at least 1 uppercase letter, 1 lowercase letter, and 1 number",
        "string.empty": "Password is required",
        "any.required": "Password is required"
      })
  });
  

const signInSchema = Joi.object({
    email: Joi.string()
      .min(4)
      .max(60)
      .required()
      .email({ tlds: { allow: ['com', 'net', 'ke'] } }),
    password: Joi.string()
      .required()
  });
  

const acceptCodeSchema = Joi.object({
    email: Joi.string().min(6)
    .max(60)
    .required()
    .email({tlds: {allow:['com', 'net']}}),
    providedCode: Joi
    .number()
    .required()
})
const acceptCodeChangePassSchema = Joi.object({
    email: Joi.string().min(6)
    .max(60)
    .required()
    .email({tlds: {allow:['com', 'net']}}),
    providedCode: Joi
    .number()
    .required(),
    newPassword:Joi.string().pattern(new RegExp(strongPasswordRegex)).required(),
});
const changePasswordSchema = Joi.object({
    oldPassword: Joi.string().pattern(new RegExp(strongPasswordRegex)).required(),
    newPassword:Joi.string().pattern(new RegExp(strongPasswordRegex)).required(),
})

module.exports = {signUPSchema,signInSchema, acceptCodeSchema,changePasswordSchema,acceptCodeChangePassSchema}