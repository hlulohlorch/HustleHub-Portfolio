const User = require("../models/userModel.js");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { validationResult } = require("express-validator");
const logger = require("../utils/logger.js");
require("dotenv").config();


//Registering a new user and login
//  Hexagon digital services (2026)
//
//validation and status codes
//Rudman, G (2026)
//
// Register a new user

//own feature 1 login attempt kickback

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MINUTES = 15;
const register = async (req, res) => {
  try {
    // check for validation errors first
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
     // check if everything is there
    const { fullName, email, password, role } = req.body;

    const allowedRoles = ["Client", "Freelancer"];
    const assignedRole = role || "Client";

      if (!allowedRoles.includes(assignedRole)) {
      return res.status(400).json({
       message: "Role must be Client or Freelancer.",
  });
}

    // check if a user with that email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "A user with that email already exists." });
    }

    // hash the password before saving
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // create the new user
    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
      role: assignedRole,
    });

    // return success without exposing the password
    return res.status(201).json({
      message: "User registered successfully.",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "An unexpected error occurred." });
  }
};

// Login an existing user
const login = async (req, res) => {
  try {
    // check for validation errors first
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // find the user by email
    const user = await User.findOne({ email }).select(
    "+password +failedLoginAttempts +lockUntil +tokenVersion"
    );

    if(!user){
      logger.warn("Login failed: unknown email", "AUTH", {email, ip: req.ip});
      return res.status(401).json({message: "Invalid email or password"});
    }

    //an expired lock starts count again
    if(user.lockUntil && user.lockUntil <=new Date()){
      user.failedLoginAttempts = 0;
      user.lockUntil = null;
    }

    // still locked: refuse before even checking the password
      if (user.lockUntil && user.lockUntil > new Date()) {
        const minutesLeft = Math.ceil((user.lockUntil - new Date()) / 60000);
          logger.warn("Login blocked: account locked", "SECURITY", {
          userId: user._id,
          ip: req.ip,
          });
        return res.status(423).json({
        message: `Account temporarily locked after too many failed attempts. Try again in ${minutesLeft} minute(s).`,
      });
      }

      const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
    user.failedLoginAttempts += 1;

      if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
        user.lockUntil = new Date(Date.now() + LOCK_MINUTES * 60 * 1000);
        user.failedLoginAttempts = 0;
        logger.warn("Account locked after repeated failed logins", "SECURITY", {
      userId: user._id,
    ip: req.ip,
    });
    }

    await user.save();
    logger.warn("Login failed: wrong password", "AUTH", { email, ip: req.ip });
      return res.status(401).json({ message: "Invalid email or password." });
      }

      // success: clear any failed-attempt history
      if (user.failedLoginAttempts > 0 || user.lockUntil) {
      user.failedLoginAttempts = 0;
      user.lockUntil = null;
    await user.save();
    }

 // tv = token version, checked by the protect middleware (feature 2)
      const token = jwt.sign(
      { id: user._id, role: user.role, tv: user.tokenVersion },
        process.env.JWT_SECRET,
        { expiresIn: "24h" }
        );

        logger.info("Login successful", "AUTH", {
        userId: user._id,
        role: user.role,
      ip: req.ip,
      });

      return res.status(200).json({
      message: "Login successful.",
          token,
          user: {
          id: user._id,
            fullName: user.fullName,
            email: user.email,
            role: user.role,
            },
            });
        } catch (error) {
        logger.error(`${req.method} ${req.originalUrl} failed`, "AUTH", error);
        return res.status(500).json({ message: "An unexpected error occurred." });
      }
      };

// Get current logged in user (protected route)
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({ message: "An unexpected error occurred." });
  }
};

// Logout and revoke the current session (security feature 2)
const logout = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $inc: { tokenVersion: 1 } }
    );

    if (!user) {
      return res.status(401).json({
        message: "User session is no longer valid.",
      });
    }

    logger.info("User logged out and session revoked", "AUTH", {
      userId: req.user.id,
      ip: req.ip,
    });

    return res.status(200).json({
      message: "Logged out successfully.",
    });
  } catch (error) {
    logger.error("Logout failed", "AUTH", error);

    return res.status(500).json({
      message: "An unexpected error occurred.",
    });
  }
};

module.exports = { register, login, getMe, logout };


//Glynn Rudman., 2026. insy7314-libray. [source code] Available at: https://github.com/rudderz243/insy7314-library


// Hexagon Digital Services., 2026.  Build a Library Management System using MERN Stack | Complete MERN Stack Project [video online] Available at:
//https://youtu.be/EOvfie65G_E?si=6jqssVhwVnBcLY9G

