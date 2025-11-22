const jwt = require("jsonwebtoken");

const identifier = (req, res, next) => {
  let token;
  if (req.headers.client === "not-browser") {
    // Mobile or API client sends token in headers
    token = req.headers.authorization; // now this is just the token, not "Bearer ..."
  } else {
    // Browser sends token in cookies
    token = req.cookies["authorization"];
  }

  // 2️⃣ No token found
  if (!token) {
    return res.status(403).json({
      success: false,
      message: "unauthorized",
    });
  }

  try {
    // 3️⃣ If token came from headers and still has "Bearer ", strip it just in case
    if (token.startsWith("Bearer ")) {
      token = token.split(" ")[1];
    }

    // 4️⃣ Verify token directly (no splitting needed if cookie)
    const jwtVerified = jwt.verify(token, process.env.TOKEN_SECRET);

    // 5️⃣ Attach user data to req
    req.user = jwtVerified;
    next();
  } catch (e) {
    console.log("JWT ERROR:", e.message);
    return res.status(401).json({
      success: false,
      message: "invalid or expired token",
    });
  }
};
module.exports = identifier