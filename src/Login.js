import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import ManagerPage from "./ManagerPage";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = e => {
    e.preventDefault();
    setError("");

    if (username === "manager" && password === "9999") {
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("userType", "manager");
      localStorage.setItem("loginUser", username);
      navigate("/manager");
    } else if (username === "admin" && password === "1234") {
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("userType", "admin");
      localStorage.setItem("loginUser", username);
      navigate("/files");
    } else if (username === "เจ้าหน้าที่บันทึกข้อมูล" && password === "5678") {
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("userType", "staff");
      localStorage.setItem("loginUser", username);
      navigate("/files");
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
    <div style={{ 
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      minHeight: "100vh",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      fontFamily: "Arial, sans-serif"
    }}>
      {/* หัวข้อเข้าๆ */}
      <h1 style={{
        color: "#fff",
        fontWeight: "bold",
        fontSize: "clamp(22px, 4vw, 28px)",
        textAlign: "center",
        marginBottom: 32,
        textShadow: "0 2px 8px #764ba2"
      }}>
        ระบบจัดการฐานข้อมูลโครงการยุทธศาสตร์มหาวิทยาลัยราชภัฏเลย<br />
        เพื่อการพัฒนาท้องถิ่น<br />
        กรณีศึกษาคณะวิทยาศาสตร์และเทคโนโลยี
      </h1>
      <div style={{
        background: "#fff",
        padding: "40px 32px",
        borderRadius: "20px",
        boxShadow: "0 8px 25px rgba(0,0,0,0.15)",
        width: "100%",
        maxWidth: "380px"
      }}>
        <h2 style={{ textAlign: "center", marginBottom: 24, color: "#333" }}>เข้าสู่ระบบ</h2>
        
        <form onSubmit={handleLogin}>
          <input
            type="text"
            placeholder="ชื่อผู้ใช้"
            value={username}
            onChange={e => setUsername(e.target.value)}
            style={{
              width: "100%",
              marginBottom: 16,
              padding: "12px 14px",
              fontSize: 16,
              borderRadius: 12,
              border: "1px solid #ddd",
              outline: "none",
              transition: "all 0.2s"
            }}
            required
            onFocus={e => e.target.style.border = "1px solid #667eea"}
            onBlur={e => e.target.style.border = "1px solid #ddd"}
          />
          <div style={{ position: "relative", marginBottom: 16 }}>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="รหัสผ่าน"
              value={password}
              onChange={e => setPassword(e.target.value)}
              style={{
                width: "100%",
                padding: "12px 14px",
                fontSize: 16,
                borderRadius: 12,
                border: "1px solid #ddd",
                outline: "none",
                transition: "all 0.2s"
              }}
              required
              onFocus={e => e.target.style.border = "1px solid #667eea"}
              onBlur={e => e.target.style.border = "1px solid #ddd"}
            />
            <button
              type="button"
              onClick={() => setShowPassword(v => !v)}
              style={{
                position: "absolute",
                right: 10,
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#764ba2",
                fontSize: 16,
                padding: 0
              }}
              tabIndex={-1}
              aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
            >
              {showPassword ? "ซ่อน" : "แสดง"}
            </button>
          </div>
          {error && <p style={{ color: "red", marginBottom: 16, textAlign: "center" }}>{error}</p>}
          <button
            type="submit"
            style={{
              width: "100%",
              padding: "12px",
              fontSize: 16,
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "#fff",
              border: "none",
              borderRadius: 12,
              cursor: "pointer",
              fontWeight: "bold",
              transition: "transform 0.2s"
            }}
            onMouseEnter={e => e.target.style.transform = "scale(1.02)"}
            onMouseLeave={e => e.target.style.transform = "scale(1)"}
          >
            เข้าสู่ระบบ
          </button>
        </form>

        <button
          onClick={handleGuestLogin}
          style={{
            width: "100%",
            marginTop: 16,
            padding: "12px",
            fontSize: 16,
            background: "#f5f5f5",
            color: "#333",
            border: "1px solid #ddd",
            borderRadius: 12,
            cursor: "pointer",
            fontWeight: "bold",
            transition: "background 0.2s"
          }}
          onMouseEnter={e => e.target.style.background = "#eee"}
          onMouseLeave={e => e.target.style.background = "#f5f5f5"}
        >
          เข้าสู่ระบบผู้เข้าใช้ทั่วไป
        </button>
      </div>
    </div>
  );
}
