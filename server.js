const express = require("express");
const session = require("express-session");
const SQLiteStore = require("connect-sqlite3")(session);
const Database = require("better-sqlite3");
const bcrypt = require("bcryptjs");
const helmet = require("helmet");
const path = require("path");

const app = express();
const db = new Database(path.join(__dirname, "data", "taifa.sqlite"));
db.pragma("journal_mode = WAL");

db.exec(`
CREATE TABLE IF NOT EXISTS users (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 username TEXT UNIQUE NOT NULL,
 password_hash TEXT NOT NULL,
 role TEXT NOT NULL DEFAULT 'admin',
 created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS leaders (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 name TEXT NOT NULL,
 position TEXT DEFAULT '',
 region TEXT DEFAULT '',
 category TEXT DEFAULT '',
 photo TEXT DEFAULT '',
 biography TEXT DEFAULT '',
 education TEXT DEFAULT '',
 career TEXT DEFAULT '',
 leadership_journey TEXT DEFAULT '',
 achievements TEXT DEFAULT '',
 challenges TEXT DEFAULT '',
 plans TEXT DEFAULT '',
 sources TEXT DEFAULT '',
 status TEXT NOT NULL DEFAULT 'draft',
 created_at TEXT DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS projects (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 leader_id INTEGER NOT NULL,
 title TEXT NOT NULL,
 location TEXT DEFAULT '',
 description TEXT DEFAULT '',
 status TEXT NOT NULL DEFAULT 'planned',
 evidence TEXT DEFAULT '',
 year TEXT DEFAULT '',
 created_at TEXT DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (leader_id) REFERENCES leaders(id) ON DELETE CASCADE
);
`);

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(session({
  store: new SQLiteStore({ db: "sessions.sqlite", dir: path.join(__dirname, "data") }),
  secret: process.env.SESSION_SECRET || "CHANGE-THIS-SESSION-SECRET-BEFORE-DEPLOYMENT",
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", maxAge: 1000 * 60 * 60 * 4 }
}));
app.use(express.static(path.join(__dirname, "public")));

const countUsers = () => db.prepare("SELECT COUNT(*) AS n FROM users").get().n;
const requireAdmin = (req, res, next) => {
  if (!req.session.user) return res.status(401).json({ error: "Tafadhali ingia kwanza." });
  next();
};

app.get("/api/setup-status", (req,res) => res.json({ needsSetup: countUsers() === 0 }));
app.post("/api/setup", async (req,res) => {
  if (countUsers() !== 0) return res.status(403).json({ error: "Usanidi wa awali tayari umekamilika." });
  const { password } = req.body;
  if (!password || password.length < 12) return res.status(400).json({ error: "Tumia password yenye angalau herufi 12." });
  const hash = await bcrypt.hash(password, 12);
  db.prepare("INSERT INTO users (username,password_hash,role) VALUES (?,?,?)").run("hammyvfx", hash, "super_admin");
  req.session.user = { username: "hammyvfx", role: "super_admin" };
  res.json({ ok: true });
});
app.post("/api/login", async (req,res) => {
  const { username, password } = req.body;
  const user = db.prepare("SELECT * FROM users WHERE username = ?").get(String(username || "").trim());
  if (!user || !(await bcrypt.compare(password || "", user.password_hash))) return res.status(401).json({ error: "Username au password si sahihi." });
  req.session.regenerate(err => {
    if (err) return res.status(500).json({ error: "Imeshindikana kuanzisha session." });
    req.session.user = { username: user.username, role: user.role };
    res.json({ ok: true });
  });
});
app.post("/api/logout", (req,res) => req.session.destroy(() => res.json({ok:true})));
app.get("/api/me", (req,res) => res.json({ user: req.session.user || null }));

app.get("/api/leaders", (req,res) => {
  const rows = db.prepare(`SELECT l.*,
    (SELECT COUNT(*) FROM projects p WHERE p.leader_id=l.id) AS project_count
    FROM leaders l WHERE l.status='published' ORDER BY l.created_at DESC`).all();
  res.json(rows);
});
app.get("/api/admin/leaders", requireAdmin, (req,res) => {
  res.json(db.prepare("SELECT * FROM leaders ORDER BY updated_at DESC").all());
});
app.post("/api/admin/leaders", requireAdmin, (req,res) => {
  const x = req.body;
  if (!x.name || !x.name.trim()) return res.status(400).json({error:"Jina la kiongozi linahitajika."});
  const info = db.prepare(`INSERT INTO leaders
  (name,position,region,category,photo,biography,education,career,leadership_journey,achievements,challenges,plans,sources,status,updated_at)
  VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP)`).run(
    x.name.trim(),x.position||"",x.region||"",x.category||"",x.photo||"",x.biography||"",x.education||"",
    x.career||"",x.leadership_journey||"",x.achievements||"",x.challenges||"",x.plans||"",x.sources||"",x.status||"draft"
  );
  res.json({id:info.lastInsertRowid});
});
app.put("/api/admin/leaders/:id", requireAdmin, (req,res) => {
  const x=req.body;
  db.prepare(`UPDATE leaders SET name=?,position=?,region=?,category=?,photo=?,biography=?,education=?,career=?,
  leadership_journey=?,achievements=?,challenges=?,plans=?,sources=?,status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?`).run(
    x.name,x.position||"",x.region||"",x.category||"",x.photo||"",x.biography||"",x.education||"",x.career||"",
    x.leadership_journey||"",x.achievements||"",x.challenges||"",x.plans||"",x.sources||"",x.status||"draft",req.params.id
  );
  res.json({ok:true});
});
app.delete("/api/admin/leaders/:id", requireAdmin, (req,res) => {
  db.prepare("DELETE FROM projects WHERE leader_id=?").run(req.params.id);
  db.prepare("DELETE FROM leaders WHERE id=?").run(req.params.id);
  res.json({ok:true});
});
app.get("/api/admin/projects", requireAdmin, (req,res) => res.json(db.prepare(
  `SELECT p.*,l.name AS leader_name FROM projects p JOIN leaders l ON l.id=p.leader_id ORDER BY p.created_at DESC`
).all()));
app.post("/api/admin/projects", requireAdmin, (req,res) => {
  const x=req.body;
  if(!x.leader_id || !x.title) return res.status(400).json({error:"Chagua kiongozi na weka jina la mradi."});
  const info=db.prepare("INSERT INTO projects (leader_id,title,location,description,status,evidence,year) VALUES (?,?,?,?,?,?,?)")
    .run(x.leader_id,x.title,x.location||"",x.description||"",x.status||"planned",x.evidence||"",x.year||"");
  res.json({id:info.lastInsertRowid});
});
app.delete("/api/admin/projects/:id", requireAdmin, (req,res) => {
  db.prepare("DELETE FROM projects WHERE id=?").run(req.params.id); res.json({ok:true});
});
app.get("/api/leader/:id", (req,res) => {
  const leader=db.prepare("SELECT * FROM leaders WHERE id=? AND status='published'").get(req.params.id);
  if(!leader) return res.status(404).json({error:"Wasifu haujapatikana."});
  const projects=db.prepare("SELECT * FROM projects WHERE leader_id=? ORDER BY year DESC").all(req.params.id);
  res.json({leader,projects});
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`TAIFA PLATFORM iko tayari: http://localhost:${port}`));
