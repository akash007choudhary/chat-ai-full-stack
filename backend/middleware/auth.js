const jwt = require("jsonwebtoken");

const auth = (req, res, next) => {

    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({
            message: "Please login first"
        });
    }

    try {

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.userId = decoded.userId;

        next();

    } catch (err) {

        return res.status(401).json({
            message: "Invalid or expired token"
        });

    }
};

module.exports = auth;