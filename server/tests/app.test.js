const request = require("supertest");
const mongoose = require("mongoose");

jest.mock("../models/Incident", () => ({
  create: jest.fn(),
  find: jest.fn(),
  findById: jest.fn(),
}));

const Incident = require("../models/Incident");
const app = require("../app");

describe("incident API", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("blocks creating a Resolved incident without resolution notes", async () => {
    const response = await request(app).post("/api/incidents").send({
      title: "Database outage",
      service: "Database",
      description: "The database is unavailable.",
      status: "Resolved",
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/resolution notes are required/i);
    expect(Incident.create).not.toHaveBeenCalled();
  });

  it("blocks resolving an incident without resolution notes", async () => {
    const incident = {
      status: "Investigating",
      resolutionNotes: "",
      save: jest.fn(),
    };
    Incident.findById.mockResolvedValue(incident);

    const response = await request(app)
      .patch("/api/incidents/507f1f77bcf86cd799439011")
      .send({ status: "Resolved" });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/resolution notes are required/i);
    expect(incident.save).not.toHaveBeenCalled();
  });

  it("filters incidents by status, severity, and search query", async () => {
    const incidents = [{ title: "Database outage" }];
    Incident.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue(incidents),
    });

    const response = await request(app)
      .get("/api/incidents")
      .query({ status: "Open", severity: "Critical", search: "database" });

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual(incidents);
    expect(Incident.find).toHaveBeenCalledWith({
      status: "Open",
      severity: "Critical",
      $or: [
        { title: /database/i },
        { service: /database/i },
        { description: /database/i },
      ],
    });
  });

  it("returns 400 for an invalid incident ObjectId", async () => {
    const castError = new mongoose.Error.CastError(
      "ObjectId",
      "not-an-object-id",
      "_id"
    );
    Incident.findById.mockRejectedValue(castError);

    const response = await request(app).get(
      "/api/incidents/not-an-object-id"
    );

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Invalid _id: not-an-object-id");
  });

  it("returns 404 for an unknown route", async () => {
    const response = await request(app).get("/api/not-a-route");

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });
});
