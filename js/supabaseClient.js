
/*
    School Bus Tracking System
    Supabase Client Configuration
*/

// 2. Supabase Project URL
const SUPABASE_URL = "https://oxwftggmqkftcqcfoatp.supabase.co";


// 3. Supabase API Key (Legacy anon key)
const SUPABASE_ANON_KEY =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im94d2Z0Z2dtcWtmdGNxY2ZvYXRwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4NzA4NzAsImV4cCI6MjExMjQ0Njg3MH0.hSXYzaAL7Ja8pIfbzjBv90pPTayQi8FkD-2DV2MrbU8";


// 4. Create the Supabase client when the CDN library has loaded.
if (window.supabase && typeof window.supabase.createClient === "function") {
    window.supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_ANON_KEY
    );
    console.log("Supabase client initialized successfully!");
} else {
    window.supabaseClient = null;
    console.error("Supabase library did not load. Check the internet connection.");
}
