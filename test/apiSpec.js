"use strict";

const chai = require("chai");
const chaiHttp = require("chai-http");
const app = require("../main");
const User = require("../models/user");

const { expect } = chai;
chai.use(chaiHttp);

describe("API", () => {
  const credentials = { email: "api@example.com", password: "secret123" };

  const logIn = () =>
    chai.request(app).post("/api/login").send(credentials);

  beforeEach(async () => {
    await User.deleteMany({});
    await User.register(
      new User({
        name: { first: "Api", last: "Tester" },
        email: credentials.email,
        zipCode: 10016
      }),
      credentials.password
    );
  });

    it("GET /api/courses without a token still lists the courses", async () => {
    const res = await chai.request(app).get("/api/courses");

    expect(res).to.have.status(200);
    expect(res.body.data.courses).to.be.an("array");
  });

  it("GET /api/courses with a bad token is refused", async () => {
    const res = await chai
      .request(app)
      .get("/api/courses")
      .set("Authorization", "Bearer not-a-real-token");

    expect(res).to.have.status(401);
  });

  it("joining a course without a token is refused", async () => {
    const res = await chai
      .request(app)
      .post("/api/courses/64b7f0f0f0f0f0f0f0f0f0f0/join");

    expect(res).to.have.status(401);
  });

  it("POST /api/login with a wrong password is refused", async () => {
    const res = await chai
      .request(app)
      .post("/api/login")
      .send({ email: credentials.email, password: "wrong-password" });

    expect(res).to.have.status(401);
  });

  it("POST /api/login with the right details returns a token", async () => {
    const res = await logIn();

    expect(res).to.have.status(200);
    expect(res.body.data.token).to.be.a("string");
  });

  it("a valid token opens GET /api/courses", async () => {
    const login = await logIn();

    const res = await chai
      .request(app)
      .get("/api/courses")
      .set("Authorization", `Bearer ${login.body.data.token}`);

    expect(res).to.have.status(200);
    expect(res.body.data.courses).to.be.an("array");
  });
});