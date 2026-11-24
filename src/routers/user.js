const auth = require("../Middleware/auth");
const User = require("../Models/user");
const express = require("express");
const router = new express.Router();

// 1. Create User
router.post("/users/register", async (req, res) => {
  const user = new User(req.body);

  try {
    await user.save();
    const token = await user.generateAuth();
    res
      .status(201)
      .send({ message: "acccount created succesfully", user, token });
  } catch (e) {
    if (e.code === 11000) {
      return res.status(400).send({
        error: "Error creating account! Check your info and try again.",
      });
    }
    res.status(400).send({ error: e.message });
  }
});

// 2. Login User
router.post("/users/login", async (req, res) => {
  try {
    const user = await User.findByCredentials(
      req.body.email,
      req.body.password,
    );
    const token = await user.generateAuth();
    res.status(201).send({ Message: "Welcome " + user.name, user, token });
  } catch (e) {
    res.status(500).send({ error: e.message });
  }
});

// 3.1 read me (own profile that must be authenticated)
router.get("/users/me", auth, async (req, res) => {
  res.send(req.user);
});

// 4. Logout user
// Protected by "auth" middleware, which verifies the JWT and attaches req.user & req.token
router.post("/users/logout", auth, async (req, res) => {
  try {
    // 1. Filter out ONLY the current session's token from the user's tokens array
    // (This keeps the user logged in on other devices while invalidating this token)
    req.user.tokens = req.user.tokens.filter((token) => {
      return token.token !== req.token;
    });
    // 2. Save the updated user document back to MongoDB
    await req.user.save();
    // 3. Confirm logout to the frontend
    res.send({ message: "Logged out succesfully" });
  } catch (e) {
    // Log exact error message in VS Code terminal for easy tracing
    res.status(500).send();
  }
});

// 5. Logout all
router.post("/users/logoutAll", auth, async (req, res) => {
  try {
    req.user.tokens = [];
    await req.user.save();
    res.send({ message: "you have been logged out on all sessions!" });
  } catch (e) {
    res.status(500).send({ error: "Server error while logging out." });
  }
});
//? Update profile data securely
router.patch("/users/me", auth, async (req, res) => {
  // 1. Define exactly what fields are allowed to be updated
  const updates = Object.keys(req.body);
  const allowedUpdates = ["name", "email", "password"];

  // Check if the incoming request contains any invalid keys
  const isValidOperation = updates.every((update) =>
    allowedUpdates.includes(update),
  );

  if (!isValidOperation) {
    return res.status(400).send({
      error: "Invalid updates! You can only update name, email, or password.",
    });
  }

  try {
    // 2. Loop through the updates and apply them directly to the authenticated user object
    updates.forEach((update) => {
      req.user[update] = req.body[update];
    });

    // This line triggers your Mongoose 'pre-save' hook automatically to re-hash the password if it changed!
    await req.user.save();

    res.send({ message: "Profile updated successfully!", user: req.user });
  } catch (e) {
    res.status(400).send({ error: e.message });
  }
});
// delete user
router.delete("/users/me", auth, async (req, res) => {
  try {
    await req.user.deleteOne();
    res.send({ message: "user deleted", user: req.user });
  } catch (e) {
    res.status(500).send({ error: "cannot delete user", user: req.user });
  }
});

module.exports = router;
