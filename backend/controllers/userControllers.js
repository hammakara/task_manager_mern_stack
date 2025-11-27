const Task = require("../models/tasks");
const User = require("../models/users");
const bcrypt = require("bcryptjs");

const getUser = async (req, res) => {
  try {
    const users = await User.find({ role: "member" }).select("-password");

    const userWithTaskCount = await Promise.all(
      users.map(async (user) => {
        const pendingTask = await Task.countDocuments({
          assignedTo: user._id,
          status: "Pending",
        });
        const inProcessTask = await Task.countDocuments({
          assignedTo: user._id,
          status: "In Process",
        });
        const completedTask = await Task.countDocuments({
          assignedTo: user._id,
          status: "Completed",
        });
        return {
          ...user._doc,
          pendingTask,
          inProcessTask,
          completedTask,
        };
      })
    );
    res.json(userWithTaskCount);
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ messgae: "User not found " });
    res.json(user);
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};
const deleteUser = async (req, res) => {};
module.exports = {
  getUser,
  getUserById,
  deleteUser,
};
