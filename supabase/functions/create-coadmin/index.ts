import { createClient } from "jsr:@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface CoAdminRequest {
  username: string;
  password: string;
  phone?: string;
  permissions: {
    can_manage_subjects: boolean;
    can_manage_chapters: boolean;
    can_manage_topics: boolean;
    can_manage_videos: boolean;
    can_manage_pdfs: boolean;
    can_manage_tests: boolean;
    can_view_users: boolean;
    can_view_doubts: boolean;
    can_answer_doubts: boolean;
    can_manage_jobs: boolean;
    can_manage_current_affairs: boolean;
    can_manage_social_links: boolean;
    can_manage_live_classes: boolean;
    can_manage_notifications: boolean;
    can_manage_formula_hub: boolean;
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Verify the requesting user is an admin
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("No authorization header");
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: "Invalid or expired token" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check if user is admin
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profileError || profile?.role !== "admin") {
      return new Response(
        JSON.stringify({ error: "Only administrators can create co-admin accounts" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Parse request body
    const body: CoAdminRequest = await req.json();
    const { username, password, phone, permissions } = body;

    if (!username || !password) {
      throw new Error("Username and password are required");
    }

    // Check if username is already taken
    const { data: existingUser, error: checkError } = await supabase
      .from("profiles")
      .select("id")
      .eq("username", username)
      .maybeSingle();

    if (checkError) {
      console.error("Error checking username:", checkError);
    }

    if (existingUser) {
      return new Response(
        JSON.stringify({ success: false, error: "Username is already taken by another student or admin." }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create co-admin user with service role
    const email = `${username}@miaoda.com`;
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        role: "co-admin",
        username,
      },
    });

    if (authError) {
      throw authError;
    }

    if (!authData.user) {
      throw new Error("Failed to create user");
    }

    // Update profile with role and phone
    const { error: updateError } = await supabase
      .from("profiles")
      .update({
        role: "co-admin",
        phone: phone || null,
        username,
        updated_at: new Date().toISOString(),
      })
      .eq("id", authData.user.id);

    if (updateError) {
      console.error("Error updating profile:", updateError);
    }

    // Insert permissions
    const { error: permError } = await supabase
      .from("co_admin_permissions")
      .insert({
        co_admin_id: authData.user.id,
        ...permissions,
      });

    if (permError) {
      console.error("Error inserting permissions:", permError);
      // Even if permissions fail, the user is created. But we should probably return an error.
      throw new Error(`User created but failed to set permissions: ${permError.message}`);
    }

    return new Response(
      JSON.stringify({
        success: true,
        user: {
          id: authData.user.id,
          username,
          email,
        },
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: any) {
    console.error("Error creating co-admin:", error);
    // Return 200 even for errors so the client can read the JSON error message
    // without the SDK throwing a "non-2xx status code" error.
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message || "Failed to create co-admin" 
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
