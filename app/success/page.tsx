"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useCart } from "../context/CartContext";
import Header from "../../components/Header";

export default function SuccessPage() {
  return (
    <Suspense fallback={null}>
      <SuccessContent />
    </Suspense>
  );
}

function SuccessContent() {
  const { clearCart } = useCart();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<"checking" | "paid" | "unpaid">("checking");

  useEffect(() => {
    const sessionId = searchParams.get("session_id");

    if (!sessionId) {
      setStatus("unpaid");
      return;
    }

    fetch(`/api/checkout/verify?session_id=${encodeURIComponent(sessionId)}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.paid) {
          clearCart();
          localStorage.removeItem("cart");
          setStatus("paid");
        } else {
          setStatus("unpaid");
        }
      })
      .catch(() => setStatus("unpaid"));
  }, [searchParams, clearCart]);

  return (
    <div className="container">
      <Header />

      <section>
        {status === "checking" && <p>Vérification du paiement...</p>}

        {status === "paid" && (
          <>
            <h1>Merci pour votre commande 💛</h1>
            <p>
              Votre paiement a bien été reçu. Nous préparerons votre commande très bientôt.
            </p>
          </>
        )}

        {status === "unpaid" && (
          <>
            <h1>Paiement non confirmé</h1>
            <p>
              Nous n’avons pas pu confirmer votre paiement. Si vous pensez qu’il
              s’agit d’une erreur, contactez-nous à{" "}
              <a href="mailto:contact@lilaetkaiou.com">contact@lilaetkaiou.com</a>.
            </p>
          </>
        )}

        <div style={{ marginTop: "20px" }}>
          <Link href="/shop" className="cta-button">
            Retour à la boutique
          </Link>
        </div>
      </section>
    </div>
  );
}
