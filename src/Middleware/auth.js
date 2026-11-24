// const jwt = require("jsonwebtoken");
// const User = require("../Models/user");

// const auth = async (req, res, next) => {
//   try {
//     /// 1..grab the token from the request's Authorization header
//     const token = req.header("Authorization").replace("Bearer ", "");

//     // 2. decode and verify the token signature
//     const decoded = jwt.verify(token, "thisismysecretbudgetkeyaccess");

//     //3. find the user associated with this token ID
//     const user = await User.findOne({ _id: decoded._id });
//     if (!user) {
//       throw new Error();
//     }

//     // 4. attach the verified user details to request object for the route to use
//     req.token = token;
//     req.user = user;
//     next();
//   } catch (e) {
//     console.log("AUTH ERROR:", e.message); // <-- Add this line!
//     res.status(401).send({ error: "Please aunthenticate." });
//   }
// };

// module.exports = auth;

const jwt = require("jsonwebtoken");
const User = require("../Models/user");
const { json } = require("express");

const auth = async (req, res, next) => {
  try {
    // get the value from the request header then extract only the token by using(replace('bearer',"")), meaning with replace bearer with nothing
    const token = req.header("Authorization").replace("Bearer ", "").trim();
    // make sure the token is valid and han not expired
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // then find the user in the db as we have embedded it as part of our token
    // basically this will find the user with correct Id who has the auth token still stored
    //when they lo out the token will be valid
    const user = await User.findOne({
      _id: decoded._id,
      "tokens.token": token,
    });

    // if no user, the catch will run, so we dont have tom even write the error as the catch wil read
    if (!user) {
      throw new Error();
    }

    // if user is found, we store the user in user variable so the router do not have to fetch the user again

    req.token = token;
    req.user = user;
    next();
  } catch (e) {
    res.status(401).send({ error: "Please Authenticate" });
  }
};

module.exports = auth;
