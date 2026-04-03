import { useEffect, useState } from "react";

function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState(null);

  const [studentRows, setStudentRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removeImage, setRemoveImage] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
const [totalPages, setTotalPages] = useState(1);
const [totalStudentCount, setTotalStudentCount] = useState(0);
const [originalStudent, setOriginalStudent] = useState(null);

  const [formData, setFormData] = useState({
  name: "",
  email: "",
  age: "",
  course: "",
  image: null,
  existingImage: "",
});

const [userInfo, setUserInfo] = useState(() => {
  const savedUser = localStorage.getItem("userInfo");
  return savedUser ? JSON.parse(savedUser) : null;
});

const [authMode, setAuthMode] = useState("login");
const [authForm, setAuthForm] = useState({
  name: "",
  email: "",
  password: "",
});

  const [activities, setActivities] = useState(() => {
    const saved = localStorage.getItem("activities");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
  if (userInfo) {
    localStorage.setItem("userInfo", JSON.stringify(userInfo));
  } else {
    localStorage.removeItem("userInfo");
  }
}, [userInfo]);

  useEffect(() => {
  fetchStudents(currentPage);
}, [currentPage]);

  useEffect(() => {
    localStorage.setItem("activities", JSON.stringify(activities));
  }, [activities]);

  const fetchStudents = async (page = currentPage) => {
  try {
    setLoading(true);

    const response = await fetch(
      `https://student-management-backend-dawz.onrender.com/students?page=${page}&limit=5`
    );

    const data = await response.json();

    setStudentRows(data.students);
    setCurrentPage(data.currentPage);
    setTotalPages(data.totalPages);
    setTotalStudentCount(data.totalStudents);

  } catch (error) {
    console.error("Error fetching students:", error);
  } finally {
    setLoading(false);
  }
};

  const filteredStudents = studentRows.filter((student) => {
    const keyword = search.toLowerCase();
    return (
      student.name.toLowerCase().includes(keyword) ||
      student.course.toLowerCase().includes(keyword)
    );
  });

  const totalStudents = studentRows.length;

  const uniqueCourses = [...new Set(studentRows.map((student) => student.course))];
  const totalCourses = uniqueCourses.length;

  const csStudents = studentRows.filter(
    (student) => student.course.toLowerCase() === "computer science"
  ).length;

  const mathStudents = studentRows.filter(
    (student) => student.course.toLowerCase() === "mathematics"
  ).length;

  const courseCounts = uniqueCourses.map((course) => ({
    label: course,
    value: studentRows.filter(
      (student) => student.course.toLowerCase() === course.toLowerCase()
    ).length,
  }));

  const chartData =
    courseCounts.length > 0
      ? courseCounts
      : [
          { label: "No Data", value: 1 },
        ];

  const handleInputChange = (e) => {
  const { name, value, files } = e.target;

  setFormData((prev) => ({
    ...prev,
    [name]: files ? files[0] : value,
  }));
};

  const resetForm = () => {
    setFormData(
      {
  name: "",
  email: "",
  age: "",
  course: "",
  image: null,
  existingImage: "",
}
    );
    setEditingStudentId(null);
    setRemoveImage(false);
    setShowModal(false);
    setOriginalStudent(null);
  };

  const handleAddOrUpdateStudent = async (e) => {
  e.preventDefault();

  try {
    let response;

    const formDataToSend = new FormData();
    formDataToSend.append("name", formData.name);
    formDataToSend.append("email", formData.email);
    formDataToSend.append("age", formData.age);
    formDataToSend.append("course", formData.course);
    formDataToSend.append("removeImage", removeImage);

    if (formData.image) {
      formDataToSend.append("image", formData.image);
    }

    if (editingStudentId) {
      response = await fetch(
        `https://student-management-backend-dawz.onrender.com/students/${editingStudentId}`,
        {
          method: "PUT",
          body: formDataToSend, // 
        }
      );
    } else {
      response = await fetch("https://student-management-backend-dawz.onrender.com/students", {
        method: "POST",
        body: formDataToSend, 
      });
    }

    if (!response.ok) {
      throw new Error("Failed to save student");
    }

    await fetchStudents();

    let activityMessage = "";

if (editingStudentId) {
  if (removeImage) {
    activityMessage = `${formData.name} removed profile photo`;
  } else if (formData.image) {
    activityMessage = `${formData.name} updated profile photo`;
  } else if (originalStudent && originalStudent.course !== formData.course) {
    activityMessage = `${formData.name} changed course to ${formData.course}`;
  } else if (originalStudent && String(originalStudent.age) !== String(formData.age)) {
    activityMessage = `${formData.name} updated age`;
  } else if (originalStudent && originalStudent.email !== formData.email) {
    activityMessage = `${formData.name} updated email`;
  } else if (originalStudent && originalStudent.name !== formData.name) {
    activityMessage = `${formData.name} updated name`;
  } else {
    activityMessage = `${formData.name} updated details`;
  }
} else {
  activityMessage = formData.image
    ? `${formData.name} added with profile photo`
    : `${formData.name} added`;
}

setActivities((prev) => [activityMessage, ...prev.slice(0, 4)]);

    resetForm();

    alert(
      editingStudentId
        ? "Student updated successfully"
        : "Student added successfully"
    );
  } catch (error) {
    console.error("Error saving student:", error);
    alert("Failed to save student");
  }
};

  const handleDeleteStudent = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`https://student-management-backend-dawz.onrender.com/students/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete student");
      }

      await fetchStudents();

      setActivities((prev) => [
        "Deleted a student",
        ...prev.slice(0, 4),
      ]);

      alert("Student deleted successfully");
    } catch (error) {
      console.error("Error deleting student:", error);
      alert("Failed to delete student");
    }
  };

  const handleEditStudent = (student) => {
    setEditingStudentId(student._id);
    setOriginalStudent(student);
    setFormData({
  name: student.name,
  email: student.email,
  age: student.age,
  course: student.course,
  image: null,
  existingImage: student.image || "",
});
setRemoveImage(false);
    setShowModal(true);
  };

  const handleOpenAddModal = () => {
    setEditingStudentId(null);
    setFormData(
      {
  name: "",
  email: "",
  age: "",
  course: "",
  image: null,
  existingImage: "",
}
    );
    setShowModal(true);
    setRemoveImage(false);
  };

const handleAuthInputChange = (e) => {
  const { name, value } = e.target;
  setAuthForm((prev) => ({
    ...prev,
    [name]: value,
  }));
};

const handleAuthSubmit = async (e) => {
  e.preventDefault();

  try {
    const endpoint =
      authMode === "login"
        ? "https://student-management-backend-dawz.onrender.com/api/auth/login"
        : "https://student-management-backend-dawz.onrender.com/api/auth/register";

    const payload =
      authMode === "login"
        ? {
            email: authForm.email,
            password: authForm.password,
          }
        : {
            name: authForm.name,
            email: authForm.email,
            password: authForm.password,
          };

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Authentication failed");
    }

    setUserInfo(data);

    setAuthForm({
      name: "",
      email: "",
      password: "",
    });

    alert(authMode === "login" ? "Login successful" : "Registration successful");
  } catch (error) {
    console.error("Auth error:", error);
    alert(error.message || "Authentication failed");
  }
};

const handleLogout = () => {
  setUserInfo(null);
};
  
if (!userInfo) {
  return (
    <div className="auth-page">
      <div className="auth-box">
        <h2 className="auth-title">
          {authMode === "login" ? "Login" : "Register"}
        </h2>

        <form className="auth-form" onSubmit={handleAuthSubmit}>
          {authMode === "register" && (
            <div className="form-group">
              <label>Name</label>
              <input
                type="text"
                name="name"
                value={authForm.name}
                onChange={handleAuthInputChange}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={authForm.email}
              onChange={handleAuthInputChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={authForm.password}
              onChange={handleAuthInputChange}
              required
            />
          </div>

          <button type="submit" className="save-btn">
            {authMode === "login" ? "Login" : "Register"}
          </button>
        </form>

        <p>
          {authMode === "login"
            ? "Don't have an account?"
            : "Already have an account?"}

          <button
            onClick={() =>
              setAuthMode((prev) =>
                prev === "login" ? "register" : "login"
              )
            }
          >
            {authMode === "login" ? "Register" : "Login"}
          </button>
        </p>
      </div>
    </div>
  );
}

  return (
    <div>
      <nav className="navbar">
        <div className="navbar-title">Student Management System</div>

        <div className="navbar-links">
          <button
            className={`nav-link ${activePage === "dashboard" ? "active" : ""}`}
            onClick={() => setActivePage("dashboard")}
          >
            Dashboard
          </button>

          <button
            className={`nav-link ${activePage === "students" ? "active" : ""}`}
            onClick={() => setActivePage("students")}
          >
            Students
          </button>

          <button className="nav-link" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <main className="main-content">
        {activePage === "dashboard" ? (
          <>
            <h2 className="page-title">Dashboard</h2>

            <section className="stats-grid">
              <div className="stat-card green">
                <p>Total Students</p>
                <h3>{totalStudents}</h3>
              </div>

              <div className="stat-card blue">
                <p>Courses Offered</p>
                <h3>{totalCourses}</h3>
              </div>

              <div className="stat-card teal">
                <p>CS Students</p>
                <h3>{csStudents}</h3>
              </div>

              <div className="stat-card orange">
                <p>Math Students</p>
                <h3>{mathStudents}</h3>
              </div>
            </section>

            <section className="dashboard-grid">
              <div className="content-box">
                <h3 className="box-title">Students Per Course</h3>

                <div className="chart-area">
                  {chartData.map((item) => (
                    <div key={item.label} className="chart-item">
                      <div
                        className="chart-bar"
                        style={{ height: `${Math.max(item.value * 20, 40)}px` }}
                      ></div>
                      <span className="chart-label">{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="content-box">
                <h3 className="box-title">Recent Activity</h3>

                <div className="activity-list">
                  {activities.length === 0 ? (
                    <div className="no-data">No recent activity</div>
                  ) : (
                    activities.map((activity, index) => (
                      <div key={index} className="activity-item">
                        <span className="activity-dot"></span>
                        <span>{activity}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </section>
          </>
        ) : (
          <>
            <div className="students-header">
              <h2 className="page-title">Students</h2>

              <div className="students-actions">
                <input
                  type="text"
                  placeholder="Search by name or course"
                  className="search-input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <button className="add-btn" onClick={handleOpenAddModal}>
                  + Add Student
                </button>
              </div>
            </div>

            <div className="content-box">
              <table className="students-table">
                <thead>
                  <tr>
  <th>Photo</th>
  <th>Name</th>
  <th>Email</th>
  <th>Age</th>
  <th>Course</th>
  <th>Actions</th>
</tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="no-data">
                        Loading students...
                      </td>
                    </tr>
                  ) : filteredStudents.length > 0 ? (
                    filteredStudents.map((student) => (
                      <tr key={student._id}>
  <td>
    {student.image ? (
      <img
        src={`https://student-management-backend-dawz.onrender.com${student.image}`}
        alt={student.name}
        className="student-photo"
      />
    ) : (
      <div className="student-photo placeholder">No Image</div>
    )}
  </td>
  <td>{student.name}</td>
  <td>{student.email}</td>
  <td>{student.age}</td>
  <td>{student.course}</td>
  <td>
                          <button
                            className="table-btn edit-btn"
                            onClick={() => handleEditStudent(student)}
                          >
                            Edit
                          </button>
                          <button
                            className="table-btn delete-btn"
                            onClick={() => handleDeleteStudent(student._id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="no-data">
                        No students found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="pagination-controls">
  <button
    className="pagination-btn"
    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
    disabled={currentPage === 1}
  >
    Previous
  </button>

  <span className="pagination-info">
    Page {currentPage} of {totalPages}
  </span>

  <button
    className="pagination-btn"
    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
    disabled={currentPage === totalPages}
  >
    Next
  </button>
</div>
          </>
        )}
      </main>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="modal-header">
              <h3>{editingStudentId ? "Edit Student" : "Add Student"}</h3>
              <button className="modal-close" onClick={resetForm}>
                ×
              </button>
            </div>

            <form className="student-form" onSubmit={handleAddOrUpdateStudent}>
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter student name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter email address"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Age</label>
                <input
                  type="number"
                  name="age"
                  placeholder="Enter age"
                  value={formData.age}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Course</label>
                <input
                  type="text"
                  name="course"
                  placeholder="Enter course name"
                  value={formData.course}
                  onChange={handleInputChange}
                  required
                />
              </div>

              {editingStudentId && formData.existingImage && !removeImage && !formData.image && (
  <div className="form-group">
    <label>Current Profile Image</label>

    <img
      src={`https://student-management-backend-dawz.onrender.com${formData.existingImage}`}
      alt="Current"
      className="student-photo"
    />

    <button
      type="button"
      className="table-btn delete-btn"
      onClick={() => setRemoveImage(true)}
    >
      Remove Current Image
    </button>
  </div>
)}

         <div className="form-group">
  <label>Profile Image</label>
  <input
    type="file"
    name="image"
    accept="image/*"
    onChange={handleInputChange}
  />

  {formData.image && (
    <button
      type="button"
      className="table-btn delete-btn"
      onClick={() =>
        setFormData((prev) => ({
          ...prev,
          image: null,
        }))
      }
    >
      Remove Selected File
    </button>
  )}
</div>     

              <div className="form-actions">
                <button type="button" className="cancel-btn" onClick={resetForm}>
                  Cancel
                </button>
                <button type="submit" className="save-btn">
                  {editingStudentId ? "Update Student" : "Save Student"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;