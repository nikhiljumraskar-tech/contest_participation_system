//script to load initial data (admin user + sample data)

const bcrypt = require("bcryptjs");
const mysql = require("mysql2/promise");
require("dotenv").config();

async function loadInitialData() {
  let connection;

  connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
  });

  console.log("connected to database");

  console.log("creating admin user");
  const adminUsername = "admin";
  const adminEmail = "admin@contest.com";
  const adminPassword = "admin123";
  const adminRole = "admin";

  const [existingAdmin] = await connection.execute(
    "SELECT id FROM users WHERE email = ? OR username = ?",
    [adminEmail, adminUsername],
  );

  let adminUserID;

  if (existingAdmin.length > 0) {
    console.log("admin user already exists");
    adminUserID = existingAdmin[0].id;
  } else {
    const hashedAdminPassword = await bcrypt.hash(adminPassword, 10);
    const [result] = await connection.execute(
      "insert into users (username, email, password, role) values (?, ?, ?, ?)",
      [adminUsername, adminEmail, hashedAdminPassword, adminRole],
    );
    console.log("admin user created");
    console.log(`Email: ${adminEmail}`);
    console.log(`Password: ${adminPassword}`);
    console.log(`Username: ${adminUsername}`);
    adminUserID = result.insertId;
  }

  console.log("creating sample users");

  const users = [
    {
      username: "normal_user_1",
      email: "normal_user_1@contest.com",
      password: "normal_user_1_password",
      role: "normal",
    },
    {
      username: "vip_user_1",
      email: "vip_user_1@contest.com",
      password: "vip_user_1_password",
      role: "vip",
    },
    {
      username: "normal_user_2",
      email: "normal_user_2@contest.com",
      password: "normal_user_2_password",
      role: "normal",
    },
  ];

  for (const user of users) {
    const hashedPassword = await bcrypt.hash(user.password, 10);
    try {
      await connection.execute(
        "insert into users (username, email, password, role) values (?, ?, ?, ?)",
        [user.username, user.email, hashedPassword, user.role],
      );
      console.log(`created user: ${user.username} (${user.role})`);
      console.log(`Email: ${user.email}`);
      console.log(`Password: ${user.password}`);
      console.log(`Username: ${user.username}`);
    } catch (err) {
      if (err.code == "ER_DUP_ENTRY") {
        console.log(`user ${user.username} already exists`);
      } else {
        console.error(`error creating user: ${user.username}`, err);
      }
    }
  }

  const contests = [
    {
      name: "JavaScript Basics Quiz",
      description: "Test your knowledge of JavaScript fundamentals",
      access_level: "normal",
      prize: "Rs. 1000 Amazon Gift Card",
      start_time: "2025-11-01 10:00:00",
      end_time: "2025-11-01 12:00:00",
      questions: [
        {
          question_text: "What is the output of typeof null?",
          question_type: "single",
          options: ["null", "object", "undefined", "number"],
          correct_answer: "object",
          points: 1,
        },
        {
          question_text: "Which are valid JavaScript data types?",
          question_type: "multi",
          options: ["string", "boolean", "integer", "undefined"],
          correct_answer: ["string", "boolean", "undefined"],
          points: 2,
        },
        {
          question_text: "JavaScript is a compiled language",
          question_type: "true_false",
          options: ["true", "false"],
          correct_answer: "false",
          points: 1,
        },
      ],
    },
    {
      name: "Indian General Knowledge Challenge",
      description:
        "Test your knowledge about India's history, geography, and culture",
      access_level: "vip",
      prize: "Rs. 1000 Flipkart Gift Card",
      start_time: "2025-11-02 10:00:00",
      end_time: "2025-11-02 12:00:00",
      questions: [
        {
          question_text:
            "Which of these rivers is considered the most sacred in India?",
          question_type: "single",
          options: ["Yamuna", "Ganga", "Godavari", "Brahmaputra"],
          correct_answer: "Ganga",
          points: 1,
        },
        {
          question_text:
            "Select the languages that are among the official classical languages of India.",
          question_type: "multi",
          options: ["Sanskrit", "Pali", "Tamil", "Prakrit"],
          correct_answer: ["Sanskrit", "Tamil"],
          points: 2,
        },
        {
          question_text: "The Indian National Congress was founded in 1885.",
          question_type: "true_false",
          options: ["true", "false"],
          correct_answer: "true",
          points: 1,
        },
      ],
    },
  ];

  for (const contest of contests) {
    try {
      const [result] = await connection.execute(
        "insert into contests (name, description, access_level, prize, start_time, end_time, created_by) values (?, ?, ?, ?, ?, ?, ?)",
        [
          contest.name,
          contest.description,
          contest.access_level,
          contest.prize,
          contest.start_time,
          contest.end_time,
          adminUserID,
        ],
      );

      const contestId = result.insertId;
      console.log(`created contest: ${contest.name} (id: ${contestId})`);

      for (const q of contest.questions) {
        await connection.execute(
          "insert into questions (contest_id, question_text, question_type, options, correct_answer, points) values (?, ?, ?, ?, ?, ?)",
          [
            contestId,
            q.question_text,
            q.question_type,
            JSON.stringify(q.options),
            JSON.stringify(q.correct_answer),
            q.points,
          ],
        );
      }
      console.log(
        `added ${contest.questions.length} questions to contest ${contest.name}`,
      );
    } catch (err) {
      console.error(`error creating contest: ${contest.name}`, err);
    }
  }

  console.log("initial data loaded");

  await connection.end();
}

loadInitialData();
