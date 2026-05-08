const { GoogleGenerativeAI } = require('@google/generative-ai');
const pool = require('../config/db');

// Initialize Gemini for AI-backfilled courses
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

/**
 * Filter and search for courses in the catalog
 */
exports.getCourses = async (req, res) => {
  try {
    const { skill, type, level, platform, search, sort } = req.query;

    let queryText = "SELECT * FROM courses WHERE 1=1";
    let params = [];
    let pIdx = 1;

    if (skill) {
      queryText += ` AND skill ILIKE $${pIdx}`;
      params.push(`%${skill}%`);
      pIdx++;
    }

    if (type) {
      queryText += ` AND type = $${pIdx}`;
      params.push(type);
      pIdx++;
    }

    if (level) {
      queryText += ` AND level = $${pIdx}`;
      params.push(level);
      pIdx++;
    }

    if (platform) {
      queryText += ` AND platform ILIKE $${pIdx}`;
      params.push(`%${platform}%`);
      pIdx++;
    }

    if (search) {
      queryText += ` AND (title ILIKE $${pIdx} OR skill ILIKE $${pIdx})`;
      params.push(`%${search}%`);
      pIdx++;
    }

    // Sorting
    if (sort === 'rating') {
      queryText += " ORDER BY rating DESC";
    } else if (sort === 'duration_short') {
      queryText += " ORDER BY duration ASC";
    } else {
      queryText += " ORDER BY id DESC";
    }

    const result = await pool.query(queryText, params);
    res.json(result.rows);
  } catch (error) {
    console.error("Error inside getCourses:", error);
    res.status(500).json({ error: "Failed to fetch courses" });
  }
};

/**
 * Fetch all unique course skills currently in the catalog
 */
exports.getUniqueSkills = async (req, res) => {
  try {
    const result = await pool.query("SELECT DISTINCT skill FROM courses ORDER BY skill ASC");
    const skills = result.rows.map(row => row.skill);
    res.json(skills);
  } catch (error) {
    console.error("Error inside getUniqueSkills:", error);
    res.status(500).json({ error: "Failed to fetch unique skills" });
  }
};

/**
 * Recommend courses for a list of missing skills with dynamic AI-caching fallback
 */
exports.recommendCourses = async (req, res) => {
  try {
    const { missingSkills } = req.body;
    if (!missingSkills || !Array.isArray(missingSkills)) {
      return res.status(400).json({ error: "missingSkills array is required" });
    }

    const recommendations = [];

    for (let skill of missingSkills) {
      if (!skill || skill.trim() === '') continue;
      
      const trimmedSkill = skill.trim();

      // 1. Query matching courses in local DB
      const dbResult = await pool.query(
        "SELECT * FROM courses WHERE skill ILIKE $1 LIMIT 3",
        [`%${trimmedSkill}%`]
      );

      if (dbResult.rows.length > 0) {
        recommendations.push({
          skill: trimmedSkill,
          courses: dbResult.rows
        });
      } else {
        // 2. Dynamic AI generation fallback if no matches found in local DB!
        console.log(`No courses found in database for skill "${trimmedSkill}". Generating on-the-fly suggestions using Gemini...`);
        try {
          const aiPrompt = `Suggest exactly 2 highly rated online courses for learning "${trimmedSkill}". 
          Format the response strictly as a JSON object with a single key "courses" containing an array of objects.
          Each object must contain the following fields exactly:
          - "title": string (the exact course name)
          - "platform": string (e.g., 'Coursera', 'Udemy', 'YouTube', 'edX')
          - "link": string (a valid official search URL or direct link)
          - "level": string (choose from: 'Beginner', 'Intermediate', 'Advanced')
          - "type": string (either 'free' or 'paid')
          - "duration": string (e.g. '8 hours', '15 hours')
          - "rating": number (a float between 4.1 and 5.0)`;

          const result = await model.generateContent(aiPrompt);
          let resultStr = result.response.text();

          if (resultStr.startsWith('```json')) {
            resultStr = resultStr.replace(/^```json\n/, '').replace(/\n```$/, '');
          }

          const parsed = JSON.parse(resultStr);
          const aiCourses = parsed.courses || [];

          const cachedCourses = [];
          
          // Save generated courses to the database so they are cached permanently!
          for (let course of aiCourses) {
            try {
              const insertResult = await pool.query(
                `INSERT INTO courses (title, platform, link, skill, level, type, duration, rating) 
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
                [
                  course.title || `${trimmedSkill} Specialization`,
                  course.platform || 'YouTube',
                  course.link || 'https://youtube.com',
                  trimmedSkill,
                  course.level || 'Beginner',
                  course.type || 'free',
                  course.duration || '10 hours',
                  parseFloat(course.rating || 4.5)
                ]
              );
              cachedCourses.push(insertResult.rows[0]);
            } catch (insertErr) {
              console.error("Failed to insert generated course into cache:", insertErr);
              cachedCourses.push({
                title: course.title,
                platform: course.platform || 'YouTube',
                link: course.link || 'https://youtube.com',
                skill: trimmedSkill,
                level: course.level || 'Beginner',
                type: course.type || 'free',
                duration: course.duration || '10 hours',
                rating: parseFloat(course.rating || 4.5)
              });
            }
          }

          recommendations.push({
            skill: trimmedSkill,
            courses: cachedCourses
          });

        } catch (aiErr) {
          console.error(`Failed to generate AI backup courses for "${trimmedSkill}":`, aiErr);
          // Return a baseline mock course so the UI never appears broken
          recommendations.push({
            skill: trimmedSkill,
            courses: [
              {
                id: 999,
                title: `${trimmedSkill} for Absolute Beginners`,
                platform: 'YouTube',
                link: 'https://youtube.com',
                skill: trimmedSkill,
                level: 'Beginner',
                type: 'free',
                duration: '5 hours',
                rating: 4.5
              }
            ]
          });
        }
      }
    }

    res.json(recommendations);
  } catch (error) {
    console.error("Error in recommendCourses:", error);
    res.status(500).json({ error: "Failed to calculate recommendations" });
  }
};
