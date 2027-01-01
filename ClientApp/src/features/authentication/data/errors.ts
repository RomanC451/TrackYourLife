export const apiAuthErrors = {
  General: {
    UnProcessableRequest: "General.UnProcessableRequest",
    ServerError: "General.ServerError",
  },


  Email: {
    AlreadyUsed: "Email.AlreadyInUse",
    NotVerified: "Email.NotVerified",
  },

  User: {
    InvalidCredentials: "User.InvalidCredentials",
  },

  Google: {
    NotConfigured: "Google.NotConfigured",
    InvalidToken: "Google.InvalidToken",
    EmailNotVerified: "Google.EmailNotVerified",
    AlreadyLinked: "Google.AlreadyLinked",
  },
} as const;
