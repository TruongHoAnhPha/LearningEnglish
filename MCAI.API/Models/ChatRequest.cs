using System.ComponentModel.DataAnnotations;

namespace MCAI.Api.Models
{
    public class ChatRequest
    {
        [Required]
        public string SessionId { get; set; } = string.Empty;

        [Required]
        public string Message { get; set; } = string.Empty;
    }
}
