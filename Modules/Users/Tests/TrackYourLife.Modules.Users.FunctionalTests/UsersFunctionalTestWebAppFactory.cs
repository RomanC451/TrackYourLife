using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using TrackYourLife.Modules.Users.Application.Core.Abstraction.Authentication;
using TrackYourLife.Modules.Users.FunctionalTests.GoogleSignIn;
using TrackYourLife.SharedLib.FunctionalTests;

namespace TrackYourLife.Modules.Users.FunctionalTests;

public class UsersFunctionalTestWebAppFactory : FunctionalTestWebAppFactory
{
    private UsersFunctionalTestCollection? _collection;

    public UsersFunctionalTestWebAppFactory()
        : base("UsersDb-FunctionalTests") { }

    public override string? TestingSettingsFileName => null;

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        base.ConfigureWebHost(builder);

        builder.ConfigureTestServices(services =>
        {
            services.RemoveAll<IGoogleIdTokenValidator>();
            services.AddScoped<IGoogleIdTokenValidator, FakeGoogleIdTokenValidator>();
        });
    }

    public void SetCollection(UsersFunctionalTestCollection collection)
    {
        _collection = collection;
    }

    public UsersFunctionalTestCollection GetCollection()
    {
        if (_collection == null)
        {
            _collection = new UsersFunctionalTestCollection(this);
            _collection.InitializeAsync().GetAwaiter().GetResult();
        }
        return _collection;
    }
}
