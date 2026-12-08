const express = require("express");
const router = express.Router();

const { userRegisterController, userLoginController, userLogoutController } = require("../controllers/auth.controller");

// - /api/auth/register
router.post("/register", userRegisterController);

// - /api/auth/login
router.post("/login", userLoginController);

// - /api/auth/logout
router.post("/logout", userLogoutController);

module.exports = router;