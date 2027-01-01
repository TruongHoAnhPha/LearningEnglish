namespace MCAI.Api.Interfaces
{
    public interface IChatService
    {
        Task<string> GetReplyAsync(
            string sessionId,
            string message);
    }
}