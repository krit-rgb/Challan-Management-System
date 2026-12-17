"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const authRoutes_js_1 = __importDefault(require("./routes/authRoutes.js"));
const vehicleRoutes_js_1 = __importDefault(require("./routes/vehicleRoutes.js"));
const violationRoutes_js_1 = __importDefault(require("./routes/violationRoutes.js"));
const app = (0, express_1.default)();
const challanRoutes_js_1 = __importDefault(require("./routes/challanRoutes.js"));
const userRoutes_js_1 = __importDefault(require("./routes/userRoutes.js"));
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use('/api/challans', challanRoutes_js_1.default);
app.use('/api/users', userRoutes_js_1.default);
// Mount authentication routes
app.use('/api/auth', authRoutes_js_1.default);
app.use('/api/vehicles', vehicleRoutes_js_1.default);
app.use('/api/violations', violationRoutes_js_1.default);
// Health check
app.get('/api/health', (_req, res) => {
    res.status(200).json({
        success: true,
        message: 'Traffic Management API is running',
    });
});
exports.default = app;
