// Petit utilitaire d'envoi d'e-mail via Resend, même service que pour le
// formulaire de contact (cf. app/contact/actions.js). Ne jette jamais —
// un e-mail qui échoue ne doit pas casser l'action qui l'a déclenché.
// Plusieurs noms de variable acceptés : la clé Resend sur Vercel a été
// recréée à un moment sous un autre nom (RESEND_NEW_API_KEY), sans que
// l'ancien nom (RESEND_API_KEY, utilisé par le formulaire de contact)
// ne soit retiré — on prend la première qui existe plutôt que de
// supposer laquelle est la bonne.
const RESEND_API_KEY =
  process.env.RESEND_API_KEY || process.env.RESEND_NEW_API_KEY || process.env.RESEND;

export async function sendEmail({ to, subject, text, attachments }) {
  if (!RESEND_API_KEY || !to) return;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "TCHolding-Immo <contact@tcholding-immo.com>",
        to,
        subject,
        text,
        // attachments : [{ filename, content }], content en base64 (cf.
        // app/api/wizard-report/route.js, même format attendu par Resend).
        ...(attachments?.length ? { attachments } : {}),
      }),
    });
    if (!response.ok) {
      console.error("Erreur d'envoi Resend :", await response.text());
    }
  } catch (err) {
    console.error("Erreur d'envoi e-mail :", err);
  }
}
