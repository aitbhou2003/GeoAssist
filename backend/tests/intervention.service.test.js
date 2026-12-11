import { jest } from "@jest/globals";

const mockInterventionRepo = {
  addNoteToIntervention: jest.fn(),
  claimIntervention: jest.fn(),
  createIntervention: jest.fn(),
  findInterventionById: jest.fn(),
  findInterventionHistory: jest.fn(),
  findInterventions: jest.fn(),
  findNearbyInterventions: jest.fn(),
  hasActiveIntervention: jest.fn(),
  updateInterventionStatus: jest.fn(),
};

const mockTechnicienRepo = {
  findTechnicienById: jest.fn(),
  findTechnicienLocationById: jest.fn(),
};

jest.unstable_mockModule("../src/repository/intervention.repository.js", () => mockInterventionRepo);
jest.unstable_mockModule("../src/repository/technicien.repository.js", () => mockTechnicienRepo);
jest.unstable_mockModule("../src/repository/secteurs.repository.js", () => ({
  findSecteurById: jest.fn(),
}));
jest.unstable_mockModule("../src/repository/site.repository.js", () => ({
  findSiteWithSecteurById: jest.fn(),
}));

const {
  acceptInterventionService,
  finishInterventionService,
} = await import("../src/services/intervemtion.service.js");

describe("Intervention Service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("1. Une prise en charge valide affecte le technicien et passe le statut à affectee", async () => {
    const techId = "tech123";
    const interventionId = "inter123";

    mockTechnicienRepo.findTechnicienById.mockResolvedValue({
      _id: techId,
      disponible: true,
    });
    mockInterventionRepo.hasActiveIntervention.mockResolvedValue(null);
    mockInterventionRepo.claimIntervention.mockResolvedValue({
      _id: interventionId,
      statut: "affectee",
      technicien: techId,
      historique: [{ statut: "affectee", acteur: techId }],
    });

    const result = await acceptInterventionService(techId, interventionId);

    expect(mockInterventionRepo.claimIntervention).toHaveBeenCalledWith(
      interventionId,
      techId
    );
    expect(result.statut).toBe("affectee");
    expect(result.technicien).toBe(techId);
  });

  test.each([
    {
      name: "technicien indisponible",
      disponible: false,
      activeMission: null,
      expectedStatus: 403,
    },
    {
      name: "technicien déjà occupé",
      disponible: true,
      activeMission: { _id: "otherInter" },
      expectedStatus: 409,
    },
  ])(
    "2. Un technicien indisponible ou déjà occupé ne peut pas prendre une nouvelle intervention",
    async ({ disponible, activeMission, expectedStatus }) => {
      mockTechnicienRepo.findTechnicienById.mockResolvedValue({
        _id: "tech123",
        disponible,
      });
      mockInterventionRepo.hasActiveIntervention.mockResolvedValue(activeMission);

      await expect(
        acceptInterventionService("tech123", "inter123")
      ).rejects.toMatchObject({ statusCode: expectedStatus });

      expect(mockInterventionRepo.claimIntervention).not.toHaveBeenCalled();
    }
  );

  test("3. Le technicien affecté ne peut pas clôturer une intervention encore au statut affectee", async () => {
    const techId = "tech123";
    mockInterventionRepo.findInterventionById.mockResolvedValue({
      _id: "inter123",
      technicien: { toString: () => techId },
      statut: "affectee",
    });

    await expect(
      finishInterventionService(techId, "inter123")
    ).rejects.toMatchObject({ statusCode: 409 });

    expect(mockInterventionRepo.updateInterventionStatus).not.toHaveBeenCalled();
  });
});