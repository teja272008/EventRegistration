import React, { useState, useEffect } from "react";

function App() {
    const API = "http://localhost:5000";

    const [form, setForm] = useState({
        student_id: "",
        student_name: "",
        email: "",
        event_name: "",
        event_category: ""
    });

    const [registrations, setRegistrations] = useState([]);
    const [counts, setCounts] = useState([]);
    const [editId, setEditId] = useState(null);
    const [filter, setFilter] = useState("");

    // Load registrations
    const loadData = async () => {
        const response = await fetch(`${API}/api/registrations`);
        const data = await response.json();
        setRegistrations(data);

        const countResponse = await fetch(`${API}/api/events/counts`);
        const countData = await countResponse.json();
        setCounts(countData);
    };

    useEffect(() => {
        loadData();
    }, []);

    // Handle input
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    // Add or update registration
    const handleSubmit = async (e) => {
        e.preventDefault();

        const url = editId
            ? `${API}/api/registrations/${editId}`
            : `${API}/api/registrations`;

        const method = editId ? "PUT" : "POST";

        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(form)
        });

        const result = await response.json();
        alert(result.message || result.error);

        if (response.ok) {
            setForm({
                student_id: "",
                student_name: "",
                email: "",
                event_name: "",
                event_category: ""
            });

            setEditId(null);
            loadData();
        }
    };

    // Edit registration
    const handleEdit = (item) => {
        setForm({
            student_id: item.student_id,
            student_name: item.student_name,
            email: item.email,
            event_name: item.event_name,
            event_category: item.event_category
        });

        setEditId(item.id);
    };

    // Delete registration
    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete?")) {
            const response = await fetch(
                `${API}/api/registrations/${id}`,
                { method: "DELETE" }
            );

            const result = await response.json();
            alert(result.message);
            loadData();
        }
    };

    // Filter registrations
    const handleFilter = async () => {
        const response = await fetch(
            `${API}/api/registrations?event=${encodeURIComponent(filter)}`
        );

        const data = await response.json();
        setRegistrations(data);
    };

    // Reset filter
    const resetFilter = () => {
        setFilter("");
        loadData();
    };

    return (
        <div style={{ padding: "30px", fontFamily: "Arial" }}>
            <h1>Event Registration Management System</h1>

            <h2>Student Registration Form</h2>

            <form onSubmit={handleSubmit}>
                <input
                    name="student_id"
                    placeholder="Student ID"
                    value={form.student_id}
                    onChange={handleChange}
                    required
                />

                <input
                    name="student_name"
                    placeholder="Student Name"
                    value={form.student_name}
                    onChange={handleChange}
                    required
                />

                <input
                    name="email"
                    type="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={handleChange}
                    required
                />

                <input
                    name="event_name"
                    placeholder="Event Name"
                    value={form.event_name}
                    onChange={handleChange}
                    required
                />

                <select
                    name="event_category"
                    value={form.event_category}
                    onChange={handleChange}
                    required
                >
                    <option value="">Select Category</option>
                    <option value="Technical">Technical</option>
                    <option value="Cultural">Cultural</option>
                    <option value="Sports">Sports</option>
                    <option value="Workshop">Workshop</option>
                </select>

                <button type="submit">
                    {editId ? "Update Registration" : "Register"}
                </button>
            </form>

            <hr />

            <h2>Registered Participants</h2>

            <input
                placeholder="Enter event name to filter"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
            />

            <button onClick={handleFilter}>Filter</button>
            <button onClick={resetFilter}>Show All</button>

            <table border="1" cellPadding="10" cellSpacing="0">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Student ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Event</th>
                        <th>Category</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>
                    {registrations.map((item) => (
                        <tr key={item.id}>
                            <td>{item.id}</td>
                            <td>{item.student_id}</td>
                            <td>{item.student_name}</td>
                            <td>{item.email}</td>
                            <td>{item.event_name}</td>
                            <td>{item.event_category}</td>

                            <td>
                                <button onClick={() => handleEdit(item)}>
                                    Edit
                                </button>

                                <button onClick={() => handleDelete(item.id)}>
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <hr />

            <h2>Event-wise Participant Counts</h2>

            <table border="1" cellPadding="10">
                <thead>
                    <tr>
                        <th>Event Name</th>
                        <th>Participants</th>
                    </tr>
                </thead>

                <tbody>
                    {counts.map((item, index) => (
                        <tr key={index}>
                            <td>{item.event_name}</td>
                            <td>{item.participant_count}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default App;