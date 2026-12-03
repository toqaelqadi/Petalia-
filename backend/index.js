import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./configs/db.js";

const PORT = process.env.PORT || 4000;

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`server running on http://localhost:${PORT}`);
    });
  } catch (e) {
    // connectDB already logged the reason (without the connection string).
    process.exit(1);
  }
};

startServer();
