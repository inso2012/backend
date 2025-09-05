const mongoose = require('mongoose');

/**
 * Todo Schema
 */
const todoSchema = new mongoose.Schema({
    title: { type: String, required: true },
    completed: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
});

const Todo = mongoose.model('Todo', todoSchema);

/**
 * Create a new todo item
 * @async
 * @param {string} title - The title of the todo
 * @returns {Promise<Object>} The created todo object
 */
async function createTodo(title) {
    const todo = new Todo({ title });
    await todo.save();
    return todo;
}

/**
 * Get all todo items
 * @async
 * @returns {Promise<Array>} List of todos
 */
async function getTodos() {
    return await Todo.find();
}

/**
 * Update a todo item
 * @async
 * @param {string} id - The todo's id
 * @param {Object} updates - Fields to update
 * @returns {Promise<Object|null>} The updated todo or null
 */
async function updateTodo(id, updates) {
    return await Todo.findByIdAndUpdate(id, updates, { new: true });
}

/**
 * Delete a todo item
 * @async
 * @param {string} id - The todo's id
 * @returns {Promise<void>}
 */
async function deleteTodo(id) {
    await Todo.findByIdAndDelete(id);
}

module.exports = { createTodo, getTodos, updateTodo, deleteTodo, Todo };

// Example usage (for testing)
async function test() {
    await Todo.deleteMany({}); // Clear all todos
    const todo1 = await createTodo('Learn Node.js');
    const todo2 = await createTodo('Build a todo app');
    await updateTodo(todo1._id, { completed: true });
    const todos = await getTodos();
    console.log('All Todos:', todos);
    await deleteTodo(todo2._id);
    console.log('After Deletion:', await getTodos());
}

// Uncomment to run test
// mongoose.connect('mongodb://localhost:27017/ranovax').then(test).catch(console.error);
