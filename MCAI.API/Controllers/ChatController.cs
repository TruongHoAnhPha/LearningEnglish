using Microsoft.AspNetCore.Mvc;
using MCAI.Api.Interfaces;
using MCAI.Api.Models;

namespace MCAI.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ChatController : ControllerBase
    {
        private readonly IChatService _chatService;

        public ChatController(IChatService chatService)
        {
            _chatService = chatService;
        }

        [HttpPost]
        public async Task<ActionResult<ChatResponse>> Chat(
            [FromBody] ChatRequest request)
        {
            var reply = await _chatService.GetReplyAsync(
                request.SessionId,
                request.Message);

            return Ok(new ChatResponse
            {
                Reply = reply
            });
        }
    }
}
