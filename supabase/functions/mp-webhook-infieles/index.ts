import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1"

const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const MP_ACCESS_TOKEN = Deno.env.get("MP_ACCESS_TOKEN");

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
            }
        }

        return new Response("Processed", { headers: corsHeaders, status: 200 });

    } catch (err) {
        console.error("Webhook error:", err);
        return new Response("Internal Server Error", { headers: corsHeaders, status: 500 });
    }
});
