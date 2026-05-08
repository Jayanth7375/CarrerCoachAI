const pool = require('./config/db');

async function initNewFeaturesDB() {
  try {
    console.log("Initializing database tables for Smart Planner, Community, Friends, and Contest Systems...");

    // 1. Create skill_groups table (must be created before community_posts)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS skill_groups (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) UNIQUE NOT NULL,
        description TEXT
      );
    `);
    console.log("Table 'skill_groups' created/verified.");

    // 2. Create study_plans table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS study_plans (
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        description TEXT,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        completed BOOLEAN DEFAULT FALSE
      );
    `);
    console.log("Table 'study_plans' created/verified.");

    // 3. Create deadlines table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS deadlines (
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        due_date TIMESTAMP NOT NULL,
        reminder_sent BOOLEAN DEFAULT FALSE
      );
    `);
    console.log("Table 'deadlines' created/verified.");

    // 4. Create community_posts table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS community_posts (
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        skill_group_id INT REFERENCES skill_groups(id) ON DELETE CASCADE,
        content TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("Table 'community_posts' created/verified.");

    // 5. Create comments table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS comments (
        id SERIAL PRIMARY KEY,
        post_id INT REFERENCES community_posts(id) ON DELETE CASCADE,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        comment TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("Table 'comments' created/verified.");

    // 6. Create friends table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS friends (
        id SERIAL PRIMARY KEY,
        sender_id INT REFERENCES users(id) ON DELETE CASCADE,
        receiver_id INT REFERENCES users(id) ON DELETE CASCADE,
        status VARCHAR(20) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT unique_friendship UNIQUE (sender_id, receiver_id)
      );
    `);
    console.log("Table 'friends' created/verified.");

    // 7. Create challenges table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS challenges (
        id SERIAL PRIMARY KEY,
        sender_id INT REFERENCES users(id) ON DELETE CASCADE,
        receiver_id INT REFERENCES users(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        completed BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("Table 'challenges' created/verified.");

    // 8. Create coding_challenges table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS coding_challenges (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        difficulty VARCHAR(20) NOT NULL,
        starter_code TEXT NOT NULL,
        test_cases JSONB NOT NULL,
        challenge_type VARCHAR(20) NOT NULL, -- 'daily' or 'weekly'
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("Table 'coding_challenges' created/verified.");

    // 9. Create submissions table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS submissions (
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        challenge_id INT REFERENCES coding_challenges(id) ON DELETE CASCADE,
        code TEXT NOT NULL,
        language VARCHAR(50) NOT NULL,
        score INT NOT NULL,
        feedback TEXT NOT NULL,
        submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("Table 'submissions' created/verified.");

    // --- SEED DATA ---

    // Seed Skill Groups if empty
    const checkGroups = await pool.query("SELECT COUNT(*) FROM skill_groups");
    if (parseInt(checkGroups.rows[0].count) === 0) {
      console.log("Seeding initial skill groups...");
      await pool.query(`
        INSERT INTO skill_groups (name, description) VALUES
        ('Python Club', 'Discuss scripts, automation, data analysis, and all things Python!'),
        ('React Wizards', 'Modern components, state management, hooks, and frontend best practices.'),
        ('NodeJS Masters', 'Backend engineering, APIs, routers, controllers, and system design.'),
        ('SQL & Databases', 'Schema designs, queries, index optimizations, and performance tuning.'),
        ('AWS & Cloud', 'DevOps automation, cloud computing, deployment pipelines, and scaling.'),
        ('Cybersecurity', 'Ethical hacking, threat audits, penetration testing, and security fundamentals.');
      `);
      console.log("Seeding skill groups successful.");
    }

    // Seed Coding Challenges if empty
    const checkChallenges = await pool.query("SELECT COUNT(*) FROM coding_challenges");
    if (parseInt(checkChallenges.rows[0].count) === 0) {
      console.log("Seeding premium coding challenges...");
      
      const reverseStringStarter = JSON.stringify({
        javascript: "function reverseString(s) {\n  // Write your code here\n  return s;\n}",
        python: "def reverse_string(s: str) -> str:\n    # Write your code here\n    pass",
        cpp: "#include <string>\n\nstd::string reverseString(std::string s) {\n    // Write your code here\n    return s;\n}",
        java: "public class Solution {\n    public static String reverseString(String s) {\n        // Write your code here\n        return s;\n    }\n}"
      });

      const twoSumStarter = JSON.stringify({
        javascript: "function twoSum(nums, target) {\n  // Write your code here\n  return [];\n}",
        python: "def two_sum(nums, target):\n    # Write your code here\n    return []",
        cpp: "#include <vector>\n\nstd::vector<int> twoSum(std::vector<int>& nums, int target) {\n    // Write your code here\n    return {};\n}",
        java: "import java.util.*;\n\npublic class Solution {\n    public static int[] twoSum(int[] nums, int target) {\n        // Write your code here\n        return new int[0];\n    }\n}"
      });

      const validParenthesesStarter = JSON.stringify({
        javascript: "function isValid(s) {\n  // Write your code here\n  return false;\n}",
        python: "def is_valid(s: str) -> bool:\n    # Write your code here\n    return False",
        cpp: "#include <string>\n\nbool isValid(std::string s) {\n    // Write your code here\n    return false;\n}",
        java: "public class Solution {\n    public static boolean isValid(String s) {\n        // Write your code here\n        return false;\n    }\n}"
      });

      const mergeIntervalsStarter = JSON.stringify({
        javascript: "function mergeIntervals(intervals) {\n  // Write your code here\n  return [];\n}",
        python: "def merge_intervals(intervals):\n    # Write your code here\n    return []",
        cpp: "#include <vector>\n\nstd::vector<std::vector<int>> mergeIntervals(std::vector<std::vector<int>>& intervals) {\n    // Write your code here\n    return {};\n}",
        java: "import java.util.*;\n\npublic class Solution {\n    public static int[][] mergeIntervals(int[][] intervals) {\n        // Write your code here\n        return new int[0][0];\n    }\n}"
      });

      const testCasesReverse = JSON.stringify([
        { input: "hello", expected: "olleh" },
        { input: "algorithm", expected: "mhtirogla" }
      ]);

      const testCasesTwoSum = JSON.stringify([
        { input: { nums: [2, 7, 11, 15], target: 9 }, expected: [0, 1] },
        { input: { nums: [3, 2, 4], target: 6 }, expected: [1, 2] }
      ]);

      const testCasesParentheses = JSON.stringify([
        { input: "()[]{}", expected: true },
        { input: "(]", expected: false }
      ]);

      const testCasesMerge = JSON.stringify([
        { input: [[1,3],[2,6],[8,10],[15,18]], expected: [[1,6],[8,10],[15,18]] },
        { input: [[1,4],[4,5]], expected: [[1,5]] }
      ]);

      await pool.query(`
        INSERT INTO coding_challenges (title, description, difficulty, starter_code, test_cases, challenge_type) VALUES
        (
          'Reverse a String', 
          'Write a function that takes a string input and returns the string in reversed order. For example, "hello" should yield "olleh". Ensure your solution is optimized for time complexity.', 
          'Easy', 
          $1, 
          $2, 
          'daily'
        ),
        (
          'Two Sum Solver', 
          'Given an array of integers "nums" and an integer "target", return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice.', 
          'Easy', 
          $3, 
          $4, 
          'daily'
        ),
        (
          'Valid Parentheses Check', 
          'Given a string "s" containing just the characters "(", ")", "{", "}", "[" and "]", determine if the input string is valid.\\nAn input string is valid if:\\n1. Open brackets must be closed by the same type of brackets.\\n2. Open brackets must be closed in the correct order.\\n3. Every close bracket has a corresponding open bracket of the same type.', 
          'Medium', 
          $5, 
          $6, 
          'weekly'
        ),
        (
          'Merge Overlapping Intervals', 
          'Given an array of intervals where intervals[i] = [start_i, end_i], merge all overlapping intervals, and return an array of the non-overlapping intervals that cover all the intervals in the input.\\nExample: Input [[1,3],[2,6],[8,10]] should return [[1,6],[8,10]].', 
          'Hard', 
          $7, 
          $8, 
          'weekly'
        );
      `, [
        reverseStringStarter, testCasesReverse,
        twoSumStarter, testCasesTwoSum,
        validParenthesesStarter, testCasesParentheses,
        mergeIntervalsStarter, testCasesMerge
      ]);

      console.log("Seeding coding challenges successful.");
    }

    console.log("Database features fully initialized!");
  } catch (err) {
    console.error("Database migration error:", err);
  } finally {
    process.exit(0);
  }
}

initNewFeaturesDB();
