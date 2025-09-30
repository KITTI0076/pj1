import express from "express";
import cors from "cors";
import pool from "../react-crud/client/db.js";

const app = express();
app.use(express.json());
app.use(cors());

// เพิ่มข้อมูลโครงการ
app.post("/api/projects", async (req, res) => {
  try {
    const {
      filename, budgetYear, projectName, leaderName, leaderPosition, department,
      phone, email, strategy, projectCode, lawYear, internalUnits, externalUnits,
      internalUnitCount, externalUnitCount, goal, targetArea, indicatorQuant,
      indicatorQual, projectStatus, importance, objectives, outputs, outcomes,
    } = req.body;

    const [result] = await pool.execute(
      `INSERT INTO projects (
        filename, budgetYear, projectName, leaderName, leaderPosition, department, phone, email,
        strategy, projectCode, lawYear, internalUnits, externalUnits,
        internalUnitCount, externalUnitCount, goal, targetArea,
        indicatorQuant, indicatorQual, projectStatus, importance,
        objectives, outputs, outcomes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        budgetYear=VALUES(budgetYear),
        projectName=VALUES(projectName),
        leaderName=VALUES(leaderName),
        leaderPosition=VALUES(leaderPosition),
        department=VALUES(department),
        phone=VALUES(phone),
        email=VALUES(email),
        strategy=VALUES(strategy),
        projectCode=VALUES(projectCode),
        lawYear=VALUES(lawYear),
        internalUnits=VALUES(internalUnits),
        externalUnits=VALUES(externalUnits),
        internalUnitCount=VALUES(internalUnitCount),
        externalUnitCount=VALUES(externalUnitCount),
        goal=VALUES(goal),
        targetArea=VALUES(targetArea),
        indicatorQuant=VALUES(indicatorQuant),
        indicatorQual=VALUES(indicatorQual),
        projectStatus=VALUES(projectStatus),
        importance=VALUES(importance),
        objectives=VALUES(objectives),
        outputs=VALUES(outputs),
        outcomes=VALUES(outcomes)
      `,
      [
        filename, budgetYear, projectName, leaderName, leaderPosition, department,
        phone, email, strategy, projectCode, lawYear,
        JSON.stringify(internalUnits), JSON.stringify(externalUnits),
        internalUnitCount, externalUnitCount, goal, targetArea,
        indicatorQuant, indicatorQual, JSON.stringify(projectStatus), importance,
        JSON.stringify(objectives), JSON.stringify(outputs), JSON.stringify(outcomes),
      ]
    );
    res.json({ success: true, id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ดึงข้อมูลโครงการทั้งหมด
app.get("/api/projects", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM projects ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3001, () => {
  console.log("Server running on http://localhost:3001");
});

