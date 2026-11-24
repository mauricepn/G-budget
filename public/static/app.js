// ============================================================================
// PUBLIC/STATIC/APP.JS — COMPLETE TRANSACTION & AUTH CONTROLLER (PART 1 OF 3)
// ============================================================================
// PURPOSE OF THIS FILE:
// Acts as the central controller for Dashboard.html, IncomeDetails.html, and
// expenseDetails.html. It connects user clicks (Save, Edit, Delete, Logout)
// to your backend API (storage.js), math calculations (mathUtils.js), and
// screen updates (ui.js).
// ============================================================================

// 1. Import centralized DOM element references (buttons, inputs, containers)
import { domSelectors } from "./js/selectors.js";

// 2. Import backend API functions that talk to your Express/MongoDB routes
import {
  createTransaction,
  fetchTransactions,
  deleteTransaction,
  updateTransaction,
} from "./js/storage.js";

// 3. Import pure financial math helper that calculates income, expense, & balance
import { calculateTotals } from "./js/mathUtils.js";

// 4. Import UI functions that paint numbers, transaction cards, and modals
import {
  renderSummaryTotals,
  renderAllTransactions,
  toggleEditModal,
  initHeaderGreetingAndClock,
} from "./js/ui.js";

// Destructure every DOM element we need from selectors.js.
// Note: If an element does not exist on the current HTML page (for example,
// incomeAmount does not exist on Dashboard.html), its variable simply holds null.
const {
  btnLogout,
  incomeAmount,
  incomeSource,
  incomeDate,
  incomeTime,
  btnSaveIncome,
  expenseAmount,
  expenseSource,
  expenseDate,
  expenseTime,
  btnSaveExpense,
  cardTransaction,
  editOverlay,
  btnModalEdit,
  btnModalDelete,
  btnModalCancel,
} = domSelectors;

// ============================================================================
// SECTION 1: ROUTE GUARD — PROTECT PAGES FROM UNAUTHENTICATED VISITORS
// ============================================================================
// Read the JWT token saved during login (index.html).
const token = localStorage.getItem("token");

// If no token exists in localStorage, immediately bounce the user back to login
// before any page data or API calls can run.
if (!token) {
  window.location.href = "/index.html";
}

// ============================================================================
// SECTION 1: ROUTE GUARD & BACK-BUTTON PROTECTION (DEFEATS BROWSER CACHE)
// ============================================================================
// Helper that checks if a valid JWT token exists in localStorage.
// Uses location.replace() instead of location.href so Dashboard.html is
// overwritten in browser history and cannot be reached via the Back button.
const verifyAuth = () => {
  const currentToken = localStorage.getItem("token");
  if (!currentToken) {
    window.location.replace("/index.html");
  }
};

// 1. Run immediately when the page first loads
verifyAuth();

// 2. Also run on "pageshow" — this fires even when the user presses Chrome's
//    Back button and Chrome tries to restore a cached snapshot (bfcache).
window.addEventListener("pageshow", () => {
  verifyAuth();
});

