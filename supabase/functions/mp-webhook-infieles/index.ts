import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1"

const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const MP_ACCESS_TOKEN = Deno.env.get("MP_ACCESS_TOKEN");
const META_PIXEL_ID = Deno.env.get("META_PIXEL_ID");
const META_ACCESS_TOKEN = Deno.env.get("META_ACCESS_TOKEN");

async function sha256(message: string) {
    if (!message) return '';
    const msgBuffer = new TextEncoder().encode(message.trim().toLowerCase());
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
    // Manejo de CORS
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    const url = new URL(req.url);
    let paymentId = url.searchParams.get("data.id") || url.searchParams.get("id");
    let topic = url.searchParams.get("type") || url.searchParams.get("topic");
    let body = null;

    try {
        if (req.body) {
            body = await req.json();
            if (!paymentId && body?.data?.id) paymentId = body.data.id;
            if (!topic && body?.type) topic = body.type;
            if (!topic && body?.action) topic = body.action;
        }
    } catch (e) {
        // Body vacío o no-json ignorado
    }

    if (!paymentId) {
        return new Response("OK", { headers: corsHeaders, status: 200 });
    }

    if (topic !== "payment" && topic !== "payment.created" && topic !== "payment.updated") {
        return new Response("Ignored non-payment event", { headers: corsHeaders, status: 200 });
    }

    try {
        const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

        // Fetch de MP
        const mpResponse = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
            headers: {
                "Authorization": `Bearer ${MP_ACCESS_TOKEN}`
            }
        });

        if (!mpResponse.ok) {
            console.error(`Error de MP para pago ${paymentId}`, await mpResponse.text());
            return new Response("Error fetching payment", { headers: corsHeaders, status: 500 });
        }

        const paymentData = await mpResponse.json();
        const status = paymentData.status; 
        const preference_id = paymentData.order?.preference_id;
        const external_reference = paymentData.external_reference;

        // Solo procesamos si está aprobado
        if (status === "approved" && (preference_id || external_reference)) {
            // Verificar estado actual
            let query = supabase.from('compradores_somos_infieles').select('*');
            
            if (external_reference) {
                query = query.eq('external_reference', external_reference);
            } else {
                query = query.eq('mp_preference_id', preference_id);
            }

            const { data: regData, error: fetchError } = await query.maybeSingle();

            if (fetchError || !regData) {
                console.error("Registro no encontrado para referencia:", external_reference || preference_id);
                return new Response("Not found", { headers: corsHeaders, status: 200 });
            }

            if (regData.estado_pago === 'pagado') {
                console.log("Pago ya procesado para", regData.id);
                return new Response("Already processed", { headers: corsHeaders, status: 200 });
            }

            // Actualizar DB
            const { error: updateError } = await supabase
                .from('compradores_somos_infieles')
                .update({
                    estado_pago: 'pagado',
                    mp_payment_id: String(paymentId)
                })
                .eq('id', regData.id)
                .eq('estado_pago', 'pendiente');

            if (updateError) {
                console.error("Error actualizando registro:", updateError);
            } else {
                console.log(`Registro ${regData.id} marcado como pagado.`);
                
                // Enviar evento de compra a Facebook Conversions API
                if (META_PIXEL_ID && META_ACCESS_TOKEN) {
                    try {
                        const emailHash = await sha256(regData.email);
                        const phoneHash = await sha256(regData.telefono);
                        let fnHash = '';
                        if (regData.nombre) {
                            const firstName = regData.nombre.split(' ')[0];
                            fnHash = await sha256(firstName);
                        }

                        // Obtener IP del comprador desde el request (x-forwarded-for)
                        const clientIp = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '';
                        const userAgent = req.headers.get('user-agent') || '';

                        const eventPayload = {
                            data: [
                                {
                                    event_name: "Purchase",
                                    event_time: Math.floor(Date.now() / 1000),
                                    action_source: "website",
                                    user_data: {
                                        em: [emailHash],
                                        ph: phoneHash ? [phoneHash] : undefined,
                                        fn: fnHash ? [fnHash] : undefined,
                                        client_ip_address: clientIp,
                                        client_user_agent: userAgent
                                    },
                                    custom_data: {
                                        currency: "USD",
                                        value: regData.precio_usd
                                    }
                                }
                            ]
                        };

                        const metaResponse = await fetch(`https://graph.facebook.com/v19.0/${META_PIXEL_ID}/events?access_token=${META_ACCESS_TOKEN}`, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify(eventPayload)
                        });

                        if (!metaResponse.ok) {
                            console.error("Error enviando a Meta CAPI:", await metaResponse.text());
                        } else {
                            console.log("Evento Purchase enviado a Meta exitosamente para ID:", regData.id);
                        }
                    } catch (metaErr) {
                        console.error("Error en el bloque de Meta CAPI:", metaErr);
                    }
                }
            }
        }

        return new Response("Processed", { headers: corsHeaders, status: 200 });

    } catch (err) {
        console.error("Webhook error:", err);
        return new Response("Internal Server Error", { headers: corsHeaders, status: 500 });
    }
});
