import express from 'express';
import cors from 'cors';
import { ENV } from './config/env.js';
import job from './config/cron.js';
import diseaseReportsRoutes from './routes/addFormData.js'; // <-- new import

const app = express();
const PORT = process.env.PORT || ENV.PORT || 3000;

if (ENV.NODE_ENV === "production") job.start();

app.use(express.json());
app.use(cors());

// Mount the disease reports routes
app.use("/api/disease-reports", diseaseReportsRoutes);

app.get("/api/health", (req, res) => {
    res.status(200).json({ success: true });
});

app.listen(PORT, () => {
    console.log("server started on port " + PORT);
});
