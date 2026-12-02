//Mongoose and mongoDB connection
//  Hexagon digital services (2026)
//Rudman, G (2026)



// mongoose is a library we use to handle connections
const mongoose = require("mongoose");
// dotenv allows us to call in sensitive information from a .env file, rather than hard-coding it
require("dotenv").config();

// here we create a database object
const database = {
  // that includes a start method
  start: async () => {
    try {
      // here we get the connection string out of the .env file
      const connString = process.env.CONN_STRING;
       // tell mongoose to try and connect using it
      await mongoose.connect(connString);
      // if it connection succeeds, we print an appropriate message
      console.log("HustleHub database connected successfully");
    } catch (error) {
      // otherwise, if the connection fails (lets say they forgot their connection string, or there is a network error), we print an error out
      console.log("Cannot connect to database: " + error);
      // and exit the application 
      process.exit(1);
    }
  },
};
// export all the methods to make them "public"
module.exports = database;



//Glynn Rudman., 2026. insy7314-libray. [source code] Available at: https://github.com/rudderz243/insy7314-library


// Hexagon Digital Services., 2026.  Build a Library Management System using MERN Stack | Complete MERN Stack Project [video online] Available at:
//https://youtu.be/EOvfie65G_E?si=6jqssVhwVnBcLY9G

