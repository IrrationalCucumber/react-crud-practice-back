const cors = require("cors");
const express = require("express");
const db = require("./Config/dbConfig.js");
const bcrypt = require("bcrypt");
const saltRnd = 10;
const jwt = require("jsonwebtoken");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 8800;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

app.get("/", (_, res) => {
  res.json("Hello, this is the backend server!");
});
//sample query
app.get("/users", (_, res) => {
  const q = "SELECT * FROM useraccount";
  db.query(q, (err, data) => {
    if (err) return res.json(err);
    return res.json(data);
  });
});
//encryption
app.get("/register", (_, res) => {
  const username = "testuser2";
  const password = "testpassword";

  bcrypt.hash(password, saltRnd, (err, hash) => {
    if (err) return res.json(err);
    // Store hash
    const q = "INSERT INTO useraccount (userName, userPassword) VALUES (?, ?)";
    db.query(q, [username, hash], (err, _) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(400).json("Username exist already");
        }
        return res.status(500).json(err);
      }
      return res.json("User registered successfully!");
    });
  });
});

//decryption
app.get("/login", (_, res) => {
  const username = "testuser2";
  const password = "testpassword";
  const q = "SELECT * FROM useraccount WHERE userName = ?";
  db.query(q, [username], (err, data) => {
    if (err) return res.json(err);
    const hash = data[0].userPassword;
    //original function
    bcrypt.compare(password, hash, (err, result) => {
      if (err) return res.json(err);
      console.log("R:" + result);
      if (result) {
        return res.json(data);
      } else {
        return res.json("Invalid password");
      }
    });
  });
});
const bodyParser = require("body-parser");
app.use(bodyParser.json());
//jwt authentication\
const secretKey = process.env.JWT_KEY;

app.post("/signin", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;
  const q = "SELECT * FROM useraccount WHERE userName = ? AND userPassword = ?";
  db.query(q, [username, password], (err, data) => {
    if (err) return res.json(err);

    if (data.length === 0) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    const payload = {
      username: data[0].userName,
      type: data[0].userType,
    };

    const token = jwt.sign(payload, secretKey, { expiresIn: "1h" });
    return res.json({ token, data });
  });
});

app.post("/signup", (res, req) => {
  const username = req.body.username;
  const pass = req.body.password;
  const type = req.body.type;

  const q = "INSERT INTO useraccount VALUES (?, ?, ?)";

  db.query(q, [username, pass, type], (err, _) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).json("Username already exist");
      }
      return res.status(500).json(err);
    }
    res.json("Success");
  });
});
//verify token
const verifyToken = require("./Config/verifyToken.js");
app.get("/home", verifyToken, (req, res) => {
  res.json({
    message: "Protected data",
    userName: req.userName,
  });
});
