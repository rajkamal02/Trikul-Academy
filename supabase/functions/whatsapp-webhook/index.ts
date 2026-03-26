import { createClient } from 'jsr:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface WhatsAppMessage {
  from: string;
  text?: {
    body: string;
  };
  image?: {
    id: string;
    mime_type: string;
    sha256: string;
  };
}

interface WhatsAppWebhookPayload {
  object: string;
  entry: Array<{
    id: string;
    changes: Array<{
      value: {
        messaging_product: string;
        metadata: {
          display_phone_number: string;
          phone_number_id: string;
        };
        messages?: WhatsAppMessage[];
      };
      field: string;
    }>;
  }>;
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Webhook verification (GET request from WhatsApp)
    if (req.method === 'GET') {
      const url = new URL(req.url);
      const mode = url.searchParams.get('hub.mode');
      const token = url.searchParams.get('hub.verify_token');
      const challenge = url.searchParams.get('hub.challenge');

      const verifyToken = Deno.env.get('WHATSAPP_VERIFY_TOKEN') || 'trikol_academy_2026';

      if (mode === 'subscribe' && token === verifyToken) {
        console.log('Webhook verified successfully');
        return new Response(challenge, {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'text/plain' },
        });
      }

      return new Response('Forbidden', { status: 403, headers: corsHeaders });
    }

    // Handle incoming messages (POST request)
    if (req.method === 'POST') {
      const payload: WhatsAppWebhookPayload = await req.json();

      // Get verified phone numbers from settings
      const { data: settingData } = await supabase
        .from('website_settings')
        .select('setting_value')
        .eq('setting_key', 'whatsapp_verified_numbers')
        .maybeSingle();

      const verifiedNumbers: string[] = settingData?.setting_value
        ? JSON.parse(settingData.setting_value)
        : [];

      // Process each message
      for (const entry of payload.entry || []) {
        for (const change of entry.changes || []) {
          const messages = change.value.messages || [];

          for (const message of messages) {
            const phoneNumber = message.from;

            // Check if phone number is verified
            if (verifiedNumbers.length > 0 && !verifiedNumbers.includes(phoneNumber)) {
              console.log(`Unauthorized phone number: ${phoneNumber}`);
              continue;
            }

            const messageText = message.text?.body || '';
            const imageId = message.image?.id || null;

            // Log the webhook
            const { data: logData } = await supabase
              .from('whatsapp_webhook_logs')
              .insert({
                phone_number: phoneNumber,
                message_text: messageText,
                media_url: imageId,
                webhook_payload: payload,
                processed: false,
              })
              .select()
              .maybeSingle();

            // Create current affairs post
            if (messageText || imageId) {
              const { data: affairData } = await supabase
                .from('daily_current_affairs')
                .insert({
                  title: messageText.substring(0, 100) || 'WhatsApp Update',
                  content: messageText,
                  image_url: imageId ? `whatsapp_media_${imageId}` : null,
                  posted_by: null,
                  is_enabled: true,
                })
                .select()
                .maybeSingle();

              // Update log with current affairs ID
              if (logData && affairData) {
                await supabase
                  .from('whatsapp_webhook_logs')
                  .update({
                    processed: true,
                    current_affairs_id: affairData.id,
                  })
                  .eq('id', logData.id);
              }
            }
          }
        }
      }

      return new Response(
        JSON.stringify({ success: true, message: 'Webhook processed' }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    return new Response('Method not allowed', { status: 405, headers: corsHeaders });
  } catch (error) {
    console.error('Error processing webhook:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
