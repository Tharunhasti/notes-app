const { Pool } = require("pg");

const pool = new Pool({
    user: "notesuser",
    host: "localhost",
    database: "notesdb",
    password: "notespass123",
    port: 5433,
});

module.exports = pool;