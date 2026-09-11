require("dotenv").config();

const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const express = require('express');
const routes = require("./routes");
const errorHandler = require("./middleware/errorHandler");
const connectDB = require("./db/mongoose");

const app = express();

const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use("/api", routes);
app.use(errorHandler);

connectDB();

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});