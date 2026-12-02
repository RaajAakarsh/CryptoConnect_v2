const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const {JWT_SECRET} = require("../config/env");

const User = require("../models/User");

const signupUser = async ({
    email,
    firstname,
    password,
    city
}) => {

    const existingUser = await User.findOne({ email });

    if (existingUser) {
        const error = new Error("User already exists");
        error.statusCode = 409;
        throw error;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
        email,
        firstname,
        password: hashedPassword,
        city
    });

    const token = jwt.sign(
        {
            userId: user._id,
            email: user.email,
            firstname: user.firstname,
        },
        JWT_SECRET,
        {
            expiresIn: "7d"
        }
    );

    return {
        token,
        user: {
            id: user._id,
            email: user.email,
            firstname: user.firstname,
            city: user.city
        }
    };
};


const signinUser = async ({
    email,
    password
}) => {

    const user = await User.findOne({ email });

    if (!user) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401;
        throw error;
    }

    const passwordMatch = await bcrypt.compare(
        password,
        user.password
    );

    if (!passwordMatch) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401;
        throw error;
    }

    const token = jwt.sign(
        {
            userId: user._id,
            email: user.email,
            firstname: user.firstname,
        },
        JWT_SECRET,
        {
            expiresIn: "7d"
        }
    );

    return {
        token,
        user: {
            id: user._id,
            email: user.email,
            firstname: user.firstname,
            city: user.city
        }
    };
};


module.exports = {
    signupUser,
    signinUser
};
