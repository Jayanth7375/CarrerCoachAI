const axios = require('axios');

exports.getJobs = async (req, res) => {
  try {
    const role = req.query.role || "software";

    // Using Remotive API which is completely free and requires no API key!
    // https://remotive.com/api/remote-jobs
    const response = await axios.get("https://remotive.com/api/remote-jobs", {
      params: {
        search: role,
        limit: 15
      }
    });

    const jobs = response.data.jobs.slice(0, 15).map(job => ({
      title: job.title,
      company: job.company_name,
      link: job.url,
      type: job.job_type,
      location: job.candidate_required_location
    }));

    res.json(jobs);
  } catch (err) {
    console.error("Error fetching jobs:", err);
    res.status(500).json({ error: "Failed to fetch job listings" });
  }
};
