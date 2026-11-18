using Microsoft.AspNetCore.SignalR;

namespace server.Hubs;

public record DrawStroke(
    double FromX,
    double FromY,
    double ToX,
    double ToY,
    string Color,
    double Width
);

public class GameHub : Hub
{
    public async Task JoinRoom(string roomId, string username)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, roomId);
        await Clients.Group(roomId).SendAsync("UserJoined", new { username, connectionId = Context.ConnectionId });
    }

    public async Task LeaveRoom(string roomId, string username)
    {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, roomId);
        await Clients.Group(roomId).SendAsync("UserLeft", new { username, connectionId = Context.ConnectionId });
    }

    public async Task SendDraw(string roomId, DrawStroke stroke)
    {
        // Broadcast stroke to all other players in the room
        await Clients.OthersInGroup(roomId).SendAsync("ReceiveDraw", stroke);
    }

    public async Task ClearCanvas(string roomId)
    {
        // Notify all players in the room to clear their canvas
        await Clients.Group(roomId).SendAsync("CanvasCleared");
    }

    public async Task SendMessage(string roomId, string username, string message)
    {
        // Broadcast chat messages/guesses to the room
        await Clients.Group(roomId).SendAsync("ReceiveMessage", new
        {
            username,
            message,
            timestamp = DateTime.UtcNow
        });
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        // SignalR handles group clean-up automatically on disconnect
        await base.OnDisconnectedAsync(exception);
    }
}
