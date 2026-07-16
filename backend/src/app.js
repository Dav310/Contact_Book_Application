import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import contactRoutes from "./modules/contacts/contact.routes.js";
import { errorMiddleware } from "./utils/response.js";

const app = express();

app.use(cors());
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Contact Book API Running Successfully"
    });
});

app.use('/api/contacts', contactRoutes);

app.use(errorMiddleware);

export default app;