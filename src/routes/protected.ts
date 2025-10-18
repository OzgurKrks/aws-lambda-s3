import express from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = express.Router();

// Apply authentication middleware to all routes in this router
router.use(authenticateToken);

// Example protected route
router.get('/dashboard', async (req: AuthRequest, res: express.Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'User not found' });
      return;
    }

    res.status(200).json({
      message: 'Welcome to your dashboard!',
      user: {
        id: req.user._id,
        email: req.user.email,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        fullName: `${req.user.firstName} ${req.user.lastName}`
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      message: 'Failed to access dashboard',
      error: process.env.NODE_ENV === 'development' ? error : {}
    });
  }
});

// Another example protected route
router.get('/user-info', async (req: AuthRequest, res: express.Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'User not found' });
      return;
    }

    res.status(200).json({
      message: 'User information retrieved successfully',
      data: {
        id: req.user._id,
        email: req.user.email,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        createdAt: req.user.createdAt,
        updatedAt: req.user.updatedAt
      }
    });
  } catch (error) {
    console.error('User info error:', error);
    res.status(500).json({
      message: 'Failed to retrieve user information',
      error: process.env.NODE_ENV === 'development' ? error : {}
    });
  }
});

// Example route to update user profile (you can extend this)
router.put('/profile', async (req: AuthRequest, res: express.Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'User not found' });
      return;
    }

    const { firstName, lastName } = req.body;

    // Update user fields
    if (firstName) req.user.firstName = firstName;
    if (lastName) req.user.lastName = lastName;

    await req.user.save();

    res.status(200).json({
      message: 'Profile updated successfully',
      user: req.user
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({
      message: 'Failed to update profile',
      error: process.env.NODE_ENV === 'development' ? error : {}
    });
  }
});

export default router;
