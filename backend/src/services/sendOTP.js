import twilio from "twilio";

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

export const sendOtpViaSMS = async (phone, otp) => {
  // console.log(phone, otp);

  try {
    const message = await client.messages.create({
      body: `Your LookNeat OTP is ${otp}`,
      messagingServiceSid: process.env.TWILIO_SERVICE_SID,
      to: `+91${phone}`,
    });
    return message.sid;
  } catch (error) {
    console.log("Failed to send OTP:", error);
    throw new Error(500, "Failed to send OPT via SMS");
  }
};
