import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation, Routes, Route } from "react-router-dom";
import axios from "axios";
import Login from "./Login";
import MapComponent from "./MapComponent";
import ManagerPage from "./ManagerPage";
import EditAccount from "./EditAccount";

function App() {
  const location = useLocation();
  const navigate = useNavigate();

  // ใช้ useMemo เพื่อให้ editData คงที่ ไม่เปลี่ยนทุก render
  const editData = useMemo(() => {
    return location.state?.fileData ? JSON.parse(location.state.fileData) : null;
  }, [location.state?.fileData]);

  // สร้าง state สำหรับฟอร์ม
  const [form, setForm] = useState({
    filename: '',
    budgetYear: '',
    projectName: '',
    leaderName: '',
    leaderPosition: '',
    department: '',
    phone: '',
    email: '',
    strategy: '',
    projectCode: '',
    lawYear: '',
    selectedMissions: ["", "", ""],
    internalUnits: [""],
    externalUnits: [""],
    projectStatus: [],
    objectives: ["", "", "", ""],
    outputs: ["", "", "", ""],
    outcomes: ["", "", "", ""],
    lat: 32.1582615544072,
    lng: 34.89155037133181,
    totalBudget: '',
    goal: '',
    targetArea: '',
    indicatorQuant: '',
    indicatorQual: '',
    importance: '',
    internalUnitCount: '',
    externalUnitCount: '',
  });

  // ถ้าเป็นโหมดแก้ไข ให้เติมข้อมูลเดิมแค่ครั้งเดียว
  useEffect(() => {
    if (!editData) return;
    setForm(prevForm => {
      if (prevForm.filename === editData.filename) return prevForm;
      return {
        ...prevForm,
        ...editData,
        selectedMissions: Array.isArray(editData.selectedMissions)
          ? editData.selectedMissions
          : (editData.selectedMissions ? JSON.parse(editData.selectedMissions) : ["", "", ""]),
        internalUnits: Array.isArray(editData.internalUnits)
          ? editData.internalUnits
          : (editData.internalUnits ? JSON.parse(editData.internalUnits) : [""]),
        externalUnits: Array.isArray(editData.externalUnits)
          ? editData.externalUnits
          : (editData.externalUnits ? JSON.parse(editData.externalUnits) : [""]),
        projectStatus: Array.isArray(editData.projectStatus)
          ? editData.projectStatus
          : (editData.projectStatus ? JSON.parse(editData.projectStatus) : []),
        objectives: Array.isArray(editData.objectives)
          ? editData.objectives
          : (editData.objectives ? JSON.parse(editData.objectives) : ["", "", "", ""]),
        outputs: Array.isArray(editData.outputs)
          ? editData.outputs
          : (editData.outputs ? JSON.parse(editData.outputs) : ["", "", "", ""]),
        outcomes: Array.isArray(editData.outcomes)
          ? editData.outcomes
          : (editData.outcomes ? JSON.parse(editData.outcomes) : ["", "", "", ""]),
        goal: editData.goal || '',
        targetArea: editData.targetArea || '',
        indicatorQuant: editData.indicatorQuant || '',
        indicatorQual: editData.indicatorQual || '',
        importance: editData.importance || '',
        internalUnitCount: editData.internalUnitCount || '',
        externalUnitCount: editData.externalUnitCount || '',
      };
    });
  }, [editData]);

  // ฟังก์ชันบันทึก/อัพเดท (คงข้อมูลเดิมไว้)
  const handleSaveOrUpdate = async () => {
    const isCreate = !editData;
    let currentFilename = isCreate
      ? `${form.projectName || "project"}_${Date.now()}`
      : form.filename;

    // รวมข้อมูลเดิมกับข้อมูลใหม่ (form จะทับ editData เฉพาะฟิลด์ที่แก้ไข)
    const dataToSave = editData
      ? { ...editData, ...form, filename: currentFilename }
      : { ...form, filename: currentFilename };

    if (!form.projectName) {
      alert("กรุณากรอกชื่อโครงการ");
      return;
    }

    try {
      if (isCreate) {
        await axios.post("http://localhost:5000/api/projects", dataToSave);
        alert("บันทึกข้อมูลสำเร็จ");
      } else {
        await axios.put(
          `http://localhost:5000/api/projects/${encodeURIComponent(currentFilename)}`,
          dataToSave
        );
        alert("อัพเดทข้อมูลสำเร็จ");
      }
      navigate("/files");
    } catch (e) {
      alert("บันทึกข้อมูลไม่สำเร็จ");
    }
  };

  const handleChange = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  // ตรวจสอบสถานะการล็อกอิน
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  const userType = localStorage.getItem("userType");
  if (!isLoggedIn && userType !== "guest") {
    return <Login />;
  }

  const loginUser = localStorage.getItem("loginUser") || "ผู้ใช้ไม่ระบุ";

  return (
    <div
      style={{
        width: "100vw", // เต็มจอแนวนอน
        minHeight: "100vh", // เต็มจอแนวตั้ง
        padding: "0",
        margin: "0",
        fontFamily: '"Roboto", "TH SarabunPSK", sans-serif',
        background: "linear-gradient(135deg, #e3f0fc 0%, #f8fafc 100%)",
        boxSizing: "border-box",
        overflowX: "hidden",
      }}
    >
      <div
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
          padding: "48px 32px 32px 32px",
        }}
      >
        {/* Notification */}
        {/* User Info and Logout */}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "24px", marginBottom: "40px" }}>
          <span style={{ ...styles.userInfo, background: "#1976d2", color: "#fff", fontSize: "1.5rem" }}>
            👤 {loginUser} {userType === "guest" && "(ผู้เข้าใช้ทั่วไป)"}
          </span>
          <button
            onClick={() => {
              localStorage.removeItem("isLoggedIn");
              localStorage.removeItem("loginUser");
              localStorage.removeItem("userType");
              navigate("/login");
            }}
            style={{ ...styles.logoutButton, fontSize: "1.5rem" }}
            aria-label="ออกจากระบบ"
          >
            🚪 ออกจากระบบ
          </button>
        </div>

        {/* Navigation Button */}
        <button
          onClick={() => navigate(userType === "guest" ? "/login" : "/files")}
          style={{ ...styles.navButton, fontSize: "1.5rem", marginBottom: "40px" }}
          aria-label="ไปหน้ารายชื่อไฟล์"
        >
          ← ไปหน้ารายชื่อไฟล์
        </button>

        {/* Form Title */}
        <h2 style={{ ...styles.h2, fontSize: "clamp(2.5rem, 6vw, 3.5rem)", color: "#1976d2", marginBottom: "12px" }}>
          แบบฟอร์มการจัดทำข้อเสนอโครงการ (โครงการหลัก)
        </h2>
        <h3 style={{ ...styles.h3, fontSize: "clamp(1.7rem, 4vw, 2.3rem)", color: "#1976d2" }}>
          แผนงานพื้นฐาน : โครงการยุทธศาสตร์มหาวิทยาลัยราชภัฏ<br />
          เพื่อการพัฒนาท้องถิ่น มหาวิทยาลัยราชภัฏเลย ประจำปีงบประมาณ&nbsp;
          <input
            type="text"
            placeholder="พ.ศ."
            style={{ ...styles.input, width: "120px", display: "inline-block", fontSize: "1.5rem" }}
            value={form.budgetYear}
            onChange={(e) => handleChange('budgetYear', e.target.value)}
            aria-label="ปีงบประมาณ"
          />
        </h3>
        <hr style={{ border: "1px solid #ccc", margin: "32px 0" }} />

        {/* Section 1: ข้อมูลโครงการ */}
        <Section title="1. ข้อมูลโครงการ">
          <InputField
            label="ชื่อโครงการ"
            value={form.projectName}
            onChange={(value) => handleChange('projectName', value)}
            placeholder="กรอกชื่อโครงการ"
          />
          <div style={styles.indent}>
            <InputField
              label="หัวหน้าโครงการ ชื่อ-นามสกุล"
              value={form.leaderName}
              onChange={(value) => handleChange('leaderName', value)}
              placeholder="ชื่อ-นามสกุล"
              inline
            />
            <InputField
              label="ตำแหน่ง"
              value={form.leaderPosition}
              onChange={(value) => handleChange('leaderPosition', value)}
              placeholder="ตำแหน่ง"
              inline
            />
            <InputField
              label="คณะ/สำนัก/ศูนย์/สถาบัน"
              value={form.department}
              onChange={(value) => handleChange('department', value)}
              placeholder="ชื่อหน่วยงาน"
            />
            <InputField
              label="โทรศัพท์"
              value={form.phone}
              onChange={(value) => handleChange('phone', value)}
              placeholder="เบอร์โทรศัพท์"
              inline
            />
            <InputField
              label="E-mail"
              type="email"
              value={form.email}
              onChange={(value) => handleChange('email', value)}
              placeholder="example@email.com"
              inline
            />
            <InputField
              label="ยุทธศาสตร์ที่"
              value={form.strategy}
              onChange={(value) => handleChange('strategy', value)}
              placeholder="เช่น 1. การพัฒนาท้องถิ่น"
            />
          </div>
          <InputField
            label="หมายเลขโครงการ"
            value={form.projectCode}
            onChange={(value) => handleChange('projectCode', value)}
            placeholder="กรอกหมายเลขโครงการ"
          />
        </Section>

        {/* Section: ความเชื่อมโยงพันธกิจ */}
        <Section title="ความเชื่อมโยงพันธกิจตามพระราชบัญญัติมหาวิทยาลัยราชภัฏ">
          <p style={{ fontSize: "18px" }}>
            พ.ศ.{" "}
            <input
              type="text"
              placeholder=""
              style={{ ...styles.input, width: "80px", display: "inline-block" }}
              value={form.lawYear}
              onChange={(e) => handleChange('lawYear', e.target.value)}
              aria-label="ปี พ.ร.บ."
            />{" "}
            มาตรา 8 ในการดำเนินงานเพื่อให้บรรลุวัตถุประสงค์ตามมาตรา 7
          </p>
          <p style={{ ...styles.indent, fontSize: "18px" }}>เลือกตามสอดคล้องกับมาตรา 8 ได้มากกว่า 1 รายการ</p>
          {[...Array(3)].map((_, i) => (
            <select
              key={i}
              style={{ ...styles.select, marginLeft: "40px" }}
              value={form.selectedMissions[i]}
              onChange={(e) => {
                const newMissions = [...form.selectedMissions];
                newMissions[i] = e.target.value;
                handleChange('selectedMissions', newMissions);
              }}
              aria-label={`เลือกพันธกิจที่ ${i + 1}`}
            >
              <option value="">-- กรุณาเลือกรายการที่เกี่ยวข้องกับโครงการ --</option>
              <option value="1">ข้อ 1 ความเป็นเลิศทางวิชาการ</option>
              <option value="2">ข้อ 2 ผลิตบัณฑิต</option>
              <option value="3">ข้อ 3 วัฒนธรรมท้องถิ่น</option>
              <option value="4">ข้อ 4 สร้างความเข้มแข็งของผู้ป่าชุมชน</option>
              <option value="5">ข้อ 5 ผลิตและพัฒนาครู</option>
              <option value="6">ข้อ 6 ประสานความร่วมมือระหว่างชุมชน/ อปท./องค์กรอื่น</option>
              <option value="7">ข้อ 7 พัฒนาเทคโนโลยีที่เหมาะสมกับท้องถิ่น</option>
              <option value="8">ข้อ 8 ศึกษา วิจัย สืบสาน โครงการพระราชดำาริ</option>
            </select>
          ))}
        </Section>

        {/* Section 2: หน่วยงานที่รับผิดชอบ */}
        <Section title="2. หน่วยงานที่รับผิดชอบ และร่วมบูรณาการ">
          <div style={styles.indent}>
            <p style={{ fontSize: "18px" }}>
              <span style={styles.bold}>2.1 หน่วยงานร่วมบูรณาการภายในมหาวิทยาลัยราชภัฏเลย จำนวน </span>
              <input
                type="text"
                style={{ ...styles.input, width: "100px", display: "inline-block" }}
                value={form.internalUnitCount}
                onChange={(e) => handleChange('internalUnitCount', e.target.value)}
                aria-label="จำนวนหน่วยงานภายใน"
              /> หน่วยงาน
            </p>
            <ol style={{ ...styles.indent, listStyleType: "decimal" }}>
              {form.internalUnits.map((unit, i) => (
                <li key={i} style={{ fontSize: "18px" }}>
                  <input
                    type="text"
                    placeholder={`หน่วยงานภายใน ${i + 1}`}
                    style={styles.input}
                    value={unit}
                    onChange={(e) => {
                      const newUnits = [...form.internalUnits];
                      newUnits[i] = e.target.value;
                      handleChange('internalUnits', newUnits);
                    }}
                    aria-label={`หน่วยงานภายใน ${i + 1}`}
                  />
                </li>
              ))}
            </ol>
            <button onClick={() => handleChange('internalUnits', [...form.internalUnits, ""])} style={styles.addButton} aria-label="เพิ่มหน่วยงานภายใน">
              + เพิ่มหน่วยงานภายใน
            </button>
            <p style={{ fontSize: "18px" }}>
              <span style={styles.bold}>2.2 หน่วยงานร่วมบูรณาการภายนอกมหาวิทยาลัยราชภัฏเลย จำนวน </span>
              <input
                type="text"
                style={{ ...styles.input, width: "100px", display: "inline-block" }}
                value={form.externalUnitCount}
                onChange={(e) => handleChange('externalUnitCount', e.target.value)}
                aria-label="จำนวนหน่วยงานภายนอก"
              /> หน่วยงาน
            </p>
            <ol style={{ ...styles.indent, listStyleType: "decimal" }}>
              {form.externalUnits.map((unit, i) => (
                <li key={i} style={{ fontSize: "18px" }}>
                  <input
                    type="text"
                    placeholder={`หน่วยงานภายนอก ${i + 1}`}
                    style={styles.input}
                    value={unit}
                    onChange={(e) => {
                      const newUnits = [...form.externalUnits];
                      newUnits[i] = e.target.value;
                      handleChange('externalUnits', newUnits);
                    }}
                    aria-label={`หน่วยงานภายนอก ${i + 1}`}
                  />
                </li>
              ))}
            </ol>
            <button onClick={() => handleChange('externalUnits', [...form.externalUnits, ""])} style={styles.addButton} aria-label="เพิ่มหน่วยงานภายนอก">
              + เพิ่มหน่วยงานภายนอก
            </button>
          </div>
        </Section>

        {/* Section 4: เป้าหมาย */}
        <Section title="4. เป้าหมาย">
          <textarea
            style={styles.textarea}
            rows={4}
            placeholder="ระบุเป้าหมายของโครงการ..."
            value={form.goal}
            onChange={(e) => handleChange('goal', e.target.value)}
            aria-label="เป้าหมายของโครงการ"
          ></textarea>
        </Section>

        {/* Section 5: พื้นที่เป้าหมาย */}
        <Section title="5. พื้นที่เป้าหมาย">
          <InputField
            value={form.targetArea}
            onChange={(value) => handleChange('targetArea', value)}
            placeholder="ระบุพื้นที่ดำเนินโครงการ"
          />
        </Section>

        {/* Section 6: ตัวชี้วัด */}
        <Section title="6. ตัวชี้วัด">
          <h3 style={{ ...styles.h3, fontSize: "clamp(20px, 4vw, 24px)" }}>เชิงปริมาณ</h3>
          <textarea
            style={styles.textarea}
            rows={4}
            placeholder="ระบุตัวชี้วัดเชิงปริมาณ..."
            value={form.indicatorQuant}
            onChange={(e) => handleChange('indicatorQuant', e.target.value)}
            aria-label="ตัวชี้วัดเชิงปริมาณ"
          ></textarea>
          <h3 style={{ ...styles.h3, fontSize: "clamp(20px, 4vw, 24px)" }}>เชิงคุณภาพ</h3>
          <textarea
            style={styles.textarea}
            rows={4}
            placeholder="ระบุตัวชี้วัดเชิงคุณภาพ..."
            value={form.indicatorQual}
            onChange={(e) => handleChange('indicatorQual', e.target.value)}
            aria-label="ตัวชี้วัดเชิงคุณภาพ"
          ></textarea>
        </Section>

        {/* Section 7: สถานภาพโครงการ */}
        <Section title="7. สถานภาพโครงการ">
          <div style={{ marginTop: "12px" }}>
            <label style={styles.checkboxLabel}>
              <input
                type="checkbox"
                name="projectStatus"
                value="งานยุทธศาสตร์"
                checked={form.projectStatus.includes("งานยุทธศาสตร์")}
                onChange={(e) => {
                  const { value, checked } = e.target;
                  handleChange('projectStatus', checked ? [...form.projectStatus, value] : form.projectStatus.filter((v) => v !== value));
                }}
                style={{ marginRight: "12px", transform: "scale(1.2)" }}
              />
              งานยุทธศาสตร์
            </label>
            <label style={styles.checkboxLabel}>
              <input
                type="checkbox"
                name="projectStatus"
                value="งานพื้นฐาน/งานประจำ/งานตามภารกิจ"
                checked={form.projectStatus.includes("งานพื้นฐาน/งานประจำ/งานตามภารกิจ")}
                onChange={(e) => {
                  const { value, checked } = e.target;
                  handleChange('projectStatus', checked ? [...form.projectStatus, value] : form.projectStatus.filter((v) => v !== value));
                }}
                style={{ marginRight: "12px", transform: "scale(1.2)" }}
              />
              งานพื้นฐาน/งานประจำ/งานตามภารกิจ
            </label>
          </div>
        </Section>

        {/* Section 8: ความสำคัญของโครงการ */}
        <Section title="8. ความสำคัญของโครงการ/หลักการและเหตุผล">
          <textarea
            style={styles.textarea}
            rows={4}
            placeholder="ความสำคัญของโครงการ/หลักการและเหตุผล..."
            value={form.importance}
            onChange={(e) => handleChange('importance', e.target.value)}
            aria-label="ความสำคัญของโครงการ"
          ></textarea>
        </Section>

        {/* Section 9: วัตถุประสงค์ของโครงการ */}
        <Section title="9. วัตถุประสงค์ของโครงการ">
          <ol style={{ fontSize: "18px" }}>
            {form.objectives.map((obj, idx) => (
              <li key={idx}>
                <InputField
                  placeholder={`9.${idx + 1} _______________________________`}
                  value={obj}
                  onChange={(value) => {
                    const arr = [...form.objectives];
                    arr[idx] = value;
                    handleChange('objectives', arr);
                  }}
                  aria-label={`วัตถุประสงค์ที่ ${idx + 1}`}
                />
              </li>
            ))}
          </ol>
        </Section>

        {/* Section 10: ผลผลิตโครงการ */}
        <Section title="10. ผลผลิตโครงการ (Output)">
          <ol style={{ fontSize: "18px" }}>
            {form.outputs.map((out, idx) => (
              <li key={idx}>
                <InputField
                  placeholder={`10.${idx + 1} _______________________________`}
                  value={out}
                  onChange={(value) => {
                    const arr = [...form.outputs];
                    arr[idx] = value;
                    handleChange('outputs', arr);
                  }}
                  aria-label={`ผลผลิตที่ ${idx + 1}`}
                />
              </li>
            ))}
          </ol>
        </Section>

        {/* Section 11: ผลลัพธ์โครงการ */}
        <Section title="11. ผลลัพธ์โครงการ (Outcome)">
          <ol style={{ fontSize: "18px" }}>
            {form.outcomes.map((out, idx) => (
              <li key={idx}>
                <InputField
                  placeholder={`11.${idx + 1} _______________________________`}
                  value={out}
                  onChange={(value) => {
                    const arr = [...form.outcomes];
                    arr[idx] = value;
                    handleChange('outcomes', arr);
                  }}
                  aria-label={`ผลลัพธ์ที่ ${idx + 1}`}
                />
              </li>
            ))}
          </ol>
        </Section>

        {/* Section 12: งบประมาณรวม */}
        <Section title="12. งบประมาณรวมทั้งโครงการ">
          <InputField
            type="number"
            min="0"
            step="1"
            placeholder="กรอกงบประมาณ (ตัวเลขเท่านั้น)"
            value={form.totalBudget}
            onChange={(value) => handleChange('totalBudget', value.replace(/\D/g, ""))}
            aria-label="งบประมาณรวม"
          />
        </Section>

        {/* Map Section */}
        <Section title="พื้นที่ดำเนินโครงการ">
          <div style={{ maxWidth: "600px", margin: "0 auto" }}>
            <MapComponent lat={form.lat} setLat={(lat) => handleChange('lat', lat)} lng={form.lng} setLng={(lng) => handleChange('lng', lng)} />
          </div>
        </Section>

        {/* Save Button */}
        <SaveButton
          onSave={handleSaveOrUpdate}
          label={editData ? "อัปเดท" : "บันทึก"}
          isLoading={false}
        />

        {/* CSS Keyframes */}
        <style>
          {`
            @keyframes fadeIn {
              from { opacity: 0; transform: translateY(10px); }
              to { opacity: 1; transform: translateY(0); }
            }
          `}
        </style>
      </div>
    </div>
  );
}

