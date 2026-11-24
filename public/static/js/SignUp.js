import { domSelectors } from "./selectors.js";
import { initPasswordToggles } from "./passwordToggle.js";

// Destructure the registration elements we need for this page

const { registerForm, regName, regEmail, regPassword, regConfirmPassword } =
  domSelectors;

// call password eye toggle immediately
initPasswordToggles();

// Guard check: only attach the listener if we are on createAccount.html

if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    // 1. Stop the browser's default form submission (which reloads/navigates away)
    e.preventDefault();

    // 2. read and clean user's input value

    const name = regName.value.trim();
    const email = regEmail.value.trim();
    const password = regPassword.value;
    const confirmPassword = regConfirmPassword.value;

    // 3. front-end check: verify if passwords match before sending a network request
    if (password !== confirmPassword) {
      alert("Password do not match! Please check and try again.");
      return;
    }
    // 4. build a payload macthing our Mongoose User Schema fields(name,email,password)
    const userData = { name, email, password };

    try {
      // 5. Send an HTTP POST request to our Express backend route
      const response = await fetch("/users/register", {
        method: "POST",
        headers: {
          // tell Express to parse the request body as JSON
          "Content-Type": "application/json",
        },
        // Convert the Js object into JSON string
        body: JSON.stringify(userData),
      });

      // 6. Parse the JSON response returned by Epress ({messega,user,token} or {error})
      const data = await response.json();

      // 7. handle HTTP  error responses (e.g., 400 validation error or duplicate email)
      if (!response.ok) {
        alert(data.error || "Failed to create account.");
        return;
      }

      // 8. Save the JWT token and user object in localStorage for authenticated requests

      if (data.token) {
        localStorage.setItem("token", data.token);
      }
      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
      }

      // 9. Notify the user and redirect to the login page (or Dashboard.html)
      alert(data.message || "Account created succesfuly!");
      window.location.href = "/index.html";
    } catch (e) {
      // Log exact error message for easy debugging in DevTools
      console.log(e.message);
      alert("Network error. Please check your connection and try again!");
    }

    // 5.
  });
}