// ============================================================================
// SECTION 2: LOGOUT HANDLER — INVALIDATES JWT ON SERVER & WIPES HISTORY
// ============================================================================
if (btnLogout) {
  btnLogout.addEventListener("click", async () => {
    try {
      const currentToken = localStorage.getItem("token");

      // 1. Tell Express (/users/logout) to delete this active JWT from MongoDB
      const response = await fetch("/users/logout", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${currentToken}`,
        },
      });

      const data = await response.json();
      console.log("Logout response:", response.status, data);

      if (!response.ok && response.status !== 401) {
        alert(data.error || "Could not log out. Please try again.");
        return;
      }

      // 2. Clear saved token and user data from browser localStorage
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      // 3. Replace current page in browser history so Back button cannot return here
      window.location.replace("/index.html");
    } catch (e) {
      console.log(e.message);
      alert("Network error while logging out.");
    }
  });
}

// ============================================================================
// SECTION 3: IN-MEMORY STATE VARIABLES
// ============================================================================
// Holds the live list of transactions fetched from MongoDB for the logged-in user.
// Every time we add, edit, or delete, we update this array and re-render the UI.
let transactions = [];

// Stores the MongoDB "_id" string of whichever transaction card the user clicked
// to open the Edit/Delete popup modal. Reset to null when modal closes.
let selectedTransactionId = null;

// Stores the MongoDB "_id" string when the user is actively editing an item
// inside the HTML form:
// - When null: clicking Save creates a NEW document (POST /transactions)
// - When set:  clicking Save updates the EXISTING document (PATCH /transactions/:id)
let editingTransactionId = null;

// ============================================================================
// SECTION 4: UI & FORM HELPER FUNCTIONS (PART 2 OF 3)
// ============================================================================

// Recalculates total income, total expense, and balance from "transactions",
// then updates both the top summary numbers and the transaction card list.
const updateUI = () => {
  const totals = calculateTotals(transactions);
  console.log("Calculated totals:", totals);

  renderSummaryTotals(totals);
  renderAllTransactions(transactions);
};

// Returns the exact 4 input elements belonging to either "income" or "expense"
// so our unified save and edit functions never duplicate DOM logic.
const getFormElements = (type) => {
  if (type === "income") {
    return {
      amountInput: incomeAmount,
      sourceInput: incomeSource,
      dateInput: incomeDate,
      timeInput: incomeTime,
    };
  }

  return {
    amountInput: expenseAmount,
    sourceInput: expenseSource,
    dateInput: expenseDate,
    timeInput: expenseTime,
  };
};

// Loads an existing transaction's values into the HTML form so the user can
// modify any field (amount, source, date, or time) and click "Save Changes".
const populateFormForEdit = (tx) => {
  const { amountInput, sourceInput, dateInput, timeInput } = getFormElements(
    tx.type,
  );
  const saveBtn = tx.type === "income" ? btnSaveIncome : btnSaveExpense;

  // Safety guard: exit if those form inputs do not exist on the current page
  if (!amountInput || !sourceInput || !dateInput || !timeInput) return;

  // 1. Copy the transaction's saved MongoDB values into the 4 form fields
  amountInput.value = tx.amount;
  sourceInput.value = tx.details;
  dateInput.value = tx.dateTrans;
  timeInput.value = tx.timeTrans;

  // 2. Turn on Edit Mode by storing the MongoDB "_id" being edited
  editingTransactionId = tx._id;

  // 3. Change the button text so the user visually sees they are saving edits
  if (saveBtn) {
    saveBtn.textContent = "Save Changes";
  }

  // 4. Scroll smoothly up to the form and place the cursor inside amountInput
  window.scrollTo({ top: 0, behavior: "smooth" });
  amountInput.focus();

  console.log("Form pre-filled for editing ID:", editingTransactionId);
};

// ============================================================================
// SECTION 5: UNIFIED SAVE HANDLER (HANDLES BOTH CREATE & EDIT FOR BOTH FORMS)
// ============================================================================
const handleSaveTransaction = async (e, type) => {
  // Prevent default HTML form/button reload behavior
  e.preventDefault();

  // Grab the 4 inputs and Save button matching "income" or "expense"
  const { amountInput, sourceInput, dateInput, timeInput } =
    getFormElements(type);
  const saveBtn = type === "income" ? btnSaveIncome : btnSaveExpense;
  const inputs = [amountInput, sourceInput, dateInput, timeInput];

  // Step 1: Clear any red validation backgrounds from a previous failed attempt
  inputs.forEach((input) => (input.style.backgroundColor = ""));

  // Step 2 (Validation A): Block submission if any input is empty
  const emptyInput = inputs.find((input) => input.value.trim() === "");
  if (emptyInput) {
    alert("Please fill the entire form!");
    inputs.forEach((input) => (input.style.backgroundColor = "#f7d9df"));
    emptyInput.focus();
    return;
  }

  // Step 3 (Validation B): Convert amount to a number and reject <= 0 or NaN
  const amount = +amountInput.value;
  if (isNaN(amount) || amount <= 0) {
    alert(
      `${type === "income" ? "Income" : "Expense"} cannot be <= 0 or a Letter!`,
    );
    amountInput.style.backgroundColor = "#f7d9df";
    amountInput.focus();
    return;
  }

  // Step 4 (Validation C — Expenses Only): Overdraft protection
  // Prevent spending more money than the user's available balance.
  if (type === "expense") {
    const { balance } = calculateTotals(transactions);
    let availableBalance = balance;

    // If we are EDITING an existing expense, add its previous amount back into
    // availableBalance first because the old amount is being replaced, not added.
    if (editingTransactionId) {
      const oldTx = transactions.find((tx) => tx._id === editingTransactionId);
      if (oldTx) availableBalance += Number(oldTx.amount);
    }

    if (amount > availableBalance) {
      alert(
        `Insufficient funds! Your available balance is $${availableBalance.toFixed(2)}.`,
      );
      amountInput.style.backgroundColor = "#f7d9df";
      amountInput.focus();
      return;
    }
  }

  // Step 5: Build the clean object matching your Mongoose Transaction schema
  const transactionPayload = {
    amount,
    details: sourceInput.value.trim().toUpperCase(),
    dateTrans: dateInput.value,
    timeTrans: timeInput.value,
    type,
  };

  // BRANCH A: EDIT MODE (editingTransactionId is set -> send PATCH request)
  if (editingTransactionId) {
    console.log(
      "Sending PATCH update:",
      editingTransactionId,
      transactionPayload,
    );

    // Send updated fields to MongoDB via storage.js
    const updatedTx = await updateTransaction(
      editingTransactionId,
      transactionPayload,
    );
    if (!updatedTx) {
      alert("Could not save changes. Check the console for details.");
      return;
    }

    // Replace the old object inside our in-memory array with the updated Mongo doc
    transactions = transactions.map((tx) =>
      tx._id === editingTransactionId ? updatedTx : tx,
    );

    // Exit Edit Mode, restore original button text, clear inputs, & refresh screen
    editingTransactionId = null;
    if (saveBtn) {
      saveBtn.textContent = type === "income" ? "Save Income" : "Save Expense";
    }
    inputs.forEach((input) => (input.value = ""));
    updateUI();
    return;
  }

  // BRANCH B: CREATE MODE (editingTransactionId is null -> send POST request)
  console.log(`Sending new ${type} to backend:`, transactionPayload);

  // Send new transaction to MongoDB via storage.js
  const savedTransaction = await createTransaction(transactionPayload);
  if (!savedTransaction) {
    alert(`Could not save ${type}. Check the console for details.`);
    return;
  }

  // Add the newly saved MongoDB document to the top of our local array,
  // clear the form inputs, and immediately refresh the totals + card list
  transactions.unshift(savedTransaction);
  inputs.forEach((input) => (input.value = ""));
  updateUI();
};

// Attach both Save buttons (whichever exists on the current page) to our unified handler
if (btnSaveIncome) {
  btnSaveIncome.addEventListener("click", (e) =>
    handleSaveTransaction(e, "income"),
  );
}
if (btnSaveExpense) {
  btnSaveExpense.addEventListener("click", (e) =>
    handleSaveTransaction(e, "expense"),
  );
}

// ============================================================================
// SECTION 6: WHOLE-CARD CLICK LISTENER (EVENT DELEGATION) (PART 3 OF 3)
// ============================================================================
// Instead of attaching click listeners to every card one by one, we attach ONE
// listener to the parent container (#recent-activity-container).
if (cardTransaction) {
  cardTransaction.addEventListener("click", (e) => {
    // e.target.closest(".transaction-card") climbs up from whichever inner element
    // was tapped (source text, date, amount, or edit icon) to find the parent card.
    const clickedCard = e.target.closest(".transaction-card");

    // If the user clicked empty space or the "Recent activity" title, ignore it
    if (!clickedCard) return;

    // Read the MongoDB "_id" stored in data-id="..." when renderUi() created the card
    selectedTransactionId = clickedCard.dataset.id;
    console.log(
      "Whole card clicked! Selected transaction ID:",
      selectedTransactionId,
    );

    // Pop open the Edit / Delete overlay modal
    toggleEditModal(true);
  });
}

// ============================================================================
// SECTION 7: POPUP MODAL ACTIONS (EDIT IN FORM, DELETE, & CANCEL)
// ============================================================================

// A. EDIT BUTTON: Close modal and load the selected transaction into the HTML form
if (btnModalEdit) {
  btnModalEdit.addEventListener("click", () => {
    if (!selectedTransactionId) return;

    // Find the full transaction object in memory using its MongoDB "_id"
    const currentTx = transactions.find(
      (tx) => tx._id === selectedTransactionId,
    );
    if (!currentTx) return;

    // Close the popup modal immediately
    toggleEditModal(false);

    // Check if the input form exists on the current page:
    // - On Dashboard.html, there is no input form, so we save the ID in
    //   sessionStorage and redirect to IncomeDetails.html or expenseDetails.html,
    //   where init() will automatically load it into the form!
    const { amountInput } = getFormElements(currentTx.type);
    if (!amountInput) {
      sessionStorage.setItem("pendingEditId", currentTx._id);
      window.location.href =
        currentTx.type === "income"
          ? "/IncomeDetails.html"
          : "/expenseDetails.html";
      return;
    }

    // - On IncomeDetails.html or expenseDetails.html, pre-fill the form right here
    populateFormForEdit(currentTx);
    selectedTransactionId = null;
  });
}

// B. DELETE BUTTON: Confirm with user, delete from MongoDB, and refresh UI
if (btnModalDelete) {
  btnModalDelete.addEventListener("click", async () => {
    if (!selectedTransactionId) return;

    // Ask for confirmation before permanently removing the record from MongoDB
    const confirmed = confirm(
      "Are you sure you want to delete this transaction?",
    );
    if (!confirmed) return;

    console.log("Sending DELETE request for ID:", selectedTransactionId);

    // Send DELETE request to /transactions/:id via storage.js
    const deletedTx = await deleteTransaction(selectedTransactionId);
    if (!deletedTx) {
      alert("Could not delete transaction. Check the console for details.");
      return;
    }

    // Remove the deleted document from our in-memory array using MongoDB "_id"
    transactions = transactions.filter(
      (tx) => tx._id !== selectedTransactionId,
    );

    // Reset selection, close modal, and immediately update totals + cards
    selectedTransactionId = null;
    toggleEditModal(false);
    updateUI();
  });
}

// C. CANCEL BUTTON & BACKDROP TAP: Close modal without making any changes
if (btnModalCancel) {
  btnModalCancel.addEventListener("click", () => {
    selectedTransactionId = null;
    toggleEditModal(false);
  });
}

if (editOverlay) {
  editOverlay.addEventListener("click", (e) => {
    // Only close if the user tapped the dark backdrop itself, not the white modal box
    if (e.target === editOverlay) {
      selectedTransactionId = null;
      toggleEditModal(false);
    }
  });
}

// ============================================================================
// SECTION 8: INITIALIZE ON PAGE LOAD (FETCHES SAVED TRANSACTIONS FROM MONGODB)
// ============================================================================
// Runs automatically every time Dashboard.html, IncomeDetails.html, or
// expenseDetails.html opens or refreshes so saved data is always displayed.
const init = async () => {
  // 1. Fetch all saved transactions for the logged-in user from GET /transactions
  transactions = await fetchTransactions();
  console.log("Loaded transactions into state:", transactions);

  // 2. Calculate totals and paint all transaction cards onto the screen
  updateUI();

  // dynamically greet user by their name, change date and time
  initHeaderGreetingAndClock();

  // 3. Check if the user clicked "Edit transaction" on Dashboard.html and was
  //    redirected here—if so, load that transaction straight into the form!
  const pendingEditId = sessionStorage.getItem("pendingEditId");
  if (pendingEditId) {
    sessionStorage.removeItem("pendingEditId");
    const txToEdit = transactions.find((tx) => tx._id === pendingEditId);
    if (txToEdit) {
      populateFormForEdit(txToEdit);
    }
  }
};

// Execute init() immediately when this ES module finishes loading
init();
