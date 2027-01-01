using System.Collections.Concurrent;
using MCAI.Api.Interfaces;
using MCAI.Api.Models;

namespace MCAI.Api.Services
{
    public class InMemoryConversationStore : IConversationStore
    {
        private readonly ConcurrentDictionary<
            string, List<ChatMessage>> _sessions = new();

        public List<ChatMessage> GetHistory(string sessionId)
        {
            var history = _sessions.GetOrAdd(
                sessionId,
                _ => new List<ChatMessage>());

            lock (history)
            {
                return history
                    .Select(x => new ChatMessage
                    {
                        Role = x.Role,
                        Content = x.Content
                    })
                    .ToList();
            }
        }

        public void AddMessage(
            string sessionId,
            ChatMessage message)
        {
            var history = _sessions.GetOrAdd(
                sessionId,
                _ => new List<ChatMessage>());

            lock (history)
            {
                history.Add(new ChatMessage
                {
                    Role = message.Role,
                    Content = message.Content
                });
            }
        }
    }
}
