const jwt = require("jsonwebtoken");

const secretKey = process.env.JWT_KEY;

function authenticate(req, res, next) {
  //get header
  const authHeader = req.headers.authorization;
  // console.log(authHeader);

  if (!authHeader)
    return res.status(401).json({ message: "Authorization header missing" });

  //extract token
  const token = authHeader.split(" ")[1];

  if (!token) return res.status(401).json({ message: "Token missing" });

  try {
    //verify token
    const decoded = jwt.verify(token, secretKey);
    //add user
    req.userName = decoded;

    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

module.exports = authenticate;
