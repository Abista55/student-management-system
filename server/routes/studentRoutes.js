const express = require("express");
const router = express.Router();
const Student = require("../models/Student");
const { body, validationResult } = require("express-validator");
const upload = require("../middleware/uploadMiddleware");

// CREATE student
router.post(
  "/",
  upload.single("image"),
  [
    body("name").notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email required"),
    body("age").isNumeric().withMessage("Age must be a number"),
    body("course").notEmpty().withMessage("Course is required"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const student = new Student({
  ...req.body,
  image: req.file ? `/uploads/${req.file.filename}` : "",
});
      await student.save();

      res.status(201).json(student);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);


// GET all students
router.get("/", async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 5;
    const skip = (page - 1) * limit;

    const totalStudents = await Student.countDocuments();

    const students = await Student.find()
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    res.json({
      students,
      currentPage: page,
      totalPages: Math.ceil(totalStudents / limit),
      totalStudents,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// GET single student
router.get("/", async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 5;
    const skip = (page - 1) * limit;

    const totalStudents = await Student.countDocuments();
    const students = await Student.find()
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    res.json({
      students,
      currentPage: page,
      totalPages: Math.ceil(totalStudents / limit),
      totalStudents,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// UPDATE student
router.put("/:id", upload.single("image"), async (req, res) => {
  try {
    const updatedData = {
  ...req.body,
};

if (req.body.removeImage === "true") {
  updatedData.image = "";
}
if (req.file) {
  updatedData.image = `/uploads/${req.file.filename}`;
}

if (req.file) {
  updatedData.image = `/uploads/${req.file.filename}`;
}

const student = await Student.findByIdAndUpdate(
  req.params.id,
  updatedData,
  { new: true }
);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// DELETE student
router.delete("/:id", async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json({ message: "Student deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;