using TrackYourLife.Modules.Users.Domain.Features.Users.DomainEvents;
using TrackYourLife.Modules.Users.Domain.Features.Users.ValueObjects;
using TrackYourLife.SharedLib.Contracts;
using TrackYourLife.SharedLib.Domain.Ids;
using TrackYourLife.SharedLib.Domain.Primitives;
using TrackYourLife.SharedLib.Domain.Results;

namespace TrackYourLife.Modules.Users.Domain.Features.Users;

public sealed class User : AggregateRoot<UserId>, IAuditableEntity
{
    public Name FirstName { get; private set; } = null!;

    public Name LastName { get; private set; } = null!;

    public Email Email { get; private set; } = null!;

    public HashedPassword? PasswordHash { get; private set; }

    public string? GoogleSubject { get; private set; }

    public DateTime CreatedOnUtc { get; private set; } = DateTime.UtcNow;

    public DateTime? ModifiedOnUtc { get; }

    public DateTime? VerifiedOnUtc { get; private set; }

    public PlanType PlanType { get; private set; } = PlanType.Free;

    public string? StripeCustomerId { get; private set; }

    public DateTime? SubscriptionEndsAtUtc { get; private set; }

    public SubscriptionStatus? SubscriptionStatus { get; private set; }

    /// <summary>
    /// When true, the user has requested cancellation and the subscription will not renew at period end.
    /// </summary>
    public bool SubscriptionCancelAtPeriodEnd { get; private set; }

    private User(
        UserId id,
        Email email,
        HashedPassword? passwordHash,
        Name firstName,
        Name lastName,
        DateTime createdOnUtc,
        string? googleSubject = null
    )
        : base(id)
    {
        Email = email;
        PasswordHash = passwordHash;
        FirstName = firstName;
        LastName = lastName;
        CreatedOnUtc = createdOnUtc;
        GoogleSubject = googleSubject;
    }

    private User() { }

    public static Result<User> Create(
        UserId id,
        Email email,
        HashedPassword password,
        Name firstName,
        Name lastName
    )
    {
        User user = new(id, email, password, firstName, lastName, DateTime.UtcNow);

        user.RaiseOutboxDomainEvent(new UserRegisteredDomainEvent(user.Id));

        return user;
    }

    public static Result<User> CreateFromGoogle(
        UserId id,
        Email email,
        Name firstName,
        Name lastName,
        string googleSubject
    )
    {
        if (string.IsNullOrWhiteSpace(googleSubject))
        {
            return Result.Failure<User>(UserErrors.Google.InvalidSubject);
        }

        User user = new(
            id,
            email,
            passwordHash: null,
            firstName,
            lastName,
            DateTime.UtcNow,
            googleSubject.Trim()
        );

        user.VerifyEmail();
        user.RaiseOutboxDomainEvent(new UserRegisteredDomainEvent(user.Id));

        return user;
    }

    public Result LinkGoogleAccount(string googleSubject)
    {
        if (string.IsNullOrWhiteSpace(googleSubject))
        {
            return Result.Failure(UserErrors.Google.InvalidSubject);
        }

        var normalizedSubject = googleSubject.Trim();

        if (GoogleSubject is not null && GoogleSubject != normalizedSubject)
        {
            return Result.Failure(UserErrors.Google.AlreadyLinked);
        }

        GoogleSubject = normalizedSubject;

        if (VerifiedOnUtc is null)
        {
            VerifyEmail();
        }

        return Result.Success();
    }

    public UserReadModel ToReadModel() =>
        new(
            Id,
            FirstName.Value,
            LastName.Value,
            Email.Value,
            PasswordHash?.Value,
            VerifiedOnUtc,
            PlanType,
            StripeCustomerId,
            SubscriptionEndsAtUtc,
            SubscriptionStatus,
            SubscriptionCancelAtPeriodEnd,
            GoogleSubject
        );

    public void ChangeName(Name firstName, Name lastName)
    {
        if (!FirstName.Equals(firstName) || !LastName.Equals(lastName))
        {
            FirstName = firstName;
            LastName = lastName;
            RaiseOutboxDomainEvent(new UserNameChangedDomainEvent(Id));
        }
    }

    public void ChangeEmail(Email email)
    {
        if (!Email.Equals(email))
        {
            Email = email;
            RaiseOutboxDomainEvent(new UserEmailChangedDomainEvent(Id));
        }
    }

    public void ChangePassword(HashedPassword password)
    {
        if (PasswordHash is null || !PasswordHash.Equals(password))
        {
            PasswordHash = password;
            RaiseOutboxDomainEvent(new UserPasswordChangedDomainEvent(Id));
        }
    }

    public void VerifyEmail()
    {
        VerifiedOnUtc = DateTime.UtcNow;
    }

    public void SetStripeCustomerId(string stripeCustomerId)
    {
        StripeCustomerId = stripeCustomerId;
    }

    public void SetProSubscription(
        string stripeCustomerId,
        DateTime periodEndUtc,
        SubscriptionStatus subscriptionStatus,
        bool cancelAtPeriodEnd = false
    )
    {
        StripeCustomerId = stripeCustomerId;
        SubscriptionEndsAtUtc = periodEndUtc;
        SubscriptionStatus = subscriptionStatus;
        SubscriptionCancelAtPeriodEnd = cancelAtPeriodEnd;
        PlanType = PlanType.Pro;
    }

    public void ClearProSubscription(SubscriptionStatus subscriptionStatus)
    {
        SubscriptionStatus = subscriptionStatus;
        PlanType = PlanType.Free;
        SubscriptionEndsAtUtc = null;
        SubscriptionCancelAtPeriodEnd = false;
        // Keep StripeCustomerId so we can reuse the same customer for future checkouts
    }

    public Result UpdateProSubscriptionPeriodEnd(
        DateTime periodEndUtc,
        SubscriptionStatus subscriptionStatus,
        bool cancelAtPeriodEnd
    )
    {
        if (PlanType != PlanType.Pro)
        {
            return Result.Failure(UserErrors.Subscription.NotPro);
        }

        SubscriptionEndsAtUtc = periodEndUtc;
        SubscriptionStatus = subscriptionStatus;
        SubscriptionCancelAtPeriodEnd = cancelAtPeriodEnd;
        return Result.Success();
    }

    /// <summary>
    /// Local development only: switches between Free and Pro without Stripe.
    /// </summary>
    public void TogglePlanTypeForDevelopment()
    {
        if (PlanType == PlanType.Pro)
        {
            ClearProSubscription(SharedLib.Contracts.SubscriptionStatus.Canceled);
        }
        else
        {
            SetProSubscription(
                "dev_plan_toggle",
                DateTime.UtcNow.AddYears(1),
                SharedLib.Contracts.SubscriptionStatus.Active,
                cancelAtPeriodEnd: false
            );
        }
    }
}
