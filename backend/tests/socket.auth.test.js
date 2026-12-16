import { jest } from "@jest/globals";

process.env.JWT_SECRET = "geoassist-socket-test-secret";

const { generateToken } = await import("../src/utils/token.js");
const { authenticateSocket, joinPrivateRoom, privateRoomFor } = await import(
  "../src/realtime/socket.js"
);

describe("Socket authentication and private rooms", () => {
  test("rejects connections without the JWT cookie", () => {
    const socket = { handshake: { headers: {} }, data: {} };
    const next = jest.fn();

    authenticateSocket(socket, next);

    expect(next).toHaveBeenCalledWith(expect.any(Error));
  });

  test("derives room identity from the JWT, ignoring a client-supplied user id", () => {
    const token = generateToken("owner-user-123", "client", "Client");
    const socket = {
      handshake: {
        headers: { cookie: `jwt=${encodeURIComponent(token)}` },
        auth: { userId: "other-user-456" },
      },
      data: {},
      join: jest.fn(),
    };
    const next = jest.fn();

    authenticateSocket(socket, next);
    joinPrivateRoom(socket);

    expect(next).toHaveBeenCalledWith();
    expect(socket.data.userId).toBe("owner-user-123");
    expect(socket.join).toHaveBeenCalledWith(privateRoomFor("owner-user-123"));
    expect(socket.join).not.toHaveBeenCalledWith(privateRoomFor("other-user-456"));
  });

  test("rejects a valid token with a role outside the application roles", () => {
    const token = generateToken("user-123", "admin", "Admin");
    const socket = {
      handshake: { headers: { cookie: `jwt=${token}` } },
      data: {},
    };
    const next = jest.fn();

    authenticateSocket(socket, next);

    expect(next).toHaveBeenCalledWith(expect.any(Error));
  });
});
