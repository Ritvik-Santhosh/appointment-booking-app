import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT || "587"),
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Turns characters like < and > into harmless text
function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export async function POST(req: Request) {
  try {
    const { email, message } = await req.json();

    if (typeof email !== "string" || typeof message !== "string" || !email || !message) {
      return NextResponse.json({ error: "Missing email or message" }, { status: 400 });
    }
    if (!isValidEmail(email)) {
      return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
    }
    if (message.length > 300) {
      return NextResponse.json({ error: "Message too long" }, { status: 400 });
    }

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Appointment Confirmation",
      html: `<p>${escapeHtml(message)}</p>`,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Email Error:", error); // full error stays in your terminal only
    return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
  }
}