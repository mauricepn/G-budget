// ============================================================================
// MATHUTILS.JS — PURE FINANCIAL CALCULATIONS (NO DOM OR FETCH CODE)
// ============================================================================

// Loops through all transactions from MongoDB and computes:
// 1. totalIncome  (sum of all "income" transactions)
// 2. totalExpense (sum of all "expense" transactions)
// 3. balance      (totalIncome - totalExpense)
export const calculateTotals = (transactions) => {
  let totalIncome = 0;
  let totalExpense = 0;

  transactions.forEach((tx) => {
    // Convert amount to a safe number in case it arrive as a tring
    const value = Number(tx.amount) || 0;

    if (tx.type === "income") {
      totalIncome += value;
    } else if (tx.type === "expense") {
      totalExpense += value;
    }
  });

  const balance = totalIncome - totalExpense;
  return { totalIncome, totalExpense, balance };
};
