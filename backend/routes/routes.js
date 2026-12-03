import { Router } from "express";
import authRoutes from "../modules/auth/routes/auth.routes.js";
import productRoutes from "../modules/pos/products/routes/products.routes.js";
import deliveryAreaRoutes from "../modules/pos/deliveryAreas/routes/deliveryAreas.routes.js";
import orderRoutes from "../modules/pos/orders/routes/orders.routes.js";
import clientRoutes from "../modules/pos/clients/routes/clients.routes.js";
import statisticsRoutes from "../modules/pos/statistics/routes/statistics.routes.js";

const routes = Router();

routes.use("/auth", authRoutes);
routes.use("/products", productRoutes);
routes.use("/delivery-areas", deliveryAreaRoutes);
routes.use("/orders", orderRoutes);
routes.use("/clients", clientRoutes);
routes.use("/dashboard", statisticsRoutes);

export default routes;
