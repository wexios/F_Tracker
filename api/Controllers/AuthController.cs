using Microsoft.AspNetCore.Mvc;
using Google.Apis.Auth;
using System.Security.Claims;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Text;
using Microsoft.EntityFrameworkCore;
using FTracker.Api.Data;
using FTracker.Api.Models;

namespace FTracker.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IConfiguration _configuration;
        private readonly ApplicationDbContext _context;

        public AuthController(IConfiguration configuration, ApplicationDbContext context)
        {
            _configuration = configuration;
            _context = context;
        }

        // POST: api/Auth/google
        // Body: { "idToken": "<Firebase ID token>" }
        [HttpPost("google")]
        public async Task<IActionResult> GoogleLogin([FromBody] GoogleLoginRequest request)
        {
            try
            {
                // 1. Verify the Firebase/Google ID token
                var payload = await GoogleJsonWebSignature.ValidateAsync(request.IdToken);

                // 2. Find or create user in DB (upsert by FirebaseUid)
                var user = await _context.Users
                    .FirstOrDefaultAsync(u => u.FirebaseUid == payload.Subject);

                if (user == null)
                {
                    user = new User
                    {
                        FirebaseUid = payload.Subject,
                        Email       = payload.Email,
                        Username    = payload.Name ?? payload.Email.Split('@')[0],
                        CreatedAt   = DateTime.UtcNow
                    };
                    _context.Users.Add(user);
                    await _context.SaveChangesAsync();
                }

                // 3. Issue our own JWT with db userId embedded
                var token = GenerateJwtToken(user, payload);

                return Ok(new
                {
                    token,
                    userId = user.Id,
                    email  = user.Email,
                    name   = user.Username
                });
            }
            catch (InvalidJwtException)
            {
                return Unauthorized("Invalid Google token.");
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        private string GenerateJwtToken(User user, GoogleJsonWebSignature.Payload payload)
        {
            var jwtKey      = _configuration["Jwt:Key"]!;
            var jwtIssuer   = _configuration["Jwt:Issuer"]!;
            var jwtAudience = _configuration["Jwt:Audience"]!;

            var securityKey  = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));
            var credentials  = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(JwtRegisteredClaimNames.Sub,   payload.Subject),
                new Claim(JwtRegisteredClaimNames.Email, payload.Email),
                new Claim(JwtRegisteredClaimNames.Name,  payload.Name ?? user.Username),
                new Claim(JwtRegisteredClaimNames.Jti,   Guid.NewGuid().ToString()),
                // Custom claim so protected endpoints know the DB user id
                new Claim("db_user_id", user.Id.ToString())
            };

            var token = new JwtSecurityToken(
                issuer:            jwtIssuer,
                audience:          jwtAudience,
                claims:            claims,
                expires:           DateTime.UtcNow.AddHours(24),
                signingCredentials: credentials);

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }

    public class GoogleLoginRequest
    {
        public string IdToken { get; set; } = string.Empty;
    }
}
