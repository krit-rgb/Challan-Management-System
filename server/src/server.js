"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const db_js_1 = __importDefault(require("./config/db.js"));
const app_js_1 = __importDefault(require("./app.js"));
const SERVER_PORT = process.env.PORT || 5000;
const startServer = async () => {
    try {
        await (0, db_js_1.default)();
        app_js_1.default.listen(SERVER_PORT, () => {
            console.log(`server running on port ${SERVER_PORT}`);
        });
    }
    catch (error) {
        console.error("failed to start server", error);
        process.exit(1);
    }
};
startServer();
