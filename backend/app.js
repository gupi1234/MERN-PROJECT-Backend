import express from "express";
import product from "./routes/product.route.js";
import user from "./routes/user.routes.js";

import ErrorHandleMiddleware from "./middleware/error.js";
import cookieParser from "cookie-parser";

const app = express();

//MiddleWare
app.use(express.json());
// console.log(req.body); // ❌ undefined if express.json() not used
app.use(cookieParser());

//Route
app.use("/api/v1", product);
app.use("/api/v1", user);

app.use(ErrorHandleMiddleware);
export default app;
