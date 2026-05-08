const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');
const aiController = require('../controllers/aiController');
const jobController = require('../controllers/jobController');
const analyticsController = require('../controllers/analyticsController');
const interviewController = require('../controllers/interviewController');
const githubController = require('../controllers/githubController');
const gamificationController = require('../controllers/gamificationController');
const activityController = require('../controllers/activityController');
const mentorshipController = require('../controllers/mentorshipController');
const resumeBuilderController = require('../controllers/resumeBuilderController');
const courseController = require('../controllers/courseController');
const plannerController = require('../controllers/plannerController');
const communityController = require('../controllers/communityController');
const friendsController = require('../controllers/friendsController');
const challengeController = require('../controllers/challengeController');

// Enterprise Expansion Controllers
const companyController = require('../controllers/companyController');
const matchingController = require('../controllers/matchingController');
const learningBehaviorController = require('../controllers/learningBehaviorController');
const certificateController = require('../controllers/certificateController');
const futuristicController = require('../controllers/futuristicController');

// Auth routes
router.post('/register', authController.register);
router.post('/login', authController.login);

// Protected route to test auth
router.get('/me', authMiddleware, async (req, res) => {
  const pool = require('../config/db');
  try {
    const user = await pool.query('SELECT id, name, email, role, created_at FROM users WHERE id = $1', [req.user.id]);
    res.json(user.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Protected AI routes
// router.post('/profile', authMiddleware, authController.updateProfile); // can add later
router.post('/recommend', authMiddleware, aiController.recommend);
router.post('/roadmap', authMiddleware, aiController.generateRoadmap);
router.post('/resume', authMiddleware, aiController.analyzeResume);
router.post('/chat', authMiddleware, aiController.chat);

// Company Auth Routes
router.post('/company/register', companyController.registerCompany);
router.post('/company/login', companyController.loginCompany);

// Job & Matching routes
router.post('/jobs/create', authMiddleware, companyController.createJobPost);
router.get('/jobs', authMiddleware, companyController.getJobPosts);
router.get('/jobs/matches', authMiddleware, matchingController.getJobMatches);

// Learning Behavior Prediction routes
router.get('/learning-behavior', authMiddleware, learningBehaviorController.getPrediction);
router.post('/learning-behavior/predict', authMiddleware, learningBehaviorController.generatePrediction);

// Certificate routes
router.post('/certificates/upload', authMiddleware, certificateController.uploadCertificate);
router.get('/certificates', authMiddleware, certificateController.getCertificates);
router.post('/certificates/verify', authMiddleware, certificateController.verifyAndImportSkills);

// Analytics routes
router.get('/analytics', authMiddleware, analyticsController.getAnalytics);

// Interview routes
router.post('/interview/question', authMiddleware, interviewController.generateQuestion);
router.post('/interview/feedback', authMiddleware, interviewController.evaluateAnswer);

// GitHub routes
router.get('/github', authMiddleware, githubController.analyzeGithub);

// Rewards routes
router.post('/reward/addXP', authMiddleware, gamificationController.addXP);
router.get('/reward', authMiddleware, gamificationController.getRewards);

// Activity / Personalization routes
router.post('/activity', authMiddleware, activityController.trackActivity);
router.get('/activity', authMiddleware, activityController.getActivity);

// Mentorship routes
router.post('/mentorship/toggle', authMiddleware, mentorshipController.toggleRole);
router.get('/mentorship/students', authMiddleware, mentorshipController.getStudents);
router.post('/mentorship/message', authMiddleware, mentorshipController.postMessage);
router.get('/mentorship/messages', authMiddleware, mentorshipController.getMessages);

// Resume Builder routes
router.post('/resume/build', authMiddleware, resumeBuilderController.buildResume);
router.post('/resume/email', authMiddleware, resumeBuilderController.emailResume);

// Course Recommendation routes
router.get('/courses/skills', authMiddleware, courseController.getUniqueSkills);
router.get('/courses', authMiddleware, courseController.getCourses);
router.post('/courses/recommend', authMiddleware, courseController.recommendCourses);

// Smart Planner routes
router.post('/planner/create', authMiddleware, plannerController.createPlannerTask);
router.get('/planner', authMiddleware, plannerController.getPlannerTasks);
router.put('/planner/complete', authMiddleware, plannerController.completePlannerTask);

// Community routes
router.get('/community/skill-groups', authMiddleware, communityController.getSkillGroups);
router.post('/community/post', authMiddleware, communityController.createPost);
router.get('/community/posts', authMiddleware, communityController.getPosts);
router.post('/community/comment', authMiddleware, communityController.createComment);
router.get('/community/comments', authMiddleware, communityController.getComments);

// Friends routes
router.post('/friends/request', authMiddleware, friendsController.sendFriendRequest);
router.put('/friends/accept', authMiddleware, friendsController.acceptFriendRequest);
router.get('/friends/list', authMiddleware, friendsController.getFriendsList);
router.post('/friends/challenge', authMiddleware, friendsController.createChallenge);
router.get('/friends/challenges', authMiddleware, friendsController.getChallenges);
router.put('/friends/challenges/complete', authMiddleware, friendsController.completeChallenge);

// Coding Challenges & Tournaments
router.get('/challenges/daily', authMiddleware, challengeController.getDailyChallenge);
router.get('/challenges/weekly', authMiddleware, challengeController.getWeeklyChallenges);
router.post('/challenges/submit', authMiddleware, challengeController.submitChallenge);
router.get('/leaderboard', authMiddleware, challengeController.getLeaderboard);

// Futuristic Advanced AI Routes
router.post('/futuristic/career-prediction', authMiddleware, futuristicController.getCareerFuturePrediction);
router.post('/futuristic/project-generator', authMiddleware, futuristicController.generateAIProject);
router.get('/futuristic/career-twin', authMiddleware, futuristicController.getAICareerTwin);
router.get('/futuristic/burnout', authMiddleware, futuristicController.getBurnoutTracker);

router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

module.exports = router;
