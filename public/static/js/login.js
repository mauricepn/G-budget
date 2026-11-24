// Import centralized DOM selectors from selectors.js
import { domSelectors } from "./selectors.js";

// Destructure the login elements we need for index.html
const { loginForm, loginEmail, loginPassword } = domSelectors;
import { initPasswordToggles } from "./passwordToggle.js";

// call password eye toggle immediately
initPasswordToggles();
// ============================================================================
// CLEAR CREDENTIALS ON LOAD & BACK-BUTTON NAVIGATION (DEFEATS BROWSER CACHE)
// ============================================================================
const clearLoginForm = () => {
  if (loginForm) loginForm.reset();
  if (loginEmail) loginEmail.value = "";
  if (loginPassword) loginPassword.value = "";
};

// 1. Wipe inputs immediately when index.html loads
clearLoginForm();

// 2. Also wipe inputs if Chrome restores index.html from Back-Forward Cache
window.addEventListener("pageshow", () => {
  clearLoginForm();
});

// Guard check: only run this logic when loginForm exists on the page
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    // 1. Prevent default HTML form reload
    e.preventDefault();
    // 2. Read values from the inputs
    // Note: index.html uses id="username" for the email input, so we map it to "email"
    const credentials = {
      email: loginEmail.value.trim(),
      password: loginPassword.value,
    };
    console.log(credentials);

    try {
      // 3. Send POST request to the backend login route
      const response = await fetch("/users/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(credentials),
      });
      // 4. Parse JSON response ({ user, token } on success, or { error } on failure)
      const data = await response.json();

      // 5. If backend rejected credentials (status 400/401), show error and stop
      if (!response.ok) {
        alert(data.error || "Invalid email or password!");
        return;
      }
      // 6. Store the JWT token in localStorage so protected routes can attach it in headers
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // 7. Redirect authenticated user into the main app dashboard
      window.location.href = "/Dashboard.html";
    } catch (e) {
      // Log exact error message for easy tracking
      alert("Network error. Please try again!");
    }

    //
  });
}
