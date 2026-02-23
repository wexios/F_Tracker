using System.ComponentModel.DataAnnotations;

namespace FTracker.Api.Models
{
    public class FoodHistory
    {
        public int Id { get; set; }

        [Required]
        public string FoodName { get; set; } = string.Empty;

        public double Calories { get; set; }
        public double Protein { get; set; }
        public double Carbs { get; set; }
        public double Fat { get; set; }
        public string[] Vitamins { get; set; } = new string[0];

        public DateTime DateConsumed { get; set; } = DateTime.UtcNow;

        public int UserId { get; set; }
        public User? User { get; set; }
    }
}