// คอมโพเนนต์ Section
const Section = ({ title, children }) => (
  <div
    style={{
      marginTop: "32px",
      padding: "24px",
      border: "1px solid #ccc",
      borderRadius: "8px",
      background: "#fff",
      boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
      animation: "fadeIn 0.5s ease-in",
    }}
  >
    <h2 style={{ fontWeight: "bold", fontSize: "clamp(20px, 4vw, 24px)", color: "#1976d2" }}>{title}</h2>
    {children}
  </div>
);

// คอมโพเนนต์ InputField
const InputField = ({ label, value, onChange, placeholder, type = "text", inline = false, ariaLabel }) => (
  <div style={{ marginBottom: inline ? "12px" : "24px", display: inline ? "inline-block" : "block" }}>
    {label && <span style={{ ...styles.bold, fontSize: "18px" }}>{label} </span>}
    <input
      type={type}
      placeholder={placeholder}
      style={{
        ...styles.input,
        marginLeft: inline ? "12px" : "0",
      }}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={ariaLabel || label}
    />
  </div>
);

// คอมโพเนนต์ SaveButton
const SaveButton = ({ onSave, label, isLoading }) => (
  <button
    style={{
      ...styles.saveButton,
      background: isLoading ? "#ccc" : "#2196f3",
      cursor: isLoading ? "not-allowed" : "pointer",
    }}
    onClick={onSave}
    disabled={isLoading}
    aria-label={label}
  >
    {isLoading ? "กำลังบันทึก..." : `💾 ${label}`}
  </button>
);

