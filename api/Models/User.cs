using System.ComponentModel.DataAnnotations;

namespace FTracker.Api.Models
{
    public class User
    {
        public int Id { get; set; }

        [Required]
        public string Username { get; set; } = string.Empty;

        [Required]
        public string Email { get; set; } = string.Empty;
        
        [Required]
        public string FirebaseUid { get; set; } = string.Empty; // Link to Firebase Auth

        public string PasswordHash { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation properties
        public List<FoodHistory> FoodHistories { get; set; } = new();
        public List<DietPlan> DietPlans { get; set; } = new();
    }
}
