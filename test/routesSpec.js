"use strict";

const chai = require("chai");
const chaiHttp = require("chai-http");
const app = require("../main");

const { expect } = chai;
chai.use(chaiHttp);

describe("Routes", () => {
  describe("public pages", () => {
    it("GET / shows the home page", async () => {
      const res = await chai.request(app).get("/");

      expect(res).to.have.status(200);
    });

    it("GET /courses shows the classes", async () => {
      const res = await chai.request(app).get("/courses");

      expect(res).to.have.status(200);
    });
  });

  describe("admin-only pages", () => {
    ["/subscribers", "/users"].forEach(path => {
      it(`GET ${path} sends a logged-out visitor to the login page`, async () => {
        const res = await chai.request(app).get(path).redirects(0);

        expect(res).to.have.status(302);
        expect(res).to.have.header("location", "/users/login");
      });
    });
  });

  describe("errors", () => {
    it("GET an unknown page gives a 404", async () => {
      const res = await chai.request(app).get("/no-such-page");

      expect(res).to.have.status(404);
    });

    it("GET /courses/<not an id> gives a 404", async () => {
      const res = await chai.request(app).get("/courses/not-an-id");

      expect(res).to.have.status(404);
    });
  });
});