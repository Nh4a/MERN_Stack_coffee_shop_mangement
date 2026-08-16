const mongoose = require("mongoose");

const DB_conection = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('db conect success.');
  } catch (err) {
    console.log(err.message);
  }
};

module.exports=DB_conection;