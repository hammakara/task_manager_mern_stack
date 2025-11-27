const Task = require("../models/tasks");
const getTasks = async (req, res) => {
  try {
    const { status } = req.query;

    // Build main filter
    let filter = {};
    if (status) filter.status = status;

    // If user is not admin → only show tasks assigned to them
    if (req.user.role !== "admin") {
      filter.assignedTo = req.user._id;
    }

    // Fetch tasks
    let tasks = await Task.find(filter).populate(
      "assignedTo",
      "name email profileImageUrl"
    );

    // Add completed checklist count
    tasks = tasks.map((task) => {
      const checklist = Array.isArray(task.todoChecklist)
        ? task.todoChecklist
        : [];

      const completedCount = checklist.filter((i) => i.completed).length;

      return { ...task._doc, completedTodoCount: completedCount };
    });

    // Summary filters (use same base filter)
    const baseFilter =
      req.user.role === "admin" ? {} : { assignedTo: req.user._id };

    const allTasks = await Task.countDocuments(baseFilter);
    const pendingTasks = await Task.countDocuments({
      ...baseFilter,
      status: "Pending",
    });
    const inProcessTasks = await Task.countDocuments({
      ...baseFilter,
      status: "In Process",
    });
    const completedTasks = await Task.countDocuments({
      ...baseFilter,
      status: "Completed",
    });

    res.json({
      tasks,
      statusSummary: {
        all: allTasks,
        pending: pendingTasks,
        inProcess: inProcessTasks,
        completed: completedTasks,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "server error", error: error.message });
  }
};

const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate(
      "assignedTo",
      "name email profileImageUrl"
    );
    if (!task) return res.status(404).json({ message: "Task not Found" });
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: "server errror", error: error.message });
  }
};

const createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      priority,
      status,
      dueDate,
      assignedTo,
      attachments,
      todoChecklist,
    } = req.body;

    if (!Array.isArray(assignedTo)) {
      return res
        .status(400)
        .json({ message: "assigned must be an array of user IDs" });
    }

    const task = await Task.create({
      title,
      description,
      priority,
      dueDate,
      assignedTo,
      createdBy: req.user._id,
      todoChecklist,
      attachments,
    });

    res.status(201).json({ message: "Task created Successfully!", task });
  } catch (error) {
    res.status(500).json({ message: "server errror", error: error.message });
  }
};

const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    task.title = req.body.title || task.title;
    task.description = req.body.description || task.description;
    task.priority = req.body.priority || task.priority;
    task.dueDate = req.body.dueDate || task.dueDate;
    task.todoChecklist = req.body.todoChecklist || task.todoChecklist;
    task.attachments = req.body.attachments || task.attachments;
    if (req.body.assignedTo) {
      if (!Array.isArray(req.body.assignedTo)) {
        return res
          .status(400)
          .json({ message: "assignTo must be an array of user IDs" });
      }
      task.assignedTo = req.body.assignedTo;
    }
    const updatedTask = await task.save();
    res
      .status(200)
      .json({ message: "Task updated Successfully!", updatedTask });
  } catch (error) {
    res.status(500).json({ message: "server errror", error: error.message });
  }
};

