using server.Hubs;

var builder = WebApplication.CreateBuilder(args);

// Register SignalR services
builder.Services.AddSignalR();

// Configure CORS to allow Vite development server
const string CorsPolicy = "CorsPolicy";
builder.Services.AddCors(options =>
{
    options.AddPolicy(CorsPolicy, policy =>
    {
        policy.WithOrigins(
                "http://localhost:5173",
                "http://127.0.0.1:5173",
                "http://localhost:3000"
            )
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials(); // Required for SignalR negotiation and cookies/tokens
    });
});

var app = builder.Build();

app.UseCors(CorsPolicy);

// Serve static frontend files if served directly via wwwroot
app.UseDefaultFiles();
app.UseStaticFiles();

// Map the SignalR GameHub endpoint
app.MapHub<GameHub>("/gameHub");

// Health check endpoint
app.MapGet("/api/health", () => Results.Ok(new { status = "healthy", timestamp = DateTime.UtcNow }));

// Fallback to index.html for SPA routes in production
app.MapFallbackToFile("index.html");

app.Run();
