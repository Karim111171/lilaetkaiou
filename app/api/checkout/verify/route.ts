import { NextResponse } from "next/server";
import Stripe from "stripe";

export async function GET(req: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY;

  if (!secretKey) {
    console.error("Missing STRIPE_SECRET_KEY");
    return NextResponse.json({ error: "Configuration error" }, { status: 500 });
  }

  const sessionId = new URL(req.url).searchParams.get("session_id");

  if (!sessionId) {
    return NextResponse.json({ error: "Missing session_id" }, { status: 400 });
  }

  try {
    const stripe = new Stripe(secretKey);
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    return NextResponse.json({ paid: session.payment_status === "paid" });
  } catch (error) {
    console.error("Stripe session verification error:", error);
    return NextResponse.json({ error: "Unable to verify session" }, { status: 400 });
  }
}
