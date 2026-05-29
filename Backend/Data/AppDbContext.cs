using Microsoft.EntityFrameworkCore;
using BlogAPI.Models; // ✅ Ye zaruri hai taaki User, Post, Comment recognize ho

namespace BlogAPI.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        // ✅ Database tables
        public DbSet<User> Users { get; set; }       // User model
        public DbSet<Post> Posts { get; set; }       // Post model
        public DbSet<Comment> Comments { get; set; } // Comment model

        public DbSet<PostLike> PostLikes { get; set; }


    }
}