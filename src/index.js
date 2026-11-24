const express = require("express");
const path = require("path");
const userRouter = require("./routers/user");
const transactionRouter = require("./routers/transaction");
const auth = require("./Middleware/auth");
require("dotenv").config();
require("./db/mongoose");

const port = process.env.PORT || 3000;

const app = express();
const publicDir = path.join(__dirname, "../public");

// // this middleware is used to general request like preventing any request when site in maintenance (make sure you do not call next()), or it can be done to prevent certain options
// app.use((req, res, next) => {
//   if (req.method === "GET") {
//     res
//       .status(503)
//       .send("Website is under maintenance, please come back later!");
//   }
// });
app.use(express.static(publicDir));
app.use(express.json());
app.use(userRouter);
app.use(transactionRouter);

app.listen(port, () => {
  console.log("connected to port " + port);
});
