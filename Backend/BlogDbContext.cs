using Microsoft.EntityFrameworkCore;
using BlogAPI.Models;

namespace BlogAPI.Data;

public class BlogDbContext : DbContext
{
    public BlogDbContext(DbContextOptions<BlogDbContext> options) : base(options) { }

    public DbSet<User> Users { get; set; } = null!;
    public DbSet<Post> Posts { get; set; } = null!;
    public DbSet<Comment> Comments { get; set; } = null!;

    public DbSet<PostLike> PostLikes { get; set; } = null!;
}