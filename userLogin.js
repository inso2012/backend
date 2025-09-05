//connect to MongoDB
const mongoose = require('mongoose');
mongoose.connect('mongodb://localhost:27017/ranovax')
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.error('MongoDB connection error:', err));

//function to create a new user
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('./models/User'); // Assuming you have a User model defined in models/User.js
const SECRET  = 'your_jwt_secret'; // Use a strong secret in production

/**
 * Creates a new user with a hashed password.
 * @async
 * @param {string} username - The unique username.
 * @param {string} password - The plain text password.
 * @returns {Promise<Object>} The newly created user object.
 * @throws {Error} If the username already exists.
 */
async function createUser(username, password) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ username, password: hashedPassword });
    await newUser.save();
    return newUser;
}

/**
 * Authenticates a user and returns a JWT token.
 * @async
 * @param {string} username - The username.
 * @param {string} password - The plain text password.
 * @returns {Promise<{user: Object, token: string}>} The user object and JWT token.
 * @throws {Error} If the user is not found or the password is incorrect.
 */
async function loginUser(username, password){
    const user = await User.findOne({ username });
    if (!user) {
        throw new Error('User not found');
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
        throw new Error('Invalid password');
    }
    const token = jwt.sign({ id: user._id, username: user.username }, SECRET, { expiresIn: '1h' });
    return { user, token };
}

/**
 * Deletes a user by their ID.
 * @async
 * @param {string|ObjectId} userId - The user's unique identifier.
 * @returns {Promise<void>}
 * @throws {Error} If the user does not exist.
 */
async function deleteUser(userId) {
    await User.findByIdAndDelete(userId);
}

/**
 * Finds a user by their username.
 * @async
 * @param {string} username - The username.
 * @returns {Promise<Object|null>} The user object or null if not found.
 */
async function findUserByUsername(username) {
    const user = await User.findOne({ username });
    return user;
}

/**
 * Updates a user's password (hashed).
 * @async
 * @param {string|ObjectId} userId - The user's unique identifier.
 * @param {string} newPassword - The new plain text password.
 * @returns {Promise<void>}
 * @throws {Error} If the user does not exist.
 */
async function updateUserPassword(userId, newPassword) {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await User.findByIdAndUpdate(userId, { password: hashedPassword });
}
module.exports = { createUser, loginUser, deleteUser, findUserByUsername, updateUserPassword };

//test the function of createUser and updateUserPassword
async function test() {
    await User.deleteOne({ username: "testuser" }); // Remove existing test user
    const newUser = await createUser("testuser", "password123");
    await updateUserPassword(newUser._id, "password321");
    const loginResult = await loginUser("testuser", "password321");
    console.log(loginResult);
    console.log(newUser);
    console.log(User.password)
}

test().catch(console.error);




