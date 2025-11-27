const Task = require("../models/tasks");
const User = require("../models/users");
const excelJs = require("exceljs");

const exportTasksReport = async (req, res) => {
  try {
    const tasks = await Task.find().populate("assignedTo", "name email");
    const workbook = new excelJs.Workbook();
    const worksheet = workbook.addWorksheet("Task report");

    worksheet.columns = [
      { header: "Task Id", key: "_id", width: 25 },
      { header: "Title", key: "title", width: 30 },
      { header: "Description", key: "description", width: 50 },
      { header: "Priority", key: "priority", width: 15 },
      { header: "Status", key: "status", width: 20 },
      { header: "Due Date", key: "dueDate", width: 20 },
      { header: "Assigned To", key: "assignedTo", width: 30 },
    ];
    tasks.forEach((task) => {
      const assignedTo = task.assignedTo
        .map((user) => `${user.name} (${user.email})`)
        .join(", ");
    });
    worksheet.addRow({
      id: task._id,
      title: task.title,
      description: task.description,
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate.toIOSString().split("|")[0],
      assignedTo: assignedTo || "Unassigned",
    });
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      'attachment: filename="task_report.xlsx"'
    );
    return workbook.xlsx.write(res).then(() => {
      res.end();
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "error exporting users", error: error.message });
  }
};
const exportUsersReport = async (req, res) => {
  try {
    const users = await User.find().select("name email _id");
    const userTasks = await User.find().populate(
        "assignedTo",
        "name email _id"
    )
    const userTaskMap = {}
    users.forEach((user)=>{
        userTaskMap(user._id)={
            name:user.name,
            email:user.email,
            taskCount:0,
            pendingTasks:0,
            inProcessTask:0,
            completedTasks:0
        }
    })
    userTasks.forEach((task)=>{
        if(task.assignedTo){
            task.assignedTo.forEach((assignedUser)=>{
                if(userTaskMap[assignedUser._id]){
                    userTaskMap[assignedUser._id].taskCount+=1
                    if(task.status==="Pending"){
                        userTaskMap[assignedUser._id].pendingTasks +=1;
                    }else if(task.status==="In Process"){
                        userTaskMap[assignedUser._id].inProcessTask +=1;
                    }else if(task.status ==="Completed"){
                        userTaskMap[assignedUser._id].completedTasks +=1;
                    }
                }
            })
        }
    })

    const workbook = new excelJs.Workbook()
    const worksheet = workbook.addWorksheet("User Task Report ")
    worksheet.columns = [
       { header:"User Name",key:"name",width:30},
       {header:"Email",key:"email",width:40},
       {header:"Total Assigned Tasks",key:"taskCount",width:20},
       {header:"Pending Tasks",key:"pendingTask",width:20},
       {header:"In Process Tasks",key:"inProcessTasks",width:20},
       {header:"Completed Tasks",key:"completedTasks",width:20}
    ]
    Object.values(userTaskMap).forEach((user)=>{
        worksheet.addRow(user)
    })
     res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      'attachment: filename="users_report.xlsx"'
    );
    return workbook.xlsx.write(res).then(() => {
      res.end();
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "error exporting users", error: error.message });
  }
};

module.exports = {
  exportTasksReport,
  exportUsersReport,
};
