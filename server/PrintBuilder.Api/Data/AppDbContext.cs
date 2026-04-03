using Microsoft.EntityFrameworkCore;
using PrintBuilder.Api.Models;

namespace PrintBuilder.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Template> Templates => Set<Template>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Template>(entity =>
        {
            entity.HasIndex(e => e.UpdatedAt);
            entity.Property(e => e.DataJson).HasColumnType("TEXT");
        });
    }
}
