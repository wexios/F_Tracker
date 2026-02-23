using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FTracker.Api.Data;
using FTracker.Api.Models;

namespace FTracker.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DietPlansController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public DietPlansController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/DietPlans/User/5
        [HttpGet("User/{userId}")]
        public async Task<ActionResult<DietPlan>> GetCurrentDietPlan(int userId)
        {
             var dietPlan = await _context.DietPlans
                .Where(d => d.UserId == userId)
                .OrderByDescending(d => d.StartDate) // Get the most recent one
                .FirstOrDefaultAsync();

            if (dietPlan == null)
            {
                return NotFound();
            }

            return dietPlan;
        }

        // POST: api/DietPlans
        [HttpPost]
        public async Task<ActionResult<DietPlan>> PostDietPlan(DietPlan dietPlan)
        {
            _context.DietPlans.Add(dietPlan);
            await _context.SaveChangesAsync();

            return CreatedAtAction("GetCurrentDietPlan", new { userId = dietPlan.UserId }, dietPlan);
        }
    }
}
