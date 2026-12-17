"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const userController_js_1 = require("../controllers/userController.js");
const authMiddleware_js_1 = require("../middleware/authMiddleware.js");
const router = (0, express_1.Router)();
router.get('/', authMiddleware_js_1.protect, authMiddleware_js_1.authorizePolice, userController_js_1.getUsers);
exports.default = router;
