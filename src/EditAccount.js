import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function EditAccount() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    username: "",
    password: "",
    userType: "staff",
  });
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/users")
      .then((res) => setUsers(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [saving]);

  const handleAddUser = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) {
        await axios.put(`http://localhost:5000/api/users/${editId}`, form);
        setEditId(null);
      } else {
        await axios.post("http://localhost:5000/api/users", form);
      }
      setForm({ username: "", password: "", userType: "staff" });
    } catch (err) {
      alert("บันทึกข้อมูลไม่สำเร็จ");
    }
    setSaving(false);
  };

  const handleEdit = (user) => {
    setForm({
      username: user.username,
      password: user.password,
      userType: user.userType,
    });
    setEditId(user.id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("คุณต้องการลบผู้ใช้นี้ใช่หรือไม่?")) return;
    setSaving(true);
    try {
      await axios.delete(`http://localhost:5000/api/users/${id}`);
    } catch (err) {
      alert("ลบข้อมูลไม่สำเร็จ");
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #e3f0fc 0%, #f8fafc 100%)",
        }}
      >
        <p style={{ color: "#1976d2", fontSize: 22, fontWeight: "bold" }}>
          ⏳ กำลังโหลดข้อมูล...
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #e3f0fc 0%, #f8fafc 100%)",
        padding: "32px 0",
      }}
    >
      <div
        style={{
          maxWidth: 900,
          margin: "0 auto",
          background: "#fff",
          borderRadius: 18,
          boxShadow: "0 2px 16px #e0e7ef",
          padding: "32px 24px",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 32,
          }}
        >
          <h1
            style={{
              fontSize: 28,
              fontWeight: "bold",
              color: "#1976d2",
              letterSpacing: 1,
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            👥 จัดการบัญชีผู้ใช้งาน
          </h1>
          <button
            onClick={() => navigate(-1)}
            style={{
              background: "#fff",
              border: "1px solid #1976d2",
              color: "#1976d2",
              fontWeight: "bold",
              fontSize: 16,
              padding: "8px 24px",
              borderRadius: 10,
              boxShadow: "0 2px 8px #e3f0fc",
              cursor: "pointer",
              transition: "0.2s",
            }}
          >
            ← กลับ
          </button>
        </div>

        {/* Form */}
        <div
          style={{
            background: "#f8fafc",
            borderRadius: 12,
            padding: "24px 18px",
            marginBottom: 32,
            boxShadow: "0 1px 6px #e3f0fc",
          }}
        >
          <h2
            style={{
              fontSize: 20,
              fontWeight: "bold",
              color: "#1976d2",
              marginBottom: 18,
            }}
          >
            {editId ? "✏️ แก้ไขผู้ใช้" : "➕ เพิ่มผู้ใช้ใหม่"}
          </h2>
          <form
            style={{
              display: "flex",
              gap: 16,
              flexWrap: "wrap",
              alignItems: "center",
            }}
            onSubmit={handleAddUser}
          >
            <input
              type="text"
              placeholder="Username"
              style={{
                border: "1px solid #bcd",
                borderRadius: 8,
                padding: "10px 16px",
                fontSize: 16,
                minWidth: 120,
              }}
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              required
            />
            <input
              type="text"
              placeholder="Password"
              style={{
                border: "1px solid #bcd",
                borderRadius: 8,
                padding: "10px 16px",
                fontSize: 16,
                minWidth: 120,
              }}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
            <select
              style={{
                border: "1px solid #bcd",
                borderRadius: 8,
                padding: "10px 16px",
                fontSize: 16,
                minWidth: 120,
              }}
              value={form.userType}
              onChange={(e) => setForm({ ...form, userType: e.target.value })}
            >
              <option value="admin">Admin</option>
              <option value="staff">Staff</option>
              <option value="manager">Manager</option>
              <option value="guest">Guest</option>
            </select>
            <button
              type="submit"
              style={{
                background: "#1976d2",
                color: "#fff",
                fontWeight: "bold",
                border: "none",
                borderRadius: 8,
                padding: "10px 24px",
                fontSize: 16,
                cursor: "pointer",
                boxShadow: "0 2px 8px #bcd",
                transition: "0.2s",
              }}
              disabled={saving}
            >
              {saving
                ? "⏳ กำลังบันทึก..."
                : editId
                ? "💾 บันทึกการแก้ไข"
                : "💾 บันทึก"}
            </button>
            {editId && (
              <button
                type="button"
                style={{
                  background: "#bcd",
                  color: "#333",
                  fontWeight: "bold",
                  border: "none",
                  borderRadius: 8,
                  padding: "10px 24px",
                  fontSize: 16,
                  cursor: "pointer",
                  marginLeft: 8,
                }}
                onClick={() => {
                  setEditId(null);
                  setForm({ username: "", password: "", userType: "staff" });
                }}
              >
                ❌ ยกเลิก
              </button>
            )}
          </form>
        </div>

        {/* User Table */}
        <div
          style={{
            background: "#f8fafc",
            borderRadius: 12,
            padding: "24px 18px",
            boxShadow: "0 1px 6px #e3f0fc",
          }}
        >
          <h2
            style={{
              fontSize: 20,
              fontWeight: "bold",
              color: "#1976d2",
              marginBottom: 10,
            }}
          >
            📋 รายชื่อผู้ใช้งาน
          </h2>
          <p
            style={{
              marginBottom: 16,
              color: "#d32f2f",
              fontSize: 15,
              fontStyle: "italic",
            }}
          >
            * รหัสผ่านที่แสดงนี้เป็นรหัสที่บันทึกไว้ในระบบ
          </p>
          <div
            style={{
              overflowX: "auto",
              borderRadius: 10,
              border: "1px solid #e0e7ef",
            }}
          >
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: 16,
              }}
            >
              <thead>
                <tr
                  style={{
                    background: "linear-gradient(90deg, #1976d2 0%, #64b5f6 100%)",
                    color: "#fff",
                  }}
                >
                  <th style={{ padding: "12px" }}>ID</th>
                  <th style={{ padding: "12px" }}>Username</th>
                  <th style={{ padding: "12px" }}>Password</th>
                  <th style={{ padding: "12px" }}>User Type</th>
                  <th style={{ padding: "12px", textAlign: "center" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr
                    key={u.id}
                    style={{
                      borderBottom: "1px solid #e0e7ef",
                      background: "#fff",
                    }}
                  >
                    <td style={{ padding: "10px", color: "#1976d2" }}>{u.id}</td>
                    <td style={{ padding: "10px", fontWeight: "bold" }}>
                      {u.username}
                    </td>
                    <td style={{ padding: "10px", color: "#555" }}>{u.password}</td>
                    <td style={{ padding: "10px" }}>
                      <span
                        style={{
                          padding: "6px 16px",
                          borderRadius: 16,
                          fontWeight: "bold",
                          fontSize: 14,
                          background:
                            u.userType === "admin"
                              ? "#ffebee"
                              : u.userType === "manager"
                              ? "#fffde7"
                              : u.userType === "staff"
                              ? "#e8f5e9"
                              : "#ececec",
                          color:
                            u.userType === "admin"
                              ? "#d32f2f"
                              : u.userType === "manager"
                              ? "#fbc02d"
                              : u.userType === "staff"
                              ? "#388e3c"
                              : "#333",
                        }}
                      >
                        {u.userType}
                      </span>
                    </td>
                    <td style={{ padding: "10px", textAlign: "center" }}>
                      <button
                        style={{
                          background: "#ffd600",
                          color: "#333",
                          border: "none",
                          borderRadius: 8,
                          padding: "8px 18px",
                          fontWeight: "bold",
                          marginRight: 8,
                          cursor: "pointer",
                          boxShadow: "0 2px 8px #eee",
                          fontSize: 15,
                        }}
                        onClick={() => handleEdit(u)}
                      >
                        ✏️ แก้ไข
                      </button>
                      <button
                        style={{
                          background: "#d32f2f",
                          color: "#fff",
                          border: "none",
                          borderRadius: 8,
                          padding: "8px 18px",
                          fontWeight: "bold",
                          cursor: "pointer",
                          boxShadow: "0 2px 8px #eee",
                          fontSize: 15,
                        }}
                        onClick={() => handleDelete(u.id)}
                      >
                        🗑️ ลบ
                      </button>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td
                      colSpan="5"
                      style={{
                        textAlign: "center",
                        color: "#888",
                        padding: "24px",
                        fontStyle: "italic",
                      }}
                    >
                      ❌ ไม่พบข้อมูลผู้ใช้
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
