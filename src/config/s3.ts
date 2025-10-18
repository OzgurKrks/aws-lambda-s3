import {
  S3Client,
  DeleteObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import multer from "multer";
import multerS3 from "multer-s3";
import { Request } from "express";

// AWS S3 Configuration
// EC2 IAM Role kullanıldığında credentials otomatik olarak alınır
const s3 = new S3Client({
  region: process.env.AWS_REGION,
});

// S3 Bucket name
const S3_BUCKET = process.env.S3_BUCKET_NAME;

// Multer configuration for S3 upload
export const upload = multer({
  storage: multerS3({
    s3: s3,
    bucket: S3_BUCKET,
    metadata: function (req: Request, file: Express.Multer.File, cb: Function) {
      cb(null, {
        fieldName: file.fieldname,
        originalName: file.originalname,
        uploadedBy: (req as any).user?.id || "anonymous",
      });
    },
    key: function (req: Request, file: Express.Multer.File, cb: Function) {
      const userId = (req as any).user?.id || "anonymous";
      const timestamp = Date.now();
      const filename = `${userId}/${timestamp}-${file.originalname}`;
      cb(null, filename);
    },
    contentType: multerS3.AUTO_CONTENT_TYPE,
  }),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: function (req: Request, file: Express.Multer.File, cb: Function) {
    // Allow only image files
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed!"), false);
    }
  },
});

// S3 instance for other operations
export { s3, S3_BUCKET };

// Function to delete file from S3
export const deleteFromS3 = async (key: string): Promise<boolean> => {
  try {
    const command = new DeleteObjectCommand({
      Bucket: S3_BUCKET,
      Key: key,
    });
    await s3.send(command);
    return true;
  } catch (error) {
    console.error("Error deleting file from S3:", error);
    return false;
  }
};

// Function to get signed URL for image access
export const getSignedImageUrl = async (
  key: string,
  expiresIn: number = 3600
): Promise<string> => {
  try {
    const command = new GetObjectCommand({
      Bucket: S3_BUCKET,
      Key: key,
    });
    return await getSignedUrl(s3, command, { expiresIn });
  } catch (error) {
    console.error("Error generating signed URL:", error);
    throw error;
  }
};
