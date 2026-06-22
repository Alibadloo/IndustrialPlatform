using Microsoft.AspNetCore.SignalR;

namespace IndustrialPlatform.API.Hubs;

public class FactoryHub : Hub
{
    public async Task JoinFactory()
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, "factory-floor");
    }

    public async Task LeaveFactory()
    {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, "factory-floor");
    }
}
