export const domSelectors = {
  // Auth forms & inputs (index.html & createAccount.html)
  loginForm: document.querySelector("#login-form"),
  loginEmail: document.querySelector("#username"), // Note: ID in index.html is "username"
  loginPassword: document.querySelector("#password"),
  btnLogout: document.querySelector(".btn-logout"),

  registerForm: document.querySelector("#register-form"),
  regName: document.querySelector("#reg-name"),
  regEmail: document.querySelector("#reg-email"),
  regPassword: document.querySelector("#reg-password"),
  regConfirmPassword: document.querySelector("#reg-confirm-password"),

  // Dashboard & transaction selectors (existing)
  amountLeft: document.querySelector(".row-amount-left"),
  rowTotalExpense: document.querySelector(".row-expense-amount"),
  rowTotalIncome: document.querySelector(".row-income-amount"),

  cardTransaction: document.querySelector("#recent-activity-container"),
  incomeContainer: document.querySelector(".income-container"),
  expenseContainer: document.querySelector(".expense-container"),
  btnIncomeCard: document.querySelector("#card-income"),
  btnExpenseCard: document.querySelector("#card-expenses"),

  incomeAmount: document.querySelector("#income-amount"),
  incomeSource: document.querySelector("#income-source-input"),
  incomeDate: document.querySelector("#income-date"),
  incomeTime: document.querySelector("#income-time"),
  btnSaveIncome: document.querySelector("#save-income"),
  incomeTotal: document.querySelector(".row-amount"),

  // expenses
  expenseAmount: document.querySelector("#expense-amount"),
  expenseSource: document.querySelector("#expense-source"),
  expenseDate: document.querySelector("#expense-date"),
  expenseTime: document.querySelector("#expense-time"),
  btnSaveExpense: document.querySelector("#save-expense"),
  expenseTotal: document.querySelector(".row-amount"),

  transactionSource: document.querySelector(".income-source-details"),
  transactionDate: document.querySelector(".transaction-date"),
  transactionTime: document.querySelector(".transaction-time"),
  transactionAmount: document.querySelector(".transaction-amount"),

  editOverlay: document.querySelector("#edit-overlay"),
  btnModalEdit: document.querySelector("#btn-modal-edit"),
  btnModalDelete: document.querySelector("#btn-modal-delete"),
  btnModalCancel: document.querySelector("#btn-modal-cancel"),

  // Dashboard header greeting, date, and live clock (Dashboard.html lines 15-17)
  greetingText: document.querySelector(".great-user"),
  currentDateText: document.querySelector("#current-date"),
  currentTimeText: document.querySelector("#current-time"),
};
