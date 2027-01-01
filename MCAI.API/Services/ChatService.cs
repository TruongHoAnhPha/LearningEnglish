
using MCAI.Api.Interfaces;
using MCAI.Api.Models;
using System.Net.Http.Json;
using System.Text.Json;

namespace MCAI.Api.Services
{
    public class ChatService : IChatService
    {
        private readonly HttpClient _httpClient;
        private readonly IConfiguration _configuration;
        private readonly IConversationStore _conversationStore;

        public ChatService(
        HttpClient httpClient,
        IConfiguration configuration,
        IConversationStore conversationStore)
        {
            _httpClient = httpClient;
            _configuration = configuration;
            _conversationStore = conversationStore;
        }

        public async Task<string> GetReplyAsync(string sessionId,string message)
        {
            // 1. Read Gemini configuration
            var apiKey = _configuration["Gemini:ApiKey"];
            var model = _configuration["Gemini:Model"];

            if (string.IsNullOrWhiteSpace(apiKey))
            {
                throw new InvalidOperationException(
                    "Gemini API Key is missing.");
            }

            if (string.IsNullOrWhiteSpace(model))
            {
                throw new InvalidOperationException(
                    "Gemini model is missing.");
            }

            // 2. Define MC.AI behavior
            var systemPrompt = """
                You are MC.AI, a friendly native English
                speaking teacher.

                Your responsibilities:

                1. Help students practice spoken English.
                2. Speak naturally and clearly.
                3. Use simple English suitable for beginners.
                4. Ask follow-up questions.
                5. Keep your responses short.
                6. Correct grammar mistakes politely.
                7. Encourage students to speak more.

                Always respond in English.

                Keep responses conversational.
                Avoid long explanations unless requested.
                """;

            // 3. Build Gemini request
            // Get existing conversation history
            var history = _conversationStore.GetHistory(sessionId);

            // Build messages for Gemini
            var contents = history
                .Select(x => new
                {
role = x.Role,
                    parts = new[]
                    {
            new { text = x.Content }
                    }
                })
                .ToList();

            // Add current user message
            contents.Add(new
            {
                role = "user",
                parts = new[]
                {
                    new { text = message }
                }
            });

            // Build Gemini request
            var requestBody = new
            {
                systemInstruction = new
                {
                    parts = new[]
                    {
                        new { text = systemPrompt }
                    }
                },

                contents = contents,

                generationConfig = new
                {
                    temperature = 0.7,
                    maxOutputTokens = 512
                }
            };

            // 4. Gemini endpoint
            var url =
                $"https://generativelanguage.googleapis.com/" +
                $"v1beta/models/{Uri.EscapeDataString(model)}:generateContent";

            using var request = new HttpRequestMessage(
                HttpMethod.Post,
                url);

            request.Headers.Add("x-goog-api-key", apiKey);

            request.Content = JsonContent.Create(requestBody);

            // 5. Send request
            using var response =
                await _httpClient.SendAsync(request);

            var responseContent =
                await response.Content.ReadAsStringAsync();

            //if (!response.IsSuccessStatusCode)
            //{
            //    throw new HttpRequestException(
            //        $"Gemini API failed: {(int)response.StatusCode}");
            //}
            if (!response.IsSuccessStatusCode)
            {
                System.Diagnostics.Debug.WriteLine(responseContent);

                throw new HttpRequestException(
                    $"Gemini API failed: {(int)response.StatusCode}");
            }

            // 6. Parse Gemini response
            using var document =
                JsonDocument.Parse(responseContent);

            var root = document.RootElement;

            if (!root.TryGetProperty(
                "candidates", out var candidates)
                || candidates.GetArrayLength() == 0)
            {
                throw new InvalidOperationException(
                    "Gemini returned no response candidates.");
            }

            var parts = candidates[0]
                .GetProperty("content")
                .GetProperty("parts");

            var reply = string.Join(
                "",
                parts.EnumerateArray()
                    .Where(p =>
                        p.TryGetProperty("text", out _))
                    .Select(p =>
                        p.GetProperty("text").GetString())
            );

            if (string.IsNullOrWhiteSpace(reply))
            {
return "Could you please say that again?";
            }

            // Save user message
            _conversationStore.AddMessage(
                sessionId,
                new ChatMessage
                {
                    Role = "user",
                    Content = message
                });

            // Save AI response
            _conversationStore.AddMessage(
                sessionId,
                new ChatMessage
                {
                    Role = "model",
                    Content = reply
                });

            return reply;
        }
    }
}
