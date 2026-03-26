import { createClient } from "jsr:@supabase/supabase-js@2";
import Stripe from "npm:stripe@19.1.0";

const supabaseUrl = Deno.env.get("SUPABASE_URL");
const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const supabase = createClient(supabaseUrl, supabaseKey);

const successUrlPath = '/student/courses/payment-success?session_id={CHECKOUT_SESSION_ID}';
const cancelUrlPath = '/student/courses';

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface CourseCheckoutRequest {
  courseId: string;
  biodataId: string;
  currency?: string;
}

// Success response
function ok(data: any): Response {
  return new Response(
    JSON.stringify({ code: "SUCCESS", message: "Success", data }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders
      }
    }
  );
}

// Failure response
function fail(msg: string, code = 400): Response {
  return new Response(
    JSON.stringify({ code: "FAIL", message: msg }),
    {
      status: code,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders
      }
    }
  );
}

// Validate request parameters
function validateCheckoutRequest(request: CourseCheckoutRequest): void {
  if (!request.courseId) {
    throw new Error("Course ID is required");
  }
  if (!request.biodataId) {
    throw new Error("Biodata ID is required");
  }
}

// Create checkout session for course
async function createCourseCheckoutSession(
  stripe: Stripe,
  userId: string,
  courseId: string,
  biodataId: string,
  currency: string,
  origin: string
) {
  // Fetch course details
  const { data: course, error: courseError } = await supabase
    .from("courses")
    .select("*")
    .eq("id", courseId)
    .single();

  if (courseError || !course) {
    throw new Error("Course not found");
  }

  if (course.course_type !== 'paid' || !course.payment_enabled) {
    throw new Error("This course is not available for purchase");
  }

  // Check if already enrolled
  const { data: existingEnrollment } = await supabase
    .from("course_enrollments")
    .select("id")
    .eq("user_id", userId)
    .eq("course_id", courseId)
    .eq("is_active", true)
    .single();

  if (existingEnrollment) {
    throw new Error("You are already enrolled in this course");
  }

  // Fetch biodata
  const { data: biodata, error: biodataError } = await supabase
    .from("student_biodata")
    .select("*")
    .eq("id", biodataId)
    .eq("user_id", userId)
    .single();

  if (biodataError || !biodata) {
    throw new Error("Biodata not found");
  }

  const finalAmount = course.final_price || course.original_price;
  const discountApplied = course.original_price - finalAmount;

  // Create order
  const { data: order, error: orderError } = await supabase
    .from("course_orders")
    .insert({
      user_id: userId,
      course_id: courseId,
      biodata_id: biodataId,
      order_amount: course.original_price,
      discount_applied: discountApplied,
      final_amount: finalAmount,
      currency: currency.toLowerCase(),
      status: "pending",
    })
    .select()
    .single();

  if (orderError) {
    throw new Error(`Failed to create order: ${orderError.message}`);
  }

  // Create Stripe checkout session
  const session = await stripe.checkout.sessions.create({
    line_items: [{
      price_data: {
        currency: currency.toLowerCase(),
        product_data: {
          name: course.title,
          description: course.description || '',
          images: course.thumbnail_url ? [course.thumbnail_url] : [],
        },
        unit_amount: Math.round(finalAmount * 100),
      },
      quantity: 1,
    }],
    mode: "payment",
    success_url: `${origin}${successUrlPath}`,
    cancel_url: `${origin}${cancelUrlPath}`,
    payment_method_types: ['card'],
    customer_email: biodata.full_name ? undefined : undefined,
    metadata: {
      order_id: order.id,
      user_id: userId,
      course_id: courseId,
      biodata_id: biodataId,
    },
  });

  // Update order with Stripe session ID
  await supabase
    .from("course_orders")
    .update({
      stripe_session_id: session.id,
      stripe_payment_intent_id: session.payment_intent as string,
    })
    .eq("id", order.id);

  return { order, session, course };
}

// Main entry point
Deno.serve(async (req) => {
  try {
    if (req.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }
    if (req.method !== "POST") {
      return new Response("Method not allowed", { status: 405 });
    }

    const request = await req.json();
    validateCheckoutRequest(request);

    const authHeader = req.headers.get("Authorization");
    const token = authHeader?.replace("Bearer ", "");
    
    if (!token) {
      throw new Error("Authentication required");
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      throw new Error("Invalid authentication");
    }

    const stripeSecretKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeSecretKey) {
      throw new Error("STRIPE_SECRET_KEY not configured");
    }

    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: "2025-08-27.basil",
    });

    const origin = req.headers.get("origin") || "";
    const { order, session, course } = await createCourseCheckoutSession(
      stripe,
      user.id,
      request.courseId,
      request.biodataId,
      request.currency || 'inr',
      origin
    );

    return ok({
      url: session.url,
      sessionId: session.id,
      orderId: order.id,
      courseName: course.title,
    });
  } catch (error) {
    console.error("Course checkout error:", error);
    return fail(error instanceof Error ? error.message : "Payment processing failed", 500);
  }
});
