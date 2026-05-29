using Microsoft.AspNetCore.Mvc;
using BlogAPI.Data;
using BlogAPI.Models;
using System.Linq;

namespace BlogAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UsersController : ControllerBase
    {
        private readonly BlogDbContext _context;

        public UsersController(BlogDbContext context)
        {
            _context = context;
        }

        // ================= REGISTER =================
        [HttpPost("register")]
        public IActionResult Register([FromBody] User user)
        {
            try
            {
                if (user == null ||
                    string.IsNullOrWhiteSpace(user.Name) ||
                    string.IsNullOrWhiteSpace(user.Email) ||
                    string.IsNullOrWhiteSpace(user.Password))
                {
                    return BadRequest("All fields required ❌");
                }

                var email = user.Email.Trim().ToLower();

                // ✅ Email format validation (ONLY ADDED)
                if (!System.Text.RegularExpressions.Regex.IsMatch(email, @"^[^@\s]+@[^@\s]+\.[^@\s]+$"))
                {
                    return BadRequest("Invalid email ❌");
                }

                // 👉 baki tumhara code yaha continue hoga (save etc.)

                // ✅ Check existing user
                var exist = _context.Users
                    .FirstOrDefault(u => u.Email.ToLower() == email);

                if (exist != null)
                {
                    return BadRequest("User already exists ❌");
                }

                // ✅ DEFAULT ROLE
                if (string.IsNullOrEmpty(user.Role))
                {
                    user.Role = "User";
                }

                // ✅ SINGLE ADMIN RULE
                if (user.Role == "Admin")
                {
                    var adminExist = _context.Users.Any(u => u.Role == "Admin");

                    if (adminExist)
                    {
                        return BadRequest("Only one Admin allowed ❌");
                    }
                }

                // normalize
                user.Email = email;
                user.Password = user.Password.Trim();

                _context.Users.Add(user);
                _context.SaveChanges();

                return Ok(new
                {
                    id = user.Id,
                    name = user.Name,
                    email = user.Email,
                    role = user.Role
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        // ================= LOGIN =================
        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginDto dto)
        {
            try
            {
                if (dto == null ||
                    string.IsNullOrWhiteSpace(dto.Email) ||
                    string.IsNullOrWhiteSpace(dto.Password))
                {
                    return BadRequest("Email and Password required ❌");
                }

                var email = dto.Email.Trim().ToLower();
                var password = dto.Password.Trim();

                var user = _context.Users
                    .FirstOrDefault(u =>
                        u.Email != null &&
                        u.Password != null &&
                        u.Email.ToLower() == email &&
                        u.Password == password
                    );

                if (user == null)
                {
                    return BadRequest("Invalid email or password ❌");
                }

                return Ok(new
                {
                    id = user.Id,
                    name = user.Name,
                    email = user.Email,
                    role = user.Role
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        // ================= GET ALL USERS (ADMIN) =================
        [HttpGet]
        public IActionResult GetUsers()
        {
            var users = _context.Users
                .Select(u => new
                {
                    u.Id,
                    u.Name,
                    u.Email,
                    u.Role
                })
                .ToList();

            return Ok(users);
        }

        // ================= DELETE USER =================
        [HttpDelete("{id}")]
        public IActionResult DeleteUser(int id)
        {
            var user = _context.Users.Find(id);

            if (user == null)
                return NotFound("User not found ❌");

            // ❌ Prevent deleting admin
            if (user.Role == "Admin")
                return BadRequest("Admin cannot be deleted ❌");

            _context.Users.Remove(user);
            _context.SaveChanges();

            return Ok("User deleted ✅");
        }
    }
}