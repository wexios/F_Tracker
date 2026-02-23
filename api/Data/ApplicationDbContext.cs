using Microsoft.EntityFrameworkCore;
using FTracker.Api.Models;

namespace FTracker.Api.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users { get; set; }
        public DbSet<FoodHistory> FoodHistories { get; set; }
        public DbSet<DietPlan> DietPlans { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configure relationships if needed specific constraints
            modelBuilder.Entity<User>()
                .HasMany(u => u.FoodHistories)
                .WithOne(f => f.User)
                .HasForeignKey(f => f.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<FoodHistory>()
                .Property(f => f.Vitamins)
                .HasColumnType("json");

            modelBuilder.Entity<User>()
                .HasMany(u => u.DietPlans)
                .WithOne(d => d.User)
                .HasForeignKey(d => d.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
