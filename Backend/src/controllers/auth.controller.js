const {
    signupUser,
    signinUser
} = require("../services/auth.service");


const signup = async (req, res, next) => {
    try {

        const {
            email,
            firstname,
            password,
            city
        } = req.body;

        if (!email || !firstname || !password) {
            return res.status(400).json({
                message: "Required fields are missing"
            });
        }

        const result = await signupUser({
            email,
            firstname,
            password,
            city
        });

        return res.status(201).json({
            message: "User created successfully",
            ...result
        });

    } catch (error) {
        next(error);
    }
};


const signin = async (req, res, next) => {
    try {

        const {
            email,
            password
        } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const result = await signinUser({
            email,
            password
        });

        return res.status(200).json({
            message: "Signin successful",
            ...result
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    signup,
    signin
};