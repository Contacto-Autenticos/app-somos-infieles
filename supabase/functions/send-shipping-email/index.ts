import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.7";

const BREVO_API_KEY = Deno.env.get("BREVO_API_KEY") || "";
const SENDER_EMAIL = "contaco@autenticos.co";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY");

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { record } = await req.json();

    if (!record.numero_guia) {
      return new Response(JSON.stringify({ error: "Missing tracking number" }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      });
    }

    const template = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Tu libro está en camino</title>
</head>
<body style="margin:0; padding:0; background-color:#1e1e1e;">
<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#1e1e1e; padding:60px 0;">
  <tr>
    <td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color:#ffffff; font-family: Arial, sans-serif; color:#121212; border-radius:12px; overflow:hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.4);">
        <tr>
          <td style="padding:25px; text-align:center; border-bottom:1px solid #eeeeee;">
            <span style="color:#d4af37; font-weight:bold; letter-spacing:2px; font-size: 13px;">
              ¡TU LIBRO ESTÁ EN CAMINO! 🚚
            </span>
          </td>
        </tr>
        <tr>
          <td style="padding:50px 40px; font-size:16px; line-height:1.7;">
            <p>Hola, <strong>${record.nombre}</strong></p>
            <p>¡Buenas noticias! Tu libro físico de <strong>"Somos Infieles"</strong> ya ha sido entregado a la mensajería y está en camino a tu dirección.</p>

            <div style="background-color: #f9f9f9; padding: 25px; border-radius: 8px; border: 1px solid #eeeeee; margin: 30px 0; text-align: center;">
              <p style="margin: 0; color: #777777; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Número de Guía</p>
              <p style="margin: 10px 0; font-size: 28px; font-weight: bold; color: #d4af37; letter-spacing: 1px;">${record.numero_guia}</p>
              <p style="margin: 0; color: #121212; font-weight: bold;">Transportadora: ${record.transportadora || 'Coordinadora'}</p>
            </div>

            <p>Puedes realizar el seguimiento de tu envío directamente en la página oficial de la transportadora usando el número de guía anterior.</p>

            <hr style="border:0; border-top:1px solid #eeeeee; margin:40px 0;">

            <p style="color:#d4af37; font-weight:bold;">
              📦 Datos de entrega:
            </p>
            <p style="font-size: 14px; color: #555;">
              <strong>Dirección:</strong> ${record.direccion || 'N/A'}<br>
              <strong>Ciudad:</strong> ${record.ciudad || 'N/A'}
            </p>

            <p style="margin-top:40px; font-weight: bold; font-size: 18px; margin-bottom: 5px;">Felipe Beltrán H.</p>
            
            <p style="font-style: italic; color:#777777; font-size: 14px; margin-top: 15px;">
              PD: El tiempo de entrega dependerá de tu ubicación, pero normalmente toma de 2 a 5 días hábiles.
            </p>

          </td>
        </tr>
      </table>
      <table width="600" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="padding:30px; text-align:center; color:#666666; font-size:12px;">
            © 2026 Somos Infieles. Todos los derechos reservados.
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;

    const brevoResponse = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": BREVO_API_KEY,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        sender: { name: "Felipe Beltrán H.", email: SENDER_EMAIL },
        to: [{ email: record.email, name: record.nombre }],
        bcc: [{ email: "carlose.orozcob@gmail.com", name: "Copia Oculta" }],
        subject: "🚚 ¡Tu libro 'Somos Infieles' ya va en camino!",
        htmlContent: template,
      }),
    });

    if (!brevoResponse.ok) {
      const result = await brevoResponse.json();
      throw new Error(result.message || "Error al enviar el correo");
    }

    // Update DB to mark as sent
    const supabase = createClient(SUPABASE_URL!, SUPABASE_ANON_KEY!);
    await supabase
      .from('compradores_somos_infieles')
      .update({ shipping_email_sent: true })
      .eq('id', record.id);

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error("Error en send-shipping-email:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});
