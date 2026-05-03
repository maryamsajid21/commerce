import request from "supertest";
import app from "../src/app.js";
import AppDataSource from "../src/db.js";

// ─── Setup: initialize DB connection before all tests ─────────────────────
beforeAll(async () => {
  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
  }
});

// ─── Cleanup: delete test data after each test ────────────────────────────
afterEach(async () => {
  const userRepository = AppDataSource.getRepository("User");
  await userRepository.delete({ email: "maaz@test.com" });
  await userRepository.delete({ email: "maryam@test.com" });
  await userRepository.delete({ email: "adnan@test.com" });
});

// ─── Teardown: close DB connection after all tests ────────────────────────
afterAll(async () => {
  if (AppDataSource.isInitialized) {
    await AppDataSource.destroy();
  }
});

// ═════════════════════════════════════════════════════════════════════════════
//  Integration Tests — POST /users
// ═════════════════════════════════════════════════════════════════════════════

describe("POST /users — Register a new user", () => {

  // ── Test 1: Successfully creates a user ──────────────────────────────────
  test("should create a user and return 201 with user data", async () => {
    const newUser = {
      name:     "Maaz Ahmed",
      email:    "maaz@test.com",
      password: "securePass123"
    };

    const response = await request(app)
      .post("/users")
      .send(newUser)
      .expect(201);

    expect(response.body.user).toBeDefined();
    expect(response.body.user.name).toBe(newUser.name);
    expect(response.body.user.email).toBe(newUser.email);
    expect(response.body.user.id).toBeDefined();
    expect(response.body.user.created_at).toBeDefined();

    const userRepository = AppDataSource.getRepository("User");
    const dbResult = await userRepository.findOneBy({ email: newUser.email });

    expect(dbResult).not.toBeNull();
    expect(dbResult.name).toBe(newUser.name);
    expect(dbResult.email).toBe(newUser.email);
  });

  // ── Test 2: Returns 400 when required fields are missing ─────────────────
  test("should return 400 if required fields are missing", async () => {
    const response = await request(app)
      .post("/users")
      .send({ name: "Laiba Javed" })
      .expect(400);

    expect(response.body.error).toBe("name, email, and password are required");

    const userRepository = AppDataSource.getRepository("User");
    const dbResult = await userRepository.find();
    expect(dbResult.length).toBe(0);
  });

  // ── Test 3: Returns 409 on duplicate email ────────────────────────────────
  test("should return 409 if email already exists", async () => {
    const user = {
      name:     "Maryam Sajid",
      email:    "maryam@test.com",
      password: "pass123"
    };

    await request(app).post("/users").send(user).expect(201);

    const response = await request(app)
      .post("/users")
      .send({ ...user, name: "Maryam Duplicate" })
      .expect(409);

    expect(response.body.error).toBe("Email already exists");

    const userRepository = AppDataSource.getRepository("User");
    const dbResult = await userRepository.findBy({ email: user.email });
    expect(dbResult.length).toBe(1);
  });

  // ── Test 4: Cleanup verification — test data is removed after each test ──
  test("should store user with all correct fields in database", async () => {
    const user = {
      name:     "Adnan Nawaz",
      email:    "adnan@test.com",
      password: "mypassword"
    };

    await request(app).post("/users").send(user).expect(201);

    const userRepository = AppDataSource.getRepository("User");
    const storedUser = await userRepository.findOneBy({ email: user.email });

    expect(storedUser).not.toBeNull();
    expect(typeof storedUser.id).toBe("number");
    expect(storedUser.name).toBe(user.name);
    expect(storedUser.email).toBe(user.email);
    expect(storedUser.created_at).toBeInstanceOf(Date);
  });

});