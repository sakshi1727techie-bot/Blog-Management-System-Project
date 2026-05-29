public class Comment
{
    public int Id { get; set; }

    public string CommentText { get; set; } = string.Empty;

    public int PostId { get; set; }
    public int UserId { get; set; }

    public string? UserName { get; set; }   // 👈 IMPORTANT (nullable करो)
    public DateTime CreatedAt { get; set; } = DateTime.Now;
}