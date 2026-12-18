const Incident = require("../models/Incident");

const validIncident = {
  title: "Database outage",
  service: "Database",
  description: "The database is unavailable.",
};

describe("Incident githubUrl validation", () => {
  it("allows an empty optional githubUrl", async () => {
    const incident = new Incident({ ...validIncident, githubUrl: "" });

    await expect(incident.validate()).resolves.toBeUndefined();
  });

  it("rejects githubUrl values that are not GitHub HTTPS URLs", async () => {
    const incident = new Incident({
      ...validIncident,
      githubUrl: "https://example.com/incident",
    });

    await expect(incident.validate()).rejects.toMatchObject({
      name: "ValidationError",
      errors: {
        githubUrl: expect.objectContaining({
          message: "GitHub URL must start with https://github.com/.",
        }),
      },
    });
  });
});
