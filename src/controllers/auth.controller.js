const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");
const emailService = require("../services/email.service");
const tokenBlacklistModel = require("../models/tokenBlacklist.model");

async function userRegisterController(req, res) {
  const { email, password, name } = req.body;

  const isExists = await userModel.findOne({ email });

  if (isExists) {
    return res.status(422).json({
      message: "User already exists with this email",
      status: "failed"
    });
  }

  const user = await userModel.create({
    email,
    password,
    name
  });

  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn: "3d"
  });

  //i am done
  await emailService.sendRegistrationEmail(user.email, user.name);

  res.cookie("token", token);
  return res.status(201).json({
    message: "User created successfully",
    status: "success",
    user: {
      _id: user._id,
      email: user.email,
      name: user.name
    },
    token
  });
}

// User Login - Post /api/auth/login
async function userLoginController(req, res) {
  const { email, password } = req.body;

  const user = await userModel.findOne({ email }).select("+password");

  if (!user) {
    return res.status(404).json({
      message: "User not found with this email",
      status: "failed"
    });
  }

  const isMatch = await user.comparePassword(password);

  if (!isMatch) {
    return res.status(401).json({
      message: "Invalid credentials",
      status: "failed"
    });
  }

  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn: "3d"
  });

  res.cookie("token", token);
  return res.status(200).json({
    message: "User logged in successfully",
    status: "success",
    user: {
      _id: user._id,
      email: user.email,
      name: user.name
    },
    token
  });
}


async function userLogoutController(req, res) {
  const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];

  if(!token){
    return res.status(200).json({ message: "User already Logged Out" });
  }

  res.cookie("token","")
  await tokenBlacklistModel.create({token:token });

  res.status(200).json({ message: "User logged out successfully" });
}

module.exports = {
  userRegisterController,
  userLoginController,
  userLogoutController
};