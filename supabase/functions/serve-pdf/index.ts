import { createClient } from 'jsr:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    // Get authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabaseClient.auth.getUser();

    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Get PDF path from query params
    const url = new URL(req.url);
    const pdfPath = url.searchParams.get('path');

    if (!pdfPath) {
      return new Response(
        JSON.stringify({ error: 'PDF path is required' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Get user profile to check role
    const { data: profile, error: profileError } = await supabaseClient
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      return new Response(
        JSON.stringify({ error: 'Profile not found' }),
        {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Check if user is admin or co-admin (full access)
    const isAdmin = profile.role === 'admin' || profile.role === 'co-admin';

    // For students, check if they have any active enrollment or access
    if (!isAdmin && profile.role === 'student') {
      // Check if student has any active course enrollment
      const { data: enrollments, error: enrollmentError } = await supabaseClient
        .from('course_enrollments')
        .select('id')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .limit(1);

      // If no enrollments found, deny access
      if (enrollmentError || !enrollments || enrollments.length === 0) {
        return new Response(
          JSON.stringify({ 
            error: 'Access Denied',
            message: 'You need to be enrolled in a course to access this content.'
          }),
          {
            status: 403,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }
    }

    // Create service role client for storage access
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Clean the path
    const cleanPath = pdfPath.replace(/^pdfs\//, '');

    // Get the PDF file from storage
    const { data: fileData, error: storageError } = await supabaseAdmin
      .storage
      .from('pdfs')
      .download(cleanPath);

    if (storageError || !fileData) {
      console.error('Storage error:', storageError);
      return new Response(
        JSON.stringify({ 
          error: 'PDF not found',
          message: 'The requested PDF could not be found.'
        }),
        {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Return PDF with inline display headers
    return new Response(fileData, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'inline',
        'Cache-Control': 'private, max-age=3600',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    console.error('Error serving PDF:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error',
        message: 'An error occurred while loading the PDF.'
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
