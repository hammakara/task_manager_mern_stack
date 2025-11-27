const express = require("express");
const { protect, adminOnly } = require("../middlewares/authMIddlewares");
const {
  getUser,
  getUserById,
  deleteUser,
} = require("../controllers/userControllers");
const router = express.Router();

router.get("/", protect, adminOnly, getUser);
router.get("/:id", protect, getUserById);


module.exports = router;
