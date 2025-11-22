
const transport = require("../middlewares/sendMail");
const {
  signUPSchema,
  signInSchema,
  acceptCodeSchema,
  changePasswordSchema,
  acceptCodeChangePassSchema,
} = require("../middlewares/validator");
const User = require("../models/users");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const salt = 10;
const { createHmac } = require("crypto");

const signUp = async (req, res) => {
  const { name, RegNo, email, password } = req.body;
  console.log(name, RegNo, email, password)

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(401).json({
        success: false,
        message: "user Already Exist",
      });
    }
    const hashPassword = await bcrypt.hash(password, salt);
    const newuser = new User({
      name,
      RegNo,
      email,
      password: hashPassword,
    });
    await newuser.save();
    res.status(201).json({
      success: true,
      message: "User Registered Success",
    });
  } catch (e) {
    console.log(e);
    return res.status(500).json({
      success: false,
      message: "error",
    });
  }
};

const getAllUsers = async (req,res) =>{
  try{
    const users = await User.find().select("-password")
    res.status(200).json({
      success:true,
      data:users

    })

  }catch(e){
    console.log(e)
    res.status(500).json({
      success:false,
      message:error
    })
  }
}
const cookieOptions = {
  httpOnly: process.env.NODE_ENV === "production",
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",   // include for consistency
  path: "/",         // MUST include path!
};

