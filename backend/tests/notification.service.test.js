import { jest } from "@jest/globals";

const mockNotificationRepository = {
  countUnreadNotifications: jest.fn(),
  createNotification: jest.fn(),
  findNotificationForRecipient: jest.fn(),
  findNotificationsForRecipient: jest.fn(),
  markNotificationRead: jest.fn(),
};

const mockTechnicienRepository = {
  findEligibleTechnicians: jest.fn(),
};

const mockSocket = {
  emitPrivateNotification: jest.fn(),
};

jest.unstable_mockModule("../src/repository/notification.repository.js", () => mockNotificationRepository);
jest.unstable_mockModule("../src/repository/technicien.repository.js", () => mockTechnicienRepository);
jest.unstable_mockModule("../src/realtime/socket.js", () => mockSocket);

const { notifyEligibleTechnicians, markNotificationReadService } = await import(
  "../src/services/notification.service.js"
);

describe("Notification service", () => {
  beforeEach(() => jest.clearAllMocks());

  test("creates and emits a new intervention only to eligible technicians", async () => {
    mockTechnicienRepository.findEligibleTechnicians.mockResolvedValue([
      { _id: "tech-1" },
      { _id: "tech-2" },
    ]);
    mockNotificationRepository.createNotification.mockImplementation(
      async (notification) => ({
        toObject: () => ({ _id: `notification-${notification.recipient}`, ...notification }),
      }),
    );

    await notifyEligibleTechnicians({
      _id: "intervention-1",
      titre: "Panne pompe",
      priorite: "high",
    });

    expect(mockTechnicienRepository.findEligibleTechnicians).toHaveBeenCalledTimes(1);
    expect(mockNotificationRepository.createNotification).toHaveBeenCalledTimes(2);
    expect(mockSocket.emitPrivateNotification).toHaveBeenCalledTimes(2);
    expect(mockSocket.emitPrivateNotification).toHaveBeenCalledWith(
      "tech-1",
      expect.objectContaining({ recipient: "tech-1", type: "new_intervention" }),
    );
    expect(mockSocket.emitPrivateNotification).toHaveBeenCalledWith(
      "tech-2",
      expect.objectContaining({ recipient: "tech-2", type: "new_intervention" }),
    );
    expect(mockSocket.emitPrivateNotification).not.toHaveBeenCalledWith(
      "unrelated-user",
      expect.anything(),
    );
  });

  test("marks a notification only through its recipient-scoped repository lookup", async () => {
    mockNotificationRepository.markNotificationRead.mockResolvedValue({
      _id: "notification-1",
      recipient: "user-1",
      readAt: new Date(),
    });

    await markNotificationReadService("notification-1", "user-1");

    expect(mockNotificationRepository.markNotificationRead).toHaveBeenCalledWith(
      "notification-1",
      "user-1",
    );
  });
});
