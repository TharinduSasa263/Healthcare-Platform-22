const express = require("express");
const router = express.Router();

const {
  createSession,
  getSessions,
} = require("../controllers/telemedicineController");

router.post("/create", createSession);
router.get("/", getSessions);

module.exports = router;