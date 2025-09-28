const express = require("express");
const app = express();
const bookingRoutes = require("./routes/index");

app.use(express.json());
app.use("/", bookingRoutes);

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
