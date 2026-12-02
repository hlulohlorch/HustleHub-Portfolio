const mongoose = require("mongoose");

// Define the structure and validation rules for a User
const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["Client", "Freelancer", "Admin"],
      default: "Client",
    },
        failedLoginAttempts: { 
          type: Number,
           default: 0,
            select: false
           },
    lockUntil: {
       type: Date, 
       default: null,
        select: false 
      },
    tokenVersion: {
       type: Number, 
       default: 0, 
       select: false 
      },
  },
  {
        // Automatically adds createdAt and updatedAt fields
    timestamps: true,
  }
);
// Create the User model from the schema
const User = mongoose.model("User", userSchema);

module.exports = User;



//Glynn Rudman., 2026. insy7314-libray. [source code] Available at: https://github.com/rudderz243/insy7314-library


// Hexagon Digital Services., 2026.  Build a Library Management System using MERN Stack | Complete MERN Stack Project [video online] Available at:
//https://youtu.be/EOvfie65G_E?si=6jqssVhwVnBcLY9G

//Mongoose (n.d.) *Tutorial: Mongoose Get Started*. Available at: https://www.mongodb.com/docs/manual/tutorial/get-started-with-mongoose/ (Accessed: 12 October 2026).
