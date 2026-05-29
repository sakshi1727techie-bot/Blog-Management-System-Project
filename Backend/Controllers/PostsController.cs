using Microsoft.AspNetCore.Mvc;
using BlogAPI.Data;
using BlogAPI.Models;
using System;
using System.Linq;

namespace BlogAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PostsController : ControllerBase
    {
        private readonly BlogDbContext _context;

        public PostsController(BlogDbContext context)
        {
            _context = context;
        }

        // ================= GET ALL POSTS =================
        [HttpGet]
        public IActionResult GetAll(int userId)
        {
            try
            {
                var posts = _context.Posts
                    .OrderByDescending(p => p.CreatedAt)
                    .Select(p => new
                    {
                        id = p.Id,
                        title = p.Title,
                        content = p.Content,
                        createdAt = p.CreatedAt,
                        authorId = p.AuthorId,

                        author = _context.Users
                            .Where(u => u.Id == p.AuthorId)
                            .Select(u => u.Name)
                            .FirstOrDefault() ?? "Unknown",

                        // 🔥 FIXED LIKE
                        isLiked = _context.PostLikes
                            .Any(x => x.PostId == p.Id && x.UserId == userId)
                    })
                    .ToList();

                return Ok(posts);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }
        // ================= CREATE POST =================
        [HttpPost]
        public IActionResult Create([FromBody] Post post)
        {
            try
            {
                if (post == null)
                    return BadRequest("Invalid data");

                if (string.IsNullOrWhiteSpace(post.Title) ||
                    string.IsNullOrWhiteSpace(post.Content))
                    return BadRequest("Title & Content required");

                if (post.AuthorId <= 0)
                    return BadRequest("Invalid AuthorId");

                var user = _context.Users.Find(post.AuthorId);

                if (user == null)
                    return BadRequest("User not found");

                if (user.Role != "Author")
                    return BadRequest("Only Author can create post");

                post.CreatedAt = DateTime.Now;

                _context.Posts.Add(post);
                _context.SaveChanges();

                return Ok(post);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        // ================= UPDATE POST =================
        [HttpPut("{id}")]
        public IActionResult UpdatePost(int id, [FromBody] Post updatedPost)
        {
            try
            {
                var post = _context.Posts.Find(id);

                if (post == null)
                    return NotFound("Post not found");

                if (string.IsNullOrWhiteSpace(updatedPost.Title) ||
                    string.IsNullOrWhiteSpace(updatedPost.Content))
                    return BadRequest("Title & Content required");

                post.Title = updatedPost.Title;
                post.Content = updatedPost.Content;

                _context.SaveChanges();

                return Ok(post);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        // ================= DELETE POST =================
        [HttpDelete("{id}")]
        public IActionResult DeletePost(int id)
        {
            try
            {
                var post = _context.Posts.Find(id);

                if (post == null)
                    return NotFound("Post not found");

                _context.Posts.Remove(post);
                _context.SaveChanges();

                return Ok("Post deleted");
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        // ================= GET SINGLE POST =================
        [HttpGet("{id}")]
        public IActionResult GetPost(int id)
        {
            try
            {
                var post = _context.Posts
                    .Where(p => p.Id == id)
                    .Select(p => new
                    {
                        id = p.Id,
                        title = p.Title,
                        content = p.Content,
                        createdAt = p.CreatedAt,
                        authorId = p.AuthorId
                    })
                    .FirstOrDefault();

                if (post == null)
                    return NotFound("Post not found");

                return Ok(post);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }
    }
}