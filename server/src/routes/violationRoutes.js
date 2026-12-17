"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const violationController_js_1 = require("../controllers/violationController.js");
const authMiddleware_js_1 = require("../middleware/authMiddleware.js");
const router = (0, express_1.Router)();
// Police officers can record violations
router.post('/', authMiddleware_js_1.protect, authMiddleware_js_1.authorizePolice, violationController_js_1.createViolation);
// Police see all violations; users see violations for their own vehicles
router.get('/', authMiddleware_js_1.protect, violationController_js_1.getViolations);
exports.default = router;
