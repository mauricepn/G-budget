// ============================================================================
// STORAGE.JS — STEP 1: TOKEN HELPER & CREATE TRANSACTION (POST /transactions)
// ============================================================================

// Reads the saved JWT authentication token from the browser's localStorage.
// Every protected backend route (using your "auth" middleware) requires this token.
export const getToken = () => {
  return localStorage.getItem("token");
};
// Sends a new transaction object (income or expense) to your Express backend
// so Mongoose can validate it, attach req.user._id as owner, and save it to MongoDB.
export const createTransaction = async (transactionData) => {
  try {
    // 1. Retrieve the logged-in user's JWT token
    const token = getToken();

    // 2. Make an HTTP POST request to your working /transactions endpoint
    const response = await fetch("/transactions", {
      method: "POST",
      headers: {
        // Tell Express that the request body is formatted as JSON
        "content-Type": "application/json",
        // Send the JWT in the exact "Bearer <token>" format expected by auth.js
        Authorization: `Bearer ${token}`,
      },
      // Convert the JavaScript transaction object into a JSON string for transport
      body: JSON.stringify(transactionData),
    });
    // 3. Parse the JSON response returned by Express (either the saved Mongo doc or { error })
    const data = await response.json();

    // 4. Console log the raw status and data so you can inspect every step in DevTools
    console.log("POST /transactions status:", response.status);
    console.log("POST /transactions response data:", data);

    // 5. If the backend returned an error status (e.g., 400 validation or 401 auth),
    // throw an Error so execution jumps straight into the catch block below
    if (!response.ok) {
      throw new Error(data.error || "Failed to save transaction to database.");
    }
    // 6. Return the newly created MongoDB document (including its generated _id)
    return data;
  } catch (e) {
    // Log the exact error message in Chrome DevTools Console for easy tracing
    console.log(e.message);

    // Return null so the caller (app.js) knows the save did not succeed
    return null;
  }
};

// GET /transactions -> Fetches all saved transactions for the logged-in user
// Needed so we know the user's real current balance before allowing an expense

export const fetchTransactions = async () => {
  try {
    const token = getToken();

    const response = await fetch("/transactions", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();
    console.log("GET /transations status:", response.status);
    console.log(
      "GET /transactions fetched count:",
      Array.isArray(data) ? data : 0,
    );
    if (!response.ok) {
      throw new Error(data.error || "Failed to load transactions");
    }
    return data;
  } catch (e) {}
  console.log(e.message);
  // Return an empty array on failure so math calculations never crash
  return [];
};

// ============================================================================
// DELETE /transactions/:id
// Purpose: Permanently removes a single transaction document from MongoDB
//          that belongs to the currently authenticated user.
// Parameter:
//   - id (String): The MongoDB "_id" stored on the clicked card's data-id attribute.
// Returns:
//   - The deleted transaction object on success, or null if an error occurs.
// ============================================================================

export const deleteTransaction = async (id) => {
  try {
    // 1. Retrieve the user's JWT from localStorage.
    //    Your Express "auth" middleware requires this token to identify req.user.
    const token = getToken();

    // 2. Send an HTTP DELETE request to the dynamic route /transactions/:id.
    //    Using template literals (`...`), we inject the exact MongoDB _id into the URL.
    const response = await fetch(`/transactions/${id}`, {
      method: "DELETE",
      headers: {
        // Attach the JWT in the standard "Bearer <token>" format expected by auth.js
        Authorization: `Bearer ${token}`,
      },
    });

    // 3. Parse the JSON response sent back by Express.
    //    On success (200), Express returns the deleted transaction document.
    //    On failure (404/500), Express returns { error: "..." }.
    const data = await response.json();

    // 4. Log both the HTTP status code and parsed JSON in Chrome DevTools Console
    //    so you can trace the exact network response during testing.
    console.log("DELETE /transactions/:id status:", response.status);
    console.log("DELETE /transactions/:id response:", data);

    // 5. Remember: fetch() does NOT automatically throw errors on HTTP 400/404/500!
    //    Checking !response.ok lets us manually throw an Error so execution jumps
    //    straight into the catch block below instead of pretending the delete worked.
    if (!response.ok) {
      throw new Error(
        data.error || "Failed to delete transaction from database.",
      );
    }
    // 6. Return the deleted transaction object to confirm deletion succeeded.
    return data;
  } catch (e) {
    // Log the exact error message in Chrome Console so any bug is immediately traceable.
    console.log(e.message);

    // Return null so app.js knows the operation failed and does NOT remove the card from UI.
    return null;
  }
};

// ============================================================================
// PATCH /transactions/:id
// Purpose: Updates specific fields (like "details" or "amount") on an existing
//          MongoDB transaction document without replacing the whole document.
// Parameters:
//   - id (String): The MongoDB "_id" of the transaction being edited.
//   - updates (Object): Key-value pairs of fields to update (e.g., { details, amount }).
// Returns:
//   - The updated MongoDB transaction document on success, or null on failure.
// ============================================================================
export const updateTransaction = async (id, updates) => {
  try {
    // 1. Retrieve the user's JWT from localStorage for backend authentication.
    const token = getToken();

    // 2. Send an HTTP PATCH request to /transactions/:id.
    //    PATCH is used (instead of PUT) because we are only modifying specific fields,
    //    while keeping original fields like "type", "owner", and "createdAt" intact.
    const response = await fetch(`/transactions/${id}`, {
      method: "PATCH",
      headers: {
        // Tell Express's express.json() middleware to parse the incoming JSON body
        "Content-Type": "application/json",
        // Prove the user is authenticated and owns this transaction
        Authorization: `Bearer ${token}`,
      },
      // Convert the JavaScript updates object into a JSON string for HTTP transmission
      body: JSON.stringify(updates),
    });
    // 3. Parse the JSON response returned by Express (the newly updated document or { error }).
    const data = await response.json();

    // 4. Console log status and response data for transparent step-by-step debugging.
    console.log("PATCH /transactions/:id status:", response.status);
    console.log("PATCH /transactions/:id response:", data);

    // 5. If Express rejected the update (e.g., invalid field name or validation error),
    //    throw an Error to trigger the catch block.
    if (!response.ok) {
      throw new Error(
        data.error || "Failed to update transaction in database.",
      );
    }
    // 6. Return the updated transaction document from MongoDB.
    return data;
  } catch (e) {
    // Log the exact error message in Chrome DevTools Console for easy debugging.
    console.log(e.message);

    // Return null so app.js knows not to overwrite the UI with failed changes.
    return null;
  }
};
