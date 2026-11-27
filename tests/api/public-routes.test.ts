import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST as callbackPOST } from "@/shared/api-routes/callbacks/route";
import { POST as loginPOST } from "@/shared/api-routes/admin/auth/login/route";
import { NextRequest } from "next/server";

// Mock MongoDB connection so tests run fast and isolated
vi.mock("@shared/lib/mongodb", () => ({
  connectDB: vi.fn().mockResolvedValue(true),
}));

// Mock User model for auth tests
vi.mock("@features/users/models/User", () => ({
  User: {
    findOne: vi.fn(),
  },
}));

// Mock CallbackRequest model
vi.mock("@features/callbacks/models/CallbackRequest", () => ({
  CallbackRequest: {
    create: vi.fn().mockImplementation((data) => Promise.resolve({ _id: "mock_id_123", ...data })),
  },
}));

describe("Public API Route Handlers", () => {
  describe("POST /api/callbacks", () => {
    it("returns 400 when name is missing", async () => {
      const req = new NextRequest("http://localhost:3000/api/callbacks", {
        method: "POST",
        body: JSON.stringify({ number: "9876543210" }),
      });
      const res = await callbackPOST(req);
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.error).toBe("Name and phone number are required.");
    });

    it("returns 400 when number is missing", async () => {
      const req = new NextRequest("http://localhost:3000/api/callbacks", {
        method: "POST",
        body: JSON.stringify({ name: "Ramesh Sharma" }),
      });
      const res = await callbackPOST(req);
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.error).toBe("Name and phone number are required.");
    });

    it("returns 201 when valid name and number are provided", async () => {
      const req = new NextRequest("http://localhost:3000/api/callbacks", {
        method: "POST",
        body: JSON.stringify({ name: "Ramesh Sharma", number: "+91 9876543210" }),
      });
      const res = await callbackPOST(req);
      expect(res.status).toBe(201);
      const json = await res.json();
      expect(json.success).toBe(true);
      expect(json.callback.name).toBe("Ramesh Sharma");
    });
  });

  describe("POST /api/admin/auth/login", () => {
    it("returns 400 when email or password is missing", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: "" }),
      });
      const res = await loginPOST(req);
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.error).toBe("Email and password are required.");
    });

    it("returns 401 when user does not exist", async () => {
      const { User } = await import("@features/users/models/User");
      (User.findOne as any).mockResolvedValueOnce(null);

      const req = new NextRequest("http://localhost:3000/api/admin/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: "unknown@synergy.com", password: "wrongpassword" }),
      });
      const res = await loginPOST(req);
      expect(res.status).toBe(401);
      const json = await res.json();
      expect(json.error).toBe("Invalid email or password.");
    });
  });
});
