const mongoose = require("mongoose");
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.DATABASE_URL, {});
    console.log("database connected!");
  } catch (error) {
    console.error("Error conencting to mongodb", error);
    process.exit(1);
  }
};
module.exports = connectDB