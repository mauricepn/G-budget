const mongoose = require("mongoose");

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("db connected succesfully");
  })
  .catch((error) => console.log({ error: "db conection error", error }));
