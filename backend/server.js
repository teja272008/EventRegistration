const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

// HOME ROUTE
app.get("/", (req, res) => {
    res.send("Event Registration API is Running!");
});

// GET: Display and filter registrations
app.get("/api/registrations", (req, res) => {
    const event = req.query.event;

    let sql = "SELECT * FROM registrations";
    let values = [];

    if (event) {
        sql += " WHERE event_name LIKE ?";
        values.push(`%${event}%`);
    }

    db.query(sql, values, (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(result);
    });
});

// POST: Add registration
app.post("/api/registrations", (req, res) => {
    const {
        student_id,
        student_name,
        email,
        event_name,
        event_category
    } = req.body;

    const sql = `INSERT INTO registrations
    (student_id, student_name, email, event_name, event_category)
    VALUES (?, ?, ?, ?, ?)`;

    db.query(sql, [
        student_id,
        student_name,
        email,
        event_name,
        event_category
    ], (err, result) => {
        if (err) {
            if (err.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    message: "Student already registered for this event!"
                });
            }

            return res.status(500).json({ error: err.message });
        }

        res.status(201).json({
            message: "Registration successful!",
            id: result.insertId
        });
    });
});

// PUT: Update registration
app.put("/api/registrations/:id", (req, res) => {
    const {
        student_id,
        student_name,
        email,
        event_name,
        event_category
    } = req.body;

    const sql = `UPDATE registrations SET
    student_id = ?,
    student_name = ?,
    email = ?,
    event_name = ?,
    event_category = ?
    WHERE id = ?`;

    db.query(sql, [
        student_id,
        student_name,
        email,
        event_name,
        event_category,
        req.params.id
    ], (err, result) => {
        if (err) {
            if (err.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    message: "Duplicate registration!"
                });
            }
            return res.status(500).json({ error: err.message });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Registration not found!"
            });
        }

        res.json({ message: "Registration updated successfully!" });
    });
});

// DELETE: Delete registration
app.delete("/api/registrations/:id", (req, res) => {
    db.query(
        "DELETE FROM registrations WHERE id = ?",
        [req.params.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Registration not found!"
                });
            }

            res.json({ message: "Registration deleted successfully!" });
        }
    );
});

// GET: Event-wise participant count
app.get("/api/events/counts", (req, res) => {
    const sql = `SELECT event_name,
                 COUNT(*) AS participant_count
                 FROM registrations
                 GROUP BY event_name`;

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.json(result);
    });
});

// START SERVER
app.listen(5000, () => {
    console.log("Server running at http://localhost:5000");
});