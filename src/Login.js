import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [users, setUsers] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/users")
      .then((res) => setUsers(res.data))
      .catch(() => setUsers([]));
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");

    // ตรวจสอบกับข้อมูล users ที่ดึงมาจาก backend
    const found = users.find(
      (u) => u.username === username && u.password === password
    );
    if (found) {
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("userType", found.userType);
      localStorage.setItem("loginUser", found.username);

      // นำทางตาม userType
      if (found.userType === "manager") {
        navigate("/manager");
      } else {
        navigate("/files");
      }
    } else {
      setError("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
    }
  };

  const handleGuestLogin = () => {
    localStorage.setItem("isLoggedIn", "true");
    localStorage.setItem("loginUser", "guest");
    localStorage.setItem("userType", "guest");
    navigate("/files");
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>
        ระบบจัดการฐานข้อมูลโครงการยุทธศาสตร์มหาวิทยาลัยราชภัฏเลย
        <br />
        เพื่อการพัฒนาท้องถิ่น
        <br />
        กรณีศึกษาคณะวิทยาศาสตร์และเทคโนโลยี
      </h1>

      <div style={styles.formBox}>
        <h2 style={styles.formTitle}>เข้าสู่ระบบ</h2>

        <form onSubmit={handleLogin}>
          <input
            type="text"
            placeholder="ชื่อผู้ใช้"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={styles.input}
            required
          />

          <div style={{ position: "relative" }}>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="รหัสผ่าน"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              style={styles.toggleBtn}
            >
              {showPassword ? "ซ่อน" : "แสดง"}
            </button>
          </div>

          {error && <p style={styles.error}>{error}</p>}

          <button type="submit" style={styles.loginBtn}>
            เข้าสู่ระบบ
          </button>
        </form>

        <button onClick={handleGuestLogin} style={styles.guestBtn}>
          เข้าสู่ระบบผู้เข้าใช้ทั่วไป
        </button>
      </div>
    </div>
  );
}

// Styles
const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100vh",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    fontFamily: "Arial, sans-serif",
    padding: "0 16px",
  },
  title: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: "clamp(22px, 4vw, 28px)",
    textAlign: "center",
    marginBottom: 32,
    lineHeight: 1.4,
    textShadow: "0 2px 8px #764ba2",
  },
  formBox: {
    background: "#fff",
    padding: "40px 32px",
    borderRadius: 20,
    boxShadow: "0 8px 25px rgba(0,0,0,0.15)",
    width: "100%",
    maxWidth: 380,
    transition: "all 0.3s",
  },
  formTitle: {
    textAlign: "center",
    marginBottom: 24,
    color: "#333",
    fontSize: 20,
  },
  input: {
    width: "100%",
    marginBottom: 16,
    padding: "12px 14px",
    fontSize: 16,
    borderRadius: 12,
    border: "1px solid #ddd",
    outline: "none",
    transition: "all 0.2s",
  },
  toggleBtn: {
    position: "absolute",
    right: 10,
    top: "50%",
    transform: "translateY(-50%)",
    background: "none",
    border: "none",
    cursor: "pointer",
    color: "#764ba2",
    fontSize: 14,
    fontWeight: "bold",
    padding: 0,
  },
  error: {
    color: "red",
    marginBottom: 16,
    textAlign: "center",
    fontWeight: "bold",
  },
  loginBtn: {
    width: "100%",
    padding: 12,
    fontSize: 16,
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    color: "#fff",
    border: "none",
    borderRadius: 12,
    cursor: "pointer",
    fontWeight: "bold",
    marginBottom: 12,
    transition: "all 0.2s",
  },
  guestBtn: {
    width: "100%",
    padding: 12,
    fontSize: 16,
    background: "#f5f5f5",
    color: "#333",
    border: "1px solid #ddd",
    borderRadius: 12,
    cursor: "pointer",
    fontWeight: "bold",
    transition: "all 0.2s",
  },
};
