import nodemailer from "nodemailer";
import { Verification_Email_Template } from "../utils/emailTemplates.js";

// Create a test account or replace with real credentials.
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.NODEMAILER_EMAIL_ID,
    pass: process.env.NODEMAILER_EMAIL_PASS,
  },
});

const sendVerificationCode = async (email, verificationCode) => {
  try {
    const response = await transporter.sendMail({
      from: `"LookNeat" <${process.env.NODEMAILER_EMAIL_ID}>`,
      to: email,
      subject: "Verify your Email",
      text: "Verify your Email", // plain‑text body
      html: Verification_Email_Template.replace(
        "{verificationCode}",
        verificationCode
      ), // HTML body
    });
    // console.log("Email send successfully", response);
  } catch (error) {
    console.log("Emial error", error);
  }
};


export { sendVerificationCode };
