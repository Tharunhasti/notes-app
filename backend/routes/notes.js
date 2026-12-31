
const express = require("express");
const router = express.Router();

const db = require("../db");
const authenticateToken = require("../middleware/authMiddleware");

// GET: Fetch all notes
router.get("/", authenticateToken, async (req, res) => {
  try {
    const result = await db.query(
      "SELECT * FROM notes WHERE user_id = $1 ORDER BY created_at DESC",
      [req.user.user_id]
    );

    res.status(200).json({
      message: "Notes fetched successfully",
      notes: result.rows,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// POST: Create a note
router.post("/", authenticateToken, async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !title.trim()) {
        return res.status(400).json({
          message: "Title is required",
        });
      }

      if (!content || !content.trim()) {
        return res.status(400).json({
          message: "Content is required",
        });
      }

      if (title.trim().length > 100) {
        return res.status(400).json({
          message: "Title cannot exceed 100 characters",
        });
      }
    const result = await db.query(
      "INSERT INTO notes (user_id, title, content) VALUES ($1, $2, $3) RETURNING *",
      [req.user.user_id, title.trim(), content.trim()]
    );

    res.status(201).json({
      message: "Note created successfully",
      note: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// PUT: Update a note
router.put("/:id", authenticateToken, async (req, res) => {
  try {
    const { title, content } = req.body;
    const { id } = req.params;

    if (!title || !title.trim()) {
        return res.status(400).json({
          message: "Title is required",
        });
      }

      if (!content || !content.trim()) {
        return res.status(400).json({
          message: "Content is required",
        });
      }

      if (title.trim().length > 100) {
        return res.status(400).json({
          message: "Title cannot exceed 100 characters",
        });
      }

    const result = await db.query(
      `UPDATE notes
       SET title = $1, content = $2, updated_at = NOW()
       WHERE note_id = $3 AND user_id = $4
       RETURNING *`,
       [title.trim(), content.trim(), id, req.user.user_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Note not found" });
    }

    res.status(200).json({
      message: "Note updated successfully",
      note: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE: Delete a note
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      "DELETE FROM notes WHERE note_id = $1 AND user_id = $2 RETURNING *",
      [id, req.user.user_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Note not found" });
    }

    res.status(200).json({
      message: "Note deleted successfully",
      note: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
