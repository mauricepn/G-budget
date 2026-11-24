// ============================================================================
// UI.JS — EXACT PORT OF YOUR REF.JS UI RENDERING (PRESERVES FULL PAGE HTML)
// ============================================================================

import { domSelectors } from "./selectors.js";

const {
  amountLeft,
  rowTotalExpense,
  rowTotalIncome,
  cardTransaction,
  incomeContainer,
  expenseContainer,
  incomeTotal,
  expenseTotal,
  editOverlay,
  greetingText,
  currentDateText,
  currentTimeText,
} = domSelectors;

// ============================================================================
// 1. FORMAT CURRENCY (e.g., 1000 -> "1,000.00")
// ============================================================================
export const formatAmount = (amount) => {
  const safeNumber = Number(amount) || 0;
  return safeNumber.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

// ============================================================================
// 2. RENDER SUMMARY TOTALS (Dashboard, IncomeDetails & expenseDetails)
// ============================================================================
export const renderSummaryTotals = ({ totalIncome, totalExpense, balance }) => {
  // Dashboard.html top summary cards
  if (rowTotalIncome) {
    rowTotalIncome.textContent = `$${formatAmount(totalIncome)}`;
  }
  if (rowTotalExpense) {
    rowTotalExpense.textContent = `$${formatAmount(totalExpense)}`;
  }
  if (amountLeft) {
    amountLeft.textContent = `$${formatAmount(balance)}`;
  }

  // IncomeDetails.html top total card (only runs when on IncomeDetails.html)
  if (incomeContainer && incomeTotal) {
    incomeTotal.textContent = `$${formatAmount(totalIncome)}`;
  }

  // expenseDetails.html top total card (only runs when on expenseDetails.html)
  if (expenseContainer && expenseTotal) {
    expenseTotal.textContent = `$${formatAmount(totalExpense)}`;
  }
};

// ============================================================================
// 3. RENDER SINGLE TRANSACTION CARD (Exact markup from your ref.js renderUi)
// ============================================================================
export const renderUi = (trans) => {
  const symbol = trans.type === "income" ? "+" : "-";

  // Exact HTML structure & CSS classes from your scratch_ref/ref.js
  const html = `<div class="transaction-card" data-id="${trans._id}">
    <div class="transaction-card-left">
      <p class="transaction-source">${trans.details}</p>
      <div class="transaction-date-time">
        <span class="transaction-date">${trans.dateTrans}</span>
        <span>|</span>
        <span class="transaction-time">${trans.timeTrans}</span>
      </div>
    </div>
    <div class="transaction-right">
      <span class="transaction-amount">${symbol}$${formatAmount(trans.amount)}</span>
      <img
        class="edit-icon"
        src="/static/icons/edit-icon.svg"
        alt="edit icon"
      />
    </div>
  </div>`;

  // Always insert into #recent-activity-container (cardTransaction)
  if (cardTransaction) {
    cardTransaction.insertAdjacentHTML("beforeend", html);
  }
};

// ============================================================================
// 4. RENDER ALL TRANSACTIONS FOR THE CURRENT PAGE (Exact ref.js logic)
// ============================================================================
export const renderAllTransactions = (transactions) => {
  // Remove ONLY existing transaction cards so the "Recent activity" heading stays intact
  if (cardTransaction) {
    cardTransaction
      .querySelectorAll(".transaction-card")
      .forEach((card) => card.remove());
  }

  transactions.forEach((trans) => {
    if (incomeContainer && trans.type === "income") {
      // On IncomeDetails.html -> render only income cards into #recent-activity-container
      renderUi(trans);
    } else if (expenseContainer && trans.type === "expense") {
      // On expenseDetails.html -> render only expense cards into #recent-activity-container
      renderUi(trans);
    } else if (cardTransaction && !incomeContainer && !expenseContainer) {
      // On Dashboard.html -> render both income and expense cards into #recent-activity-container
      renderUi(trans);
    }
  });
};

// ============================================================================
// TOGGLE EDIT / DELETE MODAL OVERLAY
// Purpose: Shows or hides the popup modal (#edit-overlay) cleanly using CSS classes.
// Parameter:
//   - isOpen (Boolean):
//       * true  -> removes the ".hidden" class so the modal appears on screen.
//       * false -> adds the ".hidden" class so the modal disappears.
// ============================================================================
export const toggleEditModal = (isOpen) => {
  // Guard check: if a page does not contain #edit-overlay, exit safely without crashing.
  if (!editOverlay) return;

  // classList.toggle(className, force):
  // When force is false (isOpen === true), it removes "hidden".
  // When force is true (isOpen === false), it adds "hidden".
  editOverlay.classList.toggle("hidden", !isOpen);
};

// Add greetingText, currentDateText, and currentTimeText to your destructuring at the top of ui.js:
// const { ..., greetingText, currentDateText, currentTimeText } = domSelectors;

// ============================================================================
// 6. DYNAMIC USER GREETING & LIVE DATE / CLOCK (Dashboard.html)
// ============================================================================
export const initHeaderGreetingAndClock = () => {
  // 1. Read the logged-in user object saved in localStorage during login/signup
  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  // Extract first name and capitalize the first letter cleanly (e.g., "alex" -> "Alex")
  const rawFirstName = user?.name ? user.name.trim().split(" ")[0] : "User";
  const firstName =
    rawFirstName.charAt(0).toUpperCase() + rawFirstName.slice(1).toLowerCase();

  // 2. Updates greeting, weekday/date, and live clock
  const updateDateTime = () => {
    const now = new Date();
    const hour = now.getHours();

    // Pick time-of-day greeting based on current hour (0-23)
    let timeOfDay = "Good evening";
    if (hour < 12) {
      timeOfDay = "Good morning";
    } else if (hour < 18) {
      timeOfDay = "Good afternoon";
    }

    // Preserve your <b> tag styling around the user's name (Dashboard.html line 15)
    if (greetingText) {
      greetingText.innerHTML = `${timeOfDay} <b>${firstName}</b>`;
    }

    // Format date to match your design: "Tuesday 11/24/2026"
    if (currentDateText) {
      const weekday = now.toLocaleDateString("en-US", { weekday: "long" });
      const month = String(now.getMonth() + 1).padStart(2, "0");
      const day = String(now.getDate()).padStart(2, "0");
      const year = now.getFullYear();

      currentDateText.textContent = `${weekday} ${month}/${day}/${year}`;
    }

    // Format live clock to match your design: "3:37 AM"
    if (currentTimeText) {
      currentTimeText.textContent = now.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
    }
  };

  // Run immediately on load so there is zero delay, then refresh every second
  updateDateTime();
  setInterval(updateDateTime, 1000);
};
