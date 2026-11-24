const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    // Distinguishes whether money came in ("income") or went out ("expense")
    type: {
      type: String,
      required: true,
      enum: ["income", "expense"],
      lowercase: true,
      trim: true,
    },
    // Dollar amount of the transaction
    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },
    // Where the money came from or went (e.g., "Salary", "Groceries")
    details: {
      type: String,
      required: true,
      trim: true,
      set: (value) => {
        if (!value) return value;
        const clean = value.trim();
        return clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase();
      },
    },
    // Date string from <input type="date"> (e.g., "2026-11-20")
    dateTrans: {
      type: String,
      required: true,
      trim: true,
    },
    // Time string from <input type="time"> (e.g., "14:30")
    timeTrans: {
      type: String,
      required: true,
      trim: true,
    },
    // Links this transaction to the specific User who created it
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
  },
  {
    // Automatically adds createdAt and updatedAt timestamps
    timestamps: true,
  },
);

const Transaction = mongoose.model("Transaction", transactionSchema);
module.exports = Transaction;
