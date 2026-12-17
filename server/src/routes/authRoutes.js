"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authController_js_1 = require("../controllers/authController.js");
const authMiddleware_js_1 = require("../middleware/authMiddleware.js");
const router = (0, express_1.Router)();
router.post('/register', authController_js_1.registerUser);
router.post('/login', authController_js_1.loginUser);
router.get('/me', authMiddleware_js_1.protect, (req, res) => {
    res.status(200).json({
        message: 'Authenticated successfully',
        user: req.user,
    });
});
router.get('/police-check', authMiddleware_js_1.protect, authMiddleware_js_1.authorizePolice, (_req, res) => {
    res.status(200).json({
        message: 'Police access granted',
    });
});
exports.default = router;
