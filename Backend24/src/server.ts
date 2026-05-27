import "dotenv/config";

import app from "./app";
import { checkDbConnection } from "./config/db";

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

async function bootstrap() {
  await checkDbConnection();

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});