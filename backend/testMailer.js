require("dotenv").config();
require("dns").setServers(["8.8.8.8"]);

const env = require("./src/config/env");
const transporter = require("./src/config/mailer");

transporter.verify((error, success) => {
  if (error) {
    console.log("SMTP Connection Failed:", error.message);
  } else {
    console.log("SMTP Server is ready!");
  }
});