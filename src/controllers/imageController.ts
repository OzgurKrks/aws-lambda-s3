import { Response } from 'express';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';
import { s3, S3_BUCKET, deleteFromS3, getSignedImageUrl } from '../config/s3';

// Upload single image
export const uploadImage = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({
        message: 'No image file provided'
      });
      return;
    }

    if (!req.user) {
      res.status(401).json({
        message: 'User not authenticated'
      });
      return;
    }

    const imageUrl = (req.file as any).location;
    const imageKey = (req.file as any).key;

    // Add image to user's images array
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $push: { images: imageKey } },
      { new: true }
    );

    if (!user) {
      res.status(404).json({
        message: 'User not found'
      });
      return;
    }

    res.status(200).json({
      message: 'Image uploaded successfully',
      image: {
        url: imageUrl,
        key: imageKey,
        filename: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      message: 'Failed to upload image',
      error: process.env.NODE_ENV === 'development' ? error : {}
    });
  }
};

// Upload profile image
export const uploadProfileImage = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({
        message: 'No image file provided'
      });
      return;
    }

    if (!req.user) {
      res.status(401).json({
        message: 'User not authenticated'
      });
      return;
    }

    const imageKey = (req.file as any).key;
    const oldProfileImage = req.user.profileImage;

    // Update user's profile image
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { profileImage: imageKey },
      { new: true }
    );

    if (!user) {
      res.status(404).json({
        message: 'User not found'
      });
      return;
    }

    // Delete old profile image from S3 if it exists
    if (oldProfileImage) {
      await deleteFromS3(oldProfileImage);
    }

    res.status(200).json({
      message: 'Profile image updated successfully',
      profileImage: {
        key: imageKey,
        url: (req.file as any).location
      }
    });
  } catch (error) {
    console.error('Profile image upload error:', error);
    res.status(500).json({
      message: 'Failed to upload profile image',
      error: process.env.NODE_ENV === 'development' ? error : {}
    });
  }
};

// Get user's images
export const getUserImages = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        message: 'User not authenticated'
      });
      return;
    }

    const user = await User.findById(req.user._id).select('images profileImage');
    if (!user) {
      res.status(404).json({
        message: 'User not found'
      });
      return;
    }

    // Generate signed URLs for images
    const imagesWithUrls = await Promise.all(
      user.images.map(async (imageKey) => {
        try {
          const signedUrl = await getSignedImageUrl(imageKey);
          return {
            key: imageKey,
            url: signedUrl
          };
        } catch (error) {
          console.error(`Error generating signed URL for ${imageKey}:`, error);
          return {
            key: imageKey,
            url: null,
            error: 'Failed to generate URL'
          };
        }
      })
    );

    // Generate signed URL for profile image
    let profileImageUrl = null;
    if (user.profileImage) {
      try {
        profileImageUrl = await getSignedImageUrl(user.profileImage);
      } catch (error) {
        console.error('Error generating profile image signed URL:', error);
      }
    }

    res.status(200).json({
      message: 'Images retrieved successfully',
      profileImage: user.profileImage ? {
        key: user.profileImage,
        url: profileImageUrl
      } : null,
      images: imagesWithUrls,
      totalImages: user.images.length
    });
  } catch (error) {
    console.error('Get images error:', error);
    res.status(500).json({
      message: 'Failed to retrieve images',
      error: process.env.NODE_ENV === 'development' ? error : {}
    });
  }
};

// Delete image
export const deleteImage = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { imageKey } = req.params;

    if (!req.user) {
      res.status(401).json({
        message: 'User not authenticated'
      });
      return;
    }

    // Check if image belongs to user
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404).json({
        message: 'User not found'
      });
      return;
    }

    if (!user.images.includes(imageKey) && user.profileImage !== imageKey) {
      res.status(403).json({
        message: 'You can only delete your own images'
      });
      return;
    }

    // Delete from S3
    const deleted = await deleteFromS3(imageKey);
    if (!deleted) {
      res.status(500).json({
        message: 'Failed to delete image from storage'
      });
      return;
    }

    // Remove from user's images array or profile image
    if (user.profileImage === imageKey) {
      await User.findByIdAndUpdate(req.user._id, { profileImage: null });
    } else {
      await User.findByIdAndUpdate(
        req.user._id,
        { $pull: { images: imageKey } }
      );
    }

    res.status(200).json({
      message: 'Image deleted successfully'
    });
  } catch (error) {
    console.error('Delete image error:', error);
    res.status(500).json({
      message: 'Failed to delete image',
      error: process.env.NODE_ENV === 'development' ? error : {}
    });
  }
};

// Get single image URL
export const getImageUrl = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { imageKey } = req.params;

    if (!req.user) {
      res.status(401).json({
        message: 'User not authenticated'
      });
      return;
    }

    // Check if image belongs to user
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404).json({
        message: 'User not found'
      });
      return;
    }

    if (!user.images.includes(imageKey) && user.profileImage !== imageKey) {
      res.status(403).json({
        message: 'You can only access your own images'
      });
      return;
    }

    // Generate signed URL
    const signedUrl = await getSignedImageUrl(imageKey);

    res.status(200).json({
      message: 'Image URL generated successfully',
      image: {
        key: imageKey,
        url: signedUrl
      }
    });
  } catch (error) {
    console.error('Get image URL error:', error);
    res.status(500).json({
      message: 'Failed to generate image URL',
      error: process.env.NODE_ENV === 'development' ? error : {}
    });
  }
};
