import { Request, Response } from "express";
import User from "../models/User";
import { generateToken, AuthRequest } from "../middleware/auth";
import { LambdaClient, InvokeCommand } from "@aws-sdk/client-lambda";

// Lambda client for sending welcome emails
const lambdaClient = new LambdaClient({ region: "us-east-1" });

// Function to send welcome email via Lambda
async function sendWelcomeEmail(email: string, name: string): Promise<void> {
  try {
    const command = new InvokeCommand({
      FunctionName: process.env.WELCOME_EMAIL_LAMBDA!,
      Payload: Buffer.from(
        JSON.stringify({
          to: email,
          name: name,
        })
      ),
    });

    const response = await lambdaClient.send(command);
    console.log("Lambda response:", Buffer.from(response.Payload!).toString());
  } catch (error) {
    console.error("Failed to send welcome email:", error);
    // Don't throw error - we don't want to fail registration if email fails
  }
}

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, firstName, lastName } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(400).json({
        message: "User with this email already exists",
      });
      return;
    }

    // Create new user
    const user = new User({
      email,
      password,
      firstName,
      lastName,
    });

    await user.save();

    // Send welcome email via Lambda (non-blocking)
    sendWelcomeEmail(user.email, user.firstName).catch((err) =>
      console.error("Welcome email error:", err)
    );

    // Generate token
    const token = generateToken(user._id.toString());

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({
      message: "Registration failed",
      error: process.env.NODE_ENV === "development" ? error : {},
    });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      res.status(401).json({
        message: "Invalid email or password",
      });
      return;
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      res.status(401).json({
        message: "Invalid email or password",
      });
      return;
    }

    // Generate token
    const token = generateToken(user._id.toString());

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      message: "Login failed",
      error: process.env.NODE_ENV === "development" ? error : {},
    });
  }
};

export const getProfile = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: "User not found" });
      return;
    }

    res.status(200).json({
      message: "Profile retrieved successfully",
      user: req.user,
    });
  } catch (error) {
    console.error("Profile error:", error);
    res.status(500).json({
      message: "Failed to retrieve profile",
      error: process.env.NODE_ENV === "development" ? error : {},
    });
  }
};