const SignIn = async (req, res) => {
  const { email, password } = req.body;
  try {
    const existingUser = await User.findOne({ email }).select("+password");
    if (!existingUser) {
      return res.status(401).json({
        message: "user Does not exist",
        success: false,
      });
    }
    const checkPassword = await bcrypt.compare(password, existingUser.password);
    console.log("check password", checkPassword);
    if (checkPassword) {
      const token = jwt.sign(
        {
          userId: existingUser._id,
          role: existingUser.role,
          name: existingUser._name,
          email: existingUser.email,
          verified: existingUser.verified,
        },
        process.env.TOKEN_SECRET,
        { expiresIn: "1h" }
      );
      res
        .cookie("authorization", token, {
          ...cookieOptions,
          expires: new Date(Date.now() + 9 * 360000)
        })
        .json({
          success: true,
          data: {
            email :existingUser.email,
            role : existingUser.role,
            id : existingUser._id,
            // userName: checkUser.userName
        },
          message: "logged In Successfuly",
        });
    } else {
      return res.status(401).json({
        message: "incorrect Password",
        success: false,
      });
    }
  } catch (e) {
    console.log(e);
    return res.status(500).json({
      message: "error occured",
      success: false,
    });
  }
};
const signOut = async (req, res) => {
  res.clearCookie("authorization", {
    ...cookieOptions,
    expires: new Date(0),
  });
  return res.json({
    success: true,
    message: "logout success",
  });  
};
const hmacProcess = (value, key) => {
  const result = createHmac("sha256", key).update(value).digest("hex");
  return result;
};
const sendVerificationCode = async (req, res) => {
  const { email } = req.body;
  try {
    const existingUser = await User.findOne({ email });
    if (!existingUser) {
      return res.status(401).json({
        success: false,
        message: "user not found",
      });
    }
    if (existingUser.verified) {
      return res.status(401).json({
        success: false,
        message: "user already verified",
      });
    }
    const codeValue = Math.floor(Math.random() * 1000000).toString();
    let info = await transport.sendMail({
      from: process.env.NODE_CODE_SENDINGEMAIL_ADDRESS,
      to: existingUser.email,
      subject: "verification Code",
      html: "<h1>" + codeValue + "<h1>",
    });
    if (info.accepted[0] === existingUser.email) {
      const hashedValueCode = hmacProcess(
        codeValue,
        process.env.HMAC_VERIFICATION_CODE_SECRET
      );
      existingUser.verificationCode = hashedValueCode;
      existingUser.verificationCodeValidation = Date.now();
      await existingUser.save();
      return res.status(201).json({
        success: true,
        message: "Code sent!",
      });
    }
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      success: false,
      message: "unknown error occured",
    });
  }
};
const verifyVerificationCode = async (req, res) => {
  const { email, providedCode } = req.body;
  try {
    const { error, value } = acceptCodeSchema.validate({ email, providedCode });
    if (error) {
      return res.status(401).json({
        success: false,
        message: error.details[0].message,
      });
    }
    const codeValue = providedCode.toString();
    const existingUser = await User.findOne({ email }).select(
      "+verificationCode +verificationCodeValidation"
    );
    if (!existingUser) {
      return res.status(401).json({
        success: false,
        message: "user not found",
      });
    }
    if (existingUser.verified) {
      return res.status(400).json({
        message: "Sorry you already verified",
        success: false,
      });
    }
    if (
      !existingUser.verificationCode ||
      !existingUser.verificationCodeValidation
    ) {
      return res.status(400).json({
        message: "Wrong code check and try Again",
        success: false,
      });
    }
    if (Date.now() - existingUser.verificationCodeValidation > 2 * 60 * 1000) {
      return res.status(400).json({
        message: "Verification Code Expired!",
        success: false,
      });
    }
    const hashedCodeValue = hmacProcess(
      codeValue,
      process.env.HMAC_VERIFICATION_CODE_SECRET
    );
    if (hashedCodeValue === existingUser.verificationCode) {
      existingUser.verified = true;
      existingUser.verificationCode = undefined;
      existingUser.verificationCodeValidation = undefined;
      await existingUser.save();
      return res.status(200).json({
        message: "User Validated success",
        success: true,
      });
    }
  } catch (e) {
    console.log(e);
    return res.status(500).json({
      message: "Unkown error occured",
      success: false,
    });
  }
};
const changePassword = async (req, res) => {
  const { userId } = req.user;
  const { oldPassword, newPassword } = req.body;
  try {
    const { error, value } = changePasswordSchema.validate({
      oldPassword,
      newPassword,
    });
    if (error) {
      return res.status(401).json({
        message: error.details[0].message,
        success: false,
      });
    }
    const existingUser = await User.findOne({ _id: userId }).select(
      "+password"
    );
    if (!existingUser) {
      return res.status(401).json({
        message: "User Does not exist",
        success: false,
      });
    }
    const passwordMatch = await bcrypt.compare(
      oldPassword,
      existingUser.password
    );
    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Incorrect password!",
      });
    }
    const hashNewPassword = await bcrypt.hash(newPassword, salt);
    existingUser.password = hashNewPassword;
    await existingUser.save();
    return res.status(200).json({
      success: true,
      message: "new Password saved success",
    });
  } catch (e) {
    console.log(e);
    return res.status(500).json({
      message: "Unkown error occured",
      success: false,
    });
  }
};
const sendForgotPasswordCode = async (req, res) => {
  const { email } = req.body;
  try {
    const existingUser = await User.findOne({ email });
    if (!existingUser) {
      return res.status(401).json({
        success: false,
        message: "user not found",
      });
    }
    const codeValue = Math.floor(100000 + Math.random() * 900000).toString(); // ensures 6 digits

    let info = await transport.sendMail({
      from: process.env.NODE_CODE_SENDINGEMAIL_ADDRESS,
      to: existingUser.email,
      subject: "Reset Your Password - OTP Code",

      html: `
    <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #333;">
      <h2 style="color: #2E86C1;">Password Reset Request</h2>
      <p>Hello <strong>${existingUser.name || "User"}</strong>,</p>
      <p>We received a request to reset your password. Please use the One-Time Password (OTP) below to proceed:</p>
      
      <div style="font-size: 20px; font-weight: bold; color: #2E86C1; margin: 16px 0;">
        OTP Code: ${codeValue}
      </div>

      <p>This code is valid for the next 10 minutes. Do not share it with anyone.</p>

      <p>If you did not request this, please ignore this message or contact our support team.</p>

      <p style="margin-top: 32px;">Thank you,<br/>The ${
        process.env.APP_NAME || "University Students clearance  App"
      } Team</p>
    </div>
  `,
    });

    if (info.accepted[0] === existingUser.email) {
      const hashedValueCode = hmacProcess(
        codeValue,
        process.env.HMAC_VERIFICATION_CODE_SECRET
      );
      existingUser.forgotPasswordCode = hashedValueCode;
      existingUser.forgotPasswordCodeValidation = Date.now();
      await existingUser.save();
      return res.status(200).json({
        success: true,
        data: codeValue,
        message: "Code sent!",
      });
    }
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      success: false,
      message: "unknown error occured",
    });
  }
};
const verifyForgotPasswordCode = async (req, res) => {
  const { email, providedCode, newPassword } = req.body;
  console.log(email, providedCode, newPassword)
  try {
    const codeValue = providedCode.toString();
    const existingUser = await User.findOne({ email }).select(
      "+forgotPasswordCode +forgotPasswordCodeValidation"
    );
    if (!existingUser) {
      return res.status(401).json({
        success: false,
        message: "user not found",
      });
    }
    if (
      !existingUser.forgotPasswordCode ||
      !existingUser.forgotPasswordCodeValidation
    ) {
      return res.status(400).json({
        message: "Wrong code check and try Again",
        success: false,
      });
    }
    if (
      Date.now() - existingUser.forgotPasswordCodeValidation >
      10 * 60 * 1000
    ) {
      return res.status(400).json({
        message: "Verification Code Expired!",
        success: false,
      });
    }
    const hashedCodeValue = hmacProcess(
      codeValue,
      process.env.HMAC_VERIFICATION_CODE_SECRET
    );
    if (hashedCodeValue === existingUser.forgotPasswordCode) {
      const hashpass = await bcrypt.hash(newPassword, salt);
      existingUser.password = hashpass;
      existingUser.forgotPasswordCode = undefined;
      existingUser.forgotPasswordCodeValidation = undefined;
      await existingUser.save();
      return res.status(200).json({
        message: "User Validated success",
        success: true,
      });
    }
  } catch (e) {
    console.log(e);
    return res.status(500).json({
      message: "Unkown error occured",
      success: false,
    });
  }
};
const checkAuth = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Not authenticated" });
    }

    return res.json({
      success: true,
      data: req.user,
      message: "User authenticated",
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
  signUp,
  SignIn,
  signOut,
  sendVerificationCode,
  verifyVerificationCode,
  changePassword,
  verifyForgotPasswordCode,
  sendForgotPasswordCode,
  getAllUsers,
  checkAuth
};
