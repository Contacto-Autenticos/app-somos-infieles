import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const BREVO_API_KEY = Deno.env.get("BREVO_API_KEY") || "";
const SENDER_EMAIL = "contaco@autenticos.co";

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

    if (record.paquete !== 'digital' && record.paquete !== 'vip' && record.paquete !== 'fisico') {
      return new Response(JSON.stringify({ message: "No email needed" }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
    }

    const isFisicoOnly = record.paquete === 'fisico';
    const isVip = record.paquete === 'vip';
    
    let subject = `${record.nombre}, Tu libro ya está en tus manos… pero esto apenas comienza`;
    let template = "";

    if (isFisicoOnly) {
      subject = `📦 ¡Hemos recibido tu pedido de "Somos Infieles"!`;
      template = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Confirmación de Pedido</title>
</head>
<body style="margin:0; padding:0; background-color:#1e1e1e;">
<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#1e1e1e; padding:60px 0;">
  <tr>
    <td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color:#ffffff; font-family: Arial, sans-serif; color:#121212; border-radius:12px; overflow:hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.4);">
        <tr>
          <td style="padding:25px; text-align:center; border-bottom:1px solid #eeeeee;">
            <span style="color:#d4af37; font-weight:bold; letter-spacing:2px; font-size: 13px;">
              PEDIDO CONFIRMADO
            </span>
          </td>
        </tr>
        <tr>
          <td style="padding:50px 40px; font-size:16px; line-height:1.7;">
            <p>Hola, <strong>${record.nombre}</strong></p>
            <p>¡Gracias por tu compra! Hemos recibido correctamente tu pedido del libro físico <strong>"Somos Infieles"</strong>.</p>
            <p>En este momento tu pedido está en preparación. Muy pronto lo entregaremos a la mensajería correspondiente.</p>
            
            <div style="background-color: #f9f9f9; padding: 25px; border-radius: 8px; border: 1px solid #eeeeee; margin: 30px 0; text-align: center;">
              <p style="margin: 0; color: #121212; font-weight: bold; font-size: 16px;">¿Qué sigue ahora?</p>
              <p style="margin: 15px 0 0 0; color: #555; font-size: 14.5px;">En las próximas horas o días hábiles recibirás un <strong>nuevo correo</strong> de nuestra parte con tu confirmación de envío y tu <strong>número de guía</strong> para que puedas rastrear tu paquete hasta la puerta de tu casa.</p>
            </div>

            <p style="margin-top:40px; font-weight: bold; font-size: 18px; margin-bottom: 5px;">Felipe Beltrán H.</p>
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
    } else {
      // Configuración según el paquete (Digital / VIP)
      const driveLink = isVip 
        ? "https://drive.google.com/drive/folders/1QuZ4V4H8b_ji0A6dHL1tVaYGOcGhXxMt?usp=sharing"
        : "https://drive.google.com/drive/folders/18swXFUCAbz28cf5johoMSvhgiQLTD_9e?usp=sharing";
        
      const buttonText = isVip
        ? "📘🎧 Aquí encontrarás tu Libro Digital (PDF),<br>el Audiolibro completo y tu bonus extra:<br>El espejo interior (cuaderno de reflexiones)"
        : "📖 Aquí encontrarás tu Libro Digital (PDF)";

      const vipNote = isVip ? `
        <p style="text-align:center; font-size:14px; color:#777777; margin-top:-25px; margin-bottom:35px; padding: 0 20px; line-height: 1.4;">
          <strong>Nota:</strong> En las próximas 24 horas te enviaremos el número de guía para que puedas hacer seguimiento al envío de tu libro físico.
        </p>
      ` : '';

      template = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Entrega Libro</title>
</head>
<body style="margin:0; padding:0; background-color:#1e1e1e;">
  <!-- PREHEADER PARA BANDEJA DE ENTRADA -->
  <div style="display:none; max-height:0px; overflow:hidden; mso-hide:all; opacity:0; color:transparent; font-size: 0px;">
    No es solo un libro. Es una mirada a lo que normalmente evitas ver.
  </div>

<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#1e1e1e; padding:60px 0;">
  <tr>
    <td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color:#ffffff; font-family: Arial, sans-serif; color:#121212; border-radius:12px; overflow:hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.4);">
        <tr>
          <td style="padding:25px; text-align:center; border-bottom:1px solid #eeeeee;">
            <span style="color:#d4af37; font-weight:bold; letter-spacing:2px; font-size: 13px;">
              ACCESO PRIVADO ACTIVADO
            </span>
          </td>
        </tr>
        <tr>
          <td style="padding:50px 40px; font-size:16px; line-height:1.7;">
            <p>Hola, <strong>${record.nombre}</strong></p>
            <p>No sé exactamente en qué momento de tu vida estás…</p>
            <p>Pero si llegaste hasta aquí, no es casualidad.</p>
            <p>
              Este libro no es solo sobre infidelidad.<br>
              Es sobre verdad. Sobre las decisiones que tomamos…<br>
              y las que evitamos mirar.
            </p>
            <hr style="border:0; border-top:1px solid #eeeeee; margin:35px 0;">
            <p style="color:#d4af37; font-weight:bold;">
              ⚠️ Antes de empezar a leer...
            </p>
            <p>Quiero decirte algo importante:</p>
            <p>
              Este contenido puede incomodarte, puede confrontarte.<br>
              Incluso puede cambiar la forma en la que ves tus relaciones.
            </p>
            <p><strong>Y eso es exactamente el punto.</strong></p>
            <div style="text-align:center; margin:45px 0;">
              <a href="${driveLink}" 
                 target="_blank"
                 style="display:inline-block; background-color:#d4af37; color:#ffffff; padding:18px 32px; border-radius:6px; font-weight:bold; text-decoration:none; font-size: 15px; box-shadow: 0 4px 12px rgba(212, 175, 55, 0.3);">
               ${buttonText}
              </a>
            </div>
            ${vipNote}
            <hr style="border:0; border-top:1px solid #eeeeee; margin:40px 0;">
            <p style="color:#d4af37; font-weight:bold;">
              🔥 Una recomendación personal:
            </p>
            <p>
              No lo leas rápido.<br>
              Léelo como si cada página estuviera hablando directamente de ti.
            </p>
            <p><strong>Porque probablemente… lo está.</strong></p>
            <p style="margin-top:40px; font-weight: bold; font-size: 18px; margin-bottom: 5px;">Felipe Beltrán H.</p>
            <p style="font-style: italic; color:#777777; font-size: 14px; margin-top: 15px;">
              PD: Si algo de este libro te mueve… no lo ignores.<br>
              Ahí es donde empieza todo.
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
    }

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
        subject: subject,
        htmlContent: template,
      }),
    });

    const result = await brevoResponse.json();

    if (!brevoResponse.ok) {
      throw new Error(result.message || "Error al enviar el correo");
    }

    return new Response(JSON.stringify({ success: true, messageId: result.messageId }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error("Error en send-delivery-email:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});
