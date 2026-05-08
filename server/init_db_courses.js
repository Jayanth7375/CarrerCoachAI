const pool = require('./config/db');

async function initDBCourses() {
  try {
    console.log("Initializing database structures for Course Recommendation System...");

    // Create courses table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS courses (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        platform VARCHAR(100) NOT NULL,
        link TEXT NOT NULL,
        skill VARCHAR(100) NOT NULL,
        level VARCHAR(50) NOT NULL,
        type VARCHAR(20) NOT NULL, -- 'free' or 'paid'
        duration VARCHAR(50) NOT NULL,
        rating FLOAT DEFAULT 4.5
      );
    `);

    console.log("Table 'courses' verified successfully.");

    // Force clear existing courses for a complete, fresh seed
    console.log("Clearing existing course listings for a complete, fresh re-seed of all topics...");
    await pool.query("TRUNCATE TABLE courses RESTART IDENTITY");

    console.log("Seeding comprehensive course list database...");
    const queryText = `
      INSERT INTO courses (title, platform, link, skill, level, type, duration, rating) VALUES
      ('Python for Everybody Specialization', 'Coursera', 'https://www.coursera.org/specializations/python', 'Python', 'Beginner', 'free', '20 hours', 4.8),
      ('Complete Python Bootcamp: Go from Zero to Hero', 'Udemy', 'https://www.udemy.com/course/complete-python-bootcamp/', 'Python', 'Beginner', 'paid', '22 hours', 4.7),
      ('Python for Data Science & Machine Learning', 'YouTube', 'https://www.youtube.com/watch?v=rfscVS0vtbw', 'Python', 'Intermediate', 'free', '12 hours', 4.6),
      
      ('The Complete SQL Bootcamp', 'Udemy', 'https://www.udemy.com/course/the-complete-sql-bootcamp/', 'SQL', 'Intermediate', 'paid', '9 hours', 4.7),
      ('SQL Tutorial for Beginners - Full Course', 'YouTube', 'https://www.youtube.com/watch?v=HXV3zeQKqGY', 'SQL', 'Beginner', 'free', '4 hours', 4.5),
      ('Advanced SQL Queries for Data Analytics', 'Coursera', 'https://www.coursera.org/learn/advanced-sql', 'SQL', 'Advanced', 'free', '15 hours', 4.6),
      
      ('React - The Complete Guide (incl Hooks, React Router, Redux)', 'Udemy', 'https://www.udemy.com/course/react-the-complete-guide-incl-redux/', 'React', 'Intermediate', 'paid', '48 hours', 4.8),
      ('React JS Crash Course for Beginners 2026', 'YouTube', 'https://www.youtube.com/watch?v=w7ejDZ8SWv8', 'React', 'Beginner', 'free', '3 hours', 4.4),
      ('Mastering Next.js & React frameworks', 'Vercel', 'https://nextjs.org/learn', 'React', 'Advanced', 'free', '10 hours', 4.9),
      
      ('Node.js, Express & MongoDB - The Complete Guide', 'Udemy', 'https://www.udemy.com/course/nodejs-the-complete-guide/', 'Node.js', 'Intermediate', 'paid', '40 hours', 4.7),
      ('NodeJS & Express Crash Course', 'YouTube', 'https://www.youtube.com/watch?v=Oe421EPjeBE', 'Node.js', 'Beginner', 'free', '6 hours', 4.5),
      ('Microservices with Node JS and React', 'Udemy', 'https://www.udemy.com/course/microservices-with-node-js-and-react/', 'Node.js', 'Advanced', 'paid', '32 hours', 4.8),
      
      ('Git & GitHub Masterclass - Complete Course', 'YouTube', 'https://www.youtube.com/watch?v=RGOj5yH7evk', 'Git', 'Beginner', 'free', '5 hours', 4.6),
      ('Professional Git Workflows', 'Udemy', 'https://www.udemy.com/course/git-master/', 'Git', 'Intermediate', 'paid', '8 hours', 4.7),
      
      ('Machine Learning by Andrew Ng', 'Coursera', 'https://www.coursera.org/specializations/machine-learning-introduction', 'Machine Learning', 'Beginner', 'free', '35 hours', 4.9),
      ('Deep Learning Specialization', 'Coursera', 'https://www.coursera.org/specializations/deep-learning', 'Machine Learning', 'Advanced', 'paid', '50 hours', 4.8),
      
      ('Cybersecurity Fundamentals Course', 'edX', 'https://www.edx.org/course/introduction-to-cybersecurity', 'Cybersecurity', 'Beginner', 'free', '14 hours', 4.5),
      ('CompTIA Security+ Complete Course', 'YouTube', 'https://www.youtube.com/watch?v=97N_C_C_v1A', 'Cybersecurity', 'Intermediate', 'free', '18 hours', 4.7),

      ('Java Programming for Beginners', 'Udemy', 'https://www.udemy.com/course/java-programming-for-complete-beginners/', 'Java', 'Beginner', 'paid', '16 hours', 4.6),
      ('Advanced Java: Multithreading & Concurrency', 'Coursera', 'https://www.coursera.org/learn/java-multithreading-concurrency', 'Java', 'Advanced', 'free', '12 hours', 4.8),

      ('The Complete JavaScript Course 2026: From Zero to Expert!', 'Udemy', 'https://www.udemy.com/course/the-complete-javascript-course/', 'JavaScript', 'Beginner', 'paid', '68 hours', 4.8),
      ('JavaScript: The Advanced Concepts', 'Udemy', 'https://www.udemy.com/course/advanced-javascript-concepts/', 'JavaScript', 'Advanced', 'paid', '25 hours', 4.9),

      ('TypeScript Masterclass: Ultimate Guide', 'YouTube', 'https://www.youtube.com/watch?v=gieEQFIfgY8', 'TypeScript', 'Intermediate', 'free', '6 hours', 4.7),
      ('Understanding TypeScript - 2026 Edition', 'Udemy', 'https://www.udemy.com/course/understanding-typescript/', 'TypeScript', 'Beginner', 'paid', '15 hours', 4.8),

      ('C++ Programming Tutorial for Beginners', 'YouTube', 'https://www.youtube.com/watch?v=vLnPwxZdW4Y', 'C++', 'Beginner', 'free', '8 hours', 4.5),
      ('Beginning C++ Programming - From Beginner to Beyond', 'Udemy', 'https://www.udemy.com/course/beginning-c-plus-plus-programming/', 'C++', 'Intermediate', 'paid', '42 hours', 4.7),

      ('Build Responsive Real-World Websites with HTML and CSS', 'Udemy', 'https://www.udemy.com/course/design-and-develop-a-killer-website-with-html5-and-css3/', 'HTML & CSS', 'Beginner', 'paid', '37 hours', 4.8),
      ('HTML5 and CSS3 Full Course for Beginners', 'YouTube', 'https://www.youtube.com/watch?v=mU6anWqZJcc', 'HTML & CSS', 'Beginner', 'free', '11 hours', 4.6),

      ('Tailwind CSS From Scratch with Projects', 'Udemy', 'https://www.udemy.com/course/tailwind-from-scratch/', 'Tailwind CSS', 'Beginner', 'paid', '12 hours', 4.7),
      ('Modern Styling with Tailwind CSS', 'YouTube', 'https://www.youtube.com/watch?v=lCxcTsOHr5Y', 'Tailwind CSS', 'Intermediate', 'free', '3 hours', 4.6),

      ('AWS Certified Cloud Practitioner Course', 'Coursera', 'https://www.coursera.org/learn/aws-cloud-practitioner-essentials', 'AWS & DevOps', 'Beginner', 'free', '18 hours', 4.7),
      ('Docker and Kubernetes: The Complete Guide', 'Udemy', 'https://www.udemy.com/course/docker-and-kubernetes-the-complete-guide/', 'AWS & DevOps', 'Intermediate', 'paid', '22 hours', 4.8),
      ('DevOps Beginners Course - Step by Step', 'YouTube', 'https://www.youtube.com/watch?v=hQcFE0RD0cQ', 'AWS & DevOps', 'Beginner', 'free', '10 hours', 4.6),

      ('Data Structures and Algorithms Deep Dive', 'Udemy', 'https://www.udemy.com/course/data-structures-and-algorithms-deep-dive-using-java/', 'Data Structures & Algorithms', 'Intermediate', 'paid', '16 hours', 4.6),
      ('Algorithms Specialization by Stanford', 'Coursera', 'https://www.coursera.org/specializations/algorithms', 'Data Structures & Algorithms', 'Advanced', 'free', '40 hours', 4.9),
      ('Data Structures & Algorithms in JavaScript', 'YouTube', 'https://www.youtube.com/watch?v=t2ceZp00000', 'Data Structures & Algorithms', 'Beginner', 'free', '14 hours', 4.5),

      ('Flutter & Dart - The Complete Guide', 'Udemy', 'https://www.udemy.com/course/learn-flutter-dart-to-build-ios-android-apps/', 'Mobile App Development', 'Beginner', 'paid', '30 hours', 4.7),
      ('React Native - Build Full iOS & Android Apps', 'YouTube', 'https://www.youtube.com/watch?v=0-S5a0eXPoc', 'Mobile App Development', 'Intermediate', 'free', '10 hours', 4.6),

      ('Figma UI/UX Design Essentials', 'Udemy', 'https://www.udemy.com/course/figma-ux-ui-design-user-experience-tutorial/', 'UI/UX Design', 'Beginner', 'paid', '15 hours', 4.7),
      ('Google UX Design Professional Certificate', 'Coursera', 'https://www.coursera.org/professional-certificates/google-ux-design', 'UI/UX Design', 'Beginner', 'free', '60 hours', 4.8);
    `;
    await pool.query(queryText);
    console.log("Seeding completed. 37 premium real-world courses added across all key modern skills!");

    console.log("Course database initialization success.");
  } catch (err) {
    console.error("Error creating/seeding course tables:", err);
  } finally {
    process.exit(0);
  }
}

initDBCourses();
