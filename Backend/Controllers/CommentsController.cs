using Microsoft.AspNetCore.Mvc;
using BlogAPI.Data;
using BlogAPI.Models;
using System;
using System.Linq;

namespace BlogAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CommentsController : ControllerBase
    {
        private readonly BlogDbContext _context;

        public CommentsController(BlogDbContext context)
        {
            _context = context;
        }

        // ✅ ADD COMMENT

        [HttpPost]  
        public IActionResult AddComment([FromBody] Comment comment)
        {
            try
            {
                Console.WriteLine($">>> PostId={comment.PostId} UserId={comment.UserId} Text={comment.CommentText}");

                if (comment == null)
                    return BadRequest("Invalid data");

                if (string.IsNullOrWhiteSpace(comment.CommentText))
                    return BadRequest("Comment required");

                if (comment.PostId <= 0 || comment.UserId <= 0)
                    return BadRequest("Invalid IDs");

                var post = _context.Posts.Find(comment.PostId);

                if (post == null)
                    return NotFound("Post not found");

                comment.CreatedAt = DateTime.Now;

                _context.Comments.Add(comment);
                _context.SaveChanges();

                return Ok(comment);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.ToString());
            }
        }
        // ✅ GET COMMENTS
        [HttpGet("{postId}")]
        public IActionResult GetComments(int postId)
        {
            try
            {
                var comments = _context.Comments
                    .Where(c => c.PostId == postId)
                    .Select(c => new
                    {
                        id = c.Id,
                        text = c.CommentText,
                        postId = c.PostId,
                        userId = c.UserId,
                        userName = c.UserName ?? "User",
                        createdAt = c.CreatedAt
                    })
                    .ToList();

                return Ok(comments);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.ToString());
            }
        }

        // ✅ DELETE COMMENT
        [HttpDelete("{id}")]
        public IActionResult DeleteComment(int id)
        {
            var comment = _context.Comments.Find(id);

            if (comment == null)
                return NotFound("Comment not found ❌");

            _context.Comments.Remove(comment);
            _context.SaveChanges();

            return Ok("Deleted ✅");
        }
    }
}