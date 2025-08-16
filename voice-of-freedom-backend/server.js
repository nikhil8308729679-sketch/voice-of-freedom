const express = require("express");
const path = require("path");
const jwt = require("jsonwebtoken");
const { open } = require("sqlite");
const sqlite3 = require("sqlite3");
const app = express();
app.use(express.json());

const dbPath = path.join(__dirname, "voice-of-freedom.db");

let db = null;

const initializeDBAndServer = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    });
    app.listen(3001, () => {
      console.log("Server Running at http://localhost:3001/");
    });
  } catch (e) {
    console.log(`DB Error: ${e.message}`);
    process.exit(1);
  }
};

initializeDBAndServer();


app.get("/", async(req,res)=>{
  const query = `SELECT users.name,messages.id,messages.content,messages.created_at,messages.likes_count FROM messages JOIN users ON messages.user_id = users.id ORDER BY messages.created_at DESC`;
  const data = await db.all(query);
  res.json(data);
})


app.post("/login",async(req,res)=>{
  const {name} = req.body
  if (!name){
    return res.send("Enter your name")
  }
  const query = `SELECT * FROM users where name='${name}'`
  const data = await db.get(query)
  if (!data){
    const insertQuery  = `INSERT INTO users (name) VALUE ('${name}')`
    const insertData = await db.run(insertQuery)
    const userId = insertData.lastID
    const payload = {user_id:userId , name:name}
    const token = jwt.sign(payload,"MY_SECRET_KEY")
    return res.json({token})
  }
  else{
    const getUserQuery = `SELECT * FROM users where name='${name}'`
    const userObject = await db.get(getUserQuery)
    const userId = userObject.id 
    const payload = {user_id:userId , name:name}
const token = jwt.sign(payload,"MY_SECRET_KEY")
    return res.json({token})
  }
})


const  authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"]; 
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Token missing" });

  jwt.verify(token, "MY_SECRET_KEY", (err, payload) => {
    if (err) return res.status(403).json({ error: "Invalid token" });
    req.user = payload;
    next();
  });
}

app.post("/messages",authenticateToken, async(req,res)=>{
  const {content} = req.body
  const userId = req.user.user_id 
  const query = `INSERT INTO messages (user_id,content) VALUES(${userId},'${content}')`
  await db.run(query)
  res.send("Message added")
})





app.get("/", async (req, res) => {
  const query = `
    SELECT 
      m.id,
      u.name,
      m.content,
      m.created_at,
      m.likes_count
    FROM messages m
    JOIN users u ON m.user_id = u.id
    ORDER BY m.created_at DESC
  `;

  const messages = await db.all(query); 
  res.json(messages);
});


app.post("/login",async(req,res)=>{
    const { name } = req.body;
    if (!name) {
        return res.status(400).json({ error: "Name is required" });
    }
    const query = `SELECT * FROM users WHERE name = ?`;
    const user = await db.get(query, [name]);
    if (user){
        const token = jwt.sign(
        { user_id: user.id, name: user.name },
        "MY_SECRET_KEY"       
      );
      return res.json({ token });
    }
    else{
        const insertQuery = `INSERT INTO users (name) VALUES (?)`;
        const result = await db.run(insertQuery, [name])
        const id= result.lastID;
        const token = jwt.sign(
          { user_id: id, name: name },
          "MY_SECRET_KEY"
        );  
        return res.json({ token });   
    }
})



// POST /messages to add a new message
app.post("/messages", authenticateToken, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content || content.trim() === "") {
      return res.status(400).json({ error: "Message content is required" });
    }

    const userId = req.user.user_id; 
    console.log(req.user);

    const insertQuery = `
      INSERT INTO messages (user_id, content)
      VALUES (?, ?)
    `;
    const result = await db.run(insertQuery, [userId, content]);

    return res.status(201).json({ message: "Message added", messageId: result.lastID });
  } catch (error) {
    console.error("Error adding message:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});


app.get("/my-messages", authenticateToken, async (req, res) => {
  try {
    const userId = req.user.user_id;

    const query = `
      SELECT 
        m.id,
        u.name,
        m.content,
        m.created_at,
        m.likes_count
      FROM messages m
      JOIN users u ON m.user_id = u.id
      WHERE m.user_id = ?
      ORDER BY m.created_at DESC
    `;

    const messages = await db.all(query, [userId]);
    return res.json(messages);
  } catch (error) {
    console.error("Error fetching user messages:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});


app.post("/messages/:id/like", authenticateToken, async (req, res) => {
  try {
    const messageId = parseInt(req.params.id);
    const userId = req.user.user_id;

    // 1. Check if the message exists
    const message = await db.get(`SELECT * FROM messages WHERE id = ?`, [messageId]);
    if (!message) {
      return res.status(404).json({ error: "Message not found" });
    }

    // 2. Check if user already liked this message
    const existingLike = await db.get(
      `SELECT * FROM likes WHERE user_id = ? AND message_id = ?`,
      [userId, messageId]
    );
    if (existingLike) {
      return res.status(400).json({ error: "You already liked this message" });
    }

    // 3. Add the like
    await db.run(`INSERT INTO likes (user_id, message_id) VALUES (?, ?)`, [userId, messageId]);

    // 4. Increment likes_count in messages table
    await db.run(`UPDATE messages SET likes_count = likes_count + 1 WHERE id = ?`, [messageId]);

    return res.json({ message: "Message liked successfully" });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  }
});



