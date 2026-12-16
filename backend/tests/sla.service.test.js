import { jest } from "@jest/globals";

const mockSlaRepository = {
  claimResolutionSlaNotification: jest.fn(),
  claimResponseSlaNotification: jest.fn(),
  findClientSlaRecords: jest.fn(),
  findInterventionsMissingSla: jest.fn(),
  findOverdueResolutionCandidates: jest.fn(),
  findOverdueResponseCandidates: jest.fn(),
  releaseResolutionSlaNotification: jest.fn(),
  releaseResponseSlaNotification: jest.fn(),
  updateSlaDeadlines: jest.fn(),
};

const mockNotificationService = {
  notifyUser: jest.fn(),
};

jest.unstable_mockModule("../src/repository/sla.repository.js", () => mockSlaRepository);
jest.unstable_mockModule("../src/services/notification.service.js", () => mockNotificationService);

const { calculateSlaDeadlines, getInterventionSla } = await import(
  "../src/config/slaPolicy.js"
);
const { getClientSlaSummaryService, runOverdueSlaCheck } = await import(
  "../src/services/sla.service.js"
);

describe("SLA policy and tracking", () => {
  beforeEach(() => jest.clearAllMocks());

  test.each([
    ["critical", 30, 120],
    ["high", 120, 480],
    ["normal", 1440, 2880],
    ["low", 2880, 5760],
  ])("calculates %s deadlines from server time", (priority, responseMinutes, resolutionMinutes) => {
    const createdAt = new Date("2026-12-01T10:00:00.000Z");
    const result = calculateSlaDeadlines(priority, createdAt);

    expect(result.responseDeadline.getTime() - createdAt.getTime()).toBe(responseMinutes * 60_000);
    expect(result.resolutionDeadline.getTime() - createdAt.getTime()).toBe(resolutionMinutes * 60_000);
  });

  test("marks an open intervention overdue without claiming it met its SLA", () => {
    const createdAt = new Date("2026-12-01T10:00:00.000Z");
    const sla = getInterventionSla({
      createdAt,
      priorite: "normal",
      statut: "a_prendre_en_charge",
      historique: [],
    }, new Date("2026-12-02T11:00:00.000Z"));

    expect(sla.responseStatus).toBe("overdue");
    expect(sla.resolutionStatus).toBe("pending");
    expect(sla.status).toBe("overdue");
  });

  test("a late technician acceptance remains overdue after assignment", () => {
    const createdAt = new Date("2026-12-01T10:00:00.000Z");
    const sla = getInterventionSla({
      createdAt,
      priorite: "critical",
      statut: "affectee",
      dateAcceptation: new Date("2026-12-01T10:45:00.000Z"),
    }, new Date("2026-12-01T11:00:00.000Z"));

    expect(sla.responseTimeMs).toBe(45 * 60 * 1000);
    expect(sla.responseStatus).toBe("overdue");
  });

  test("measures a completed intervention against its resolution deadline", () => {
    const createdAt = new Date("2026-12-01T10:00:00.000Z");
    const sla = getInterventionSla({
      createdAt,
      priorite: "normal",
      statut: "terminee",
      historique: [{ statut: "affectee", date: new Date("2026-12-01T12:00:00.000Z") }],
      dateCloture: new Date("2026-12-03T12:00:00.000Z"),
    }, new Date("2026-12-04T12:00:00.000Z"));

    expect(sla.responseTimeMs).toBe(2 * 60 * 60 * 1000);
    expect(sla.resolutionTimeMs).toBe(50 * 60 * 60 * 1000);
    expect(sla.resolutionStatus).toBe("overdue");
  });

  test("summary reports averages and compliance only for measured work", async () => {
    const createdAt = new Date("2026-12-01T10:00:00.000Z");
    mockSlaRepository.findClientSlaRecords.mockResolvedValue([
      {
        createdAt,
        priorite: "normal",
        statut: "a_prendre_en_charge",
        historique: [],
      },
      {
        createdAt,
        priorite: "normal",
        statut: "terminee",
        historique: [{ statut: "affectee", date: new Date("2026-12-01T11:00:00.000Z") }],
        dateCloture: new Date("2026-12-02T11:00:00.000Z"),
      },
    ]);

    const summary = await getClientSlaSummaryService(
      "client-1",
      new Date("2026-12-03T12:00:00.000Z"),
    );

    expect(summary.open).toBe(1);
    expect(summary.averageResponseMinutes).toBe(60);
    expect(summary.averageResolutionHours).toBe(25);
    expect(summary.responseComplianceRate).toBe(1);
    expect(summary.resolutionComplianceRate).toBe(1);
  });

  test("server overdue check sends each notification to the intervention client", async () => {
    const now = new Date("2026-12-03T12:00:00.000Z");
    mockSlaRepository.findOverdueResponseCandidates.mockResolvedValue([
      { _id: "inter-1", client: "client-1", titre: "Panne pompe" },
    ]);
    mockSlaRepository.findOverdueResolutionCandidates.mockResolvedValue([]);
    mockSlaRepository.claimResponseSlaNotification.mockResolvedValue({
      _id: "inter-1",
      client: "client-1",
      titre: "Panne pompe",
    });
    mockNotificationService.notifyUser.mockResolvedValue({ _id: "notification-1" });

    const count = await runOverdueSlaCheck(now);

    expect(count).toBe(1);
    expect(mockSlaRepository.claimResponseSlaNotification).toHaveBeenCalledWith("inter-1", now);
    expect(mockNotificationService.notifyUser).toHaveBeenCalledWith(
      "client-1",
      expect.objectContaining({ type: "response_sla_overdue", intervention: "inter-1" }),
    );
  });
});
