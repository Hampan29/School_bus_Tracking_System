
/*
    School Bus Tracking System
    Supabase Client Configuration
*/

// 1. Access the Supabase JavaScript library
const { createClient } = window.supabase;


// 2. Supabase Project URL
const SUPABASE_URL = "https://oxwftggmqkftcqcfoatp.supabase.co";


// 3. Supabase API Key (Legacy anon key)
const SUPABASE_ANON_KEY =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im94d2Z0Z2dtcWtmdGNxY2ZvYXRwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4NzA4NzAsImV4cCI6MjExMjQ0Njg3MH0.hSXYzaAL7Ja8pIfbzjBv90pPTayQi8FkD-2DV2MrbU8";


// 4. Create the Supabase client
const supabaseClient = createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);


// 5. Make the client available to other JavaScript files
window.supabaseClient = supabaseClient;


// 6. Confirm initialization
console.log("Supabase client initialized successfully!");
