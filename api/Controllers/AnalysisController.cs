using Microsoft.AspNetCore.Mvc;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using FTracker.Api.Data;
using FTracker.Api.Models;

namespace FTracker.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AnalysisController : ControllerBase
{
    private readonly IConfiguration _configuration;
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly ILogger<AnalysisController> _logger;
    private readonly ApplicationDbContext _context;

    public AnalysisController(
        IConfiguration configuration,
        IHttpClientFactory httpClientFactory,
        ILogger<AnalysisController> logger,
        ApplicationDbContext context)
    {
        _configuration = configuration;
        _httpClientFactory = httpClientFactory;
        _logger = logger;
        _context = context;
    }

    // POST: api/Analysis
    [HttpPost]
    public async Task<IActionResult> AnalyzeFood([FromForm] IFormFile file)
    {
        // Extract db_user_id from JWT claims
        var userIdClaim = User.FindFirst("db_user_id")?.Value;
        int? userId = userIdClaim != null ? int.Parse(userIdClaim) : null;
        if (file == null || file.Length == 0)
            return BadRequest("No file uploaded.");

        var apiKey = _configuration["GroqApiKey"];
        if (string.IsNullOrEmpty(apiKey) || apiKey == "YOUR_KEY_HERE")
            return StatusCode(500, "Groq API Key is missing. Please configure 'GroqApiKey' in appsettings.json.");

        try
        {
            // 1. Convert Image to Base64
            string base64Image;
            using (var ms = new MemoryStream())
            {
                await file.CopyToAsync(ms);
                base64Image = Convert.ToBase64String(ms.ToArray());
            }

            // 2. Prepare Groq Request
            var requestBody = new
            {
                model = "meta-llama/llama-4-maverick-17b-128e-instruct",
                messages = new[]
                {
                    new
                    {
                        role = "user",
                        content = new object[]
                        {
                            new
                            {
                                type = "text",
                                text = "Analyze this food image. Return ONLY a valid JSON object with these exact fields: " +
                                       "foodName (string), calories (number), fat (number in grams), protein (number in grams), " +
                                       "sugar (number in grams), carbs (number in grams), vitamins (array of strings). " +
                                       "Do not wrap the JSON in markdown code blocks."
                            },
                            new { type = "image_url", image_url = new { url = $"data:image/jpeg;base64,{base64Image}" } }
                        }
                    }
                },
                temperature = 0.1,
                max_tokens = 1024,
                response_format = new { type = "json_object" }
            };

            var client = _httpClientFactory.CreateClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);

            var jsonContent = new StringContent(JsonSerializer.Serialize(requestBody), Encoding.UTF8, "application/json");
            var response = await client.PostAsync("https://api.groq.com/openai/v1/chat/completions", jsonContent);

            var responseString = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                _logger.LogError($"Groq API Error: {response.StatusCode} - {responseString}");
                return StatusCode((int)response.StatusCode, $"Groq API Error: {responseString}");
            }

            // 3. Extract content string from Groq response
            using var doc = JsonDocument.Parse(responseString);
            var content = doc.RootElement
                             .GetProperty("choices")[0]
                             .GetProperty("message")
                             .GetProperty("content")
                             .GetString() ?? "{}";

            // Strip markdown fences if model adds them anyway
            if (content.Contains("```json"))
                content = content.Split("```json")[1].Split("```")[0].Trim();
            else if (content.Contains("```"))
                content = content.Split("```")[1].Split("```")[0].Trim();

            // 4. Parse nutrition result
            using var nutritionDoc = JsonDocument.Parse(content);
            var root = nutritionDoc.RootElement;

            double ParseDouble(string key)
            {
                if (!root.TryGetProperty(key, out var el)) return 0;
                return el.ValueKind == JsonValueKind.Number ? el.GetDouble() : 0;
            }

            var foodName = root.TryGetProperty("foodName", out var fn) ? fn.GetString() ?? "Analyzed Meal" : "Analyzed Meal";
            var vitamins = root.TryGetProperty("vitamins", out var vit)
                ? vit.EnumerateArray().Select(v => v.GetString() ?? "").ToArray()
                : Array.Empty<string>();

            // 5. Save to FoodHistory if userId provided
            if (userId.HasValue && userId.Value > 0)
            {
                var entry = new FoodHistory
                {
                    FoodName = foodName,
                    Calories = ParseDouble("calories"),
                    Protein = ParseDouble("protein"),
                    Carbs = ParseDouble("carbs"),
                    Fat = ParseDouble("fat"),
                    Vitamins = vitamins,
                    UserId = userId.Value,
                    DateConsumed = DateTime.UtcNow
                };

                _context.FoodHistories.Add(entry);
                await _context.SaveChangesAsync();
            }

            // 6. Return parsed nutrition JSON to frontend
            return Content(content, "application/json");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error analyzing food image");
            return StatusCode(500, new { error = ex.Message });
        }
    }
}
