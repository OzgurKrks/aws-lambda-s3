import express from 'express';
import { authenticateToken } from '../middleware/auth';
import { upload } from '../config/s3';
import {
  uploadImage,
  uploadProfileImage,
  getUserImages,
  deleteImage,
  getImageUrl
} from '../controllers/imageController';

const router = express.Router();

// All image routes require authentication
router.use(authenticateToken);

// Upload single image
router.post('/upload', upload.single('image'), uploadImage);

// Upload profile image
router.post('/profile', upload.single('profileImage'), uploadProfileImage);

// Get user's images
router.get('/my-images', getUserImages);

// Get single image URL
router.get('/:imageKey/url', getImageUrl);

// Delete image
router.delete('/:imageKey', deleteImage);

export default router;