// สไตล์
const styles = {
  body: {
    fontFamily: '"Roboto", "TH SarabunPSK", sans-serif',
    fontSize: "clamp(18px, 2.5vw, 20px)", // เพิ่มขนาดตัวอักษร
    lineHeight: 1.8,
    color: "#333",
  },
  h2: { textAlign: "center", fontWeight: "bold", fontSize: "2.5rem" },
  h3: { textAlign: "center", fontWeight: "bold", marginBottom: "18px", fontSize: "2rem" },
  bold: { fontWeight: "bold", color: "#1976d2" },
  indent: { marginLeft: "32px" },
  input: {
    fontFamily: '"Roboto", "TH SarabunPSK", sans-serif',
    fontSize: "1.3rem",
    padding: "14px",
    margin: "8px 0",
    border: "1.5px solid #ccc",
    borderRadius: "6px",
    width: "100%",
    maxWidth: "400px",
    outline: "none",
    transition: "border-color 0.2s",
  },
  textarea: {
    width: "100%",
    maxWidth: "800px",
    height: "160px",
    border: "1.5px solid #ccc",
    borderRadius: "6px",
    padding: "14px",
    fontSize: "1.3rem",
    fontFamily: '"Roboto", "TH SarabunPSK", sans-serif',
    outline: "none",
    transition: "border-color 0.2s",
  },
  select: {
    display: "block",
    marginBottom: "20px",
    width: "100%",
    maxWidth: "400px",
    fontSize: "1.3rem",
    padding: "14px",
    border: "1.5px solid #ccc",
    borderRadius: "6px",
    outline: "none",
    transition: "border-color 0.2s",
  },
  addButton: {
    marginTop: "16px",
    padding: "12px 24px",
    fontSize: "1.3rem",
    background: "#4caf50",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    transition: "background 0.2s, transform 0.2s",
  },
  userInfo: {
    padding: "12px 28px",
    borderRadius: "10px",
    fontSize: "1.5rem",
    fontWeight: "bold",
  },
  logoutButton: {
    background: "#e53935",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    padding: "12px 28px",
    fontSize: "1.5rem",
    cursor: "pointer",
    transition: "background 0.2s, transform 0.2s",
  },
  navButton: {
    marginBottom: "40px",
    background: "#1976d2",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    padding: "12px 28px",
    fontSize: "1.5rem",
    cursor: "pointer",
    transition: "background 0.2s, transform 0.2s",
  },
  saveButton: {
    position: "fixed",
    right: "40px",
    bottom: "40px",
    background: "#2196f3",
    color: "#fff",
    border: "none",
    borderRadius: "16px",
    padding: "18px 40px",
    fontSize: "1.5rem",
    fontWeight: "bold",
    boxShadow: "0 2px 12px rgba(33,150,243,0.2)",
    zIndex: 1000,
    transition: "background 0.2s, transform 0.2s",
  },
  checkboxLabel: {
    display: "flex",
    alignItems: "center",
    marginBottom: "16px",
    fontSize: "1.3rem",
  },
};

// ในส่วน <Routes> ของ react-router-dom
<Routes>
  {/* ...existing routes... */}
  <Route path="/edit-account" element={<EditAccount />} />
  {/* ...existing routes... */}
</Routes>

export default App;