const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    await task.deleteOne();
    res.json({ message: "Task deleted Successfully!" });
  } catch (error) {
    res.status(500).json({ message: "server errror", error: error.message });
  }
};
const updateTaskStatus = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found!" });

    // Ensure assignedTo is always an array
    const assignedArray = Array.isArray(task.assignedTo)
      ? task.assignedTo
      : [task.assignedTo];

    // Check permission
    const isAssigned = assignedArray.some(
      (userId) => userId.toString() === req.user._id.toString()
    );

    if (!isAssigned && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized" });
    }

    // Update status
    task.status = req.body.status || task.status;

    // If completed → update checklist + progress
    if (task.status === "Completed") {
      if (Array.isArray(task.todoChecklist)) {
        task.todoChecklist.forEach((item) => (item.completed = true));
      }
      task.progress = 100;
    }

    await task.save();

    res.json({
      message: "Task status updated successfully!",
      task,
    });
  } catch (error) {
    res.status(500).json({ message: "server error", error: error.message });
  }
};
const updateTaskChecklist = async (req, res) => {
  try {
    const { todoChecklist } = req.body;

    if (!Array.isArray(todoChecklist)) {
      return res
        .status(400)
        .json({ message: "todoChecklist must be an array" });
    }

    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    // Ensure assignedTo is an array
    const assignedArray = Array.isArray(task.assignedTo)
      ? task.assignedTo
      : [task.assignedTo];

    // Permission check
    const isAssigned = assignedArray
      .map((id) => id.toString())
      .includes(req.user._id.toString());

    if (!isAssigned && req.user.role !== "admin") {
      return res
        .status(403)
        .json({ message: "not authorized to update checklist" });
    }

    // Update checklist
    task.todoChecklist = todoChecklist;

    // Progress calculation
    const completedCount = todoChecklist.filter((i) => i.completed).length;
    const totalItems = todoChecklist.length;

    task.progress =
      totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

    // Auto update status
    if (task.progress === 100) task.status = "Completed";
    else if (task.progress > 0) task.status = "In Process";
    else task.status = "Pending";

    await task.save();

    // Get populated task
    const updatedTask = await Task.findById(req.params.id).populate(
      "assignedTo",
      "name email profileImageUrl"
    );

    res.json({
      message: "Task checklist updated successfully!",
      task: updatedTask,
    });
  } catch (error) {
    res.status(500).json({ message: "server error", error: error.message });
  }
};
const getDashboardData = async (req, res) => {
  try {
    // ---- BASIC STATISTICS ----
    const totalTasks = await Task.countDocuments();
    const pendingTasks = await Task.countDocuments({ status: "Pending" });
    const completedTasks = await Task.countDocuments({ status: "Completed" });
    const overDueTasks = await Task.countDocuments({
      status: { $ne: "Completed" },
      dueDate: { $lt: new Date() },
    });

    // ---- TASK DISTRIBUTION BY STATUS ----
    const taskStatuses = ["Pending", "In Process", "Completed"];

    const taskDistributionRaw = await Task.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    const taskDistribution = taskStatuses.reduce((acc, status) => {
      const key = status.replace(/\s+/g, "");
      acc[key] =
        taskDistributionRaw.find((item) => item._id === status)?.count || 0;
      return acc;
    }, {});
    taskDistribution["All"] = totalTasks;

    // ---- TASK PRIORITY DISTRIBUTION ----
    const taskPriorities = ["Low", "Medium", "High"];

    const taskPriorityRaw = await Task.aggregate([
      {
        $group: {
          _id: "$priority",
          count: { $sum: 1 },
        },
      },
    ]);

    const taskPriorityLevels = taskPriorities.reduce((acc, priority) => {
      acc[priority] =
        taskPriorityRaw.find((item) => item._id === priority)?.count || 0;
      return acc;
    }, {});

    // ---- RECENT TASKS ----
    const recentTasks = await Task.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select("title status priority dueDate createdAt");

    // ---- RESPONSE ----
    res.status(200).json({
      statistics: {
        totalTasks,
        pendingTasks,
        completedTasks,
        overDueTasks,
      },
      charts: {
        taskDistribution,
        taskPriorityLevels,
      },
      recentTasks,
    });
  } catch (error) {
    res.status(500).json({
      message: "server error",
      error: error.message,
    });
  }
};
const getUserDashboardData = async (req, res) => {
  try {
    const userId = req.user._id;

    // ---- BASIC STATS ----
    const totalTasks = await Task.countDocuments({ assignedTo: userId });
    const pendingTasks = await Task.countDocuments({
      assignedTo: userId,
      status: "Pending",
    });

    const completedTasks = await Task.countDocuments({
      assignedTo: userId,
      status: "Completed",
    });

    const overDueTasks = await Task.countDocuments({
      assignedTo: userId,
      status: { $ne: "Completed" },
      dueDate: { $lt: new Date() },
    });

    // ---- TASK DISTRIBUTION ----
    const taskStatuses = ["Pending", "In Process", "Completed"];

    const taskDistributionRaw = await Task.aggregate([
      { $match: { assignedTo: userId } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const taskDistribution = taskStatuses.reduce((acc, status) => {
      const key = status.replace(/\s+/g, "");
      acc[key] =
        taskDistributionRaw.find((item) => item._id === status)?.count || 0;
      return acc;
    }, {});

    taskDistribution["All"] = totalTasks;

    // ---- PRIORITY LEVELS ----
    const taskPriorities = ["Low", "Medium", "High"];

    const taskPriorityRaw = await Task.aggregate([
      { $match: { assignedTo: userId } },
      { $group: { _id: "$priority", count: { $sum: 1 } } },
    ]);

    const taskPriorityLevels = taskPriorities.reduce((acc, priority) => {
      acc[priority] =
        taskPriorityRaw.find((item) => item._id === priority)?.count || 0;
      return acc;
    }, {});

    // ---- RECENT TASKS ----
    const recentTasks = await Task.find({ assignedTo: userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .select("title status priority dueDate createdAt");

    // ---- RESPONSE ----
    res.status(200).json({
      statistics: {
        totalTasks,
        pendingTasks,
        completedTasks,
        overDueTasks,
      },
      charts: {
        taskDistribution,
        taskPriorityLevels,
      },
      recentTasks,
    });
  } catch (error) {
    res.status(500).json({
      message: "server errror",
      error: error.message,
    });
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  updateTaskChecklist,
  getDashboardData,
  getUserDashboardData,
  updateTaskStatus,
};
