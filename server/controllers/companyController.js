const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const pool = require('../config/db');

// Register Company
exports.registerCompany = async (req, res) => {
  try {
    const { company_name, email, password } = req.body;

    if (!company_name || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if company exists
    const companyCheck = await pool.query('SELECT * FROM companies WHERE email = $1', [email]);
    if (companyCheck.rows.length > 0) {
      return res.status(400).json({ error: 'Company with this email already exists' });
    }

    // Check if a normal user has this email
    const userCheck = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userCheck.rows.length > 0) {
      return res.status(400).json({ error: 'This email is already registered as a candidate' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insert company
    const newCompany = await pool.query(
      'INSERT INTO companies (company_name, email, password) VALUES ($1, $2, $3) RETURNING id, company_name, email',
      [company_name, email, hashedPassword]
    );

    const company = newCompany.rows[0];

    // Create JWT
    const token = jwt.sign(
      { id: company.id, isCompany: true },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      company: {
        id: company.id,
        name: company.company_name,
        email: company.email,
        isCompany: true
      }
    });
  } catch (err) {
    console.error('Error in company register:', err);
    res.status(500).json({ error: 'Server error during company registration' });
  }
};

// Login Company
exports.loginCompany = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find company
    const companyRes = await pool.query('SELECT * FROM companies WHERE email = $1', [email]);
    if (companyRes.rows.length === 0) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const company = companyRes.rows[0];

    // Validate password
    const isMatch = await bcrypt.compare(password, company.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Create JWT
    const token = jwt.sign(
      { id: company.id, isCompany: true },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      company: {
        id: company.id,
        name: company.company_name,
        email: company.email,
        isCompany: true
      }
    });
  } catch (err) {
    console.error('Error in company login:', err);
    res.status(500).json({ error: 'Server error during company login' });
  }
};

// Create Job Post
exports.createJobPost = async (req, res) => {
  try {
    const companyId = req.user.id;
    const isCompany = req.user.isCompany;

    if (!isCompany) {
      return res.status(403).json({ error: 'Only registered employers can post new roles' });
    }

    const { title, description, required_skills, experience_level } = req.body;

    if (!title || !description || !required_skills || !experience_level) {
      return res.status(400).json({ error: 'All job fields are required' });
    }

    const newJob = await pool.query(
      `INSERT INTO job_posts (company_id, title, description, required_skills, experience_level) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING *`,
      [companyId, title, description, required_skills, experience_level]
    );

    res.status(201).json({
      message: 'Job posting published successfully!',
      job: newJob.rows[0]
    });
  } catch (err) {
    console.error('Error in createJobPost:', err);
    res.status(500).json({ error: 'Server error while publishing job post' });
  }
};

// Retrieve Job Listings (Unifies Posted Jobs & Custom Dashboard)
exports.getJobPosts = async (req, res) => {
  try {
    const isCompany = req.user?.isCompany || false;
    const accountId = req.user?.id;

    if (isCompany) {
      // If it is a company, return jobs posted by this company
      const companyJobs = await pool.query(
        'SELECT * FROM job_posts WHERE company_id = $1 ORDER BY created_at DESC',
        [accountId]
      );
      return res.json(companyJobs.rows);
    } else {
      // If student, fetch active jobs from our local platform, joined with company name
      const localJobsRes = await pool.query(`
        SELECT jp.*, c.company_name as company 
        FROM job_posts jp
        JOIN companies c ON jp.company_id = c.id
        ORDER BY jp.created_at DESC
      `);

      const localJobs = localJobsRes.rows.map(job => ({
        id: job.id,
        title: job.title,
        company: job.company,
        description: job.description,
        required_skills: job.required_skills,
        experience_level: job.experience_level,
        link: '#', // Matched local role
        type: 'Full-Time',
        location: 'Remote',
        isLocal: true
      }));

      // Also fetch Remotive jobs to blend them together!
      try {
        const role = req.query.role || "developer";
        const response = await axios.get("https://remotive.com/api/remote-jobs", {
          params: {
            search: role,
            limit: 15
          }
        });

        const remotiveJobs = response.data.jobs.slice(0, 15).map(job => ({
          title: job.title,
          company: job.company_name,
          link: job.url,
          type: job.job_type,
          location: job.candidate_required_location,
          isLocal: false
        }));

        // Merge both: local platform roles always sort first, then external roles!
        return res.json([...localJobs, ...remotiveJobs]);
      } catch (apiErr) {
        console.error("External Remotive API failed, returning only local platform jobs:", apiErr.message);
        return res.json(localJobs);
      }
    }
  } catch (err) {
    console.error('Error in getJobPosts:', err);
    res.status(500).json({ error: 'Failed to retrieve job listings' });
  }
};
