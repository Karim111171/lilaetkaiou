import { NextResponse } from "next/server";
import Stripe from "stripe";
import { Resend } from "resend";

export async function POST(req: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!secretKey || !webhookSecret) {
    console.error("Missing STRIPE_SECRET_KEY or STRIPE_WEBHOOK_SECRET");
    return NextResponse.json({ error: "Configuration error" }, { status: 500 });
  }

  const stripe = new Stripe(secretKey);
  const signature = req.headers.get("stripe-signature");
  const rawBody = await req.text();

  let event: Stripe.Event;

  try {
    if (!signature) throw new Error("Missing stripe-signature header");
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (error) {
    console.error("Webhook signature verification failed:", error);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;

    try {
      const lineItems = await stripe.checkout.sessions.listLineItems(session.id);
      await sendOrderNotification(session, lineItems.data);
    } catch (error) {
      console.error("Failed to send order notification:", error);
    }
  }

  return NextResponse.json({ received: true });
}

async function sendOrderNotification(
  session: Stripe.Checkout.Session,
  lineItems: Stripe.LineItem[]
) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.ORDER_NOTIFICATION_EMAIL;

  if (!apiKey || !to) {
    console.error("Missing RESEND_API_KEY or ORDER_NOTIFICATION_EMAIL");
    return;
  }

  const resend = new Resend(apiKey);

  const itemsList = lineItems
    .map((item) => `- ${item.description} x${item.quantity} — ${((item.amount_total ?? 0) / 100).toFixed(2)} €`)
    .join("\n");

  const shipping = session.customer_details?.address;
  const shippingText = shipping
    ? [shipping.line1, shipping.line2, shipping.postal_code, shipping.city, shipping.country]
        .filter(Boolean)
        .join(", ")
    : "Non renseignée";

  await resend.emails.send({
    from: "Lila & Kaiou <onboarding@resend.dev>",
    to,
    subject: `Nouvelle commande — ${((session.amount_total ?? 0) / 100).toFixed(2)} €`,
    text: [
      `Nouvelle commande payée sur Lila & Kaiou.`,
      ``,
      `Client : ${session.customer_details?.name ?? "?"} (${session.customer_details?.email ?? "?"})`,
      `Adresse de livraison : ${shippingText}`,
      ``,
      `Articles :`,
      itemsList,
      ``,
      `Total : ${((session.amount_total ?? 0) / 100).toFixed(2)} €`,
      `Session Stripe : ${session.id}`,
    ].join("\n"),
  });
}
