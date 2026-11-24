const mongoose = require("mongoose");
const validator = require("validator");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Transaction = require("../Models/transaction");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      uppercase: true,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      validate(value) {
        if (!validator.isEmail(value)) {
          throw new Error(
            "Email format is invalid! Check the email and try again.",
          );
        }
      },
    },
    password: {
      type: String,
      required: true,
      minlength: 7,
      trim: true,
    },
    tokens: [{ token: { type: String, required: true } }],
  },
  { timestamps: true },
);

/// this will help monggose to figure out how these two things are realted (user, transactions)
/// it will also help us to find users tasks or tasks finding who created it
userSchema.virtual("transaction", {
  ref: "Transaction",
  localField: "_id",
  foreignField: "owner",
});
// 1. delete the sensitive info  before sending data back to the user
userSchema.methods.toJSON = function () {
  const user = this;
  const userObject = user.toObject();

  delete userObject.password;
  delete userObject.tokens;

  return userObject;
};
// generate auth tokjen for a specific user instance
userSchema.methods.generateAuth = async function () {
  const user = this;
  const token = jwt.sign({ _id: user._id.toString() }, process.env.JWT_SECRET);

  // making sure the generated token is saved to the db
  user.tokens = user.tokens.concat({ token });
  await user.save();

  return token;
};

// compare entered login with already saved, if match then the user will login succesfully
userSchema.statics.findByCredentials = async (email, password) => {
  const user = await User.findOne({ email });
  if (!user) {
    throw new Error("Unable to login!");
  }
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error("Unable to login!");
  }
  return user;
};

// // hash the passord before it is saved in db
userSchema.pre("save", async function () {
  const user = this;

  if (user.isModified("password")) {
    user.password = await bcrypt.hash(user.password, 8);
  }
});

// delete middleware( for exapmle when a user deleted their profile, everything related to them should also be wipped out)
userSchema.pre(
  "deleteOne",
  { document: true, query: false },
  async function () {
    const user = this;
    await Transaction.deleteMany({ owner: user._id });
  },
);

const User = mongoose.model("User", userSchema);

module.exports = User;
