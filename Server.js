

import express from "express";
import bodyParser from "body-parser";
import cors from "cors";

import planRoutes from "./routes/planRoutes.js";
import connectdb from "./db/database.js"; // Import MongoDB connection logic
import blogRoute from "./routes/blogsroute.js";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import jobRoutes from "./routes/jobRoutes.js";

// Load environment variables from .env file
import dotenv from "dotenv";
import UserRoute from "./routes/user.routes.js";
import { errorHandler } from "./middleware/globalErrorHandler.js";
import imgRouter from "./routes/ImageRoute.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import router from "./routes/blog/blogRoutes.js";
import SendOtpToPhNumberRouter from "./routes/SendOtpToPhNumber.js";
import iporouter from "./routes/ipoRoutes.js";
import CrousalImagesForSmallScreen from "./routes/ImagesForSmallScreenRoute.js";
import path from "path";
import EmployeeRoute from "./routes/EmployeeRoute.js";
import Issuerouter from "./routes/issueRoutes.js";
import complaintReportRoutes from "./routes/complaintReport.Routes.js";
import advanceRouter from "./controller/advance-training/advanceTraining.route.js"
import { getSitemapXml } from "./controller/blog/blogController.js";

dotenv.config();

// Initialize Express app
const app = express();
app.use(morgan("dev"));

app.use(cookieParser());

// Middleware setup
app.use(
  cors({
    origin: [ "http://147.93.97.119:3001","http://localhost:5173","http://localhost:5174","https://stockboxtech.com/","https://stockboxtech.com", "https://www.stockboxtech.com/" ,"https://www.stockboxtech.com","http://147.93.97.119:3002","http://stockboxtech.in","http://www.stockboxtech.in", "https://stockboxtech.in" , "https://www.stockboxtech.in"], // example of multiple origins
    credentials: true,
  })
);

app.use(bodyParser.json());

// Establish MongoDB connection
connectdb();

app.get("/", (req, res) => {
  res.send("Hello from server");
});

app.use("/uploads", express.static(path.join(path.resolve(), "uploads")));

// Routes
app.use("/api/blogs", router); // blogs
app.get("/sitemap.xml", getSitemapXml);

app.use("/api", blogRoute); // review table
app.use("/api/sec", UserRoute); //login, signup, logout
app.use("/api/crousal", imgRouter); //hero image
app.use("/api/pdf", uploadRoutes); //pdf upload
app.use("/api/plans", planRoutes);
app.use("/api/jobs", jobRoutes); // job routes
app.use("/api/Otp", SendOtpToPhNumberRouter); // OTP routes
app.use("/api/company", iporouter);
app.use("/api/crousal/smallScreen", CrousalImagesForSmallScreen);
app.use("/api/employee", EmployeeRoute);
app.use("/api/report", Issuerouter);
app.use("/api/complaint-report", complaintReportRoutes);
app.use("/api/advance" , advanceRouter)

// Error handling middleware
app.use(errorHandler);

// Start the server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
