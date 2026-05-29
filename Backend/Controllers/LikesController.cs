using Microsoft.AspNetCore.Mvc;
using BlogAPI.Data;
using BlogAPI.Models;

namespace BlogAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PostLikeController : ControllerBase
    {
        private readonly BlogDbContext _context;

        public PostLikeController(BlogDbContext context)
        {
            _context = context;
        }

        // LIKE
        [HttpPost("{postId}/{userId}")]
        public IActionResult LikePost(int postId, int userId)
        {
            var alreadyLiked = _context.PostLikes
                .FirstOrDefault(x => x.PostId == postId && x.UserId == userId);

            if (alreadyLiked == null)
            {
                var like = new PostLike
                {
                    PostId = postId,
                    UserId = userId
                };

                _context.PostLikes.Add(like);
                _context.SaveChanges();
            }

            return Ok("Liked");
        }

        // UNLIKE
        [HttpDelete("{postId}/{userId}")]
        public IActionResult UnlikePost(int postId, int userId)
        {
            var like = _context.PostLikes
                .FirstOrDefault(x => x.PostId == postId && x.UserId == userId);

            if (like != null)
            {
                _context.PostLikes.Remove(like);
                _context.SaveChanges();
            }

            return Ok("Unliked");
        }
    }
}