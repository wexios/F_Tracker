using System.ComponentModel.DataAnnotations;

namespace FTracker.Api.Models
{
    public class DietPlan
    {
        public int Id { get; set; }

        [Required]
        public string PlanName { get; set; } = string.Empty;

        public double TargetCalories { get; set; }
        public double TargetProtein { get; set; }
        public double TargetCarbs { get; set; }
        public double TargetFat { get; set; }

        public DateTime StartDate { get; set; }
        public DateTime? EndDate { get; set; }

        public int UserId { get; set; }
        public User? User { get; set; }
    }
}
