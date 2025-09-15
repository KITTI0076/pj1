import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, Route } from "react-router-dom";
import axios from "axios";
import Login from "./Login";
import MapComponent from "./MapComponent";
import ManagerPage from "./ManagerPage";

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [filename, setFilename] = useState(new URLSearchParams(location.search).get("filename"));
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState(null);

  // States สำหรับฟอร์ม
  const [budgetYear, setBudgetYear] = useState("");
  const [projectName, setProjectName] = useState("");
  const [leaderName, setLeaderName] = useState("");
  const [leaderPosition, setLeaderPosition] = useState("");
  const [department, setDepartment] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [strategy, setStrategy] = useState("");
  const [projectCode, setProjectCode] = useState("");
  const [lawYear, setLawYear] = useState("");
  const [selectedMissions, setSelectedMissions] = useState(["", "", ""]);
  const [internalUnits, setInternalUnits] = useState([""]);
  const [externalUnits, setExternalUnits] = useState([""]);
  const [internalUnitCount, setInternalUnitCount] = useState("");
  const [externalUnitCount, setExternalUnitCount] = useState("");
  const [goal, setGoal] = useState("");
  const [targetArea, setTargetArea] = useState("");
  const [indicatorQuant, setIndicatorQuant] = useState("");
  const [indicatorQual, setIndicatorQual] = useState("");
  const [projectStatus, setProjectStatus] = useState([]);
  const [importance, setImportance] = useState("");
  const [objectives, setObjectives] = useState(["", "", "", ""]);
  const [outputs, setOutputs] = useState(["", "", "", ""]);
  const [outcomes, setOutcomes] = useState(["", "", "", ""]);
  const [lat, setLat] = useState(32.1582615544072);
  const [lng, setLng] = useState(34.89155037133181);
  const [totalBudget, setTotalBudget] = useState("");

  // ฟังก์ชันจัดการ array inputs
  const handleInternalChange = (index, value) => {
    const newUnits = [...internalUnits];
    newUnits[index] = value;
    setInternalUnits(newUnits);
  };
  const addInternalUnit = () => setInternalUnits([...internalUnits, ""]);

  const handleExternalChange = (index, value) => {
    const newUnits = [...externalUnits];
    newUnits[index] = value;
    setExternalUnits(newUnits);
  };
  const addExternalUnit = () => setExternalUnits([...externalUnits, ""]);

  const handleObjectivesChange = (idx, value) => {
    const arr = [...objectives];
    arr[idx] = value;
    setObjectives(arr);
  };
  const handleOutputsChange = (idx, value) => {
    const arr = [...outputs];
    arr[idx] = value;
    setOutputs(arr);
  };
  const handleOutcomesChange = (idx, value) => {
    const arr = [...outcomes];
    arr[idx] = value;
    setOutcomes(arr);
  };

  const handleMissionChange = (index, value) => {
    const newMissions = [...selectedMissions];
    newMissions[index] = value;
    setSelectedMissions(newMissions);
  };

  const handleProjectStatus = (e) => {
    const { value, checked } = e.target;
    setProjectStatus((prev) => (checked ? [...prev, value] : prev.filter((v) => v !== value)));
  };

  // ฟังก์ชันบันทึกหรืออัปเดทข้อมูล
  const handleSaveOrUpdate = async () => {
    setIsLoading(true);
    let currentFilename = filename || `${projectName || "project"}_${Date.now()}`;
    setFilename(currentFilename);

    if (!projectName) {
      setNotification({ type: "error", message: "กรุณากรอกชื่อโครงการ" });
      setIsLoading(false);
      return;
    }

    const data = {
      budgetYear,
      projectName,
      leaderName,
      leaderPosition,
      department,
      phone,
      email,
      strategy,
      projectCode,
      lawYear,
      selectedMissions,
      internalUnits,
      externalUnits,
      internalUnitCount: Number(internalUnitCount) || 0,
      externalUnitCount: Number(externalUnitCount) || 0,
      goal,
      targetArea,
      indicatorQuant,
      indicatorQual,
      projectStatus,
      importance,
      objectives,
      outputs,
      outcomes,
      filename: currentFilename,
      lat: Number(lat) || 0,
      lng: Number(lng) || 0,
      totalBudget: Number(totalBudget) || 0,
    };

    try {
      await axios.post("http://localhost:5000/api/projects", data);
      setNotification({ type: "success", message: "บันทึกข้อมูลสำเร็จ" });
    } catch (e) {
      setNotification({ type: "error", message: "บันทึกข้อมูลไม่สำเร็จ" });
    }
    setIsLoading(false);
  };

  // ล้างฟอร์ม
  const clearForm = () => {
    setBudgetYear("");
    setProjectName("");
    setLeaderName("");
    setLeaderPosition("");
    setDepartment("");
    setPhone("");
    setEmail("");
    setStrategy("");
    setProjectCode("");
    setLawYear("");
    setSelectedMissions(["", "", ""]);
    setInternalUnits([""]);
    setExternalUnits([""]);
    setInternalUnitCount("");
    setExternalUnitCount("");
    setGoal("");
    setTargetArea("");
    setIndicatorQuant("");
    setIndicatorQual("");
    setProjectStatus([]);
    setImportance("");
    setObjectives(["", "", "", ""]);
    setOutputs(["", "", "", ""]);
    setOutcomes(["", "", "", ""]);
    setLat(32.1582615544072);
    setLng(34.89155037133181);
    setTotalBudget("");
  };

  // โหลดข้อมูลเมื่อมี filename
  useEffect(() => {
    const newFilenameFromUrl = new URLSearchParams(location.search).get("filename");
    if (newFilenameFromUrl !== filename) {
      setFilename(newFilenameFromUrl);
    }

    const fetchData = async () => {
      if (filename) {
        try {
          const res = await axios.get(`http://localhost:5000/api/projects?filename=${filename}`);
          const data = res.data;
          setBudgetYear(data.budgetYear || "");
          setProjectName(data.projectName || "");
          setLeaderName(data.leaderName || "");
          setLeaderPosition(data.leaderPosition || "");
          setDepartment(data.department || "");
          setPhone(data.phone || "");
          setEmail(data.email || "");
          setStrategy(data.strategy || "");
          setProjectCode(data.projectCode || "");
          setLawYear(data.lawYear || "");
          setSelectedMissions(data.selectedMissions || ["", "", ""]);
          setInternalUnits(data.internalUnits || [""]);
          setExternalUnits(data.externalUnits || [""]);
          setInternalUnitCount(data.internalUnitCount || "");
          setExternalUnitCount(data.externalUnitCount || "");
          setGoal(data.goal || "");
          setTargetArea(data.targetArea || "");
          setIndicatorQuant(data.indicatorQuant || "");
          setIndicatorQual(data.indicatorQual || "");
          setProjectStatus(data.projectStatus || []);
          setImportance(data.importance || "");
          setObjectives(data.objectives || ["", "", "", ""]);
          setOutputs(data.outputs || ["", "", "", ""]);
          setOutcomes(data.outcomes || ["", "", "", ""]);
          setLat(data.lat || 32.1582615544072);
          setLng(data.lng || 34.89155037133181);
          setTotalBudget(data.totalBudget || "");
        } catch (e) {
          clearForm();
        }
      } else {
        clearForm();
      }
    };

    fetchData();
    // eslint-disable-next-line
  }, [filename, location.search]);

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
        {notification && (
          <div
            style={{
              position: "fixed",
              top: "20px",
              right: "20px",
              padding: "20px 40px",
              borderRadius: "12px",
              background: notification.type === "success" ? "#4caf50" : "#e53935",
              color: "#fff",
              boxShadow: "0 2px 12px rgba(0,0,0,0.2)",
              zIndex: 1000,
              animation: "fadeIn 0.3s ease-in",
              fontSize: "2rem", // ใหญ่ขึ้น
            }}
          >
            {notification.message}
          </div>
        )}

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
            value={budgetYear}
            onChange={(e) => setBudgetYear(e.target.value)}
            aria-label="ปีงบประมาณ"
          />
        </h3>
        <hr style={{ border: "1px solid #ccc", margin: "32px 0" }} />

        {/* Section 1: ข้อมูลโครงการ */}
        <Section title="1. ข้อมูลโครงการ">
          <InputField
            label="ชื่อโครงการ"
            value={projectName}
            onChange={setProjectName}
            placeholder="ระบุชื่อโครงการ"
          />
          <div style={styles.indent}>
            <InputField
              label="หัวหน้าโครงการ ชื่อ-นามสกุล"
              value={leaderName}
              onChange={setLeaderName}
              placeholder="ชื่อ-นามสกุล"
              inline
            />
            <InputField
              label="ตำแหน่ง"
              value={leaderPosition}
              onChange={setLeaderPosition}
              placeholder="ตำแหน่ง"
              inline
            />
            <InputField
              label="คณะ/สำนัก/ศูนย์/สถาบัน"
              value={department}
              onChange={setDepartment}
              placeholder="ชื่อหน่วยงาน"
            />
            <InputField
              label="โทรศัพท์"
              value={phone}
              onChange={setPhone}
              placeholder="เบอร์โทรศัพท์"
              inline
            />
            <InputField
              label="E-mail"
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="example@email.com"
              inline
            />
            <InputField
              label="ยุทธศาสตร์ที่"
              value={strategy}
              onChange={setStrategy}
              placeholder="เช่น 1. การพัฒนาท้องถิ่น"
            />
          </div>
          <InputField
            label="หมายเลขโครงการ"
            value={projectCode}
            onChange={setProjectCode}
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
              value={lawYear}
              onChange={(e) => setLawYear(e.target.value)}
              aria-label="ปี พ.ร.บ."
            />{" "}
            มาตรา 7 ในการดำเนินงานเพื่อให้บรรลุวัตถุประสงค์ตามมาตรา 7
          </p>
          <p style={{ ...styles.indent, fontSize: "18px" }}>เลือกตามสอดคล้องกับมาตรา 8 ได้มากกว่า 1 รายการ</p>
          {[...Array(3)].map((_, i) => (
            <select
              key={i}
              style={{ ...styles.select, marginLeft: "40px" }}
              value={selectedMissions[i]}
              onChange={(e) => handleMissionChange(i, e.target.value)}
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
                value={internalUnitCount}
                onChange={(e) => setInternalUnitCount(e.target.value)}
                aria-label="จำนวนหน่วยงานภายใน"
              /> หน่วยงาน
            </p>
            <ol style={{ ...styles.indent, listStyleType: "decimal" }}>
              {internalUnits.map((unit, i) => (
                <li key={i} style={{ fontSize: "18px" }}>
                  <input
                    type="text"
                    placeholder={`หน่วยงานภายใน ${i + 1}`}
                    style={styles.input}
                    value={unit}
                    onChange={(e) => handleInternalChange(i, e.target.value)}
                    aria-label={`หน่วยงานภายใน ${i + 1}`}
                  />
                </li>
              ))}
            </ol>
            <button onClick={addInternalUnit} style={styles.addButton} aria-label="เพิ่มหน่วยงานภายใน">
              + เพิ่มหน่วยงานภายใน
            </button>
            <p style={{ fontSize: "18px" }}>
              <span style={styles.bold}>2.2 หน่วยงานร่วมบูรณาการภายนอกมหาวิทยาลัยราชภัฏเลย จำนวน </span>
              <input
                type="text"
                style={{ ...styles.input, width: "100px", display: "inline-block" }}
                value={externalUnitCount}
                onChange={(e) => setExternalUnitCount(e.target.value)}
                aria-label="จำนวนหน่วยงานภายนอก"
              /> หน่วยงาน
            </p>
            <ol style={{ ...styles.indent, listStyleType: "decimal" }}>
              {externalUnits.map((unit, i) => (
                <li key={i} style={{ fontSize: "18px" }}>
                  <input
                    type="text"
                    placeholder={`หน่วยงานภายนอก ${i + 1}`}
                    style={styles.input}
                    value={unit}
                    onChange={(e) => handleExternalChange(i, e.target.value)}
                    aria-label={`หน่วยงานภายนอก ${i + 1}`}
                  />
                </li>
              ))}
            </ol>
            <button onClick={addExternalUnit} style={styles.addButton} aria-label="เพิ่มหน่วยงานภายนอก">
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
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            aria-label="เป้าหมายของโครงการ"
          ></textarea>
        </Section>

        {/* Section 5: พื้นที่เป้าหมาย */}
        <Section title="5. พื้นที่เป้าหมาย">
          <InputField
            value={targetArea}
            onChange={setTargetArea}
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
            value={indicatorQuant}
            onChange={(e) => setIndicatorQuant(e.target.value)}
            aria-label="ตัวชี้วัดเชิงปริมาณ"
          ></textarea>
          <h3 style={{ ...styles.h3, fontSize: "clamp(20px, 4vw, 24px)" }}>เชิงคุณภาพ</h3>
          <textarea
            style={styles.textarea}
            rows={4}
            placeholder="ระบุตัวชี้วัดเชิงคุณภาพ..."
            value={indicatorQual}
            onChange={(e) => setIndicatorQual(e.target.value)}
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
                checked={projectStatus.includes("งานยุทธศาสตร์")}
                onChange={handleProjectStatus}
                style={{ marginRight: "12px", transform: "scale(1.2)" }}
              />
              งานยุทธศาสตร์
            </label>
            <label style={styles.checkboxLabel}>
              <input
                type="checkbox"
                name="projectStatus"
                value="งานพื้นฐาน/งานประจำ/งานตามภารกิจ"
                checked={projectStatus.includes("งานพื้นฐาน/งานประจำ/งานตามภารกิจ")}
                onChange={handleProjectStatus}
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
            value={importance}
            onChange={(e) => setImportance(e.target.value)}
            aria-label="ความสำคัญของโครงการ"
          ></textarea>
        </Section>

        {/* Section 9: วัตถุประสงค์ของโครงการ */}
        <Section title="9. วัตถุประสงค์ของโครงการ">
          <ol style={{ fontSize: "18px" }}>
            {objectives.map((obj, idx) => (
              <li key={idx}>
                <InputField
                  placeholder={`9.${idx + 1} _______________________________`}
                  value={obj}
                  onChange={(value) => handleObjectivesChange(idx, value)}
                  aria-label={`วัตถุประสงค์ที่ ${idx + 1}`}
                />
              </li>
            ))}
          </ol>
        </Section>

        {/* Section 10: ผลผลิตโครงการ */}
        <Section title="10. ผลผลิตโครงการ (Output)">
          <ol style={{ fontSize: "18px" }}>
            {outputs.map((out, idx) => (
              <li key={idx}>
                <InputField
                  placeholder={`10.${idx + 1} _______________________________`}
                  value={out}
                  onChange={(value) => handleOutputsChange(idx, value)}
                  aria-label={`ผลผลิตที่ ${idx + 1}`}
                />
              </li>
            ))}
          </ol>
        </Section>

        {/* Section 11: ผลลัพธ์โครงการ */}
        <Section title="11. ผลลัพธ์โครงการ (Outcome)">
          <ol style={{ fontSize: "18px" }}>
            {outcomes.map((out, idx) => (
              <li key={idx}>
                <InputField
                  placeholder={`11.${idx + 1} _______________________________`}
                  value={out}
                  onChange={(value) => handleOutcomesChange(idx, value)}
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
            value={totalBudget}
            onChange={(value) => setTotalBudget(value.replace(/\D/g, ""))}
            aria-label="งบประมาณรวม"
          />
        </Section>

        {/* Map Section */}
        <Section title="พื้นที่ดำเนินโครงการ">
          <div style={{ maxWidth: "600px", margin: "0 auto" }}>
            <MapComponent lat={lat} setLat={setLat} lng={lng} setLng={setLng} />
          </div>
        </Section>

        {/* Save Button */}
        <SaveButton
          onSave={handleSaveOrUpdate}
          label={filename ? "อัปเดท" : "บันทึก"}
          isLoading={isLoading}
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
        transition: "border-color 0.2s, box-shadow 0.2s",
        ":focus": { borderColor: "#1976d2", boxShadow: "0 0 5px rgba(25,118,210,0.3)" },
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

export default App;