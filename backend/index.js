const express = require("express");
require("dotenv").config();
const cors = require("cors");
const app = express();
const DB_conection = require("./src/configs/db");
const port = process.env.PORT ?? 5000;

app.use(express.json());
app.use(cors());
DB_conection();

app.use("/api/category", require("./src/routes/category.route"));
app.use("/api/product", require("./src/routes/product.route"));
app.use("/api/order", require("./src/routes/orders.route"));
app.use("/api/user", require("./src/routes/user.route"));
app.use("/api/auth", require("./src/routes/auth.route"));
app.use("/api/supplier", require("./src/routes/supplier.route"));
app.use("/api/inventory", require("./src/routes/inventory.route"));
app.use("/api/batch", require("./src/routes/batch.route"));

// app.get("/", async (req, res) => {
//   const data = await Users.find();
//   res.json({ data });
// });

app.listen(port, () => {
  console.log(`localhost:${port}`);
});
