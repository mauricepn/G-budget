// ============================================================================
// PUBLIC/STATIC/JS/PASSWORDTOGGLE.JS — SHOW/HIDE PASSWORD WITH ICON SWAP
// ============================================================================
// PURPOSE:
// Finds every ".toggle-password" eye icon on the active page (works on both
// index.html and createAccount.html, including Confirm Password), toggles its
// matching input between hidden ("password") and visible ("text"), and swaps
// the icon image between eye-open.svg and eye-closed.svg.
// ============================================================================

export const initPasswordToggles = () => {
  // 1. Select all eye-icon images with class ".toggle-password" on the page
  const toggleIcons = document.querySelectorAll(".toggle-password");

  // 2. Loop through each eye icon and attach its own click listener
  toggleIcons.forEach((icon) => {
    icon.addEventListener("click", () => {
      // Find the parent ".password-container" wrapping this specific input + icon,
      // then grab the <input> inside that same container
      const container = icon.closest(".password-container");
      const passwordInput = container ? container.querySelector("input") : null;

      // Safety guard: exit if no matching input was found
      if (!passwordInput) return;

      // 3. Check if the password is currently hidden (type="password")
      const isHidden = passwordInput.type === "password";

      // 4. Toggle the input type:
      //    - If hidden -> switch to "text" so user can read their password
      //    - If visible -> switch back to "password" (dots)
      passwordInput.type = isHidden ? "text" : "password";

      // 5. Swap the SVG icon to match the new state:
      //    - When password becomes visible -> show "eye-closed.svg" (click to hide)
      //    - When password becomes hidden  -> show "eye-open.svg" (click to show)
      icon.src = isHidden
        ? "/static/icons/eye-closed.svg"
        : "/static/icons/eye-open.svg";
    });
  });
};
