const express = require("express");
const Transaction = require("../Models/transaction");
const auth = require("../Middleware/auth");

const router = new express.Router();

// ==========================================
// 1. CREATE TRANSACTION (POST /transactions)
// ==========================================
router.post("/transactions", auth, async (req, res) => {
  // Merge request body fields with req.user._id from auth middleware
  const transaction = new Transaction({
    ...req.body,
    owner: req.user._id,
  });

  try {
    await transaction.save();
    res.status(201).send(transaction);
  } catch (e) {
    console.log(e.message);
    res.status(400).send({ error: e.message });
  }
});

// ==========================================
// 2. GET ALL USER TRANSACTIONS (GET /transactions)
// ==========================================
router.get("/transactions", auth, async (req, res) => {
  try {
    // Only fetch transactions belonging to the logged-in user, newest first
    const transactions = await Transaction.find({ owner: req.user._id }).sort({
      createdAt: -1,
    });
    res.send(transactions);
  } catch (e) {
    console.log(e.message);
    res.status(500).send({ error: "Failed to fetch transactions." });
  }
});

// ==========================================
// 3. UPDATE TRANSACTION (PATCH /transactions/:id)
// ==========================================
router.patch("/transactions/:id", auth, async (req, res) => {
  const updates = Object.keys(req.body);
  const allowedUpdates = [
    "type",
    "amount",
    "details",
    "dateTrans",
    "timeTrans",
  ];
  const isValidOperation = updates.every((field) =>
    allowedUpdates.includes(field),
  );

  if (!isValidOperation) {
    return res.status(400).send({ error: "Invalid update fields." });
  }

  try {
    // Find by BOTH transaction _id and owner so users cannot edit someone else's data
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!transaction) {
      return res.status(404).send({ error: "Transaction not found." });
    }

    // Apply each updated field and run Mongoose schema validators
    updates.forEach((field) => (transaction[field] = req.body[field]));
    await transaction.save();

    res.send(transaction);
  } catch (e) {
    console.log(e.message);
    res.status(400).send({ error: e.message });
  }
});

// ==========================================
// 4. DELETE TRANSACTION (DELETE /transactions/:id)
// ==========================================
router.delete("/transactions/:id", auth, async (req, res) => {
  try {
    // Delete only if both _id and owner match the authenticated user
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!transaction) {
      return res.status(404).send({ error: "Transaction not found." });
    }

    res.send(transaction);
  } catch (e) {
    console.log(e.message);
    res.status(500).send({ error: "Failed to delete transaction." });
  }
});

module.exports = router;
