using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using FTracker.Api.Data;
using FTracker.Api.Models;

namespace FTracker.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class FoodHistoryController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public FoodHistoryController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/FoodHistory/User/5
        [HttpGet("User/{userId}")]
        public async Task<ActionResult<IEnumerable<FoodHistory>>> GetEntries(int userId)
        {
            return await _context.FoodHistories.Where(f => f.UserId == userId).ToListAsync();
        }

        // POST: api/FoodHistory
        [HttpPost]
        public async Task<ActionResult<FoodHistory>> PostEntry(FoodHistory entry)
        {
            _context.FoodHistories.Add(entry);
            await _context.SaveChangesAsync();

            return CreatedAtAction("GetEntries", new { userId = entry.UserId }, entry);
        }

        // DELETE: api/FoodHistory/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteEntry(int id)
        {
            var entry = await _context.FoodHistories.FindAsync(id);
            if (entry == null)
            {
                return NotFound();
            }

            _context.FoodHistories.Remove(entry);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
