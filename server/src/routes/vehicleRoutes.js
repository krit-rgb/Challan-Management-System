"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const vehicleController_js_1 = require("../controllers/vehicleController.js");
const authMiddleware_js_1 = require("../middleware/authMiddleware.js");
const router = (0, express_1.Router)();
// Only police officers can register vehicles
router.post('/', authMiddleware_js_1.protect, authMiddleware_js_1.authorizePolice, vehicleController_js_1.createVehicle);
// Police see all vehicles; normal users see their own
router.get('/', authMiddleware_js_1.protect, vehicleController_js_1.getVehicles);
exports.default = router;
