import React from "react";
import { useParams, useNavigate } from "react-router-dom";

export default function UserDetail() {
  const { fileName } = useParams();
  const navigate = useNavigate();
  const files = JSON.parse(localStorage.getItem("files") || "{}");
  const raw = files[fileName];
  let data = {};

  try {
    data = JSON.parse(raw);
  } catch {
    return <p>ไม่พบข้อมูลของไฟล์: {fileName}</p>;
  }

  return (
    <div style={{ padding: 32 }}>
      <button
        onClick={() => navigate("/user")}
        style={{
          marginBottom: 24,
          background: "#1976d2",
          color: "#fff",
          border: "none",
          borderRadius: "8px",
          padding: "8px 18px",
          fontSize: 18,
          cursor: "pointer",
        }}
      >
        กลับไปหน้ารายชื่อผู้ดำเนินโครงการ
      </button>
      <h2 style={{ marginBottom: 24 }}>รายละเอียดหัวหน้าโครงการ</h2>
      <table
        style={{
          width: "100%",
          maxWidth: 600,
          borderCollapse: "collapse",
          fontSize: 18,
          background: "#fff",
          boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
          marginBottom: 32,
        }}
      >
        <tbody>
          <tr>
            <th
              style={{
                textAlign: "left",
                background: "#1976d2",
                color: "#fff",
                padding: "10px",
                width: 200,
                border: "1px solid #ccc",
              }}
            >
              ชื่อไฟล์
            </th>
            <td style={{ padding: "10px", border: "1px solid #ccc" }}>
              {fileName}
            </td>
          </tr>
          <tr>
            <th
              style={{
                textAlign: "left",
                background: "#f0f4f8",
                padding: "10px",
                border: "1px solid #ccc",
              }}
            >
              ชื่อหัวหน้าโครงการ
            </th>
            <td style={{ padding: "10px", border: "1px solid #ccc" }}>
              {data.leaderName || "ไม่ระบุ"}
            </td>
          </tr>
          <tr>
            <th
              style={{
                textAlign: "left",
                background: "#f0f4f8",
                padding: "10px",
                border: "1px solid #ccc",
              }}
            >
              ตำแหน่ง
            </th>
            <td style={{ padding: "10px", border: "1px solid #ccc" }}>
              {data.leaderPosition || "-"}
            </td>
          </tr>
          <tr>
            <th
              style={{
                textAlign: "left",
                background: "#f0f4f8",
                padding: "10px",
                border: "1px solid #ccc",
              }}
            >
              คณะ/สำนัก/ศูนย์/สถานี
            </th>
            <td style={{ padding: "10px", border: "1px solid #ccc" }}>
              {data.department || "-"}
            </td>
          </tr>
          <tr>
            <th
              style={{
                textAlign: "left",
                background: "#f0f4f8",
                padding: "10px",
                border: "1px solid #ccc",
              }}
            >
              โทรศัพท์
            </th>
            <td style={{ padding: "10px", border: "1px solid #ccc" }}>
              {data.phone || "-"}
            </td>
          </tr>
          <tr>
            <th
              style={{
                textAlign: "left",
                background: "#f0f4f8",
                padding: "10px",
                border: "1px solid #ccc",
              }}
            >
              E-mail
            </th>
            <td style={{ padding: "10px", border: "1px solid #ccc" }}>
              {data.email || "-"}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
