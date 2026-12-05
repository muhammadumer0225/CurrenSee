
const swaggerJsdoc = require("swagger-jsdoc");
const path = require("path");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "CurrenSee API",
      version: "1.0.0",
      description: "API documentation for the CurrenSee currency platform",
    },
    servers: [
      {
        url: "http://localhost:5000/api/v1",
        description: "Local development server",
      },
    ],
  },
apis: [
  path.join(__dirname, "../routes/v1/*.js").replace(/\\/g, "/"),
],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
