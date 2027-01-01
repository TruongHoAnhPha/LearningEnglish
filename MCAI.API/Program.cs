Program.cs

using MCAI.Api.Interfaces;
using MCAI.Api.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();


// Register MC.AI services
builder.Services.AddSingleton<
    IConversationStore,
    InMemoryConversationStore>();
//builder.Services.AddHttpClient<IChatService, ChatService>(); //home
builder.Services //comp
    .AddHttpClient<IChatService, ChatService>()
    .ConfigurePrimaryHttpMessageHandler(() =>
    {
        return new HttpClientHandler
        {
            UseProxy = true,
            DefaultProxyCredentials =
                System.Net.CredentialCache.DefaultNetworkCredentials
        };
    });

//connect to web
builder.Services.AddCors(options =>
{
    options.AddPolicy("ReactApp", policy =>
    {
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

//connect to web
app.UseCors("ReactApp");

app.UseAuthorization();

app.MapControllers();

app.Run();