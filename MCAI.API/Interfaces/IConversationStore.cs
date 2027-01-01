using MCAI.Api.Models;

namespace MCAI.Api.Interfaces
{
    public interface IConversationStore
    {
        List<ChatMessage> GetHistory(string sessionId);

        void AddMessage(
            string sessionId,
            ChatMessage message);
    }
}